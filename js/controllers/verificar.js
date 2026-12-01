// Revisa la respuesta de un service. Si la sesión venció (401), vuelve al ingreso.
import { cerrarSesion } from "../sesion.js";
import { RAIZ } from "../config.js";
import { toast } from "../views/dom.js";

export function verificar(respuesta) {
  if (respuesta.status === 401) {
    cerrarSesion();
    location.replace(`${RAIZ}index.html`);
    return false;
  }
  if (respuesta.status >= 400 || respuesta.status === 0) {
    toast(respuesta.data.mensaje ?? "No se pudo completar la acción.", "error");
    return false;
  }
  return true;
}
