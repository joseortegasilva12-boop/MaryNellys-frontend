// Sección Mesas (mesero y admin): mapa de mesas, buscador de platos/insumos y armado de comandas.
import * as Servicio from "../services/comandas.service.js";
import * as PlatosServicio from "../services/platos.service.js";
import * as InventarioServicio from "../services/inventario.service.js";
import * as Modelo from "../models/ComandaModel.js";
import { armarCatalogo, filtrarCatalogo, categoriasDe } from "../models/CatalogoModel.js";
import * as Vista from "../views/MesasView.js";
import { $, toast, confirmar, cerrarModal, mostrarErroresFormulario, leerFormulario, pedirMotivo } from "../views/dom.js";
import { verificar } from "./verificar.js";

export async function montar(contenedor, usuario) {
  const esAdmin = usuario.rol === "admin";
  let mesas = [];
  let catalogo = [];
  let abierta = null;      // id de la mesa que se está atendiendo
  let modal = null;
  let categoria = "";
  let texto = "";

  const mesaActual = () => mesas.find((m) => m.id === abierta);
  const reemplazar = (mesa) => { mesas = mesas.map((m) => (m.id === mesa.id ? mesa : m)); };

  async function cargar() {
    const [resMesas, resPlatos, resInsumos] = await Promise.all([Servicio.listarMesas(), PlatosServicio.listar(), InventarioServicio.listar()]);
    if (!verificar(resMesas) || !verificar(resInsumos)) return;
    mesas = resMesas.data;
    catalogo = armarCatalogo(resPlatos.data, resInsumos.data);
    Vista.renderizarMapa(mesas);
  }

  const visibles = () => filtrarCatalogo(catalogo, { categoria, texto });

  function dibujarPedido() {
    const mesa = mesaActual();
    Vista.renderizarPedido(modal, {
      mesa, categorias: categoriasDe(catalogo), categoria, texto, catalogo: visibles(), puedeAdministrar: esAdmin,
      resumen: { subtotal: Modelo.subtotal(mesa.items), pendientes: Modelo.pendientes(mesa.items).length },
    });
  }

  // Se actualiza primero la pantalla y luego se guarda, así los clics rápidos no pierden unidades.
  async function guardarPedido(items, nota = mesaActual().nota) {
    reemplazar({ ...mesaActual(), items, nota });
    dibujarPedido();
    const res = await Servicio.guardarPedido(abierta, { items, nota });
    if (verificar(res)) return true;
    await cargar();
    return false;
  }

  // La nota se guarda sin redibujar, para no perder el clic en «Enviar a cocina».
  function guardarNota(nota) {
    const mesa = mesaActual();
    reemplazar({ ...mesa, nota });
    Servicio.guardarPedido(abierta, { items: mesa.items, nota });
  }

  async function cambiarEstado(estado, mensaje) {
    const res = await Servicio.cambiarEstadoMesa(abierta, estado);
    if (!verificar(res)) return;
    reemplazar(res.data);
    toast(mensaje);
    dibujarPedido();
  }

  async function enviarACocina() {
    const mesa = mesaActual();
    const nota = Vista.leerNota(modal);
    const pendientes = Modelo.pendientes(mesa.items);
    const comanda = await Servicio.crearComanda({
      mesaId: mesa.id, mesaNumero: mesa.numero, nota,
      items: pendientes.map((i) => ({ nombre: i.nombre, cantidad: i.nuevos })),
    });
    if (!verificar(comanda)) return;
    if (await guardarPedido(Modelo.marcarEnviados(mesa.items), "")) toast("Comanda enviada a cocina");
  }

  async function pedirCuenta() {
    if (Modelo.pendientes(mesaActual().items).length) return toast("Primero envía a cocina los platos pendientes.", "error");
    await cambiarEstado("por_cobrar", "Cuenta enviada a caja");
  }

  // ----- Cancelaciones y cambios (siempre piden motivo) -----
  async function cancelarPedido() {
    const mesa = mesaActual();
    const motivo = await pedirMotivo({
      titulo: `Cancelar el pedido de la mesa ${mesa.numero}`,
      mensaje: mesa.items.some((i) => i.enviados) ? "Cocina recibirá un aviso para detener lo que ya se envió." : "Todavía no se ha enviado nada a cocina.",
      opciones: Modelo.MOTIVOS_PEDIDO, textoBoton: "Sí, cancelar pedido",
    });
    if (!motivo) return;
    const res = await Servicio.cancelarPedido(mesa.id, { motivo });
    if (!verificar(res)) return;
    cerrarModal(modal);
    toast("Pedido cancelado. Quedó el motivo registrado.");
    await cargar();
  }

  async function quitarEnviado(clave) {
    const linea = mesaActual().items.find((i) => i.clave === clave);
    const motivo = await pedirMotivo({
      titulo: `Quitar 1× ${linea.nombre}`, mensaje: "Ya estaba en cocina: se avisará a la cocina y quedará registrado.",
      opciones: Modelo.MOTIVOS_PEDIDO, textoBoton: "Quitar del pedido",
    });
    if (!motivo) return;
    const res = await Servicio.quitarEnviado(abierta, { clave, motivo });
    if (!verificar(res)) return;
    reemplazar(res.data);
    toast("Plato quitado. Cocina fue avisada.");
    dibujarPedido();
  }

  async function reabrir() {
    const motivo = await pedirMotivo({
      titulo: "Devolver el pedido para cambiarlo", mensaje: "Caja dejará de ver esta cuenta hasta que vuelvas a pedirla.",
      opciones: Modelo.MOTIVOS_PEDIDO, textoBoton: "Devolver pedido", peligro: false,
    });
    if (!motivo) return;
    const res = await Servicio.reabrirPedido(abierta, { motivo });
    if (!verificar(res)) return;
    reemplazar(res.data);
    toast("Pedido abierto de nuevo");
    dibujarPedido();
  }

  async function accionPedido(e) {
    const boton = e.target.closest("button");
    if (!boton) return;
    const mesa = mesaActual();
    const { accion, agregar, mas, menos, cat, quitar } = boton.dataset;
    if (cat !== undefined) { categoria = cat; return dibujarPedido(); }
    if (agregar) return guardarPedido(Modelo.agregarItem(mesa.items, catalogo.find((c) => `${c.tipo}:${c.refId}` === agregar)));
    if (mas) return guardarPedido(Modelo.cambiarCantidad(mesa.items, mas, 1));
    if (menos) return guardarPedido(Modelo.cambiarCantidad(mesa.items, menos, -1));
    if (quitar) return quitarEnviado(quitar);
    if (accion === "cerrar") { cerrarModal(modal); return cargar(); }
    if (accion === "abrir-mesa") return cambiarEstado("ocupada", "Mesa abierta");
    if (accion === "cerrar-mesa") return cambiarEstado("libre", "Mesa liberada");
    if (accion === "enviar") return enviarACocina();
    if (accion === "cuenta") return pedirCuenta();
    if (accion === "cancelar") return cancelarPedido();
    if (accion === "reabrir") return reabrir();
    if (accion === "eliminar-mesa") return eliminarMesa(mesa);
  }

  async function eliminarMesa(mesa) {
    if (!(await confirmar(`Se eliminará la mesa ${mesa.numero}.`))) return;
    const res = await Servicio.eliminarMesa(mesa.id);
    if (!verificar(res)) return;
    cerrarModal(modal);
    toast("Mesa eliminada");
    await cargar();
  }

  function abrirPedido(id) {
    abierta = id;
    categoria = "";
    texto = "";
    modal = Vista.abrirPedido();
    modal.addEventListener("click", accionPedido);
    modal.addEventListener("change", (e) => { if (e.target.id === "nota") guardarNota(e.target.value); });
    modal.addEventListener("input", (e) => {
      if (e.target.id !== "buscar-pedido") return;
      texto = e.target.value;
      Vista.renderizarCatalogo(modal, visibles());
    });
    dibujarPedido();
  }

  function abrirNuevaMesa() {
    const fondo = Vista.abrirFormularioMesa();
    const formulario = $("#form-mesa", fondo);
    formulario.addEventListener("submit", async (e) => {
      e.preventDefault();
      const datos = leerFormulario(formulario);
      const errores = {};
      if (!(Number(datos.numero) >= 1)) errores.numero = "Escribe un número de mesa válido.";
      if (!(Number(datos.puestos) >= 1 && Number(datos.puestos) <= 20)) errores.puestos = "Entre 1 y 20 puestos.";
      if (Object.keys(errores).length) return mostrarErroresFormulario(formulario, errores);
      const res = await Servicio.crearMesa(datos);
      if (res.status === 400 && res.data.errores) return mostrarErroresFormulario(formulario, res.data.errores);
      if (!verificar(res)) return;
      cerrarModal(fondo);
      toast("Mesa creada");
      await cargar();
    });
  }

  contenedor.addEventListener("click", (e) => {
    const mesa = e.target.closest("[data-mesa]");
    if (mesa) return abrirPedido(Number(mesa.dataset.mesa));
    if (e.target.closest("[data-accion='nueva-mesa']")) abrirNuevaMesa();
  });
  $("#btn-nueva-mesa").hidden = !esAdmin; // solo el administrador crea mesas
  await cargar();
}
