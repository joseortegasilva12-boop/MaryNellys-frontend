// Controlador de menu-cliente.html (la página que abre el código QR): sin login, solo lectura.
import * as PlatosService from "../services/platos.service.js";
import * as InventarioService from "../services/inventario.service.js";
import * as ConfigService from "../services/config.service.js";
import * as PlatoModel from "../models/PlatoModel.js";
import * as Vista from "../views/MenuView.js";
import { $ } from "../views/dom.js";

const EXTRAS = "Otras bebidas y extras";
const ADICIONALES = "Adicionales";
let items = [];
const filtro = { categoria: "", texto: "" };

function dibujar() {
  const platos = PlatoModel.filtrar(items.filter((i) => ![EXTRAS, ADICIONALES].includes(i.categoria)), { categoria: filtro.categoria, texto: filtro.texto });
  const extrasDe = (cat) => items.filter((i) => i.categoria === cat && (!filtro.categoria || filtro.categoria === cat) &&
    (!filtro.texto || i.nombre.toLowerCase().includes(filtro.texto.trim().toLowerCase())));
  const secciones = [...PlatoModel.CATEGORIAS, ADICIONALES, EXTRAS].map((titulo) => ({
    titulo, items: [EXTRAS, ADICIONALES].includes(titulo) ? extrasDe(titulo) : platos.filter((p) => p.categoria === titulo).map((p) => ({ ...p, agotado: !p.disponible })),
  })).filter((s) => s.items.length);
  Vista.renderizarFiltros([...PlatoModel.CATEGORIAS, ...[ADICIONALES, EXTRAS].filter((c) => items.some((i) => i.categoria === c))], filtro.categoria);
  Vista.renderizarMenu(secciones, PlatoModel.rutaImagen);
}

async function iniciar() {
  const [platos, vendibles, config] = await Promise.all([PlatosService.listar(), InventarioService.listarVendibles(), ConfigService.obtener()]);
  if (platos.status !== 200) return Vista.mostrarError("No pudimos cargar el menú. Intenta de nuevo en un momento.");
  Vista.mostrarNombre(config.data.nombre);
  items = [...platos.data, ...vendibles.data.filter((i) => i.precioVenta > 0 && i.stock > 0).map((i) => ({ id: `i${i.id}`, nombre: i.nombre, descripcion: "", categoria: EXTRAS, precio: i.precioVenta, etiquetas: [], disponible: true, imagen: "" })),
    ...vendibles.data.filter((i) => i.porcion && i.stock >= i.porcion.cantidad).map((i) => ({ id: `p${i.id}`, nombre: `Porción extra de ${i.nombre.toLowerCase()}`, descripcion: "", categoria: ADICIONALES, precio: i.porcion.precio, etiquetas: [], disponible: true, imagen: "" }))];
  dibujar();
  $("#buscar").addEventListener("input", (e) => { filtro.texto = e.target.value; dibujar(); });
  $("#chips").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-categoria]");
    if (chip) { filtro.categoria = chip.dataset.categoria; dibujar(); }
  });
}

iniciar();
