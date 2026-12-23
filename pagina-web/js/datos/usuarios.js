/* =========================================================
   USUARIOS (tabla "perfiles" de Supabase)

   Los perfiles se descargan con cargarPerfiles() antes de pintar
   cada pantalla (ver cargaDatos.js). Así las pantallas los leen
   al momento con obtenerUsuarioPorId(), obtenerCanguros()...

   Forma de un usuario en la web:
   {
     id, rol ('canguro' | 'cliente'), nombre, edad, genero, pueblo,
     foto, descripcion, idiomas[], pasosPerfil, esEjemplo, fechaRegistro,
     rolConfirmado (false si entró con Google y aún no ha elegido rol),
     condicionesAceptadasEn,
     certificadoEstado (null | 'pendiente' | 'verificado' | 'rechazado' | 'caducado'), certificadoArchivo,
     certificadoRevisadoEn ('2026-12-23'),
     // Solo canguros:
     experienciaAnos, vehiculos[], zonas[], disponibilidad[],
     tarifas: [{ edadMinima, edadMaxima, precioHora }],
     // Solo clientes:
     edadesNinos
   }
   El email no está aquí: solo lo ve su dueño (ver sesion.js).
   ========================================================= */

import { supabase, comprobarRespuesta } from './conexionSupabase.js';
import { esFotoNuevaSinSubir, subirFotoDePerfil } from './fotos.js';
import { ROLES } from './constantes.js';

/** Nombre en la web → nombre de la columna en Supabase */
const COLUMNAS_PERFIL = {
  id: 'id',
  rol: 'rol',
  nombre: 'nombre',
  edad: 'edad',
  genero: 'genero',
  pueblo: 'pueblo',
  foto: 'foto',
  descripcion: 'descripcion',
  idiomas: 'idiomas',
  experienciaAnos: 'experiencia_anos',
  vehiculos: 'vehiculos',
  zonas: 'zonas',
  disponibilidad: 'disponibilidad',
  tarifas: 'tarifas',
  edadesNinos: 'edades_ninos',
  pasosPerfil: 'pasos_perfil',
  esEjemplo: 'es_ejemplo',
  fechaRegistro: 'fecha_registro',
  rolConfirmado: 'rol_confirmado',
  condicionesAceptadasEn: 'condiciones_aceptadas_en',
  certificadoEstado: 'certificado_estado',
  certificadoArchivo: 'certificado_archivo',
  certificadoRevisadoEn: 'certificado_revisado_en',
};

/** Campos que NO se cambian desde el formulario de perfil (tienen su propia función) */
const CAMPOS_NO_EDITABLES = [
  'id', 'rol', 'esEjemplo', 'fechaRegistro', 'rolConfirmado',
  'condicionesAceptadasEn', 'certificadoEstado', 'certificadoArchivo', 'certificadoRevisadoEn',
];

/** Lo que se puede cambiar desde el formulario de perfil */
const CAMPOS_EDITABLES = Object.keys(COLUMNAS_PERFIL)
  .filter((campo) => !CAMPOS_NO_EDITABLES.includes(campo));

function convertirFilaEnUsuario(fila) {
  const usuario = {};
  Object.entries(COLUMNAS_PERFIL).forEach(([campo, columna]) => {
    usuario[campo] = fila[columna];
  });
  return usuario;
}

function convertirCambiosEnFila(cambios) {
  const fila = {};
  CAMPOS_EDITABLES
    .filter((campo) => campo in cambios)
    .forEach((campo) => {
      fila[COLUMNAS_PERFIL[campo]] = cambios[campo];
    });
  return fila;
}

/* ---------- Copia en memoria de los perfiles descargados ---------- */

let perfilesCargados = [];

export async function cargarPerfiles() {
  const filas = comprobarRespuesta(await supabase.from('perfiles').select('*'));
  perfilesCargados = filas.map(convertirFilaEnUsuario);
}

export function vaciarPerfilesCargados() {
  perfilesCargados = [];
}

export function obtenerUsuarios() {
  return perfilesCargados;
}

export function obtenerUsuarioPorId(usuarioId) {
  return perfilesCargados.find((usuario) => usuario.id === usuarioId) ?? null;
}

export function obtenerCanguros() {
  return perfilesCargados.filter((usuario) => usuario.rol === ROLES.CANGURO);
}

/* ---------- Guardar ---------- */

/** Crea el perfil si falta (normalmente lo crea Supabase solo al registrarse) */
export async function crearPerfilSiFalta(usuarioId, { rol, nombre }) {
  if (obtenerUsuarioPorId(usuarioId)) {
    return;
  }
  const fila = comprobarRespuesta(await supabase
    .from('perfiles')
    .upsert({ id: usuarioId, rol: rol === ROLES.CANGURO ? ROLES.CANGURO : ROLES.CLIENTE, nombre: nombre ?? '' })
    .select()
    .single());
  perfilesCargados = [...perfilesCargados, convertirFilaEnUsuario(fila)];
}

/** Guarda columnas del perfil tal cual (nombres de Supabase) y actualiza la copia en memoria */
export async function guardarFilaDelPerfil(usuarioId, fila) {
  const filaGuardada = comprobarRespuesta(await supabase
    .from('perfiles')
    .update(fila)
    .eq('id', usuarioId)
    .select()
    .single());

  const usuarioActualizado = convertirFilaEnUsuario(filaGuardada);
  perfilesCargados = perfilesCargados.map((usuario) => (usuario.id === usuarioId ? usuarioActualizado : usuario));
  return usuarioActualizado;
}

/** Guarda cambios del formulario de perfil (si hay foto nueva, la sube antes) */
export async function actualizarUsuario(usuarioId, cambios) {
  const cambiosParaGuardar = { ...cambios };
  if (esFotoNuevaSinSubir(cambiosParaGuardar.foto)) {
    cambiosParaGuardar.foto = await subirFotoDePerfil(usuarioId, cambiosParaGuardar.foto);
  }
  return guardarFilaDelPerfil(usuarioId, convertirCambiosEnFila(cambiosParaGuardar));
}

/**
 * Para quien entra con Google por primera vez: elige rol y acepta las condiciones.
 * El rol solo se puede elegir una vez (lo impide Supabase).
 */
export async function confirmarRolYCondiciones(usuarioId, rol) {
  return guardarFilaDelPerfil(usuarioId, {
    rol: rol === ROLES.CANGURO ? ROLES.CANGURO : ROLES.CLIENTE,
    rol_confirmado: true,
    condiciones_aceptadas_en: new Date().toISOString(),
  });
}
