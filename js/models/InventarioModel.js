// Reglas del inventario de insumos.
export const UNIDADES = ["kg", "g", "l", "ml", "und"];
export const CATEGORIAS_INSUMO = ["Granos y cereales", "Carnes y huevos", "Verduras y frutas", "Lácteos", "Bebidas", "Despensa", "Otros"];
export const categoriaDe = (i) => i.categoria || "Otros";

export function validarInsumo({ nombre, categoria, unidad, stock, minimo, costo, precioVenta, porcionCantidad, porcionPrecio }) {
  const errores = {};
  if (!CATEGORIAS_INSUMO.includes(categoria)) errores.categoria = "Elige una categoría.";
  const hayPorcion = (porcionCantidad ?? "") !== "" || (porcionPrecio ?? "") !== "";
  if (hayPorcion && !(Number(porcionCantidad) > 0)) errores.porcionCantidad = "Escribe cuánto gasta una porción.";
  if (hayPorcion && !(Number(porcionPrecio) > 0)) errores.porcionPrecio = "Escribe el precio de la porción.";
  if (nombre.trim().length < 2) errores.nombre = "El nombre debe tener al menos 2 caracteres.";
  if (!UNIDADES.includes(unidad)) errores.unidad = "Elige una unidad.";
  if (stock !== undefined && !(Number(stock) >= 0)) errores.stock = "El stock no puede ser negativo.";
  if (!(Number(minimo) >= 0)) errores.minimo = "El mínimo no puede ser negativo.";
  if (!(Number(costo) >= 0)) errores.costo = "El costo no puede ser negativo.";
  if (precioVenta !== "" && !(Number(precioVenta) >= 0)) errores.precioVenta = "El precio de venta no puede ser negativo.";
  return errores;
}

export const normalizarInsumo = (d) => ({
  nombre: d.nombre.trim(), categoria: d.categoria, unidad: d.unidad,
  porcion: Number(d.porcionCantidad) > 0 && Number(d.porcionPrecio) > 0 ? { cantidad: Number(d.porcionCantidad), precio: Number(d.porcionPrecio) } : null, minimo: Number(d.minimo), costo: Number(d.costo),
  precioVenta: Number(d.precioVenta || 0), activo: d.activo !== false,
  ...(d.stock !== undefined ? { stock: Number(d.stock) } : {}),
});

export function estadoStock(i) {
  if (i.stock <= 0) return "agotado";
  if (i.stock <= i.minimo) return "bajo";
  return "ok";
}
export const ETIQUETA_STOCK = { ok: "Disponible", bajo: "Stock bajo", agotado: "Agotado" };

export const valorInventario = (insumos) => insumos.filter((i) => i.activo !== false).reduce((s, i) => s + Math.max(0, i.stock) * i.costo, 0);
export const insumosBajos = (insumos) => insumos.filter((i) => i.activo !== false && estadoStock(i) !== "ok");

export function filtrarInsumos(insumos, { texto = "", soloBajos = false, categoria = "" } = {}) {
  const t = texto.trim().toLowerCase();
  return insumos.filter((i) => (!t || i.nombre.toLowerCase().includes(t)) && (!categoria || categoriaDe(i) === categoria) && (!soloBajos || estadoStock(i) !== "ok"));
}

export const formatoCantidad = (n) => Number(Number(n).toFixed(3)).toLocaleString("es-CO");

export function validarMovimientoStock({ cantidad, motivo }, tipo) {
  const errores = {};
  if (!(Number(cantidad) >= 0) || (tipo === "entrada" && !(Number(cantidad) > 0))) errores.cantidad = tipo === "entrada" ? "Escribe una cantidad mayor que cero." : "Escribe el conteo real (0 o más).";
  if (tipo === "ajuste" && (motivo ?? "").trim().length < 5) errores.motivo = "Explica el motivo del ajuste (mínimo 5 caracteres).";
  return errores;
}

// Receta: lista de { insumoId, cantidad }. Quita filas vacías o repetidas.
export function normalizarReceta(filas) {
  const vistos = new Set();
  return filas.filter((f) => f.insumoId && Number(f.cantidad) > 0 && !vistos.has(f.insumoId) && vistos.add(f.insumoId))
    .map((f) => ({ insumoId: Number(f.insumoId), cantidad: Number(f.cantidad) }));
}
