// Constantes globales del front-end.
// URL base de la API (back-end). Cambia el puerto si tu API corre en otro.
export const API_URL = "http://localhost:3000/api";

// Carpeta raíz del proyecto (donde están index.html, assets/, css/…), sin importar desde qué página se abra.
export const RAIZ = new URL("../", import.meta.url).href;
