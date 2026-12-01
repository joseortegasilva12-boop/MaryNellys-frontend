// Salón y caja: mesas, pedidos, comandas de cocina, cobros, anulaciones y bitácora de novedades.
import { get, post, put, patch, eliminar } from "./api.js";

// ---------- Mesas ----------
export const listarMesas = () => get("/mesas");
export const crearMesa = ({ numero, puestos }) => post("/mesas", { numero: Number(numero), puestos: Number(puestos) });
export const eliminarMesa = (id) => eliminar(`/mesas/${id}`);
export const cambiarEstadoMesa = (id, estado) => patch(`/mesas/${id}/estado`, { estado });
export const guardarPedido = (id, { items, nota }) => put(`/mesas/${id}/pedido`, { items, nota });
export const reabrirPedido = (id, { motivo }) => post(`/mesas/${id}/reabrir`, { motivo });
export const quitarEnviado = (id, { clave, motivo }) => post(`/mesas/${id}/quitar`, { clave, motivo });
export const cancelarPedido = (id, { motivo }) => post(`/mesas/${id}/cancelar`, { motivo });

// ---------- Comandas (cocina) ----------
export const listarComandas = () => get("/comandas");
export const crearComanda = ({ mesaId, mesaNumero, items, nota }) => post("/comandas", { mesaId, mesaNumero, items, nota });
export const cambiarEstadoComanda = (id, estado) => patch(`/comandas/${id}`, { estado });

// ---------- Caja ----------
export const cobrar = (mesaId, { metodo, propina, total, recibido, referencia = "" }) => post(`/mesas/${mesaId}/cobro`, { metodo, propina, total, recibido: Number(recibido), referencia });
export const anularVenta = (id, { motivo }) => post(`/ventas/${id}/anular`, { motivo });
export const listarVentas = () => get("/ventas");
export const listarEventos = () => get("/eventos");
