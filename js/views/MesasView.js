// Mapa de mesas y modal de pedido del mesero.
import { $, esc, moneda, abrirModal } from "./dom.js";
import { horaLocal } from "../models/Fechas.js";
import { ESTADO_MESA } from "../models/ComandaModel.js";

export function renderizarMapa(contenedor, mesas, puedeAdministrar) {
  contenedor.innerHTML = `
    <div class="cabecera-pagina"><div><h1>Mesas del salón</h1><p class="sub">Toca una mesa para abrirla o tomar su pedido.</p></div>
      ${puedeAdministrar ? `<button class="btn btn-oro" data-accion="nueva-mesa">+ Nueva mesa</button>` : ""}</div>
    <div class="mapa-mesas">${mesas.length ? mesas.map((m) => `
      <button class="mesa ${m.estado}" data-mesa="${m.id}">
        <span class="mesa-num">${m.numero}</span><span class="mesa-puestos">${m.puestos} puestos</span>
        <span class="insignia ${m.estado}">${ESTADO_MESA[m.estado]}</span></button>`).join("")
      : `<p class="vacio">Aún no hay mesas. Usa «Nueva mesa» para crear la primera.</p>`}</div>`;
}

export function abrirFormularioMesa() {
  const fondo = abrirModal(`<h2>Nueva mesa</h2>
    <form id="form-mesa" novalidate>
      <div class="fila-2">
        <div class="campo"><label for="f-numero">Número</label><input id="f-numero" name="numero" type="number" min="1"><span class="error-campo" data-error-for="numero"></span></div>
        <div class="campo"><label for="f-puestos">Puestos</label><input id="f-puestos" name="puestos" type="number" min="1" max="20" value="4"><span class="error-campo" data-error-for="puestos"></span></div>
      </div><p class="alerta" data-error-general hidden></p>
      <div class="acciones-modal"><button type="button" class="btn btn-sec" data-cerrar>Cancelar</button><button class="btn btn-oro">Crear mesa</button></div></form>`);
  fondo.querySelector("[data-cerrar]").onclick = () => fondo.remove();
  return fondo;
}

// Vuelve a dibujar el interior del modal cada vez que cambia el pedido.
export function abrirPedido() {
  return abrirModal(`<div id="pedido"></div>`);
}

const filaCatalogo = (c) => `<li class="linea"><span>${esc(c.nombre)} <small>${moneda(c.precio)}${c.tipo === "insumo" ? " · extra" : ""}</small></span>
  ${c.agotado ? `<span class="insignia agotado">Agotado</span>` : `<button class="btn btn-oro btn-chico" data-agregar="${esc(c.tipo)}:${c.refId}">+ Agregar</button>`}</li>`;

// Solo repinta la lista del buscador (así el cuadro de texto no pierde el foco al escribir).
export function renderizarCatalogo(fondo, lista) {
  fondo.querySelector("#lista-catalogo").innerHTML = lista.length ? lista.map(filaCatalogo).join("")
    : `<li class="sub">No encontramos nada con ese filtro. Prueba con otra palabra (también busca por ingredientes).</li>`;
}

const bloqueCambios = (cambios = []) => cambios.length ? `<div class="cambios"><h3>Cambios en este pedido</h3><ul>
  ${cambios.map((c) => `<li><b>${esc(c.detalle)}</b> <small>${horaLocal(c.fecha)} · ${esc(c.usuario)}</small><br><small>Motivo: ${esc(c.motivo)}</small></li>`).join("")}</ul></div>` : "";

export function renderizarPedido(fondo, { mesa, catalogo, categorias, categoria, texto, resumen, puedeAdministrar }) {
  const cuerpo = fondo.querySelector("#pedido");
  const cabecera = `<div class="pedido-cab"><h2>Mesa ${mesa.numero}</h2><span class="insignia ${mesa.estado}">${ESTADO_MESA[mesa.estado]}</span>
    <button class="cerrar" data-accion="cerrar" aria-label="Cerrar">×</button></div>`;

  if (mesa.estado === "libre") {
    cuerpo.innerHTML = `${cabecera}<p class="sub">Mesa libre de ${mesa.puestos} puestos. Ábrela para tomar el pedido.</p>
      <div class="acciones-modal">${puedeAdministrar ? `<button class="btn btn-peligro" data-accion="eliminar-mesa">Eliminar mesa</button>` : ""}
      <button class="btn btn-oro" data-accion="abrir-mesa">Abrir mesa</button></div>`;
    return;
  }
  const editable = mesa.estado === "ocupada";
  const lineas = mesa.items.map((i) => `<li class="linea"><span>${i.cantidad}× ${esc(i.nombre)}${i.enviados ? ` <small>(${i.enviados} en cocina)</small>` : ""}</span>
    <span class="linea-der">${editable ? `<button class="cant" data-menos="${esc(i.clave)}" ${i.cantidad <= i.enviados ? "disabled" : ""} aria-label="Quitar uno">−</button>
    <button class="cant" data-mas="${esc(i.clave)}" aria-label="Agregar uno">+</button>` : ""}<b>${moneda(i.precio * i.cantidad)}</b></span>
    ${editable && i.enviados ? `<button class="enlace-peligro" data-quitar="${esc(i.clave)}">Quitar 1 que ya está en cocina…</button>` : ""}</li>`).join("");
  const ticket = `<div class="ticket"><h3>Pedido actual</h3>
    <ul>${lineas || `<li class="sub">Aún no hay nada. Busca un plato y toca «Agregar».</li>`}</ul>
    <div class="linea total"><span>Total</span><b>${moneda(resumen.subtotal)}</b></div></div>${bloqueCambios(mesa.cambios)}`;

  if (!editable) {
    cuerpo.innerHTML = `${cabecera}<p class="sub">Cuenta pedida: esperando el cobro en caja.</p>${ticket}
      <div class="acciones-modal columna"><button class="btn btn-sec" data-accion="reabrir">Devolver el pedido para cambiarlo…</button>
      <button class="btn btn-peligro-sec" data-accion="cancelar">Cancelar el pedido…</button></div>`;
    return;
  }
  cuerpo.innerHTML = `${cabecera}
    <div class="campo buscador"><label for="buscar-pedido">Buscar plato o insumo</label>
      <input type="search" id="buscar-pedido" placeholder="Ej. bandeja, gaseosa, queso, huevo…" value="${esc(texto)}" autocomplete="off"></div>
    <div class="chips">${["", ...categorias].map((c) => `<button class="chip ${c === categoria ? "activo" : ""}" data-cat="${esc(c)}">${c || "Todo"}</button>`).join("")}</div>
    <ul class="lista-platos" id="lista-catalogo">${catalogo.length ? catalogo.map(filaCatalogo).join("") : `<li class="sub">No encontramos nada con ese filtro.</li>`}</ul>
    ${ticket}
    <div class="campo"><label for="nota">Notas para cocina</label><textarea id="nota" rows="2" placeholder="Ej. Sin cebolla, término medio…">${esc(mesa.nota)}</textarea></div>
    <div class="acciones-modal columna">
      <button class="btn btn-oro" data-accion="enviar" ${resumen.pendientes ? "" : "disabled"}>Enviar a cocina${resumen.pendientes ? ` (${resumen.pendientes})` : ""}</button>
      <button class="btn btn-sec" data-accion="cuenta" ${mesa.items.length ? "" : "disabled"}>Pedir cuenta</button>
      ${mesa.items.length ? `<button class="btn btn-peligro-sec" data-accion="cancelar">Cancelar el pedido…</button>` : `<button class="btn btn-sec" data-accion="cerrar-mesa">Cerrar mesa sin pedido</button>`}</div>`;
}

export const leerNota = (fondo) => $("#nota", fondo)?.value ?? "";
