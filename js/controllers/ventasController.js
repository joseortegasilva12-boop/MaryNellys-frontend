// Sección Historial de ventas (admin): filtros, reimpresión de facturas, anulaciones con motivo y exportación CSV.
import * as Servicio from "../services/comandas.service.js";
import * as ConfigServicio from "../services/config.service.js";
import * as Modelo from "../models/VentasModel.js";
import { numeroFactura, MOTIVOS_FACTURA } from "../models/ComandaModel.js";
import { rango, dentroDeRango } from "../models/Fechas.js";
import * as Vista from "../views/VentasView.js";
import { abrirFactura } from "../views/FacturaView.js";
import { $, toast, pedirMotivo } from "../views/dom.js";
import { verificar } from "./verificar.js";

export async function montar(contenedor) {
  let ventas = [];
  let eventos = [];
  let negocio = null;
  const filtro = { ...rango("mes"), metodo: "", estado: "", texto: "" };

  const filtradas = () => Modelo.filtrarVentas(ventas, filtro);

  function dibujar() {
    const lista = filtradas();
    Vista.renderizarResumen(Modelo.totalesVentas(lista));
    Vista.renderizarTabla(lista);
    Vista.renderizarNovedades(eventos.filter((e) => dentroDeRango(e.fecha, filtro)).sort((a, b) => b.fecha.localeCompare(a.fecha)));
  }

  async function cargar() {
    const [resVentas, resEventos, config] = await Promise.all([Servicio.listarVentas(), Servicio.listarEventos(), ConfigServicio.obtener()]);
    if (!verificar(resVentas) || !verificar(resEventos)) return;
    ventas = resVentas.data; eventos = resEventos.data; negocio = config.data;
    dibujar();
  }

  async function anular(id) {
    const venta = ventas.find((v) => v.id === id);
    const motivo = await pedirMotivo({ titulo: `Anular la factura ${numeroFactura(venta.numero)}`, mensaje: "Se devuelven los insumos al inventario y el dinero deja de contar en las ventas.", opciones: MOTIVOS_FACTURA, textoBoton: "Anular factura" });
    if (!motivo) return;
    const res = await Servicio.anularVenta(id, { motivo });
    if (!verificar(res)) return;
    toast("Factura anulada");
    await cargar();
  }

  function descargarCsv() {
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(new Blob([Modelo.aCsv(filtradas())], { type: "text/csv;charset=utf-8" }));
    enlace.download = `ventas_${filtro.desde || "inicio"}_${filtro.hasta || "hoy"}.csv`;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
  }

  $("#f-desde").value = filtro.desde;
  $("#f-hasta").value = filtro.hasta;
  const enlazar = (id, campo) => $(id).addEventListener("input", (e) => { filtro[campo] = e.target.value; dibujar(); });
  enlazar("#f-desde", "desde"); enlazar("#f-hasta", "hasta"); enlazar("#f-metodo", "metodo"); enlazar("#f-estado", "estado"); enlazar("#f-texto", "texto");
  contenedor.addEventListener("click", (e) => {
    const factura = e.target.closest("[data-factura]");
    if (factura) return abrirFactura(ventas.find((v) => v.id === Number(factura.dataset.factura)), negocio);
    const boton = e.target.closest("[data-anular]");
    if (boton) return anular(Number(boton.dataset.anular));
    if (e.target.closest("[data-accion='csv']")) descargarCsv();
  });
  await cargar();
}
