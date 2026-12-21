/* =========================================================
   AVISO FLOTANTE
   mostrarAviso('Perfil guardado', 'exito')
   tipo: 'info' | 'exito' | 'error'
   ========================================================= */

const DURACION_AVISO_MS = 2800;

export function mostrarAviso(texto, tipo = 'info') {
  const contenedorAvisos = document.getElementById('contenedorAvisos');
  const aviso = document.createElement('div');
  aviso.className = `aviso aviso--${tipo}`;
  aviso.textContent = texto;
  contenedorAvisos.append(aviso);

  setTimeout(() => {
    aviso.classList.add('aviso--saliendo');
    setTimeout(() => aviso.remove(), 300);
  }, DURACION_AVISO_MS);
}
