// Punto de entrada de TODAS las páginas. Cada página declara <body data-page="...">.
//   login        → controllers/indexController.js   (index.html)
//   menu-cliente → controllers/menuController.js    (público, sin sesión)
//   el resto     → panel: verifica el token con la API, dibuja el shell y monta el controlador de la sección.
import { RAIZ } from "./config.js";
import { obtenerToken, cerrarSesion } from "./sesion.js";
import * as AuthService from "./services/auth.service.js";
import * as AuthModel from "./models/AuthModel.js";

const irA = (ruta) => location.replace(`${RAIZ}${ruta}`);
const salir = () => { cerrarSesion(); irA("index.html"); };

const CONTROLADORES = {
  platos: () => import("./controllers/platosController.js"),
  mesas: () => import("./controllers/mesasController.js"),
  cocina: () => import("./controllers/cocinaController.js"),
  caja: () => import("./controllers/cajaController.js"),
  ventas: () => import("./controllers/ventasController.js"),
  inventario: () => import("./controllers/inventarioController.js"),
  equipo: () => import("./controllers/equipoController.js"),
  negocio: () => import("./controllers/negocioController.js"),
};

async function iniciarPanel(pagina) {
  if (!obtenerToken()) return salir();
  const res = await AuthService.yo(); // el rol sale de la base de datos, no de lo guardado en el navegador
  if (res.status === 401) return salir();
  if (res.status !== 200) {
    document.querySelector("#app").innerHTML = `<main class="pagina"><p class="alerta">${res.data.mensaje ?? "No se pudo conectar con el servidor."}</p><button class="btn btn-sec" onclick="location.reload()">Reintentar</button></main>`;
    return;
  }
  const usuario = res.data.usuario;
  const seccion = AuthModel.seccionDePagina(pagina);
  if (!AuthModel.seccionInicial(usuario.rol)) return salir();
  if (!AuthModel.puedeAcceder(usuario.rol, seccion)) return irA(`html/${AuthModel.paginaDe(AuthModel.seccionInicial(usuario.rol))}`);

  const Shell = await import("./views/ShellView.js");
  const contenedor = Shell.renderizar({
    usuario,
    etiquetaRol: AuthModel.ETIQUETA_ROL[usuario.rol],
    secciones: AuthModel.seccionesDe(usuario.rol).map((id) => ({ id, titulo: AuthModel.SECCIONES[id], href: `${RAIZ}html/${AuthModel.paginaDe(id)}` })),
    actual: seccion,
    ocultarSidebar: usuario.rol === "cocina", // la cocina trabaja en pantalla completa
  });
  document.querySelector("#salir").addEventListener("click", salir);
  const modulo = await CONTROLADORES[seccion]();
  await modulo.montar(contenedor, usuario);
}

const pagina = document.body.dataset.page;
if (pagina === "login") import("./controllers/indexController.js");
else if (pagina === "menu-cliente") import("./controllers/menuController.js");
else iniciarPanel(pagina);
