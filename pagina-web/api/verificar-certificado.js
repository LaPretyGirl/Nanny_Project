/* =========================================================
   VERIFICAR CERTIFICADO (función de Vercel, no se carga en la web)
   La canguro la llama justo después de subir su certificado, con su
   propia sesión: solo puede leer y borrar SU archivo.
   - Si la firma del Ministerio y los datos son correctos → se borra el
     archivo y Supabase lo pone "verificado"
   - Si no → sigue pendiente, con el motivo, y lo revisa una persona
   Las comprobaciones están en _comprobarCertificado.js.
   ========================================================= */

import { comprobarCertificado } from './_comprobarCertificado.js';

const SUPABASE = 'https://uyebtpibvelgfkkdwelq.supabase.co';
const CLAVE_PUBLICA_SUPABASE = 'sb_publishable_reZ2ft0gGYHjm3954zDM0g_4Zltyqna';

/** Llama a Supabase. sesion: la de la canguro (sus permisos); sin ella, nadie en particular */
async function llamar(ruta, { sesion, metodo = 'GET', cuerpo } = {}) {
  const respuesta = await fetch(SUPABASE + ruta, {
    method: metodo,
    headers: {
      apikey: CLAVE_PUBLICA_SUPABASE,
      ...(sesion ? { Authorization: `Bearer ${sesion}` } : {}),
      ...(cuerpo ? { 'Content-Type': 'application/json' } : {}),
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    signal: AbortSignal.timeout(10_000),
  });
  if (!respuesta.ok) throw new Error(`Supabase ${respuesta.status} en ${ruta.split('?')[0]}`);
  return respuesta;
}

export default async function verificarCertificado(peticion, respuesta) {
  if (peticion.method !== 'POST') return respuesta.status(405).end();
  const sesion = peticion.headers.authorization?.match(/^Bearer ([\w.-]+)$/)?.[1];
  if (!sesion) return respuesta.status(401).end();

  let persona;
  try {
    persona = await (await llamar('/auth/v1/user', { sesion })).json();
  } catch {
    return respuesta.status(401).end();
  }

  try {
    const [perfil] = await (await llamar(`/rest/v1/perfiles?id=eq.${persona.id}&select=nombre,certificado_estado`, { sesion })).json();
    const archivos = await (await llamar('/storage/v1/object/list/certificados', { sesion, metodo: 'POST', cuerpo: { prefix: persona.id } })).json();
    if (perfil?.certificado_estado !== 'pendiente' || archivos.length !== 1) return respuesta.status(409).end();

    const ruta = `${persona.id}/${archivos[0].name}`;
    const archivo = Buffer.from(await (await llamar(`/storage/v1/object/authenticated/certificados/${ruta}`, { sesion })).arrayBuffer());
    const resultado = await comprobarCertificado(archivo, perfil.nombre);

    // Si la base de datos no está preparada, esto falla aquí, antes de borrar nada
    await llamar('/rest/v1/certificados_revision?select=persona_id&limit=1', { sesion });
    // Primero se borra: Supabase no lo da por verificado si el archivo sigue guardado
    if (resultado.valido) {
      await llamar('/storage/v1/object/certificados', { sesion, metodo: 'DELETE', cuerpo: { prefixes: [ruta] } });
    }
    await llamar('/rest/v1/rpc/resultado_verificacion', {
      metodo: 'POST',
      cuerpo: { persona: persona.id, la_clave: process.env.NOTIFICACIONES_CLAVE, es_valido: resultado.valido, el_motivo: resultado.motivo },
    });
    return respuesta.status(200).json(resultado);
  } catch (error) {
    console.error('Verificar certificado:', error.message);
    return respuesta.status(500).end();
  }
}
