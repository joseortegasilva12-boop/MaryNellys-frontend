// Datos del negocio (salen en la factura y en el menú).
import { get, put } from "./api.js";

export const obtener = () => get("/negocio");                  // pública: el menú QR muestra el nombre
export const guardarConfig = (cuerpo) => put("/negocio", cuerpo);
