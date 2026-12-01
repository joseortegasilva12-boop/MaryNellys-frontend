// Sección Equipo (admin): crear personas y cuentas, activar o desactivar.
import * as Servicio from "../services/equipo.service.js";
import { validarAcceso, validarEmpleado } from "../models/EquipoModel.js";
import * as Vista from "../views/EquipoView.js";
import { $, toast, cerrarModal, confirmar } from "../views/dom.js";
import { verificar } from "./verificar.js";

export async function montar(contenedor, usuario) {
  let equipo = [];

  async function cargar() {
    const res = await Servicio.listar();
    if (!verificar(res)) return;
    equipo = res.data;
    Vista.renderizarTabla(equipo, usuario?.id);
  }

  function formulario(emp = null) {
    const esMiCuenta = Boolean(emp && emp.usuarioId === usuario?.id);
    const fondo = Vista.abrirFormulario(emp, esMiCuenta);
    const form = $("#form-equipo", fondo);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const datos = Vista.leerFormulario(form);
      const tieneAcceso = Boolean(emp?.acceso) || datos.darAcceso;
      const errores = validarEmpleado(datos);
      if (tieneAcceso) Object.assign(errores, validarAcceso(datos, { exigirPassword: !emp?.acceso }));
      if (Object.keys(errores).length) return Vista.mostrarErroresFormulario(form, errores);
      const acceso = tieneAcceso ? { email: datos.email, password: datos.password, rol: esMiCuenta ? "admin" : datos.rol } : null;
      const res = emp ? await Servicio.actualizar(emp.id, { ...datos, activo: emp.activo, acceso }) : await Servicio.crear({ ...datos, acceso });
      if (res.status === 400 && res.data.errores) return Vista.mostrarErroresFormulario(form, res.data.errores);
      if (!verificar(res)) return;
      cerrarModal(fondo);
      toast(emp ? "Integrante actualizado" : "Integrante creado");
      await cargar();
    });
  }

  async function cambiarEstado(emp) {
    if (emp.usuarioId === usuario?.id) return toast("No puedes desactivar tu propia cuenta.", "error");
    if (emp.activo && !(await confirmar(`${emp.nombre} dejará de aparecer en la nómina nueva y no podrá ingresar al sistema.`, "Desactivar"))) return;
    const res = await Servicio.actualizar(emp.id, { nombre: emp.nombre, cargo: emp.cargo, activo: !emp.activo, acceso: null });
    if (res.status === 400) return toast(res.data.mensaje, "error");
    if (!verificar(res)) return;
    toast(emp.activo ? "Integrante desactivado" : "Integrante activado");
    await cargar();
  }

  Vista.renderizarBase(contenedor);
  contenedor.addEventListener("click", (e) => {
    const boton = e.target.closest("[data-accion]");
    if (!boton) return;
    const emp = equipo.find((x) => x.id === Number(boton.dataset.id));
    if (boton.dataset.accion === "nuevo") formulario();
    if (boton.dataset.accion === "editar") formulario(emp);
    if (boton.dataset.accion === "estado") cambiarEstado(emp);
  });
  await cargar();
}
