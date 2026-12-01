// Única puerta de salida hacia la API: todos los fetch del proyecto pasan por aquí.
// Devuelve siempre { status, data } para que las páginas revisen el código HTTP:
//   200/201 ok · 204 sin contenido · 400 errores de validación (data.errores = un mensaje por campo)
//   401 sin sesión · 403 sin permiso · 404 no existe · 0 la API no responde
import { API_URL } from "../config.js";
import { obtenerToken } from "../sesion.js";

export async function pedir(metodo, ruta, cuerpo) {
  const headers = {};
  if (cuerpo !== undefined) headers["Content-Type"] = "application/json";
  const token = obtenerToken();
  if (token) headers.Authorization = `Bearer ${token}`; // las rutas protegidas lo exigen

  try {
    const respuesta = await fetch(`${API_URL}${ruta}`, { method: metodo, headers, body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined });
    let data = {};
    if (respuesta.status !== 204) {
      try { data = await respuesta.json(); } catch { data = {}; }
    }
    return { status: respuesta.status, data };
  } catch {
    return { status: 0, data: { mensaje: "No se pudo conectar con el servidor. ¿Está encendida la API?" } };
  }
}

export const get = (ruta) => pedir("GET", ruta);
export const post = (ruta, cuerpo = {}) => pedir("POST", ruta, cuerpo);
export const put = (ruta, cuerpo) => pedir("PUT", ruta, cuerpo);
export const patch = (ruta, cuerpo) => pedir("PATCH", ruta, cuerpo);
export const eliminar = (ruta) => pedir("DELETE", ruta);
