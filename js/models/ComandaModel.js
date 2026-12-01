// Cálculos del restaurante: totales, propina, pedidos, pendientes de cocina, tiempos y validación de pagos.
import { fechaLocal } from "./Fechas.js";

export const PORCENTAJE_PROPINA = 10;
export const METODOS_PAGO = ["Efectivo", "Nequi", "Tarjeta"];

export const ESTADO_MESA = { libre: "Libre", ocupada: "Ocupada", por_cobrar: "Por cobrar" };
export const ESTADO_COMANDA = { pendiente: "Pendiente", lista: "Lista" };
export const SIGUIENTE_ESTADO = { pendiente: "lista", lista: "entregada" };

export const MOTIVOS_PEDIDO = ["El cliente se arrepintió", "Error al tomar el pedido", "Se demoró mucho", "Plato agotado", "Cambio de mesa", "Otro"];
export const MOTIVOS_FACTURA = ["Error de digitación", "Cobro duplicado", "Pedido devuelto por el cliente", "Método de pago equivocado", "Otro"];

export const claveItem = (tipo, refId) => `${tipo}:${refId}`;
export const subtotal = (items) => items.reduce((suma, i) => suma + i.precio * i.cantidad, 0);
export const propina = (sub, aplica, porcentaje = PORCENTAJE_PROPINA) => (aplica ? Math.round((sub * porcentaje) / 100) : 0);
export const total = (sub, aplicaPropina, porcentaje) => sub + propina(sub, aplicaPropina, porcentaje);
export const cambio = (recibido, totalAPagar) => Math.max(0, Number(recibido) - totalAPagar);

// Lo que el mesero aún no manda a cocina.
export const pendientes = (items) =>
  items.filter((i) => i.cantidad > i.enviados).map((i) => ({ ...i, nuevos: i.cantidad - i.enviados }));

// producto = { tipo: "plato" | "insumo", refId, nombre, precio }
export function agregarItem(items, producto) {
  const clave = claveItem(producto.tipo, producto.refId);
  const existente = items.find((i) => i.clave === clave);
  if (existente) return items.map((i) => (i === existente ? { ...i, cantidad: i.cantidad + 1 } : i));
  return [...items, { clave, tipo: producto.tipo, refId: producto.refId, nombre: producto.nombre, precio: producto.precio, cantidad: 1, enviados: 0 }];
}

// Lo ya enviado a cocina solo se baja con «Quitar» (que pide motivo y avisa a cocina).
export function cambiarCantidad(items, clave, delta) {
  return items
    .map((i) => (i.clave === clave && i.cantidad + delta >= i.enviados ? { ...i, cantidad: i.cantidad + delta } : i))
    .filter((i) => i.cantidad > 0);
}

// Quita una unidad ya enviada. La cocina recibe un aviso aparte.
export function quitarEnviado(items, clave) {
  return items
    .map((i) => (i.clave === clave && i.enviados > 0 ? { ...i, cantidad: i.cantidad - 1, enviados: i.enviados - 1 } : i))
    .filter((i) => i.cantidad > 0);
}

export const marcarEnviados = (items) => items.map((i) => ({ ...i, enviados: i.cantidad }));

export const minutosEspera = (creadaEn, ahora = Date.now()) => Math.max(0, Math.floor((ahora - creadaEn) / 60000));

// Semáforo de la cocina: verde hasta 10 min, ámbar hasta 20, rojo después.
export function semaforo(minutos) {
  if (minutos < 10) return "verde";
  if (minutos < 20) return "ambar";
  return "rojo";
}

export const vigentes = (ventas) => ventas.filter((v) => v.estado !== "anulada");

export function resumenVentas(ventas, hoy = fechaLocal()) {
  const deHoy = vigentes(ventas).filter((v) => fechaLocal(v.fecha) === hoy);
  return { cantidad: deHoy.length, total: deHoy.reduce((s, v) => s + v.total, 0) };
}

export const numeroFactura = (n) => `F-${String(n).padStart(4, "0")}`;

// Efectivo: debe alcanzar. Nequi/Tarjeta: debe ser el valor exacto de la cuenta.
export function validarPago({ metodo, recibido }, totalAPagar) {
  const errores = {};
  const valor = Number(recibido);
  if (recibido === "" || recibido == null || Number.isNaN(valor)) errores.recibido = "Escribe el valor que pagó el cliente.";
  else if (metodo === "Efectivo" && valor < totalAPagar) errores.recibido = "El valor recibido no alcanza para pagar el total.";
  else if (metodo !== "Efectivo" && valor !== totalAPagar) errores.recibido = `Con ${metodo} el valor debe ser igual al total de la cuenta.`;
  return errores;
}

export function validarMotivo(texto) {
  const t = (texto ?? "").trim();
  return t.length >= 5 ? "" : "Escribe el motivo (mínimo 5 caracteres) para dejar constancia.";
}

export const resumenCambios = (cambios = []) => cambios.map((c) => ({ ...c }));
