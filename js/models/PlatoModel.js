// Reglas de los platos: validación, normalización, filtros e imágenes.
import { RAIZ } from "../config.js";
export const CATEGORIAS = ["Entrada", "Plato fuerte", "Postre", "Bebida"];

export function validar({ nombre, descripcion, categoria, precio }) {
  const errores = {};
  if (nombre.trim().length < 3) errores.nombre = "El nombre debe tener al menos 3 caracteres.";
  if (descripcion.trim().length < 10) errores.descripcion = "Describe el plato en al menos 10 caracteres.";
  if (!CATEGORIAS.includes(categoria)) errores.categoria = "Elige una categoría.";
  if (!(Number(precio) > 0)) errores.precio = "El precio debe ser mayor que cero.";
  else if (Number(precio) > 500000) errores.precio = "El precio no puede superar $500.000.";
  return errores;
}

// Convierte lo que escribió el usuario en el objeto que espera la API.
export function normalizar(datos, imagen, receta = []) {
  return {
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion.trim(),
    categoria: datos.categoria,
    precio: Number(datos.precio),
    etiquetas: datos.etiquetas.split(",").map((e) => e.trim()).filter(Boolean),
    disponible: Boolean(datos.disponible),
    imagen,
    receta,
  };
}

// La foto puede ser un enlace (http/https) o una imagen subida (data URL).
export function rutaImagen(imagen) {
  if (!imagen) return `${RAIZ}assets/sin-foto.svg`;
  if (/^(data:|https?:\/\/)/.test(imagen)) return imagen; // foto subida o enlace a una foto en internet
  return imagen;
}

export function filtrar(platos, { categoria = "", texto = "", soloDisponibles = false } = {}) {
  const buscado = texto.trim().toLowerCase();
  return platos.filter((p) =>
    (!categoria || p.categoria === categoria) &&
    (!soloDisponibles || p.disponible) &&
    (!buscado || [p.nombre, p.descripcion, ...p.etiquetas].join(" ").toLowerCase().includes(buscado)));
}

// Reduce la foto en un <canvas> para no llenar el almacenamiento. Devuelve una data URL JPEG.
export function comprimirImagen(archivo, anchoMax = 800, calidad = 0.75) {
  return new Promise((resolver, rechazar) => {
    if (!archivo.type.startsWith("image/")) return rechazar(new Error("El archivo debe ser una imagen."));
    const lector = new FileReader();
    lector.onerror = () => rechazar(new Error("No se pudo leer la imagen."));
    lector.onload = () => {
      const img = new Image();
      img.onerror = () => rechazar(new Error("La imagen no es válida."));
      img.onload = () => {
        const escala = Math.min(1, anchoMax / img.width);
        const lienzo = document.createElement("canvas");
        lienzo.width = Math.round(img.width * escala);
        lienzo.height = Math.round(img.height * escala);
        lienzo.getContext("2d").drawImage(img, 0, 0, lienzo.width, lienzo.height);
        resolver(lienzo.toDataURL("image/jpeg", calidad));
      };
      img.src = lector.result;
    };
    lector.readAsDataURL(archivo);
  });
}
