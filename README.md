# MaryNellys · Front-end

Página web del restaurante MaryNellys hecha con HTML, CSS y JavaScript puro (módulos ES). **No guarda datos en el navegador:** todo viene y va a la API (`marynellys-backend`) usando `fetch`.

## Cómo ejecutarlo
1. Enciende primero la API (mira el README del back-end). Por defecto responde en `http://localhost:3000/api`.
2. Si tu API usa otra dirección, cámbiala en `js/config.js` (`API_URL`).
3. Sirve esta carpeta con un servidor estático (los módulos ES no funcionan abriendo el archivo con doble clic):
   - Visual Studio Code → extensión **Live Server** → *Open with Live Server* sobre `index.html` (puerto 5500), o
   - `python -m http.server 8000` dentro de esta carpeta.
4. Esa dirección (`http://localhost:5500` o `:8000`) debe estar en `CORS_ORIGIN` del `.env` de la API.

## Primer uso
Si la base de datos está vacía, `index.html` muestra el formulario **«Crear administrador»**. Después de crearlo entras al panel y, desde **Equipo**, el administrador da acceso al mesero, a la cocina y a la caja. No existe el «Crear cuenta» para el público.

## Páginas
| Archivo | Qué hace |
|---|---|
| `index.html` | Ingreso (y registro del primer administrador) |
| `html/platos.html`, `mesas.html`, `cocina.html`, `caja.html`, `historial-ventas.html`, `inventario.html`, `usuarios.html`, `negocio.html` | Una página por sección del panel. Cada rol solo puede abrir las suyas |
| `html/menu-cliente.html` | Menú digital público (lo abre el código QR), sin sesión |

## Estructura
```
marynellys-frontend/
├── index.html          ingreso
├── html/               una página por sección
├── css/                base, layout, responsive
├── assets/             logo, favicon, imagen genérica de plato
└── js/
    ├── main.js         punto de entrada de todas las páginas (data-page)
    ├── config.js       URL de la API
    ├── sesion.js       guarda SOLO el token en localStorage
    ├── controllers/    un controlador por página (conecta modelo, vista y service)
    ├── models/         reglas y cálculos sin DOM
    ├── views/          funciones que dibujan HTML
    ├── services/       fetch hacia la API: api.js, auth.service.js, platos.service.js, inventario.service.js,
    │                   comandas.service.js, equipo.service.js, config.service.js
    └── lib/qr.js       generador del código QR
```

## Cómo se conecta con la API
- `services/api.js` hace todos los `fetch`, manda `Content-Type: application/json` y, si hay sesión, `Authorization: Bearer <token>`.
- Cada función de un service devuelve `{ status, data }`; las páginas revisan el código HTTP: **200/201** ok, **204** borrado, **400** errores de validación, **401** sesión vencida (vuelve a `index.html`), **403/404** mensaje en pantalla.
- **Errores por campo:** cuando la API responde 400 con `{ errores: { campo: "mensaje" } }`, cada mensaje se muestra debajo de su campo (`mostrarErroresFormulario`). Los formularios también validan antes de enviar.
- `localStorage` solo contiene `mn.token`. El nombre y el rol se piden a `GET /auth/me` al abrir cada página del panel, así que el rol siempre es el que está en la base de datos.
- El panel se actualiza solo: la cocina cada 10 s y la caja cada 15 s.

## Notas
- Las fotos de los platos pueden ser un enlace a una imagen en internet o una imagen subida; si el enlace falla se muestra una imagen genérica.
- Este repositorio no incluye `.env` ni `node_modules` (el front no los necesita).
