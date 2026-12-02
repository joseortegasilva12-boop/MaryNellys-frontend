// Vistas de index.html. Los dos formularios (ingreso y registro del primer administrador) ya están escritos en el HTML;
// aquí solo se decide cuál se muestra y se pintan los errores. Las demás cuentas las crea el administrador desde Equipo.
import { $ } from "./dom.js";
export { mostrarErroresFormulario, leerFormulario } from "./dom.js";

const ocultarCargando = () => { $("#auth-cargando").hidden = true; $("#auth-aviso").hidden = true; };

export function mostrarLogin() {
  ocultarCargando();
  $("#form-login").hidden = false;
  return $("#form-login");
}

export function mostrarRegistro() {
  ocultarCargando();
  $("#form-registro").hidden = false;
  return $("#form-registro");
}

export function mostrarSinConexion(mensaje) {
  $("#auth-cargando").hidden = true;
  $("#auth-aviso-texto").textContent = mensaje;
  $("#auth-aviso").hidden = false;
  $("#btn-reintentar").onclick = () => location.reload();
}
