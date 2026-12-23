/* =========================================================
   COMPROBAR UN CERTIFICADO DE DELITOS SEXUALES (sin personas ni IA)
   El PDF original del Ministerio lleva una firma digital ("sello de
   órgano"). Se da por bueno solo si se cumple TODO:
   1. La firma cubre el PDF entero y nadie lo ha tocado después
   2. Quien firma es el Ministerio de Justicia, y su certificado viene
      de una autoridad española reconocida
   3. Se firmó hace menos de MESES_MAXIMOS
   4. El texto es el de este certificado y dice que NO constan delitos
   5. El nombre es el del perfil
   Ante la mínima duda NO se acepta: lo revisa una persona.

   Devuelve { valido, motivo }. Los motivos están en las traducciones
   (certificado.motivo.*). El "_" del nombre evita que Vercel lo publique.
   ========================================================= */

import tls from 'node:tls';
import { X509Certificate } from 'node:crypto';
import { fromBER } from 'asn1js';
import { ContentInfo, SignedData } from 'pkijs';
import { extractText, getDocumentProxy } from 'unpdf';

const MESES_MAXIMOS = 3;
const TAMANO_MAXIMO = 5 * 1024 * 1024;
const FECHA_DE_FIRMA = '1.2.840.113549.1.9.5';

/** Autoridades españolas que emiten sellos de la Administración (vienen con Node) */
const RAICES_ESPANOLAS = tls.rootCertificates
  .map((pem) => new X509Certificate(pem))
  .filter((raiz) => /OU=AC RAIZ FNMT-RCM$|CN=ACCVRAIZ1|CN=Izenpe\.com|CIF A62634068/m.test(raiz.subject));

/** Si el PDF no trae los certificados intermedios, solo se descargan de la FNMT */
const SERVIDOR_FNMT = /^https?:\/\/www\.cert\.fnmt\.es\//;

/** Palabras que saldrían en un certificado CON delitos: si aparecen, que lo mire una persona */
const PALABRAS_DE_ALERTA = ['SI CONSTA', 'SI CONSTAN', 'CONSTAN LOS SIGUIENTES', 'CONSTAN LAS SIGUIENTES', 'CONDENADO', 'CONDENADA', 'SENTENCIA', 'PENA DE', 'ORGANO JUDICIAL', 'EJECUTORIA'];

class NoValido extends Error {}
const exigir = (condicion, motivo) => { if (!condicion) throw new NoValido(motivo); };

/** "Núria  Pérez" → "NURIA PEREZ" */
const normalizar = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9:]+/g, ' ').trim();

/* ---------- 1. La firma ---------- */

/** "/M (D:20261223101500+01'00')" en el mismo objeto que la firma (también está firmado) */
function leerFechaDelPdf(texto, posicion) {
  const objeto = texto.slice(texto.lastIndexOf(' obj', posicion), texto.indexOf('endobj', posicion));
  const partes = objeto.match(/\/M\s*\(D:(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)/);
  return partes ? new Date(Date.UTC(partes[1], partes[2] - 1, partes[3], partes[4], partes[5])) : null;
}

/** Devuelve lo firmado y la firma. La última firma tiene que cubrir el archivo de principio a fin */
function extraerFirma(pdf) {
  const texto = pdf.toString('latin1');
  const rangos = [...texto.matchAll(/\/ByteRange\s*\[\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*\]/g)];
  exigir(rangos.length > 0, 'sinFirma');
  const [inicio, largo1, inicio2, largo2] = rangos.at(-1).slice(1).map(Number);
  exigir(inicio === 0 && inicio2 > largo1 && inicio2 + largo2 === pdf.length, 'modificado');
  // Entre los dos trozos solo puede estar la propia firma, en hexadecimal
  const hueco = texto.slice(largo1, inicio2);
  exigir(/^<[0-9a-fA-F\s]+>$/.test(hueco), 'modificado');
  return {
    firmado: Buffer.concat([pdf.subarray(0, largo1), pdf.subarray(inicio2)]),
    firma: Buffer.from(hueco.slice(1, -1).replace(/\s/g, ''), 'hex'),
    fechaDelPdf: leerFechaDelPdf(texto, rangos.at(-1).index),
  };
}

const aArrayBuffer = (buffer) => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);

async function comprobarFirma({ firmado, firma, fechaDelPdf }) {
  const { result, offset } = fromBER(aArrayBuffer(firma));
  exigir(offset !== -1, 'sinFirma');
  const datos = new SignedData({ schema: new ContentInfo({ schema: result }).content });
  exigir(datos.signerInfos.length === 1, 'modificado');
  const { signatureVerified, signerCertificate } = await datos
    .verify({ signer: 0, data: aArrayBuffer(firmado), checkChain: false, extendedMode: true })
    .catch(() => ({}));
  exigir(signatureVerified === true && signerCertificate, 'modificado');

  // La fecha va dentro de lo firmado: en la firma o, si no, en el PDF
  const atributo = datos.signerInfos[0].signedAttrs?.attributes.find((uno) => uno.type === FECHA_DE_FIRMA);
  const fecha = atributo?.values[0]?.toDate?.() ?? fechaDelPdf;
  exigir(fecha instanceof Date && !Number.isNaN(fecha.getTime()), 'fecha');
  const certificados = (datos.certificates ?? [])
    .filter((uno) => uno.toSchema && uno.serialNumber)
    .map((uno) => new X509Certificate(Buffer.from(uno.toSchema().toBER(false))));
  return { firmante: new X509Certificate(Buffer.from(signerCertificate.toSchema().toBER(false))), certificados, fecha };
}

/* ---------- 2. Quién firma ---------- */

const loEmitio = (hijo, padre) => {
  try {
    return padre.ca && hijo.checkIssued(padre) && hijo.verify(padre.publicKey);
  } catch {
    return false;
  }
};
const valiaEl = (certificado, fecha) => new Date(certificado.validFrom) <= fecha && fecha <= new Date(certificado.validTo);

async function descargarIntermedio(certificado) {
  const direccion = certificado.infoAccess?.match(/CA Issuers - URI:(\S+)/)?.[1];
  if (!direccion || !SERVIDOR_FNMT.test(direccion)) return null;
  try {
    const respuesta = await fetch(direccion, { redirect: 'error', signal: AbortSignal.timeout(6000) });
    return respuesta.ok ? new X509Certificate(Buffer.from(await respuesta.arrayBuffer())) : null;
  } catch {
    return null;
  }
}

/** Del firmante hacia arriba hasta una autoridad española */
async function comprobarCadena({ firmante, certificados, fecha }, raices) {
  let actual = firmante;
  for (let nivel = 0; nivel < 5; nivel += 1) {
    exigir(valiaEl(actual, fecha), 'firmante');
    if (raices.some((raiz) => loEmitio(actual, raiz))) return;
    const siguiente = certificados.find((uno) => uno.fingerprint256 !== actual.fingerprint256 && loEmitio(actual, uno))
      ?? await descargarIntermedio(actual);
    exigir(siguiente && loEmitio(actual, siguiente), 'firmante');
    actual = siguiente;
  }
  exigir(false, 'firmante');
}

function comprobarQueEsElMinisterio(firmante) {
  const { O: organizacion = '', GN: nombrePropio } = firmante.toLegacyObject().subject;
  exigir(typeof organizacion === 'string' && /^MINISTERIO\b.*\bJUSTICIA\b/.test(normalizar(organizacion)), 'firmante');
  exigir(!nombrePropio && !firmante.ca, 'firmante'); // un sello, no una persona
}

/* ---------- 3 a 5. Lo que dice ---------- */

async function leerTexto(pdf) {
  const documento = await getDocumentProxy(new Uint8Array(pdf));
  exigir(documento.numPages <= 5, 'texto');
  const { text } = await extractText(documento, { mergePages: true });
  return normalizar(text);
}

function comprobarTexto(texto) {
  exigir(/DELITOS DE NATURALEZA SEXUAL|DELINCUENTES SEXUALES|DELITOS SEXUALES/.test(texto), 'texto');
  exigir(/\bNO CONSTAN?\b/.test(texto), 'texto');
  exigir(!PALABRAS_DE_ALERTA.some((palabra) => ` ${texto} `.includes(` ${palabra} `)), 'texto');
}

/** Al menos nombre y un apellido del perfil, y todas sus palabras, tienen que salir en el documento */
function comprobarNombre(texto, nombre) {
  const palabras = normalizar(nombre).split(' ').filter((palabra) => palabra.length >= 3);
  const enElTexto = new Set(texto.split(' '));
  exigir(palabras.length >= 2 && palabras.every((palabra) => enElTexto.has(palabra)), 'nombre');
}

export async function comprobarCertificado(pdf, nombre, { raices = RAICES_ESPANOLAS, hoy = new Date() } = {}) {
  try {
    exigir(pdf.length <= TAMANO_MAXIMO && pdf.subarray(0, 5).toString('latin1') === '%PDF-', 'noEsPdf');
    const firma = await comprobarFirma(extraerFirma(pdf));
    comprobarQueEsElMinisterio(firma.firmante);
    await comprobarCadena(firma, raices);

    const masAntigua = new Date(hoy);
    masAntigua.setMonth(masAntigua.getMonth() - MESES_MAXIMOS);
    exigir(firma.fecha >= masAntigua && firma.fecha.getTime() <= hoy.getTime() + 86_400_000, 'antiguo');

    const texto = await leerTexto(pdf);
    comprobarTexto(texto);
    comprobarNombre(texto, nombre);
    return { valido: true, motivo: null };
  } catch (error) {
    if (!(error instanceof NoValido)) console.error('Certificado no comprobado:', error.name);
    return { valido: false, motivo: error instanceof NoValido ? error.message : 'tecnico' };
  }
}
