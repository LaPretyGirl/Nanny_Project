/* =========================================================
   DATOS DE EJEMPLO
   Perfiles inventados para que la búsqueda no salga vacía
   mientras probamos. Todos llevan esEjemplo: true y en la app
   se marcan como "Perfil de ejemplo". No se puede iniciar
   sesión con ellos. Se pueden quitar o recargar desde Ajustes.
   ========================================================= */

import { leerDato, guardarDato, CLAVES } from './almacenamiento.js';
import { anadirUsuarios, eliminarUsuariosDeEjemplo } from './usuarios.js';
import { anadirResenas, eliminarResenasDeEjemplo } from './resenas.js';

/** Fecha de hace X días, en formato ISO */
function haceDias(dias) {
  return new Date(Date.now() - dias * 24 * 60 * 60 * 1000).toISOString();
}

const CANGUROS_EJEMPLO = [
  {
    id: 'ejemplo-canguro-marta',
    nombre: 'Marta',
    edad: 24,
    genero: 'mujer',
    pueblo: 'mao',
    descripcion:
      'Estudio Magisterio Infantil y llevo 6 años cuidando niños. Me encanta hacer manualidades y preparar cenas sanas. Puedo acostarlos y quedarme hasta tarde.',
    idiomas: ['castellano', 'catalan', 'ingles'],
    experienciaAnos: 6,
    vehiculos: ['coche'],
    zonas: ['mao', 'es-castell', 'sant-lluis'],
    disponibilidad: ['fines-semana', 'noches', 'verano'],
    tarifas: [
      { edadMinima: 0, edadMaxima: 2, precioHora: 12 },
      { edadMinima: 3, edadMaxima: 12, precioHora: 10 },
    ],
  },
  {
    id: 'ejemplo-canguro-joan',
    nombre: 'Joan',
    edad: 21,
    genero: 'hombre',
    pueblo: 'ciutadella',
    descripcion:
      'Monitor de tiempo libre y entrenador de fútbol infantil. Ideal para niños con mucha energía: parque, deberes y juegos.',
    idiomas: ['catalan', 'castellano', 'ingles'],
    experienciaAnos: 3,
    vehiculos: ['moto'],
    zonas: ['ciutadella', 'ferreries'],
    disponibilidad: ['entre-semana', 'tardes'],
    tarifas: [{ edadMinima: 4, edadMaxima: 12, precioHora: 9 }],
  },
  {
    id: 'ejemplo-canguro-aina',
    nombre: 'Aina',
    edad: 31,
    genero: 'mujer',
    pueblo: 'alaior',
    descripcion:
      'Técnica en Educación Infantil. Tengo experiencia con bebés y con familias de turistas en hoteles. Disponible para urgencias si me avisas con un par de horas.',
    idiomas: ['castellano', 'catalan', 'aleman', 'ingles'],
    experienciaAnos: 10,
    vehiculos: ['coche'],
    zonas: ['alaior', 'es-mercadal', 'mao', 'fornells'],
    disponibilidad: ['entre-semana', 'mananas', 'urgencias', 'verano'],
    tarifas: [
      { edadMinima: 0, edadMaxima: 3, precioHora: 13 },
      { edadMinima: 4, edadMaxima: 14, precioHora: 11 },
    ],
  },
  {
    id: 'ejemplo-canguro-sofia',
    nombre: 'Sofía',
    edad: 19,
    genero: 'mujer',
    pueblo: 'sant-lluis',
    descripcion:
      'Estudiante de bachillerato, hermana mayor de tres. Cuido niños los fines de semana y en verano. Hablo francés porque mi madre es de Lyon.',
    idiomas: ['castellano', 'ingles', 'frances'],
    experienciaAnos: 2,
    vehiculos: [],
    zonas: ['sant-lluis', 'es-castell'],
    disponibilidad: ['fines-semana', 'noches', 'verano'],
    tarifas: [{ edadMinima: 2, edadMaxima: 10, precioHora: 9 }],
  },
  {
    id: 'ejemplo-canguro-carla',
    nombre: 'Carla',
    edad: 27,
    genero: 'mujer',
    pueblo: 'es-migjorn-gran',
    descripcion:
      'Enfermera pediátrica. Tranquilidad total si tu peque es pequeñito o necesita alguna medicación. Me muevo por todo el centro y oeste de la isla.',
    idiomas: ['castellano', 'catalan', 'italiano'],
    experienciaAnos: 7,
    vehiculos: ['coche', 'moto'],
    zonas: ['es-migjorn-gran', 'ferreries', 'es-mercadal', 'ciutadella'],
    disponibilidad: ['fines-semana', 'tardes', 'noches'],
    tarifas: [
      { edadMinima: 0, edadMaxima: 1, precioHora: 14 },
      { edadMinima: 2, edadMaxima: 12, precioHora: 11 },
    ],
  },
  {
    id: 'ejemplo-canguro-lucia',
    nombre: 'Lucía',
    edad: 45,
    genero: 'mujer',
    pueblo: 'ferreries',
    descripcion:
      'Madre de dos (ya mayores) y con 20 años cuidando niños de otras familias. Recojo del cole, preparo meriendas y ayudo con los deberes.',
    idiomas: ['castellano', 'catalan'],
    experienciaAnos: 20,
    vehiculos: ['coche'],
    zonas: ['ferreries', 'ciutadella', 'es-mercadal'],
    disponibilidad: ['entre-semana', 'mananas', 'tardes'],
    tarifas: [
      { edadMinima: 0, edadMaxima: 3, precioHora: 12 },
      { edadMinima: 4, edadMaxima: 12, precioHora: 10 },
    ],
  },
];

const CLIENTES_EJEMPLO = [
  { id: 'ejemplo-cliente-elena', nombre: 'Elena', pueblo: 'mao', edadesNinos: '2 y 5 años' },
  { id: 'ejemplo-cliente-tomeu', nombre: 'Tomeu', pueblo: 'ciutadella', edadesNinos: '7 años' },
  { id: 'ejemplo-cliente-sarah', nombre: 'Sarah', pueblo: 'es-mercadal', edadesNinos: '1 año' },
  { id: 'ejemplo-cliente-pons', nombre: 'Família Pons', pueblo: 'alaior', edadesNinos: '4, 6 y 9 años' },
];

const RESENAS_EJEMPLO = [
  ['ejemplo-canguro-marta', 'ejemplo-cliente-elena', 5, 'Muy simpática y muy buena persona. Les preparó la cena, los bañó y los dejó dormidos. ¡La recomiendo muchísimo!', 12],
  ['ejemplo-canguro-marta', 'ejemplo-cliente-pons', 5, 'Puntual y muy cariñosa. Los niños preguntan cuándo vuelve.', 40],
  ['ejemplo-canguro-marta', 'ejemplo-cliente-sarah', 4, 'Very nice and reliable. Great English!', 75],
  ['ejemplo-canguro-joan', 'ejemplo-cliente-tomeu', 5, 'Mi hijo lo adora. Hicieron los deberes y luego al parque.', 8],
  ['ejemplo-canguro-joan', 'ejemplo-cliente-elena', 3, 'Bien con los niños, pero llegó 20 minutos tarde.', 50],
  ['ejemplo-canguro-aina', 'ejemplo-cliente-sarah', 5, 'Amazing with our baby. She speaks German too, which our family loved.', 5],
  ['ejemplo-canguro-aina', 'ejemplo-cliente-pons', 5, 'Nos salvó una noche de urgencia. Profesional y de total confianza.', 30],
  ['ejemplo-canguro-aina', 'ejemplo-cliente-elena', 4, 'Muy bien, aunque es un poco más cara que otras.', 90],
  ['ejemplo-canguro-sofia', 'ejemplo-cliente-elena', 4, 'Joven pero muy responsable. Jugó todo el rato con ellos.', 20],
  ['ejemplo-canguro-carla', 'ejemplo-cliente-sarah', 5, 'Como es enfermera, nos quedamos súper tranquilos con el bebé.', 15],
  ['ejemplo-canguro-carla', 'ejemplo-cliente-tomeu', 5, 'Encantadora. Repetiremos seguro.', 60],
  ['ejemplo-canguro-lucia', 'ejemplo-cliente-tomeu', 2, 'No les dio la merienda que le dejamos preparada y los niños se quejaron. No sé si repetiría.', 25],
  ['ejemplo-canguro-lucia', 'ejemplo-cliente-pons', 4, 'Mucha experiencia, muy seria. Recoge a los niños del cole siempre a su hora.', 100],
];

function construirUsuariosEjemplo() {
  const canguros = CANGUROS_EJEMPLO.map((canguro, indice) => ({
    ...canguro,
    rol: 'canguro',
    email: null,
    contrasenaHash: null,
    foto: null,
    esEjemplo: true,
    fechaRegistro: haceDias(200 - indice * 10),
  }));
  const clientes = CLIENTES_EJEMPLO.map((cliente) => ({
    ...cliente,
    rol: 'cliente',
    email: null,
    contrasenaHash: null,
    foto: null,
    idiomas: [],
    descripcion: '',
    esEjemplo: true,
    fechaRegistro: haceDias(150),
  }));
  return [...canguros, ...clientes];
}

function construirResenasEjemplo() {
  return RESENAS_EJEMPLO.map(([canguroId, autorId, puntuacion, texto, dias], indice) => ({
    id: `ejemplo-resena-${indice}`,
    canguroId,
    autorId,
    puntuacion,
    texto,
    fecha: haceDias(dias),
    esEjemplo: true,
  }));
}

/** Se llama al arrancar la app: carga los ejemplos solo la primera vez */
export function cargarDatosEjemploSiHaceFalta() {
  if (leerDato(CLAVES.DATOS_EJEMPLO_CARGADOS, false)) {
    return;
  }
  anadirUsuarios(construirUsuariosEjemplo());
  anadirResenas(construirResenasEjemplo());
  guardarDato(CLAVES.DATOS_EJEMPLO_CARGADOS, true);
}

export function quitarDatosEjemplo() {
  eliminarUsuariosDeEjemplo();
  eliminarResenasDeEjemplo();
  guardarDato(CLAVES.DATOS_EJEMPLO_CARGADOS, true); // para que no vuelvan a cargarse solos
}

export function recargarDatosEjemplo() {
  eliminarUsuariosDeEjemplo();
  eliminarResenasDeEjemplo();
  anadirUsuarios(construirUsuariosEjemplo());
  anadirResenas(construirResenasEjemplo());
  guardarDato(CLAVES.DATOS_EJEMPLO_CARGADOS, true);
}
