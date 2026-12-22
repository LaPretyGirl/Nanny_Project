/* =========================================================
   PANTALLA: COMPLETAR PERFIL (pasos 2 y 3)
   #/completar-perfil/2 → Tu información
   #/completar-perfil/3 → Más información (extras, todo opcional)

   "Siguiente paso" guarda y avanza. "Saltar por ahora" avanza
   sin guardar, y la tarjeta del perfil lo seguirá recordando.
   ========================================================= */

import { obtenerUsuarioActual } from '../datos/sesion.js';
import { actualizarUsuario } from '../datos/usuarios.js';
import {
  crearHtmlFormularioPerfil, activarFormularioPerfil, leerDatosFormularioPerfil,
  validarPerfil, mostrarErrorFormulario, SECCIONES_PERFIL,
} from '../componentes/formularioPerfil.js';
import { obtenerPasosPerfil } from '../componentes/tarjetaCompletarPerfil.js';
import { mostrarAviso } from '../componentes/aviso.js';
import { ponerBotonCargando } from '../componentes/botonCargando.js';
import { navegarA } from '../utilidades/navegacion.js';
import { t } from '../idiomas/idiomas.js';

const TOTAL_PASOS = 3;

/* Los textos son claves de traducción (ver /idiomas/traducciones) */
const CONFIGURACION_PASOS = {
  2: {
    seccion: SECCIONES_PERFIL.INFORMACION,
    claveTitulo: 'pasos.informacion.titulo',
    claveExplicacion: 'pasos.informacion.explicacion',
    claveBoton: 'pasos.informacion.boton',
    rutaSiguiente: 'completar-perfil/3',
  },
  3: {
    seccion: SECCIONES_PERFIL.EXTRA,
    claveTitulo: 'pasos.extra.titulo',
    claveExplicacion: 'pasos.extra.explicacion',
    claveBoton: 'pasos.extra.boton',
    rutaSiguiente: 'perfil',
  },
};

function crearHtmlIndicadorPasos(pasoActual) {
  const puntos = Array.from({ length: TOTAL_PASOS }, (_, indice) => {
    const numero = indice + 1;
    const estado = numero < pasoActual ? 'hecho' : numero === pasoActual ? 'actual' : 'pendiente';
    return `<span class="indicador-pasos__punto indicador-pasos__punto--${estado}">${numero < pasoActual ? '✓' : numero}</span>`;
  }).join('<span class="indicador-pasos__linea"></span>');
  return `
    <div class="indicador-pasos" aria-label="${t('pasos.pasoDe', { numero: pasoActual, total: TOTAL_PASOS })}">
      ${puntos}
    </div>`;
}

export function pintarPantallaCompletarPerfil(contenedor, textoPaso) {
  const numeroPaso = Number(textoPaso);
  const configuracion = CONFIGURACION_PASOS[numeroPaso];
  const usuario = obtenerUsuarioActual();

  contenedor.innerHTML = `
    <section class="pantalla pantalla-completar-perfil">
      <header class="cabecera-pantalla">
        <a href="#/perfil" id="botonVolverPerfil" class="boton-volver" aria-label="${t('comun.volver')}">←</a>
        <h1>${t(configuracion.claveTitulo)}</h1>
      </header>
      ${crearHtmlIndicadorPasos(numeroPaso)}
      <p class="texto-suave">${t('pasos.pasoDe', { numero: numeroPaso, total: TOTAL_PASOS })} ${t(configuracion.claveExplicacion)}</p>

      ${crearHtmlFormularioPerfil({
        usuario,
        rol: usuario.rol,
        secciones: [configuracion.seccion],
        textoBoton: t(configuracion.claveBoton),
      })}

      <a href="#/${configuracion.rutaSiguiente}" id="botonSaltarPaso" class="boton boton--secundario boton--ancho">
        ${t('pasos.saltar')}
      </a>
    </section>`;

  const formulario = contenedor.querySelector('#formularioPerfil');
  activarFormularioPerfil(formulario);
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const perfil = leerDatosFormularioPerfil(formulario, usuario.rol);
    const error = validarPerfil(perfil, usuario.rol);
    if (error) {
      mostrarErrorFormulario(formulario, error);
      return;
    }

    const pasosPerfil = { ...obtenerPasosPerfil(usuario), [configuracion.seccion]: true };
    const botonGuardar = formulario.querySelector('#botonGuardarPerfil');
    ponerBotonCargando(botonGuardar, true);
    try {
      await actualizarUsuario(usuario.id, { ...perfil, pasosPerfil });
    } catch {
      ponerBotonCargando(botonGuardar, false);
      mostrarAviso(t('error.conexion'), 'error');
      return;
    }

    if (numeroPaso === TOTAL_PASOS) {
      mostrarAviso(t('pasos.completado'), 'exito');
    }
    navegarA(configuracion.rutaSiguiente);
  });
}
