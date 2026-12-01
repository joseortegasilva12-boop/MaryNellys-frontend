// Sección Inventario (admin): insumos, entradas, ajustes con motivo e historial.
import * as Servicio from "../services/inventario.service.js";
import * as Modelo from "../models/InventarioModel.js";
import * as Vista from "../views/InventarioView.js";
import { $, toast, cerrarModal } from "../views/dom.js";
import { verificar } from "./verificar.js";

export async function montar(contenedor) {
  let insumos = [];
  let movimientos = [];
  const filtro = { texto: "", soloBajos: false, categoria: "" };

  function dibujar() {
    const activos = insumos.filter((i) => i.activo !== false);
    Vista.renderizarResumen({ activos: activos.length, bajos: Modelo.insumosBajos(insumos).length });
    Vista.renderizarTabla(Modelo.filtrarInsumos(insumos, filtro));
    Vista.renderizarMovimientos([...movimientos].sort((a, b) => b.id - a.id).slice(0, 12), insumos);
  }

  async function cargar() {
    const [resI, resM] = await Promise.all([Servicio.listar(), Servicio.listarMovimientos()]);
    if (!verificar(resI) || !verificar(resM)) return;
    insumos = resI.data; movimientos = resM.data;
    dibujar();
  }

  function formulario(insumo = null) {
    const fondo = Vista.abrirFormulario(insumo);
    const form = $("#form-insumo", fondo);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const datos = Vista.leerFormulario(form);
      const errores = Modelo.validarInsumo(datos);
      if (Object.keys(errores).length) return Vista.mostrarErroresFormulario(form, errores);
      const cuerpo = Modelo.normalizarInsumo(datos);
      const res = insumo ? await Servicio.actualizar(insumo.id, cuerpo) : await Servicio.crear(cuerpo);
      if (res.status === 400 && res.data.errores) return Vista.mostrarErroresFormulario(form, res.data.errores);
      if (!verificar(res)) return;
      cerrarModal(fondo);
      toast(insumo ? "Insumo actualizado" : "Insumo creado");
      await cargar();
    });
  }

  function entrada(insumo) {
    const fondo = Vista.abrirEntrada(insumo);
    const form = $("#form-entrada", fondo);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const datos = Vista.leerFormulario(form);
      const errores = Modelo.validarMovimientoStock(datos, "entrada");
      if (Object.keys(errores).length) return Vista.mostrarErroresFormulario(form, errores);
      const res = await Servicio.registrarEntrada(insumo.id, { cantidad: Number(datos.cantidad), costoTotal: Number(datos.costoTotal || 0) });
      if (!verificar(res)) return;
      cerrarModal(fondo);
      toast("Entrada registrada");
      await cargar();
    });
  }

  function ajuste(insumo) {
    const fondo = Vista.abrirAjuste(insumo);
    const form = $("#form-ajuste", fondo);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const datos = Vista.leerFormulario(form);
      const errores = Modelo.validarMovimientoStock(datos, "ajuste");
      if (Object.keys(errores).length) return Vista.mostrarErroresFormulario(form, errores);
      const res = await Servicio.ajustar(insumo.id, { conteo: Number(datos.cantidad), motivo: datos.motivo.trim() });
      if (!verificar(res)) return;
      cerrarModal(fondo);
      toast("Stock ajustado");
      await cargar();
    });
  }

  Vista.renderizarBase(contenedor);
  $("#buscar").addEventListener("input", (e) => { filtro.texto = e.target.value; dibujar(); });
  $("#filtro-cat").addEventListener("change", (e) => { filtro.categoria = e.target.value; dibujar(); });
  $("#solo-bajos").addEventListener("change", (e) => { filtro.soloBajos = e.target.checked; dibujar(); });
  contenedor.addEventListener("click", (e) => {
    const boton = e.target.closest("[data-accion]");
    if (!boton) return;
    const insumo = insumos.find((i) => i.id === Number(boton.dataset.id));
    const { accion } = boton.dataset;
    if (accion === "nuevo") formulario();
    if (accion === "editar") formulario(insumo);
    if (accion === "entrada") entrada(insumo);
    if (accion === "ajuste") ajuste(insumo);
    if (accion === "historial") Vista.abrirHistorial(insumo, movimientos.filter((m) => m.insumoId === insumo.id).sort((a, b) => b.id - a.id));
  });
  await cargar();
}
