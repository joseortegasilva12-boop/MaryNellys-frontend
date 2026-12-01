// Equipo: personas y cuentas de acceso. Solo el administrador.
import { get, post, put } from "./api.js";

export const listar = () => get("/equipo");
export const crear = ({ nombre, cargo, acceso }) => post("/equipo", { nombre, cargo, acceso: acceso ?? null });
export const actualizar = (id, { nombre, cargo, activo, acceso }) => put(`/equipo/${id}`, { nombre, cargo, activo, acceso: acceso ?? null });
