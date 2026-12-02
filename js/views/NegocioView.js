// Negocio (admin): datos de la factura, menú QR y menú QR.
import { $, esc, abrirModal, campo } from "./dom.js";
import { RAIZ } from "../config.js";
export { mostrarErroresFormulario, leerFormulario } from "./dom.js";

// Rellena los campos del formulario (el HTML ya viene escrito en negocio.html).
export function rellenar(negocio, urlMenu) {
  const f = $("#form-negocio");
  ["nombre", "nit", "telefono", "direccion", "mensaje", "propina"].forEach((k) => { f.elements[k].value = negocio[k] ?? ""; });
  $("#f-url").value = urlMenu;
  $("#abrir-menu").href = urlMenu;
}

export const dibujarQR = (svg) => { $("#qr-caja").innerHTML = svg; };
export const mostrarErrorUrl = (msg) => { $("#error-url").textContent = msg; };
export const actualizarEnlace = (url) => { $("#abrir-menu").href = url; };

export function abrirCartel(svg, nombre, url) {
  const fondo = abrirModal(`<div class="cartel" id="factura-impresion"><img class="cartel-logo" src="${RAIZ}assets/logo.png" alt="" width="120" height="120"><p class="cartel-marca">${esc(nombre)}</p><p class="cartel-titulo">Mira nuestro menú desde tu celular</p>
    <div class="cartel-qr">${svg}</div><p class="cartel-paso">Abre la cámara, apunta al código y toca el enlace.</p><small>${esc(url)}</small></div>
    <div class="acciones-modal no-imprimir"><button class="btn btn-sec" data-cerrar>Cerrar</button><button class="btn btn-oro" data-imprimir>Imprimir</button></div>`);
  fondo.classList.add("overlay-imprimir");
  fondo.querySelector("[data-cerrar]").onclick = () => fondo.remove();
  fondo.querySelector("[data-imprimir]").onclick = () => window.print();
}
