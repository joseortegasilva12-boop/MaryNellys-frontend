// Los 6 endpoints REST de platos:
// GET /platos · GET /platos/:id · POST /platos · PUT /platos/:id · PATCH /platos/:id · DELETE /platos/:id
import { get, post, put, patch, eliminar } from "./api.js";

export const listar = () => get("/platos");                     // pública: la carta digital no necesita token
export const obtener = (id) => get(`/platos/${id}`);
export const crear = (cuerpo) => post("/platos", cuerpo);       // 201
export const reemplazar = (id, cuerpo) => put(`/platos/${id}`, cuerpo);   // PUT: el plato completo
export const parchar = (id, parcial) => patch(`/platos/${id}`, parcial);  // PATCH: solo algunos campos
export const eliminarPlato = (id) => eliminar(`/platos/${id}`); // 204
export { eliminarPlato as eliminar };
