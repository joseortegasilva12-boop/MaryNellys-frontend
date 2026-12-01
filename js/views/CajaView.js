// Cuentas por mesa, propina, pago (efectivo, Nequi, tarjeta), facturas del día y novedades.
import { $, esc, moneda } from "./dom.js";
import { METODOS_PAGO, numeroFactura } from "../models/ComandaModel.js";
import { horaLocal, fechaHora } from "../models/Fechas.js";
export { mostrarErroresFormulario, limpiarErrores } from "./dom.js";

export function renderizarBase(contenedor) {
  contenedor.innerHTML = `
    <div class="cabecera-pagina"><div><h1>Caja</h1><p class="sub">Revisa la cuenta, cobra e imprime la factura.</p></div>
      <div class="resumen-dia" id="resumen-dia"></div></div>
    <h2 class="subtitulo">Mesas por cobrar</h2>
    <div class="mapa-mesas chico" id="mesas-cobrar"></div>
    <div class="caja-grid"><div id="cuenta"></div><div id="pago"></div></div>
    <h2 class="subtitulo">Facturas de hoy</h2>
    <div class="card tabla-caja"><table class="tabla"><thead><tr><th>N.°</th><th>Hora</th><th>Mesa</th><th>Pago</th><th>Total</th><th>Estado</th><th></th></tr></thead>
      <tbody id="facturas-hoy"></tbody></table></div>
    <h2 class="subtitulo">Novedades de hoy <small>(cancelaciones, cambios y anulaciones)</small></h2>
    <div class="card pad" id="novedades"></div>`;
}

export const renderizarResumenDia = ({ cantidad, total }) => {
  $("#resumen-dia").innerHTML = `<span>Ventas de hoy</span><strong>${moneda(total)}</strong><small>${cantidad} factura${cantidad === 1 ? "" : "s"}</small>`;
};

export function renderizarMesas(mesas, seleccionada) {
  $("#mesas-cobrar").innerHTML = mesas.length ? mesas.map((m) => `
    <button class="mesa por_cobrar ${m.id === seleccionada ? "sel" : ""}" data-mesa="${m.id}">
      <span class="mesa-num">${m.numero}</span><span class="mesa-puestos">Mesa ${m.numero}</span>
      <span class="insignia por_cobrar">${moneda(m.subtotal)}</span>${m.cambios?.length ? `<span class="insignia con-cambios">${m.cambios.length} cambio${m.cambios.length > 1 ? "s" : ""}</span>` : ""}</button>`).join("")
    : `<p class="vacio">No hay mesas con cuenta pedida. El mesero las envía con «Pedir cuenta».</p>`;
}

const bloqueCambios = (cambios = []) => cambios.length ? `<div class="alerta-cambios" role="alert"><strong>⚠ El mesero hizo cambios en este pedido</strong><ul>
  ${cambios.map((c) => `<li>${esc(c.detalle)} <small>· ${horaLocal(c.fecha)} · ${esc(c.usuario)}</small><br><small>Motivo: ${esc(c.motivo)}</small></li>`).join("")}</ul></div>` : "";

export function renderizarCuenta({ mesa, subtotal, propina, total, aplicaPropina, metodo, recibido, referencia, porcentaje }) {
  if (!mesa) {
    $("#cuenta").innerHTML = `<div class="card pad"><p class="sub">Selecciona una mesa para ver su cuenta.</p></div>`;
    $("#pago").innerHTML = "";
    return;
  }
  const esEfectivo = metodo === "Efectivo";
  $("#cuenta").innerHTML = `${bloqueCambios(mesa.cambios)}<div class="ticket grande"><h3>Cuenta · Mesa ${mesa.numero}</h3>
    <ul>${mesa.items.map((i) => `<li class="linea"><span>${i.cantidad}× ${esc(i.nombre)}</span><b>${moneda(i.precio * i.cantidad)}</b></li>`).join("")}</ul>
    <div class="linea"><span>Subtotal</span><b>${moneda(subtotal)}</b></div>
    <div class="linea"><label class="interruptor texto"><input type="checkbox" id="propina" ${aplicaPropina ? "checked" : ""}><span></span> Propina voluntaria (${porcentaje}%)</label><b>${moneda(propina)}</b></div>
    <div class="linea total"><span>Total a pagar</span><b>${moneda(total)}</b></div></div>`;
  $("#pago").innerHTML = `<form class="card pad" id="form-pago" novalidate><h3>Método de pago</h3>
    <div class="metodos">${METODOS_PAGO.map((m) => `<button type="button" class="metodo ${m === metodo ? "activo" : ""}" data-metodo="${m}">${m}</button>`).join("")}</div>
    <div class="campo"><label for="f-recibido">${esEfectivo ? "Valor recibido" : `Valor pagado con ${esc(metodo)}`}</label>
      <input id="f-recibido" name="recibido" type="number" min="0" inputmode="numeric" placeholder="$ ${esEfectivo ? "100.000" : total}" value="${esc(recibido)}">
      <span class="error-campo" data-error-for="recibido"></span></div>
    ${esEfectivo ? `<div class="linea"><span>Cambio a devolver</span><b id="cambio">$0</b></div>`
      : `<div class="campo"><label for="f-referencia">Referencia o n.° de aprobación <small>(opcional)</small></label><input id="f-referencia" name="referencia" value="${esc(referencia)}" maxlength="30"></div>`}
    <p class="alerta" data-error-general hidden></p>
    <button class="btn btn-oro btn-ancho" type="submit">Cobrar e imprimir factura</button>
    <div class="fila-2 acciones-cuenta"><button type="button" class="btn btn-sec" data-accion="devolver">Devolver al mesero…</button>
      <button type="button" class="btn btn-peligro-sec" data-accion="cancelar-cuenta">Cancelar cuenta…</button></div></form>`;
}

export const mostrarCambio = (valor) => { const el = $("#cambio"); if (el) el.textContent = moneda(valor); };

export function renderizarFacturas(ventas) {
  $("#facturas-hoy").innerHTML = ventas.length ? ventas.map((v) => `
    <tr class="${v.estado === "anulada" ? "fila-anulada" : ""}">
      <td data-l="N.°"><strong>${numeroFactura(v.numero)}</strong></td><td data-l="Hora">${horaLocal(v.fecha)}</td><td data-l="Mesa">Mesa ${v.mesaNumero}</td>
      <td data-l="Pago">${esc(v.metodo)}</td><td data-l="Total">${moneda(v.total)}</td>
      <td data-l="Estado">${v.estado === "anulada" ? `<span class="insignia anulada">Anulada</span><br><small>${esc(v.anulacion?.motivo ?? "")}</small>` : `<span class="insignia libre">Pagada</span>`}</td>
      <td class="acciones"><button data-factura="${v.id}">Ver / imprimir</button>${v.estado === "anulada" ? "" : `<button class="peligro" data-anular="${v.id}">Anular…</button>`}</td></tr>`).join("")
    : `<tr><td colspan="7" class="vacio">Aún no hay facturas hoy.</td></tr>`;
}

export const ETIQUETA_EVENTO = {
  pedido_cancelado: "Pedido cancelado", item_quitado: "Plato quitado", cuenta_cancelada: "Cuenta cancelada",
  cuenta_reabierta: "Cuenta devuelta al mesero", factura_anulada: "Factura anulada",
};

export function listaEventos(eventos) {
  return eventos.length ? `<ul class="novedades">${eventos.map((e) => `<li><span class="insignia ${e.tipo === "factura_anulada" || e.tipo.includes("cancelad") ? "anulada" : "por_cobrar"}">${ETIQUETA_EVENTO[e.tipo] ?? e.tipo}</span>
    <div><strong>${e.mesaNumero ? `Mesa ${e.mesaNumero} · ` : ""}${esc(e.detalle)}</strong><br><small>${fechaHora(e.fecha)} · ${esc(e.usuario)} (${esc(e.rol)}) · ${moneda(e.monto)}</small><br><small><b>Motivo:</b> ${esc(e.motivo)}</small></div></li>`).join("")}</ul>`
    : `<p class="sub">Sin novedades. Todo en orden.</p>`;
}

export const renderizarNovedades = (eventos) => { $("#novedades").innerHTML = listaEventos(eventos); };
