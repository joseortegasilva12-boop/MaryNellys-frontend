// Tablero KDS de la cocina: dos columnas (pendiente y lista), semáforo de tiempos y avisos de cambios/cancelaciones.
import { $, esc } from "./dom.js";
import { ESTADO_COMANDA } from "../models/ComandaModel.js";

const ACCION = { pendiente: "Marcar como lista", lista: "Entregada" };

const tarjeta = (c, estado) => c.tipo === "aviso" ? `
      <article class="tiquete aviso">
        <header><strong>Mesa ${c.mesaNumero}</strong><span class="tiempo">AVISO</span></header>
        <p class="aviso-texto">${esc(c.nota)}</p>
        <ul>${c.items.map((i) => `<li>${i.cantidad}× ${esc(i.nombre)}</li>`).join("")}</ul>
        <button class="btn btn-peligro btn-ancho" data-comanda="${c.id}" data-estado="entregada">Entendido</button>
      </article>` : `
      <article class="tiquete ${c.semaforo}">
        <header><strong>Mesa ${c.mesaNumero}</strong><span class="tiempo">${c.minutos} min</span></header>
        <ul>${c.items.map((i) => `<li>${i.cantidad}× ${esc(i.nombre)}</li>`).join("")}</ul>
        ${c.nota ? `<p class="nota">Nota: ${esc(c.nota)}</p>` : ""}
        <button class="btn btn-oro btn-ancho" data-comanda="${c.id}" data-estado="${c.siguiente}">${ACCION[estado]}</button>
      </article>`;

export function renderizar(comandasPorEstado) {
  Object.keys(ESTADO_COMANDA).forEach((estado) => {
    $(`#contador-${estado}`).textContent = comandasPorEstado[estado].length;
    $(`#lista-${estado}`).innerHTML = comandasPorEstado[estado].map((c) => tarjeta(c, estado)).join("") || `<p class="vacio-kds">Sin comandas</p>`;
  });
}
