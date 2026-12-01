// Filtros y totales del historial de ventas.
import { dentroDeRango } from "./Fechas.js";
import { numeroFactura, vigentes } from "./ComandaModel.js";

export function filtrarVentas(ventas, { desde = "", hasta = "", metodo = "", estado = "", texto = "" } = {}) {
  const t = texto.trim().toLowerCase();
  return ventas.filter((v) =>
    dentroDeRango(v.fecha, { desde, hasta }) &&
    (!metodo || v.metodo === metodo) &&
    (!estado || (v.estado ?? "pagada") === estado) &&
    (!t || numeroFactura(v.numero).toLowerCase().includes(t) || `mesa ${v.mesaNumero}`.includes(t) || (v.mesero ?? "").toLowerCase().includes(t) || v.items.some((i) => i.nombre.toLowerCase().includes(t))))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export function totalesVentas(lista) {
  const ok = vigentes(lista);
  const total = ok.reduce((s, v) => s + v.total, 0);
  return { facturas: ok.length, total, propinas: ok.reduce((s, v) => s + (v.propina ?? 0), 0), promedio: ok.length ? Math.round(total / ok.length) : 0, anuladas: lista.length - ok.length };
}

const csvCelda = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
export function aCsv(lista) {
  const filas = [["Factura", "Fecha", "Mesa", "Mesero", "Cajero", "Método", "Subtotal", "Propina", "Total", "Estado", "Motivo anulación"],
    ...lista.map((v) => [numeroFactura(v.numero), v.fecha, v.mesaNumero, v.mesero, v.cajero, v.metodo, v.subtotal, v.propina, v.total, v.estado ?? "pagada", v.anulacion?.motivo ?? ""])];
  return "﻿" + filas.map((f) => f.map(csvCelda).join(";")).join("\n");
}
