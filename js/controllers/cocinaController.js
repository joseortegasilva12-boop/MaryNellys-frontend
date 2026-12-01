// Sección Cocina: tablero KDS que se actualiza solo.
import * as Servicio from "../services/comandas.service.js";
import * as Modelo from "../models/ComandaModel.js";
import * as Vista from "../views/CocinaView.js";
import { verificar } from "./verificar.js";

export async function montar(contenedor) {
  async function refrescar() {
    const res = await Servicio.listarComandas();
    if (!verificar(res)) return;
    const porEstado = { pendiente: [], lista: [] };
    res.data.sort((a, b) => a.creadaEn - b.creadaEn).forEach((c) => {
      const minutos = Modelo.minutosEspera(c.creadaEn);
      // Comandas viejas en «preparando» (de antes de este cambio) se tratan como pendientes.
      const estado = c.estado === "lista" ? "lista" : "pendiente";
      porEstado[estado].push({
        ...c, minutos, semaforo: c.estado === "lista" ? "verde" : Modelo.semaforo(minutos),
        siguiente: Modelo.SIGUIENTE_ESTADO[estado],
      });
    });
    Vista.renderizar(contenedor, porEstado);
  }

  contenedor.addEventListener("click", async (e) => {
    const boton = e.target.closest("[data-comanda]");
    if (!boton) return;
    const res = await Servicio.cambiarEstadoComanda(boton.dataset.comanda, boton.dataset.estado);
    if (verificar(res)) refrescar();
  });

  // Se actualiza sola cada 10 s para ver los pedidos nuevos.
  const temporizador = setInterval(refrescar, 10000);
  await refrescar();
  return () => clearInterval(temporizador);
}
