// Utilidades de DOM compartidas por todas las vistas. Aquí no hay reglas de negocio.
export const $ = (selector, raiz = document) => raiz.querySelector(selector);
export const $$ = (selector, raiz = document) => [...raiz.querySelectorAll(selector)];

export const esc = (texto) =>
  String(texto ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const moneda = (valor) => "$" + Math.round(valor).toLocaleString("es-CO");

export function toast(mensaje, tipo = "ok") {
  const aviso = document.createElement("div");
  aviso.className = `toast ${tipo}`;
  aviso.setAttribute("role", "status");
  aviso.textContent = mensaje;
  document.body.append(aviso);
  requestAnimationFrame(() => aviso.classList.add("visible"));
  setTimeout(() => { aviso.classList.remove("visible"); setTimeout(() => aviso.remove(), 300); }, 2800);
}

export function abrirModal(html) {
  const fondo = document.createElement("div");
  fondo.className = "overlay";
  fondo.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  document.body.append(fondo);
  fondo.addEventListener("mousedown", (e) => { if (e.target === fondo) fondo.remove(); });
  fondo.querySelector("input, select, textarea, button")?.focus();
  return fondo;
}

export const cerrarModal = (fondo) => fondo?.remove();

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.querySelector(".overlay:last-of-type")?.remove();
});

export function confirmar(mensaje, textoBoton = "Eliminar") {
  return new Promise((resolver) => {
    const fondo = abrirModal(`<h2>¿Seguro?</h2><p>${esc(mensaje)}</p>
      <div class="acciones-modal"><button class="btn btn-sec" data-no>Cancelar</button>
      <button class="btn btn-peligro" data-si>${esc(textoBoton)}</button></div>`);
    fondo.querySelector("[data-no]").onclick = () => { fondo.remove(); resolver(false); };
    fondo.querySelector("[data-si]").onclick = () => { fondo.remove(); resolver(true); };
  });
}

// ----- Errores por campo -----
export function limpiarErrores(formulario) {
  formulario.querySelectorAll(".invalido").forEach((el) => { el.classList.remove("invalido"); el.removeAttribute("aria-invalid"); });
  formulario.querySelectorAll("[data-error-for]").forEach((el) => { el.textContent = ""; });
  const general = formulario.querySelector("[data-error-general]");
  if (general) { general.textContent = ""; general.hidden = true; }
}

// Pinta cada mensaje debajo de su <input>. La clave "_general" va en el aviso superior.
export function mostrarErroresFormulario(formulario, errores) {
  limpiarErrores(formulario);
  Object.entries(errores).forEach(([campo, mensaje]) => {
    if (campo === "_general") {
      const general = formulario.querySelector("[data-error-general]");
      if (general) { general.textContent = mensaje; general.hidden = false; }
      return;
    }
    const entrada = formulario.elements[campo];
    entrada?.classList.add("invalido");
    entrada?.setAttribute("aria-invalid", "true");
    const lugar = formulario.querySelector(`[data-error-for="${campo}"]`);
    if (lugar) lugar.textContent = mensaje;
  });
  formulario.querySelector(".invalido")?.focus();
}

export function leerFormulario(formulario) {
  const datos = {};
  new FormData(formulario).forEach((valor, clave) => { datos[clave] = valor; });
  formulario.querySelectorAll("input[type=checkbox]").forEach((c) => { datos[c.name] = c.checked; });
  return datos;
}

// Campo de formulario con su espacio para el error.
export const campo = (nombre, etiqueta, control) =>
  `<div class="campo"><label for="f-${nombre}">${etiqueta}</label>${control}<span class="error-campo" data-error-for="${nombre}"></span></div>`;

// ----- Motivo obligatorio (cancelaciones, cambios y anulaciones) -----
// Devuelve el texto del motivo, o null si la persona se arrepiente.
export function pedirMotivo({ titulo, mensaje = "", opciones = [], textoBoton = "Confirmar", peligro = true }) {
  return new Promise((resolver) => {
    const fondo = abrirModal(`<h2>${esc(titulo)}</h2>${mensaje ? `<p class="sub">${esc(mensaje)}</p>` : ""}
      <form id="form-motivo" novalidate>
        ${opciones.length ? `<div class="campo"><label for="m-opcion">Motivo</label><select id="m-opcion" name="opcion">${opciones.map((o) => `<option>${esc(o)}</option>`).join("")}</select></div>` : ""}
        <div class="campo"><label for="m-detalle">${opciones.length ? "Detalle (obligatorio si eliges «Otro»)" : "¿Por qué?"}</label>
          <textarea id="m-detalle" name="detalle" rows="3" placeholder="Escribe lo que pasó para dejar constancia…"></textarea>
          <span class="error-campo" data-error-for="detalle"></span></div>
        <div class="acciones-modal"><button type="button" class="btn btn-sec" data-no>Volver</button>
          <button class="btn ${peligro ? "btn-peligro" : "btn-oro"}">${esc(textoBoton)}</button></div></form>`);
    const formulario = fondo.querySelector("#form-motivo");
    fondo.querySelector("#m-detalle").focus();
    fondo.querySelector("[data-no]").onclick = () => { fondo.remove(); resolver(null); };
    formulario.addEventListener("submit", (e) => {
      e.preventDefault();
      const opcion = formulario.elements.opcion?.value ?? "";
      const detalle = formulario.elements.detalle.value.trim();
      const motivo = [opcion && opcion !== "Otro" ? opcion : "", detalle].filter(Boolean).join(" — ");
      if (motivo.length < 5) return mostrarErroresFormulario(formulario, { detalle: "Escribe el motivo (mínimo 5 caracteres) para dejar constancia." });
      fondo.remove();
      resolver(motivo);
    });
  });
}

// Imprime solo el contenido del modal de factura (el CSS @media print oculta el resto).
export const imprimir = () => window.print();

export const numero = (valor, decimales = 3) => Number(Number(valor).toFixed(decimales)).toLocaleString("es-CO");

// Si una foto de plato no carga (enlace roto), se muestra la imagen genérica. El evento error no burbujea: se captura.
document.addEventListener("error", (e) => {
  const img = e.target;
  if (img.tagName === "IMG" && img.dataset.plato !== undefined && !img.src.endsWith("sin-foto.svg")) img.src = new URL("../../assets/sin-foto.svg", import.meta.url).href;
}, true);
