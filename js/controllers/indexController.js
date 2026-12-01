// Controlador de index.html: inicio de sesión. Si todavía no existe ningún usuario, ofrece registrar al primer administrador.
import { guardarToken, haySesion, cerrarSesion } from "../sesion.js";
import * as AuthService from "../services/auth.service.js";
import * as AuthModel from "../models/AuthModel.js";
import { RAIZ } from "../config.js";
import * as Vista from "../views/AuthView.js";

const irAlPanel = (rol) => location.replace(`${RAIZ}html/${AuthModel.paginaDe(AuthModel.seccionInicial(rol))}`);

async function iniciarSesion(datos) {
  const res = await AuthService.login(datos);
  if (res.status === 200) { guardarToken(res.data.token); irAlPanel(res.data.usuario.rol); return null; }
  return res;
}

async function enviarLogin(formulario) {
  const datos = Vista.leerFormulario(formulario);
  const errores = AuthModel.validarLogin(datos);
  if (Object.keys(errores).length) return Vista.mostrarErroresFormulario(formulario, errores);
  const res = await iniciarSesion(datos);
  if (res) Vista.mostrarErroresFormulario(formulario, res.data.errores ?? { _general: res.data.mensaje });
}

async function enviarRegistro(formulario) {
  const datos = Vista.leerFormulario(formulario);
  const errores = AuthModel.validarRegistro(datos);
  if (Object.keys(errores).length) return Vista.mostrarErroresFormulario(formulario, errores);
  const res = await AuthService.registrar({ nombre: datos.nombre.trim(), email: datos.email.trim(), password: datos.password, rol: "admin" });
  if (res.status !== 201) return Vista.mostrarErroresFormulario(formulario, res.data.errores ?? { _general: res.data.mensaje });
  const entrada = await iniciarSesion({ email: datos.email, password: datos.password });
  if (entrada) Vista.mostrarErroresFormulario(formulario, { _general: entrada.data.mensaje });
}

async function iniciar() {
  if (haySesion()) {                       // ya hay un token: se pregunta a la API si sigue siendo válido
    const yo = await AuthService.yo();
    if (yo.status === 200) return irAlPanel(yo.data.usuario.rol);
    if (yo.status === 401) cerrarSesion();
  }
  const estado = await AuthService.estado();
  if (estado.status !== 200) return Vista.mostrarSinConexion(estado.data.mensaje ?? "No se pudo consultar el servidor.");

  const registro = !estado.data.hayUsuarios;
  if (registro) Vista.renderizarRegistro(); else Vista.renderizar();
  const formulario = Vista.obtenerFormulario();
  formulario.addEventListener("submit", (e) => { e.preventDefault(); (registro ? enviarRegistro : enviarLogin)(formulario); });
}

iniciar();
