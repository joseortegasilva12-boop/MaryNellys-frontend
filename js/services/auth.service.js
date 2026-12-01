// Registro e inicio de sesión. Las cuentas nuevas solo las crea el administrador (el primero se registra desde la página de ingreso).
import { get, post } from "./api.js";

// GET /auth/estado → { hayUsuarios }: si no hay ninguno, la página ofrece crear al administrador.
export const estado = () => get("/auth/estado");

// POST /auth/register
export const registrar = (datos) => post("/auth/register", datos);

// POST /auth/login → { token, usuario }
export const login = ({ email, password }) => post("/auth/login", { email: email.trim(), password });

// GET /auth/me → { usuario } con el rol ACTUAL (la API lo lee de la base de datos)
export const yo = () => get("/auth/me");
