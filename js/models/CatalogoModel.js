// Catálogo que ve el mesero: platos + insumos que se venden directamente (gaseosas, agua, etc.).
// El buscador encuentra por nombre, descripción, etiquetas, categoría e incluso por los insumos de la receta.
export const OTROS = "Otros";
export const ADICIONALES = "Adicionales";

const sinTildes = (t) => String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function armarCatalogo(platos, insumos) {
  const nombreInsumo = new Map(insumos.map((i) => [i.id, i.nombre]));
  const deLaCarta = platos.filter((p) => p.disponible).map((p) => ({
    tipo: "plato", refId: p.id, nombre: p.nombre, precio: p.precio, categoria: p.categoria, agotado: false,
    detalle: p.descripcion,
    busqueda: sinTildes([p.nombre, p.descripcion, p.categoria, ...(p.etiquetas ?? []), ...(p.receta ?? []).map((r) => nombreInsumo.get(r.insumoId))].join(" ")),
  }));
  const sueltos = insumos.filter((i) => i.activo !== false && i.precioVenta > 0).map((i) => ({
    tipo: "insumo", refId: i.id, nombre: i.nombre, precio: i.precioVenta, categoria: OTROS, agotado: i.stock <= 0,
    detalle: `Insumo · stock ${i.stock} ${i.unidad}`, busqueda: sinTildes(`${i.nombre} insumo ${OTROS}`),
  }));
  const porciones = insumos.filter((i) => i.activo !== false && i.porcion).map((i) => ({
    tipo: "porcion", refId: i.id, nombre: `Porción extra de ${i.nombre.toLowerCase()}`, precio: i.porcion.precio, categoria: ADICIONALES, agotado: i.stock < i.porcion.cantidad,
    detalle: `Adicional · ${i.porcion.cantidad} ${i.unidad}`, busqueda: sinTildes(`porcion extra adicional excedente ${i.nombre} ${ADICIONALES}`),
  }));
  return [...deLaCarta, ...porciones, ...sueltos];
}

export function filtrarCatalogo(catalogo, { categoria = "", texto = "" } = {}) {
  const palabras = sinTildes(texto).split(/\s+/).filter(Boolean);
  return catalogo.filter((c) => (!categoria || c.categoria === categoria) && palabras.every((p) => c.busqueda.includes(p)));
}

export const categoriasDe = (catalogo) => [...new Set(catalogo.map((c) => c.categoria))];
