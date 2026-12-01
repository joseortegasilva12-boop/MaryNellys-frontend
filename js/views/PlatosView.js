// Catálogo y formulario del CRUD de platos (rol admin).
import { $, esc, moneda, abrirModal, campo } from "./dom.js";
import { CATEGORIAS } from "../models/PlatoModel.js";
export { mostrarErroresFormulario, leerFormulario } from "./dom.js";

export function renderizarBase(contenedor) {
  contenedor.innerHTML = `
    <div class="cabecera-pagina"><div><h1>Gestión de platos</h1><p class="sub">Crea, edita y activa los platos que ve el cliente en la carta.</p></div>
      <button class="btn btn-oro" data-accion="nuevo">+ Nuevo plato</button></div>
    <div class="card barra-filtros">
      <input type="search" id="buscar" placeholder="Buscar por nombre, descripción o etiqueta…" aria-label="Buscar platos">
      <select id="filtro-cat" aria-label="Filtrar por categoría"><option value="">Todas las categorías</option>
        ${CATEGORIAS.map((c) => `<option>${c}</option>`).join("")}</select></div>
    <div class="card tabla-caja"><table class="tabla"><thead><tr><th>Plato</th><th>Categoría</th><th>Precio</th><th>Disponible</th><th></th></tr></thead>
      <tbody id="tabla-platos"></tbody></table></div>`;
}

export function renderizarTabla(platos, rutaImagen) {
  $("#tabla-platos").innerHTML = platos.length ? platos.map((p) => `
    <tr>
      <td data-l="Plato"><div class="celda-plato"><img data-plato class="miniatura" src="${esc(rutaImagen(p.imagen))}" alt="">
        <div><strong>${esc(p.nombre)}</strong><small>${esc(p.etiquetas.join(" · "))}</small></div></div></td>
      <td data-l="Categoría">${esc(p.categoria)}</td>
      <td data-l="Precio">${moneda(p.precio)}</td>
      <td data-l="Disponible"><label class="interruptor"><input type="checkbox" data-accion="disponible" data-id="${p.id}" ${p.disponible ? "checked" : ""} aria-label="Disponible: ${esc(p.nombre)}"><span></span></label></td>
      <td class="acciones"><button data-accion="editar" data-id="${p.id}">Editar</button><button class="peligro" data-accion="eliminar" data-id="${p.id}">Eliminar</button></td>
    </tr>`).join("")
    : `<tr><td colspan="5" class="vacio">No hay platos que coincidan. Usa «Nuevo plato» para crear uno.</td></tr>`;
}

export function abrirFormulario(plato, rutaImagen, insumos = []) {
  const p = plato ?? { nombre: "", descripcion: "", categoria: "", precio: "", etiquetas: [], disponible: true, imagen: "" };
  const fondo = abrirModal(`
    <h2>${plato ? "Editar plato" : "Nuevo plato"}</h2>
    <form id="form-plato" novalidate>
      ${campo("nombre", "Nombre", `<input id="f-nombre" name="nombre" value="${esc(p.nombre)}">`)}
      ${campo("descripcion", "Descripción", `<textarea id="f-descripcion" name="descripcion" rows="3">${esc(p.descripcion)}</textarea>`)}
      <div class="fila-2">
        ${campo("categoria", "Categoría", `<select id="f-categoria" name="categoria"><option value="">Elige…</option>
          ${CATEGORIAS.map((c) => `<option ${c === p.categoria ? "selected" : ""}>${c}</option>`).join("")}</select>`)}
        ${campo("precio", "Precio (COP)", `<input id="f-precio" name="precio" type="number" min="0" step="100" value="${esc(p.precio)}">`)}
      </div>
      ${campo("etiquetas", "Etiquetas (separadas por coma)", `<input id="f-etiquetas" name="etiquetas" value="${esc(p.etiquetas.join(", "))}" placeholder="Tradicional, Picante">`)}
      <div class="campo"><label for="f-foto">Fotografía</label>
        <div class="foto-fila"><img data-plato id="vista-previa" class="miniatura grande" src="${esc(rutaImagen(p.imagen))}" alt="Vista previa">
          <input id="f-foto" type="file" accept="image/*"></div>
        <span class="error-campo" data-error-for="imagen"></span></div>
      <div class="campo"><label>Insumos que gasta una porción <small>(se descuentan del inventario al cobrar; también sirven para buscar el plato por ingrediente)</small></label>
        <div id="receta-filas"></div><button type="button" class="btn btn-sec btn-chico" data-accion="add-insumo">+ Agregar insumo</button></div>
      <label class="interruptor texto"><input type="checkbox" name="disponible" ${p.disponible ? "checked" : ""}><span></span> Disponible hoy</label>
      <p class="alerta" data-error-general hidden></p>
      <div class="acciones-modal"><button type="button" class="btn btn-sec" data-cerrar>Cancelar</button>
        <button type="submit" class="btn btn-oro">${plato ? "Guardar cambios" : "Crear plato"}</button></div>
    </form>`);
  fondo.querySelector("[data-cerrar]").onclick = () => fondo.remove();
  (p.receta ?? []).forEach((r) => agregarFilaReceta(fondo, insumos, r));
  fondo.querySelector("[data-accion='add-insumo']").onclick = () => agregarFilaReceta(fondo, insumos);
  return fondo;
}

function agregarFilaReceta(fondo, insumos, fila = { insumoId: "", cantidad: "" }) {
  const div = document.createElement("div");
  div.className = "fila-receta";
  div.innerHTML = `<select class="rec-insumo" aria-label="Insumo"><option value="">Elige un insumo…</option>
    ${insumos.map((i) => `<option value="${i.id}" ${i.id === fila.insumoId ? "selected" : ""}>${esc(i.nombre)} (${esc(i.unidad)})</option>`).join("")}</select>
    <input class="rec-cant" type="number" min="0" step="any" placeholder="Cantidad" aria-label="Cantidad por porción" value="${esc(fila.cantidad)}">
    <button type="button" class="cant" aria-label="Quitar insumo">×</button>`;
  div.querySelector("button").onclick = () => div.remove();
  fondo.querySelector("#receta-filas").append(div);
}

export const leerReceta = (fondo) => [...fondo.querySelectorAll(".fila-receta")].map((f) => ({
  insumoId: f.querySelector(".rec-insumo").value, cantidad: f.querySelector(".rec-cant").value,
}));

export const mostrarVistaPrevia = (fondo, src) => { fondo.querySelector("#vista-previa").src = src; };
