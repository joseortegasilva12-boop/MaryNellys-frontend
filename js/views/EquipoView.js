// Equipo (admin): empleados y cuentas de acceso. Es el ÚNICO lugar donde se crean cuentas.
import { $, esc, abrirModal, campo } from "./dom.js";
import { ROLES, ETIQUETA_ROL } from "../models/AuthModel.js";
export { mostrarErroresFormulario, leerFormulario } from "./dom.js";

export function renderizarBase(contenedor) {
  contenedor.innerHTML = `
    <div class="cabecera-pagina"><div><h1>Equipo</h1><p class="sub">Solo tú, como administrador, puedes agregar personas y darles acceso al sistema.</p></div>
      <button class="btn btn-oro" data-accion="nuevo">+ Nuevo integrante</button></div>
    <div class="card tabla-caja"><table class="tabla"><thead><tr><th>Nombre</th><th>Cargo</th><th>Acceso al sistema</th><th>Estado</th><th></th></tr></thead>
      <tbody id="tabla-equipo"></tbody></table></div>`;
}

export function renderizarTabla(empleados, miUsuarioId = null) {
  $("#tabla-equipo").innerHTML = empleados.length ? empleados.map((e) => `
    <tr class="${e.activo ? "" : "fila-anulada"}"><td data-l="Nombre"><strong>${esc(e.nombre)}</strong></td><td data-l="Cargo">${esc(e.cargo)}</td>
      <td data-l="Acceso">${e.acceso ? `${esc(ETIQUETA_ROL[e.acceso.rol])}<br><small>${esc(e.acceso.email)}</small>` : `<small>Sin acceso</small>`}</td>
      <td data-l="Estado"><span class="insignia ${e.activo ? "libre" : "anulada"}">${e.activo ? "Activo" : "Inactivo"}</span></td>
      <td class="acciones"><button data-accion="editar" data-id="${e.id}">Editar</button>${e.usuarioId === miUsuarioId ? `<small class="suave">Tu cuenta</small>` : `<button class="${e.activo ? "peligro" : ""}" data-accion="estado" data-id="${e.id}">${e.activo ? "Desactivar" : "Activar"}</button>`}</td></tr>`).join("")
    : `<tr><td colspan="5" class="vacio">Aún no hay integrantes.</td></tr>`;
}

export function abrirFormulario(emp, esMiCuenta = false) {
  const e = emp ?? { nombre: "", cargo: "", acceso: null };
  const conAcceso = Boolean(e.acceso);
  const fondo = abrirModal(`<h2>${emp ? "Editar integrante" : "Nuevo integrante"}</h2>
    <form id="form-equipo" novalidate>
      ${campo("nombre", "Nombre completo", `<input id="f-nombre" name="nombre" value="${esc(e.nombre)}">`)}
      ${campo("cargo", "Cargo", `<input id="f-cargo" name="cargo" value="${esc(e.cargo)}" placeholder="Mesero, cocinero…">`)}
      <label class="interruptor texto"><input type="checkbox" name="darAcceso" id="f-dar-acceso" ${conAcceso ? "checked disabled" : ""}><span></span> ${conAcceso ? "Tiene acceso al sistema" : "Darle acceso al sistema"}</label>
      <div id="bloque-acceso" ${conAcceso ? "" : "hidden"} class="bloque-acceso">
        ${campo("email", "Correo de ingreso", `<input id="f-email" name="email" type="email" value="${esc(e.acceso?.email ?? "")}" autocomplete="off">`)}
        <div class="fila-2">${campo("password", conAcceso ? "Nueva contraseña (opcional)" : "Contraseña", `<input id="f-password" name="password" type="text" autocomplete="off" placeholder="Mínimo 6 caracteres">`)}
          ${campo("rol", "Rol", `<select id="f-rol" name="rol" ${esMiCuenta ? "disabled title=\"No puedes cambiar tu propio rol\"" : ""}>${ROLES.map((r) => `<option value="${r}" ${r === (e.acceso?.rol ?? "mesero") ? "selected" : ""}>${ETIQUETA_ROL[r]}</option>`).join("")}</select>`)}</div>
      </div>
      <p class="alerta" data-error-general hidden></p>
      <div class="acciones-modal"><button type="button" class="btn btn-sec" data-cerrar>Cancelar</button><button class="btn btn-oro">${emp ? "Guardar cambios" : "Crear integrante"}</button></div></form>`);
  fondo.querySelector("[data-cerrar]").onclick = () => fondo.remove();
  fondo.querySelector("#f-dar-acceso").addEventListener("change", (ev) => { fondo.querySelector("#bloque-acceso").hidden = !ev.target.checked; });
  return fondo;
}
