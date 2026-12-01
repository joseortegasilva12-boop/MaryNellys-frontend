// Sesión: lo ÚNICO que se guarda en localStorage es el token JWT.
// Los datos del usuario (nombre y rol) se piden a la API con GET /auth/me.
const CLAVE = "mn.token";

export const guardarToken = (token) => localStorage.setItem(CLAVE, token);
export const obtenerToken = () => localStorage.getItem(CLAVE);
export const cerrarSesion = () => localStorage.removeItem(CLAVE);
export const haySesion = () => Boolean(obtenerToken());
