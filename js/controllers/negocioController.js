// Sección Negocio (admin): datos de la factura y QR del menú.
import * as Servicio from "../services/config.service.js";
import { qrComoSvg } from "../lib/qr.js";
import * as Vista from "../views/NegocioView.js";
import { $, toast } from "../views/dom.js";
import { verificar } from "./verificar.js";

const urlPorDefecto = () => new URL("menu-cliente.html", location.href).href;

export async function montar(contenedor) {
  const res = await Servicio.obtener();
  let negocio = res.data;
  let url = negocio.urlMenu || urlPorDefecto();

  const esUrlValida = (t) => { try { return ["http:", "https:"].includes(new URL(t).protocol); } catch { return false; } };

  function dibujarQR() {
    try { Vista.dibujarQR(qrComoSvg(url)); Vista.mostrarErrorUrl(""); } catch (e) { Vista.mostrarErrorUrl(e.message); }
  }

  function descargarPng() {
    const svg = qrComoSvg(url, { modulo: 16 });
    const img = new Image();
    img.onload = () => {
      const lienzo = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height });
      lienzo.getContext("2d").drawImage(img, 0, 0);
      lienzo.toBlob((blob) => {
        const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "menu-qr.png" });
        a.click(); URL.revokeObjectURL(a.href);
      });
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  Vista.renderizarBase(contenedor, negocio, url);
  dibujarQR();

  $("#f-url").addEventListener("input", async (e) => {
    const texto = e.target.value.trim();
    if (!esUrlValida(texto)) return Vista.mostrarErrorUrl("Escribe una dirección completa que empiece por http:// o https://");
    url = texto;
    dibujarQR();
    Vista.actualizarEnlace(url);
    const guardado = await Servicio.guardarConfig({ urlMenu: url === urlPorDefecto() ? "" : url });
    if (guardado.status === 200) negocio = guardado.data;
  });

  $("#form-negocio").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const datos = Vista.leerFormulario(form);
    const errores = {};
    if (datos.nombre.trim().length < 2) errores.nombre = "Escribe el nombre del restaurante.";
    if (!(Number(datos.propina) >= 0 && Number(datos.propina) <= 30)) errores.propina = "Entre 0 y 30 %.";
    if (Object.keys(errores).length) return Vista.mostrarErroresFormulario(form, errores);
    const r = await Servicio.guardarConfig({ ...datos, nombre: datos.nombre.trim(), propina: Number(datos.propina) });
    if (!verificar(r)) return;
    negocio = r.data;
    toast("Datos guardados");
  });

  contenedor.addEventListener("click", async (e) => {
    const accion = e.target.closest("[data-accion]")?.dataset.accion;
    if (accion === "cartel") Vista.abrirCartel(qrComoSvg(url), negocio.nombre, url);
    if (accion === "png") descargarPng();
    if (accion === "copiar") { try { await navigator.clipboard.writeText(url); toast("Enlace copiado"); } catch { toast("No se pudo copiar. Selecciónalo y cópialo a mano.", "error"); } }
  });
}
