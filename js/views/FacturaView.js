// Factura imprimible (formato tirilla de 80 mm). La usan Caja y el Historial de ventas.
import { esc, moneda, abrirModal } from "./dom.js";
import { RAIZ } from "../config.js";
import { numeroFactura } from "../models/ComandaModel.js";
import { fechaLarga, horaLocal } from "../models/Fechas.js";

export function htmlFactura(v, negocio) {
  const pct = v.subtotal ? Math.round((v.propina / v.subtotal) * 100) : 0;
  return `<div class="factura" id="factura-impresion">
    <div class="factura-cab"><img class="factura-logo" src="${RAIZ}assets/logo-pequeno.png" alt="" width="56" height="56"><strong class="factura-marca">${esc(negocio.nombre)}</strong>
      ${negocio.nit ? `<span>NIT ${esc(negocio.nit)}</span>` : ""}${negocio.direccion ? `<span>${esc(negocio.direccion)}</span>` : ""}${negocio.telefono ? `<span>Tel. ${esc(negocio.telefono)}</span>` : ""}</div>
    <hr>
    <p class="factura-titulo">FACTURA DE VENTA N.° ${numeroFactura(v.numero)}</p>
    <div class="factura-datos"><span>Fecha: ${fechaLarga(v.fecha)} ${horaLocal(v.fecha)}</span><span>Mesa ${v.mesaNumero}${v.mesero ? ` · Atendió: ${esc(v.mesero)}` : ""}</span><span>Cajero: ${esc(v.cajero ?? "")}</span></div>
    <hr>
    <table class="factura-items"><thead><tr><th>Cant.</th><th>Descripción</th><th>Valor</th></tr></thead>
      <tbody>${v.items.map((i) => `<tr><td>${i.cantidad}</td><td>${esc(i.nombre)}<small>${moneda(i.precio)} c/u</small></td><td>${moneda(i.precio * i.cantidad)}</td></tr>`).join("")}</tbody></table>
    <hr>
    <div class="factura-tot"><span>Subtotal</span><b>${moneda(v.subtotal)}</b></div>
    <div class="factura-tot"><span>Propina voluntaria${pct ? ` (${pct}%)` : ""}</span><b>${moneda(v.propina)}</b></div>
    <div class="factura-tot grande"><span>TOTAL</span><b>${moneda(v.total)}</b></div>
    <hr>
    <div class="factura-tot"><span>Pago</span><b>${esc(v.metodo)}</b></div>
    <div class="factura-tot"><span>Recibido</span><b>${moneda(v.recibido)}</b></div>
    ${v.metodo === "Efectivo" ? `<div class="factura-tot"><span>Cambio</span><b>${moneda(v.cambio)}</b></div>` : ""}
    ${v.referencia ? `<div class="factura-tot"><span>Referencia</span><b>${esc(v.referencia)}</b></div>` : ""}
    ${v.estado === "anulada" ? `<p class="factura-anulada">ANULADA<small>${esc(v.anulacion?.motivo ?? "")}</small></p>` : ""}
    <hr><p class="factura-pie">${esc(negocio.mensaje)}</p>
  </div>`;
}

const htmlCambios = (cambios = []) => cambios.length ? `<div class="alerta-cambios no-imprimir"><strong>Cambios hechos al pedido antes de cobrar</strong><ul>
  ${cambios.map((c) => `<li>${esc(c.detalle)} <small>· ${horaLocal(c.fecha)} · ${esc(c.usuario)}</small><br><small>Motivo: ${esc(c.motivo)}</small></li>`).join("")}</ul></div>` : "";

export function abrirFactura(venta, negocio, { alCerrar } = {}) {
  const fondo = abrirModal(`${htmlFactura(venta, negocio)}${htmlCambios(venta.cambios)}
    <div class="acciones-modal no-imprimir"><button class="btn btn-sec" data-cerrar>Cerrar</button><button class="btn btn-oro" data-imprimir>Imprimir factura</button></div>`);
  fondo.classList.add("overlay-imprimir");
  fondo.querySelector(".modal").classList.add("modal-factura");
  const cerrar = () => { fondo.remove(); alCerrar?.(); };
  fondo.querySelector("[data-cerrar]").onclick = cerrar;
  fondo.querySelector("[data-imprimir]").onclick = () => window.print();
  return fondo;
}
