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
import { navegarA } from '../utilidades/navegacion.js';

const TOTAL_PASOS = 3;

const CONFIGURACION_PASOS = {
  2: {
    seccion: SECCIONES_PERFIL.INFORMACION,
    titulo: 'Tu información',
    explicacion: 'Tu foto, cómo te llamas, de dónde eres y qué idiomas hablas. Solo el nombre es obligatorio.',
    textoBoton: 'Guardar y seguir al paso 3 →',
    rutaSiguiente: 'completar-perfil/3',
  },
  3: {
    seccion: SECCIONES_PERFIL.EXTRA,
    titulo: 'Más información',
    explicacion: 'Todo esto es opcional. Rellena lo que quieras: lo puedes cambiar cuando quieras desde "Editar mi perfil".',
    textoBoton: 'Guardar y terminar ✓',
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
    <div class="indicador-pasos" aria-label="Paso ${pasoActual} de ${TOTAL_PASOS}">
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
        <a href="#/perfil" id="botonVolverPerfil" class="boton-volver" aria-label="Volver al perfil">←</a>
        <h1>${configuracion.titulo}</h1>
      </header>
      ${crearHtmlIndicadorPasos(numeroPaso)}
      <p class="texto-suave">Paso ${numeroPaso} de ${TOTAL_PASOS}. ${configuracion.explicacion}</p>

      ${crearHtmlFormularioPerfil({
        usuario,
        rol: usuario.rol,
        secciones: [configuracion.seccion],
        textoBoton: configuracion.textoBoton,
      })}

      <a href="#/${configuracion.rutaSiguiente}" id="botonSaltarPaso" class="boton boton--secundario boton--ancho">
        Saltar por ahora
      </a>
    </section>`;

  const formulario = contenedor.querySelector('#formularioPerfil');
  activarFormularioPerfil(formulario);
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const perfil = leerDatosFormularioPerfil(formulario, usuario.rol);
    const error = validarPerfil(perfil, usuario.rol);
    if (error) {
      mostrarErrorFormulario(formulario, error);
      return;
    }

    const pasosPerfil = { ...obtenerPasosPerfil(usuario), [configuracion.seccion]: true };
    actualizarUsuario(usuario.id, { ...perfil, pasosPerfil });

    if (numeroPaso === TOTAL_PASOS) {
      mostrarAviso('¡Perfil completado! 🎉', 'exito');
    }
    navegarA(configuracion.rutaSiguiente);
  });
}
