// Historial de ventas (admin).
import { $, esc, moneda } from "./dom.js";
import { numeroFactura, METODOS_PAGO } from "../models/ComandaModel.js";
import { fechaHora } from "../models/Fechas.js";
import { listaEventos } from "./CajaView.js";

export function renderizarResumen({ facturas, total, propinas, promedio, anuladas }) {
  $("#resumen").innerHTML = [["Vendido", moneda(total), `${facturas} factura${facturas === 1 ? "" : "s"}`],
    ["Propinas", moneda(propinas), "incluidas en el total"], ["Anuladas", String(anuladas), "no suman al total"]]
    .map(([t, v, s]) => `<div class="tarjeta-dato"><span>${t}</span><strong>${v}</strong><small>${s}</small></div>`).join("");
}

export function renderizarTabla(ventas) {
  $("#tabla-ventas").innerHTML = ventas.length ? ventas.map((v) => `
    <tr class="${v.estado === "anulada" ? "fila-anulada" : ""}">
      <td data-l="N.°"><strong>${numeroFactura(v.numero)}</strong></td><td data-l="Fecha">${fechaHora(v.fecha)}</td><td data-l="Mesa">Mesa ${v.mesaNumero}</td>
      <td data-l="Atendió / cobró">${esc(v.mesero || "—")}<br><small>Caja: ${esc(v.cajero ?? "—")}</small></td>
      <td data-l="Pago">${esc(v.metodo)}</td><td data-l="Total">${moneda(v.total)}${v.cambios?.length ? `<br><small class="aviso-cambios">${v.cambios.length} cambio(s) en el pedido</small>` : ""}</td>
      <td data-l="Estado">${v.estado === "anulada" ? `<span class="insignia anulada">Anulada</span><br><small>${esc(v.anulacion?.motivo ?? "")}<br>por ${esc(v.anulacion?.usuario ?? "")}</small>` : `<span class="insignia libre">Pagada</span>`}</td>
      <td class="acciones"><button data-factura="${v.id}">Ver / imprimir</button>${v.estado === "anulada" ? "" : `<button class="peligro" data-anular="${v.id}">Anular…</button>`}</td></tr>`).join("")
    : `<tr><td colspan="8" class="vacio">No hay ventas con esos filtros.</td></tr>`;
}

export const renderizarNovedades = (eventos) => { $("#novedades").innerHTML = listaEventos(eventos); };
