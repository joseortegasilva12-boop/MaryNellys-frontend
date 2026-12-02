// Barra lateral y barra superior del panel. El esqueleto (aside, header, main) ya está escrito en cada HTML;
// aquí solo se llenan con el menú del rol y los datos del usuario.
import { $, esc } from "./dom.js";
import { RAIZ } from "../config.js";

export function renderizar({ usuario, etiquetaRol, secciones, actual, ocultarSidebar }) {
  const menu = secciones.map((s) =>
    `<a class="nav-item ${s.id === actual ? "activo" : ""}" href="${s.href}">${esc(s.titulo)}</a>`).join("");
  if (ocultarSidebar) {
    $("#app").classList.add("sin-sidebar");
    $("#barra-lateral").remove();
  } else {
    $("#barra-lateral").innerHTML = `
      <div class="marca"><img class="logo-mini" src="${RAIZ}assets/logo-pequeno.png" alt="" width="48" height="48"><div><strong>MaryNellys</strong><small>Panel operativo</small></div></div>
      <nav>${menu}</nav>
      <a class="nav-item nav-carta" href="${RAIZ}html/menu-cliente.html" target="_blank" rel="noopener">Ver menú público</a>`;
  }
  $("#barra-superior").innerHTML = `
    <strong class="topbar-titulo">${esc(secciones.find((s) => s.id === actual)?.titulo ?? "")}</strong>
    <span class="usuario">${esc(usuario.nombre)} · ${esc(etiquetaRol)}</span>
    <button class="btn btn-sec" id="salir">Salir</button>`;
  return $("#vista");
}
