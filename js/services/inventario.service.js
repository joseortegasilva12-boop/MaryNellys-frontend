// Inventario de insumos y sus movimientos.
import { get, post, put } from "./api.js";

export const listarVendibles = () => get("/insumos/vendibles"); // pública: bebidas y extras para el menú QR
export const listar = () => get("/insumos");
export const listarMovimientos = () => get("/insumos/movimientos");
export const crear = (cuerpo) => post("/insumos", cuerpo);
export const actualizar = (id, cuerpo) => put(`/insumos/${id}`, cuerpo);
export const registrarEntrada = (id, { cantidad, costoTotal = 0 }) => post(`/insumos/${id}/entradas`, { cantidad, costoTotal });
export const ajustar = (id, { conteo, motivo }) => post(`/insumos/${id}/ajustes`, { conteo, motivo });
