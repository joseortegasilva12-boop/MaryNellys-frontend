// Utilidades de fecha en HORA LOCAL (el original usaba UTC y las ventas de la noche caían en el día siguiente).
const dos = (n) => String(n).padStart(2, "0");

export const fechaLocal = (fecha = new Date()) => {
  const d = fecha instanceof Date ? fecha : new Date(fecha);
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
};
export const mesLocal = (fecha = new Date()) => fechaLocal(fecha).slice(0, 7);
export const horaLocal = (iso) => new Date(iso).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
export const fechaLarga = (iso) => new Date(iso).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });
export const fechaHora = (iso) => `${fechaLarga(iso)} · ${horaLocal(iso)}`;

// Rangos predefinidos → { desde, hasta } como YYYY-MM-DD (inclusive).
export function rango(tipo, hoy = new Date()) {
  const h = fechaLocal(hoy);
  if (tipo === "hoy") return { desde: h, hasta: h };
  if (tipo === "semana") {
    const d = new Date(hoy); const dia = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dia);
    return { desde: fechaLocal(d), hasta: h };
  }
  if (tipo === "mes") return { desde: h.slice(0, 8) + "01", hasta: h };
  return { desde: "", hasta: "" };
}

export const dentroDeRango = (iso, { desde, hasta }) => {
  const f = fechaLocal(iso);
  return (!desde || f >= desde) && (!hasta || f <= hasta);
};
