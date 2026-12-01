// Menú público (solo lectura), organizado por secciones y pensado para celular.
import { $, esc, moneda } from "./dom.js";

export function renderizarFiltros(secciones, activa) {
  $("#chips").innerHTML = [["", "Todo"], ...secciones.map((s) => [s, s])].map(([v, t]) =>
    `<button class="chip ${v === activa ? "activo" : ""}" data-categoria="${esc(v)}">${esc(t)}</button>`).join("");
}

const fila = (p, rutaImagen) => `
  <article class="menu-item ${p.agotado ? "agotado" : ""}">
    <img data-plato src="${esc(rutaImagen(p.imagen))}" alt="" loading="lazy">
    <div class="menu-info"><h3>${esc(p.nombre)}</h3>${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ""}
      ${p.etiquetas?.length ? `<div class="etiquetas">${p.etiquetas.map((e) => `<span class="etiqueta">${esc(e)}</span>`).join("")}</div>` : ""}</div>
    <div>${p.agotado ? `<span class="insignia agotado">Agotado hoy</span>` : `<span class="menu-precio">${moneda(p.precio)}</span>`}</div>
  </article>`;

// secciones: [{ titulo, items }]
export function renderizarMenu(secciones, rutaImagen) {
  $("#menu-lista").innerHTML = secciones.length ? secciones.map((s) => `
    <section class="menu-seccion"><h2>${esc(s.titulo)}</h2>${s.items.map((p) => fila(p, rutaImagen)).join("")}</section>`).join("")
    : `<p class="vacio">No encontramos nada con ese filtro. Prueba con otra palabra.</p>`;
}

export const mostrarNombre = (nombre) => { $("#menu-nombre").textContent = nombre; document.title = `Menú · ${nombre}`; };
export const mostrarError = (mensaje) => { $("#menu-lista").innerHTML = `<p class="vacio">${esc(mensaje)}</p>`; };
