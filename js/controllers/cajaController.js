// Sección Caja: cuentas por mesa, propina, pago por cualquier método, factura imprimible, cancelaciones y anulaciones.
import * as Servicio from "../services/comandas.service.js";
import * as ConfigServicio from "../services/config.service.js";
import * as Modelo from "../models/ComandaModel.js";
import { fechaLocal } from "../models/Fechas.js";
import * as Vista from "../views/CajaView.js";
import { abrirFactura } from "../views/FacturaView.js";
import { toast, leerFormulario, pedirMotivo } from "../views/dom.js";
import { verificar } from "./verificar.js";

export async function montar(contenedor) {
  let porCobrar = [];
  let ventas = [];
  let negocio = null;
  let seleccion = null;
  let aplicaPropina = true;
  let metodo = "Efectivo";
  let recibido = "";
  let referencia = "";

  const mesaActual = () => porCobrar.find((m) => m.id === seleccion) ?? null;
  const porcentaje = () => negocio?.propina ?? Modelo.PORCENTAJE_PROPINA;

  function totales() {
    const mesa = mesaActual();
    const subtotal = mesa ? Modelo.subtotal(mesa.items) : 0;
    return { subtotal, propina: Modelo.propina(subtotal, aplicaPropina, porcentaje()), total: Modelo.total(subtotal, aplicaPropina, porcentaje()) };
  }

  // En Nequi y tarjeta el valor se rellena con el total, pero se puede corregir.
  function valorPorDefecto() { return metodo === "Efectivo" ? "" : String(totales().total); }

  function dibujarMesas() {
    Vista.renderizarMesas(porCobrar.map((m) => ({ ...m, subtotal: Modelo.subtotal(m.items) })), seleccion);
  }
  function dibujarCuenta() {
    Vista.renderizarCuenta({ mesa: mesaActual(), aplicaPropina, metodo, recibido, referencia, porcentaje: porcentaje(), ...totales() });
    if (metodo === "Efectivo") Vista.mostrarCambio(Modelo.cambio(recibido, totales().total));
  }
  function reiniciarPago() { recibido = valorPorDefecto(); referencia = ""; }

  async function cargar() {
    const [mesas, resVentas, eventos, config] = await Promise.all([Servicio.listarMesas(), Servicio.listarVentas(), Servicio.listarEventos(), ConfigServicio.obtener()]);
    if (!verificar(mesas) || !verificar(resVentas) || !verificar(eventos)) return;
    negocio = config.data;
    ventas = resVentas.data;
    porCobrar = mesas.data.filter((m) => m.estado === "por_cobrar");
    if (!mesaActual()) seleccion = null;
    const hoy = fechaLocal();
    Vista.renderizarResumenDia(Modelo.resumenVentas(ventas));
    dibujarMesas();
    dibujarCuenta();
    Vista.renderizarFacturas(ventas.filter((v) => fechaLocal(v.fecha) === hoy).sort((a, b) => b.numero - a.numero));
    Vista.renderizarNovedades(eventos.data.filter((e) => fechaLocal(e.fecha) === hoy).sort((a, b) => b.fecha.localeCompare(a.fecha)));
  }

  async function cobrar(formulario) {
    const datos = leerFormulario(formulario);
    const { propina, total } = totales();
    const errores = Modelo.validarPago({ metodo, recibido: datos.recibido }, total);
    if (Object.keys(errores).length) return Vista.mostrarErroresFormulario(formulario, errores);

    const res = await Servicio.cobrar(seleccion, { metodo, propina, total, recibido: Number(datos.recibido), referencia: (datos.referencia ?? "").trim() });
    if (res.status === 400) return Vista.mostrarErroresFormulario(formulario, res.data.errores ?? { _general: res.data.mensaje });
    if (!verificar(res)) return;
    toast("Pago registrado. Mesa liberada.");
    seleccion = null;
    reiniciarPago();
    await cargar();
    abrirFactura(res.data, negocio);
  }

  async function cancelarCuenta() {
    const mesa = mesaActual();
    const motivo = await pedirMotivo({ titulo: `Cancelar la cuenta de la mesa ${mesa.numero}`, mensaje: "La mesa quedará libre y el motivo quedará registrado para el administrador.", opciones: Modelo.MOTIVOS_FACTURA, textoBoton: "Sí, cancelar cuenta" });
    if (!motivo) return;
    const res = await Servicio.cancelarPedido(mesa.id, { motivo });
    if (!verificar(res)) return;
    toast("Cuenta cancelada y registrada");
    seleccion = null;
    await cargar();
  }

  async function devolver() {
    const mesa = mesaActual();
    const motivo = await pedirMotivo({ titulo: `Devolver la mesa ${mesa.numero} al mesero`, mensaje: "El mesero podrá cambiar el pedido y volver a pedir la cuenta.", opciones: Modelo.MOTIVOS_FACTURA, textoBoton: "Devolver", peligro: false });
    if (!motivo) return;
    const res = await Servicio.reabrirPedido(mesa.id, { motivo });
    if (!verificar(res)) return;
    toast("Cuenta devuelta al mesero");
    seleccion = null;
    await cargar();
  }

  async function anular(id) {
    const venta = ventas.find((v) => v.id === id);
    const motivo = await pedirMotivo({ titulo: `Anular la factura ${Modelo.numeroFactura(venta.numero)}`, mensaje: `Se anulan ${venta.total.toLocaleString("es-CO")} pesos y se devuelven los insumos al inventario. No se puede deshacer.`, opciones: Modelo.MOTIVOS_FACTURA, textoBoton: "Anular factura" });
    if (!motivo) return;
    const res = await Servicio.anularVenta(id, { motivo });
    if (!verificar(res)) return;
    toast("Factura anulada. Quedó el motivo registrado.");
    await cargar();
  }

  contenedor.addEventListener("click", (e) => {
    const mesa = e.target.closest("[data-mesa]");
    if (mesa) { seleccion = Number(mesa.dataset.mesa); reiniciarPago(); dibujarMesas(); dibujarCuenta(); return; }
    const boton = e.target.closest("[data-metodo]");
    if (boton) { metodo = boton.dataset.metodo; reiniciarPago(); dibujarCuenta(); return; }
    const accion = e.target.closest("[data-accion]")?.dataset.accion;
    if (accion === "cancelar-cuenta") return cancelarCuenta();
    if (accion === "devolver") return devolver();
    const factura = e.target.closest("[data-factura]");
    if (factura) return abrirFactura(ventas.find((v) => v.id === Number(factura.dataset.factura)), negocio);
    const anularBtn = e.target.closest("[data-anular]");
    if (anularBtn) anular(Number(anularBtn.dataset.anular));
  });
  contenedor.addEventListener("change", (e) => {
    if (e.target.id !== "propina") return;
    aplicaPropina = e.target.checked;
    if (metodo !== "Efectivo") recibido = String(totales().total); // el total cambió
    dibujarCuenta();
  });
  contenedor.addEventListener("input", (e) => {
    if (e.target.id === "f-referencia") { referencia = e.target.value; return; }
    if (e.target.id !== "f-recibido") return;
    recibido = e.target.value;
    if (metodo === "Efectivo") Vista.mostrarCambio(Modelo.cambio(recibido, totales().total));
    Vista.limpiarErrores(e.target.form);
  });
  contenedor.addEventListener("submit", (e) => { e.preventDefault(); cobrar(e.target); });

  const temporizador = setInterval(cargar, 15000); // trae las cuentas nuevas que pide el mesero

  Vista.renderizarBase(contenedor);
  await cargar();
  return () => clearInterval(temporizador);
}
