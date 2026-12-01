// Negocio (admin): datos de la factura, menú QR y menú QR.
import { $, esc, abrirModal, campo } from "./dom.js";
import { RAIZ } from "../config.js";
export { mostrarErroresFormulario, leerFormulario } from "./dom.js";

export function renderizarBase(contenedor, negocio, urlMenu) {
  contenedor.innerHTML = `
    <div class="cabecera-pagina"><div><h1>Negocio y menú QR</h1><p class="sub">Los datos de la factura y el código QR que lleva a tus clientes al menú en su celular.</p></div></div>
    <div class="dos-col">
      <form class="card pad" id="form-negocio" novalidate><h2>Datos de la factura</h2>
        ${campo("nombre", "Nombre del restaurante", `<input id="f-nombre" name="nombre" value="${esc(negocio.nombre)}">`)}
        <div class="fila-2">${campo("nit", "NIT", `<input id="f-nit" name="nit" value="${esc(negocio.nit)}">`)}${campo("telefono", "Teléfono", `<input id="f-telefono" name="telefono" value="${esc(negocio.telefono)}">`)}</div>
        ${campo("direccion", "Dirección", `<input id="f-direccion" name="direccion" value="${esc(negocio.direccion)}">`)}
        ${campo("mensaje", "Mensaje al pie de la factura", `<input id="f-mensaje" name="mensaje" value="${esc(negocio.mensaje)}">`)}
        ${campo("propina", "Propina sugerida (%)", `<input id="f-propina" name="propina" type="number" min="0" max="30" value="${esc(negocio.propina)}">`)}
        <p class="alerta" data-error-general hidden></p><button class="btn btn-oro">Guardar datos</button></form>
      <div class="card pad"><h2>Menú digital con código QR</h2>
        <div class="qr-caja" id="qr-caja"></div>
        <div class="campo"><label for="f-url">Dirección que abre el QR</label><input id="f-url" value="${esc(urlMenu)}" inputmode="url"><span class="error-campo" id="error-url"></span></div>
        <p class="sub">Para que un celular lo abra, esta dirección debe ser alcanzable desde su red (por ejemplo <code>http://192.168.1.20:8000/html/menu-cliente.html</code> en el mismo Wi‑Fi, o tu dominio cuando lo publiques).</p>
        <div class="acciones-modal" style="justify-content:flex-start;flex-wrap:wrap">
          <button class="btn btn-oro" data-accion="cartel">Imprimir cartel</button><button class="btn btn-sec" data-accion="png">Descargar PNG</button>
          <button class="btn btn-sec" data-accion="copiar">Copiar enlace</button><a class="btn btn-sec" id="abrir-menu" href="${esc(urlMenu)}" target="_blank" rel="noopener">Abrir menú</a></div></div>
    </div>`;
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
