// Inventario de insumos (admin).
import { $, esc, moneda, abrirModal, campo } from "./dom.js";
import { UNIDADES, CATEGORIAS_INSUMO, categoriaDe, estadoStock, ETIQUETA_STOCK, formatoCantidad } from "../models/InventarioModel.js";
import { fechaHora } from "../models/Fechas.js";
export { mostrarErroresFormulario, leerFormulario } from "./dom.js";

export function renderizarBase(contenedor) {
  contenedor.innerHTML = `
    <div class="cabecera-pagina"><div><h1>Inventario de insumos</h1><p class="sub">Lo que hay en la cocina. Se descuenta solo al cobrar.</p></div>
      <button class="btn btn-oro" data-accion="nuevo">+ Nuevo insumo</button></div>
    <div class="tarjetas-resumen" id="resumen"></div>
    <div class="card barra-filtros"><input type="search" id="buscar" placeholder="Buscar insumo…" aria-label="Buscar insumo">
      <select id="filtro-cat" aria-label="Filtrar por categoría"><option value="">Todas las categorías</option>${CATEGORIAS_INSUMO.map((c) => `<option>${c}</option>`).join("")}</select>
      <label class="interruptor texto"><input type="checkbox" id="solo-bajos"><span></span> Solo stock bajo o agotado</label></div>
    <div class="card tabla-caja"><table class="tabla"><thead><tr><th>Insumo</th><th>Queda</th><th></th></tr></thead>
      <tbody id="tabla-insumos"></tbody></table></div>
    <h2 class="subtitulo">Últimos movimientos</h2><div class="card pad" id="movimientos"></div>`;
}

export function renderizarResumen({ activos, bajos }) {
  $("#resumen").innerHTML = [["Insumos", String(activos), "en el inventario"], ["Por reponer", String(bajos), "stock bajo o agotado"]]
    .map(([t, v, s]) => `<div class="tarjeta-dato ${t === "Por reponer" && bajos ? "alerta-dato" : ""}"><span>${t}</span><strong>${v}</strong><small>${s}</small></div>`).join("");
}

export function renderizarTabla(insumos) {
  $("#tabla-insumos").innerHTML = insumos.length ? insumos.map((i) => {
    const estado = estadoStock(i);
    return `<tr class="${i.activo === false ? "fila-anulada" : ""}">
      <td data-l="Insumo"><strong>${esc(i.nombre)}</strong><br><small>${esc(categoriaDe(i))}</small>${i.precioVenta > 0 ? ` <span class="etiqueta">Se vende ${moneda(i.precioVenta)}</span>` : ""}${i.porcion ? ` <span class="etiqueta">Porción ${moneda(i.porcion.precio)}</span>` : ""}${i.activo === false ? ` <span class="etiqueta">Inactivo</span>` : ""}</td>
      <td data-l="Stock"><b>${formatoCantidad(i.stock)} ${esc(i.unidad)}</b><br><span class="insignia stock-${estado}">${ETIQUETA_STOCK[estado]}</span></td>
      <td class="acciones"><button data-accion="entrada" data-id="${i.id}">+ Entrada</button><button data-accion="ajuste" data-id="${i.id}">Contar</button><button data-accion="editar" data-id="${i.id}">Editar</button></td></tr>`;
  }).join("") : `<tr><td colspan="3" class="vacio">No hay insumos que coincidan.</td></tr>`;
}

const ETIQUETA_MOV = { entrada: "Entrada", ajuste: "Ajuste", venta: "Venta", devolucion: "Devolución" };
export function renderizarMovimientos(movs, insumos, destino = "#movimientos") {
  const nombre = new Map(insumos.map((i) => [i.id, i]));
  const html = movs.length ? `<ul class="novedades">${movs.map((m) => { const i = nombre.get(m.insumoId); return `<li><span class="insignia ${m.cantidad >= 0 ? "libre" : "por_cobrar"}">${ETIQUETA_MOV[m.tipo] ?? m.tipo}</span>
    <div><strong>${esc(i?.nombre ?? "Insumo")}: ${m.cantidad >= 0 ? "+" : ""}${formatoCantidad(m.cantidad)} ${esc(i?.unidad ?? "")}</strong> <small>→ queda ${formatoCantidad(m.stockResultante)}</small><br><small>${fechaHora(m.fecha)} · ${esc(m.usuario)}${m.nota ? ` · ${esc(m.nota)}` : ""}</small></div></li>`; }).join("")}</ul>`
    : `<p class="sub">Aún no hay movimientos.</p>`;
  if (destino instanceof Element) destino.innerHTML = html; else $(destino).innerHTML = html;
}

export function abrirFormulario(insumo) {
  const i = insumo ?? { nombre: "", categoria: "Granos y cereales", unidad: "kg", stock: 0, minimo: 0, costo: 0, precioVenta: 0, activo: true };
  const fondo = abrirModal(`<h2>${insumo ? "Editar insumo" : "Nuevo insumo"}</h2>
    <form id="form-insumo" novalidate>
      ${campo("nombre", "Nombre", `<input id="f-nombre" name="nombre" value="${esc(i.nombre)}">`)}
      ${campo("categoria", "Categoría", `<select id="f-categoria" name="categoria">${CATEGORIAS_INSUMO.map((c) => `<option ${c === categoriaDe(i) ? "selected" : ""}>${c}</option>`).join("")}</select>`)}
      <div class="fila-2">
        ${campo("unidad", "Unidad", `<select id="f-unidad" name="unidad">${UNIDADES.map((u) => `<option ${u === i.unidad ? "selected" : ""}>${u}</option>`).join("")}</select>`)}
        ${insumo ? "" : campo("stock", "Stock inicial", `<input id="f-stock" name="stock" type="number" min="0" step="any" value="${i.stock}">`)}
      </div>
      ${campo("minimo", `Avisarme cuando queden menos de (${esc(i.unidad)})`, `<input id="f-minimo" name="minimo" type="number" min="0" step="any" value="${i.minimo}">`)}
      <details class="mas-opciones" ${i.precioVenta > 0 || i.porcion || i.costo > 0 ? "open" : ""}><summary>Más opciones: precio, venta directa, porción extra</summary>
        ${campo("costo", "Costo por unidad (COP)", `<input id="f-costo" name="costo" type="number" min="0" step="any" value="${i.costo}">`)}
        ${campo("precioVenta", "Precio si se vende solo, como una gaseosa (COP, 0 = no)", `<input id="f-precioVenta" name="precioVenta" type="number" min="0" step="100" value="${i.precioVenta || 0}">`)}
        <p class="sub"><b>Porción extra</b> (ej. «Porción extra de arroz»): déjala vacía si no aplica.</p>
        <div class="fila-2">${campo("porcionCantidad", `Gasta (${esc(i.unidad)})`, `<input id="f-porcionCantidad" name="porcionCantidad" type="number" min="0" step="any" value="${esc(i.porcion?.cantidad ?? "")}" placeholder="Ej. 0.15">`)}
          ${campo("porcionPrecio", "Precio (COP)", `<input id="f-porcionPrecio" name="porcionPrecio" type="number" min="0" step="100" value="${esc(i.porcion?.precio ?? "")}" placeholder="Ej. 3000">`)}</div>
      </details>
      <label class="interruptor texto" style="margin-top:12px"><input type="checkbox" name="activo" ${i.activo !== false ? "checked" : ""}><span></span> Activo</label>
      <p class="alerta" data-error-general hidden></p>
      <div class="acciones-modal"><button type="button" class="btn btn-sec" data-cerrar>Cancelar</button><button class="btn btn-oro">${insumo ? "Guardar cambios" : "Crear insumo"}</button></div></form>`);
  fondo.querySelector("[data-cerrar]").onclick = () => fondo.remove();
  return fondo;
}

export function abrirEntrada(insumo) {
  const fondo = abrirModal(`<h2>Entrada de ${esc(insumo.nombre)}</h2><p class="sub">Stock actual: ${formatoCantidad(insumo.stock)} ${esc(insumo.unidad)}</p>
    <form id="form-entrada" novalidate>
      ${campo("cantidad", `¿Cuánto llegó? (${esc(insumo.unidad)})`, `<input id="f-cantidad" name="cantidad" type="number" min="0" step="any" autofocus>`)}
      <p class="alerta" data-error-general hidden></p>
      <div class="acciones-modal"><button type="button" class="btn btn-sec" data-cerrar>Cancelar</button><button class="btn btn-oro">Registrar entrada</button></div></form>`);
  fondo.querySelector("[data-cerrar]").onclick = () => fondo.remove();
  return fondo;
}

export function abrirAjuste(insumo) {
  const fondo = abrirModal(`<h2>Contar ${esc(insumo.nombre)}</h2><p class="sub">Escribe lo que hay de verdad. El sistema dice: ${formatoCantidad(insumo.stock)} ${esc(insumo.unidad)}</p>
    <form id="form-ajuste" novalidate>
      ${campo("cantidad", `Lo que hay (${esc(insumo.unidad)})`, `<input id="f-cantidad" name="cantidad" type="number" min="0" step="any" value="${insumo.stock}">`)}
      ${campo("motivo", "¿Por qué cambió?", `<textarea id="f-motivo" name="motivo" rows="2" placeholder="Ej. Se dañó, conteo físico, merma…"></textarea>`)}
      <p class="alerta" data-error-general hidden></p>
      <div class="acciones-modal"><button type="button" class="btn btn-sec" data-cerrar>Cancelar</button><button class="btn btn-oro">Guardar ajuste</button></div></form>`);
  fondo.querySelector("[data-cerrar]").onclick = () => fondo.remove();
  return fondo;
}

export function abrirHistorial(insumo, movs) {
  const fondo = abrirModal(`<h2>Historial · ${esc(insumo.nombre)}</h2><div id="hist"></div>
    <div class="acciones-modal"><button class="btn btn-sec" data-cerrar>Cerrar</button></div>`);
  renderizarMovimientos(movs, [insumo], fondo.querySelector("#hist"));
  fondo.querySelector("[data-cerrar]").onclick = () => fondo.remove();
}
