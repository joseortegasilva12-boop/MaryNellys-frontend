// Estructura del panel: barra lateral y barra superior según el rol.
import { $, esc } from "./dom.js";
import { RAIZ } from "../config.js";

export function renderizar({ usuario, etiquetaRol, secciones, actual, ocultarSidebar }) {
  const menu = secciones.map((s) =>
    `<a class="nav-item ${s.id === actual ? "activo" : ""}" href="${s.href}">${esc(s.titulo)}</a>`).join("");
  $("#app").className = ocultarSidebar ? "app sin-sidebar" : "app";
  $("#app").innerHTML = `
    ${ocultarSidebar ? "" : `<aside class="sidebar">
      <div class="marca"><img class="logo-mini" src="${RAIZ}assets/logo-pequeno.png" alt="" width="48" height="48"><div><strong>MaryNellys</strong><small>Panel operativo</small></div></div>
      <nav>${menu}</nav>
      <a class="nav-item nav-carta" href="${RAIZ}html/menu-cliente.html" target="_blank" rel="noopener">Ver menú público</a>
    </aside>`}
    <div class="contenido">
      <header class="topbar">
        <strong class="topbar-titulo">${esc(secciones.find((s) => s.id === actual)?.titulo ?? "")}</strong>
        <span class="usuario">${esc(usuario.nombre)} · ${esc(etiquetaRol)}</span>
        <button class="btn btn-sec" id="salir">Salir</button>
      </header>
      <main id="vista" class="pagina"></main>
    </div>`;
  return $("#vista");
}
