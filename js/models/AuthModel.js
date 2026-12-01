// Permisos por rol y validación del formulario de acceso.
export const ROLES = ["admin", "mesero", "cocina", "caja"];

export const ETIQUETA_ROL = { admin: "Administrador", mesero: "Mesero", cocina: "Cocina", caja: "Caja" };

export const SECCIONES = {
  platos: "Platos",
  mesas: "Mesas",
  cocina: "Cocina",
  caja: "Caja",
  ventas: "Historial de ventas",
  inventario: "Inventario",
  equipo: "Equipo",
  negocio: "Negocio y menú QR",
};

// Qué secciones del panel puede abrir cada rol.
const PERMISOS = {
  admin: ["platos", "mesas", "cocina", "caja", "ventas", "inventario", "equipo", "negocio"],
  mesero: ["mesas"],
  cocina: ["cocina"],
  caja: ["caja"],
};

export const seccionesDe = (rol) => PERMISOS[rol] ?? [];
export const puedeAcceder = (rol, seccion) => seccionesDe(rol).includes(seccion);
// Archivo de cada sección dentro de html/
export const PAGINAS = { platos: "platos", mesas: "mesas", cocina: "cocina", caja: "caja", ventas: "historial-ventas", inventario: "inventario", equipo: "usuarios", negocio: "negocio" };
export const paginaDe = (seccion) => `${PAGINAS[seccion]}.html`;
export const seccionDePagina = (pagina) => Object.keys(PAGINAS).find((k) => PAGINAS[k] === pagina) ?? null;

export const seccionInicial = (rol) => seccionesDe(rol)[0] ?? null;

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validarLogin({ email, password }) {
  const errores = {};
  if (!email.trim()) errores.email = "Escribe tu correo.";
  else if (!REGEX_EMAIL.test(email.trim())) errores.email = "El correo no tiene un formato válido.";
  if (!password) errores.password = "Escribe tu contraseña.";
  return errores;
}

export function validarRegistro({ nombre, email, password, confirmar }) {
  const errores = validarLogin({ email, password });
  if (!nombre.trim() || nombre.trim().length < 3) errores.nombre = "El nombre debe tener al menos 3 caracteres.";
  if (!errores.password && password.length < 6) errores.password = "La contraseña debe tener al menos 6 caracteres.";
  if (confirmar !== password) errores.confirmar = "Las contraseñas no coinciden.";
  return errores;
}
