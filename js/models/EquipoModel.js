// Validación del formulario de integrantes del equipo y sus accesos.
import { ROLES } from "./AuthModel.js";

export function validarEmpleado({ nombre, cargo }) {
  const errores = {};
  if (nombre.trim().length < 3) errores.nombre = "El nombre debe tener al menos 3 caracteres.";
  if (cargo.trim().length < 3) errores.cargo = "Escribe el cargo.";
  return errores;
}

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validarAcceso({ email, password, rol }, { exigirPassword = true } = {}) {
  const errores = {};
  if (!REGEX_EMAIL.test((email ?? "").trim())) errores.email = "El correo no tiene un formato válido.";
  if (exigirPassword && (password ?? "").length < 6) errores.password = "La contraseña debe tener al menos 6 caracteres.";
  if (!exigirPassword && password && password.length < 6) errores.password = "La contraseña debe tener al menos 6 caracteres.";
  if (!ROLES.includes(rol)) errores.rol = "Elige un rol.";
  return errores;
}
