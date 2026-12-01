// Historial de ventas (admin).
import { $, esc, moneda } from "./dom.js";
import { numeroFactura, METODOS_PAGO } from "../models/ComandaModel.js";
import { fechaHora } from "../models/Fechas.js";
import { listaEventos } from "./CajaView.js";

export function renderizarBase(contenedor, filtro) {
  contenedor.innerHTML = `
    <div class="cabecera-pagina"><div><h1>Historial de ventas</h1><p class="sub">Todas las facturas, con quién atendió, quién cobró y las anulaciones.</p></div>
      <button class="btn btn-sec" data-accion="csv">Descargar CSV</button></div>
    <div class="tarjetas-resumen" id="resumen"></div>
    <div class="card barra-filtros">
      <label class="filtro">Desde<input type="date" id="f-desde" value="${filtro.desde}"></label>
      <label class="filtro">Hasta<input type="date" id="f-hasta" value="${filtro.hasta}"></label>
      <label class="filtro">Pago<select id="f-metodo"><option value="">Todos</option>${METODOS_PAGO.map((m) => `<option>${m}</option>`).join("")}</select></label>
      <label class="filtro">Estado<select id="f-estado"><option value="">Todos</option><option value="pagada">Pagadas</option><option value="anulada">Anuladas</option></select></label>
      <label class="filtro crece">Buscar<input type="search" id="f-texto" placeholder="N.° de factura, mesa, mesero o plato…"></label></div>
    <div class="card tabla-caja"><table class="tabla"><thead><tr><th>N.°</th><th>Fecha</th><th>Mesa</th><th>Atendió / cobró</th><th>Pago</th><th>Total</th><th>Estado</th><th></th></tr></thead>
      <tbody id="tabla-ventas"></tbody></table></div>
    <h2 class="subtitulo">Cancelaciones, cambios y anulaciones <small>(mismo rango de fechas)</small></h2>
    <div class="card pad" id="novedades"></div>`;
}

export function renderizarResumen({ facturas, total, propinas, promedio, anuladas }) {
  $("#resumen").innerHTML = [["Vendido", moneda(total), `${facturas} factura${facturas === 1 ? "" : "s"}`], ["Ticket promedio", moneda(promedio), "por factura"],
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
