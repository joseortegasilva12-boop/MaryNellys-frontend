// Sección Platos (admin): CRUD, buscador y disponibilidad.
import * as Servicio from "../services/platos.service.js";
import * as InventarioServicio from "../services/inventario.service.js";
import * as Modelo from "../models/PlatoModel.js";
import { normalizarReceta } from "../models/InventarioModel.js";
import * as Vista from "../views/PlatosView.js";
import { $, toast, confirmar, cerrarModal } from "../views/dom.js";
import { verificar } from "./verificar.js";

export async function montar(contenedor) {
  let platos = [];
  let insumos = [];
  const filtro = { texto: "", categoria: "" };

  const dibujar = () => Vista.renderizarTabla(Modelo.filtrar(platos, filtro), Modelo.rutaImagen);

  async function cargar() {
    const [res, resInsumos] = await Promise.all([Servicio.listar(), InventarioServicio.listar()]);
    if (!verificar(res) || !verificar(resInsumos)) return;
    platos = res.data;
    insumos = resInsumos.data.filter((i) => i.activo !== false);
    dibujar();
  }

  function abrirFormulario(plato = null) {
    let imagen = plato?.imagen ?? "";
    const fondo = Vista.abrirFormulario(plato, Modelo.rutaImagen, insumos);
    const formulario = $("#form-plato", fondo);

    $("#f-foto", fondo).addEventListener("change", async (e) => {
      const archivo = e.target.files[0];
      if (!archivo) return;
      try {
        imagen = await Modelo.comprimirImagen(archivo);
        Vista.mostrarVistaPrevia(fondo, imagen);
      } catch (error) {
        Vista.mostrarErroresFormulario(formulario, { imagen: error.message });
      }
    });
    formulario.addEventListener("submit", (e) => { e.preventDefault(); guardar(formulario, fondo, plato, imagen); });
  }

  async function guardar(formulario, fondo, plato, imagen) {
    const datos = Vista.leerFormulario(formulario);
    const errores = Modelo.validar(datos);
    if (Object.keys(errores).length) return Vista.mostrarErroresFormulario(formulario, errores);

    const cuerpo = Modelo.normalizar(datos, imagen, normalizarReceta(Vista.leerReceta(fondo)));
    const res = plato ? await Servicio.reemplazar(plato.id, cuerpo) : await Servicio.crear(cuerpo);
    if (res.status === 400 && res.data.errores) return Vista.mostrarErroresFormulario(formulario, res.data.errores);
    if (!verificar(res)) return;
    cerrarModal(fondo);
    toast(plato ? "Plato actualizado" : "Plato creado");
    await cargar();
  }

  async function eliminar(id) {
    const plato = platos.find((p) => p.id === id);
    if (!(await confirmar(`Se eliminará «${plato.nombre}» de la carta. Esta acción no se puede deshacer.`))) return;
    const res = await Servicio.eliminar(id);
    if (!verificar(res)) return;
    toast("Plato eliminado");
    await cargar();
  }

  async function cambiarDisponibilidad(id, disponible) {
    const res = await Servicio.parchar(id, { disponible });
    if (!verificar(res)) return cargar();
    platos = platos.map((p) => (p.id === id ? res.data : p));
    toast(disponible ? "Plato disponible" : "Plato marcado como agotado");
  }

  Vista.renderizarBase(contenedor);
  $("#buscar").addEventListener("input", (e) => { filtro.texto = e.target.value; dibujar(); });
  $("#filtro-cat").addEventListener("change", (e) => { filtro.categoria = e.target.value; dibujar(); });
  contenedor.addEventListener("click", (e) => {
    const boton = e.target.closest("[data-accion]");
    if (!boton || boton.type === "checkbox") return;
    const id = Number(boton.dataset.id);
    if (boton.dataset.accion === "nuevo") abrirFormulario();
    if (boton.dataset.accion === "editar") abrirFormulario(platos.find((p) => p.id === id));
    if (boton.dataset.accion === "eliminar") eliminar(id);
  });
  contenedor.addEventListener("change", (e) => {
    if (e.target.dataset.accion === "disponible") cambiarDisponibilidad(Number(e.target.dataset.id), e.target.checked);
  });
  await cargar();
}
