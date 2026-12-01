// Vistas de index.html: ingreso y, solo si todavía no existe ningún usuario, el registro del primer administrador.
// Las demás cuentas las crea el administrador desde Equipo.
import { $, campo, esc } from "./dom.js";
export { mostrarErroresFormulario, leerFormulario } from "./dom.js";

export function renderizar(contenedor = $("#auth-panel")) {
  contenedor.innerHTML = `
    <form id="form-auth" novalidate>
      <p class="alerta" data-error-general hidden></p>
      ${campo("email", "Correo", `<input id="f-email" name="email" type="email" autocomplete="email" placeholder="correo@ejemplo.com">`)}
      ${campo("password", "Contraseña", `<input id="f-password" name="password" type="password" autocomplete="current-password">`)}
      <button class="btn btn-oro btn-ancho" type="submit">Ingresar</button>
      <p class="sub nota-acceso">¿No tienes cuenta? Pídesela al administrador.</p>
    </form>`;
}

export const obtenerFormulario = () => $("#form-auth");

export function renderizarRegistro(contenedor = $("#auth-panel")) {
  contenedor.innerHTML = `
    <form id="form-auth" novalidate>
      <p class="alerta alerta-info">Aún no hay usuarios. Crea la cuenta del <strong>administrador</strong>; después él agregará al resto del equipo.</p>
      <p class="alerta" data-error-general hidden></p>
      ${campo("nombre", "Nombre", `<input id="f-nombre" name="nombre" type="text" autocomplete="name" placeholder="Tu nombre">`)}
      ${campo("email", "Correo", `<input id="f-email" name="email" type="email" autocomplete="email" placeholder="correo@ejemplo.com">`)}
      ${campo("password", "Contraseña (mínimo 6)", `<input id="f-password" name="password" type="password" autocomplete="new-password">`)}
      ${campo("confirmar", "Repite la contraseña", `<input id="f-confirmar" name="confirmar" type="password" autocomplete="new-password">`)}
      <button class="btn btn-oro btn-ancho" type="submit">Crear administrador</button>
    </form>`;
}

export const mostrarSinConexion = (mensaje, contenedor = $("#auth-panel")) => {
  contenedor.innerHTML = `<p class="alerta">${esc(mensaje)}</p><button class="btn btn-sec btn-ancho" onclick="location.reload()">Reintentar</button>`;
};
