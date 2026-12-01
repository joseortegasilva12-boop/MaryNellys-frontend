// Generador de códigos QR (modo byte, corrección de errores M, versiones 1–10 → hasta 213 caracteres).
// Sin dependencias: sirve para el QR del menú aunque no haya internet.

// [bytes de datos totales, bytes EC por bloque, bloques grupo 1 [n, datos], bloques grupo 2 [n, datos]]
const VERSIONES_M = [
  null,
  { ec: 10, grupos: [[1, 16]] },
  { ec: 16, grupos: [[1, 28]] },
  { ec: 26, grupos: [[1, 44]] },
  { ec: 18, grupos: [[2, 32]] },
  { ec: 24, grupos: [[2, 43]] },
  { ec: 16, grupos: [[4, 27]] },
  { ec: 18, grupos: [[4, 31]] },
  { ec: 22, grupos: [[2, 38], [2, 39]] },
  { ec: 22, grupos: [[3, 36], [2, 37]] },
  { ec: 26, grupos: [[4, 43], [1, 44]] },
];
const ALINEACION = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

// ---- Campo de Galois GF(256) para Reed-Solomon ----
const EXP = new Array(512); const LOG = new Array(256);
(() => { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
const mul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

function generador(grado) {
  let poli = [1];
  for (let i = 0; i < grado; i++) {
    const sig = new Array(poli.length + 1).fill(0);
    poli.forEach((c, j) => { sig[j] ^= c; sig[j + 1] ^= mul(c, EXP[i]); });
    poli = sig;
  }
  return poli;
}

function restoRS(datos, grado) {
  const gen = generador(grado);
  const resto = new Array(grado).fill(0);
  datos.forEach((d) => {
    const factor = d ^ resto.shift();
    resto.push(0);
    gen.slice(1).forEach((g, i) => { resto[i] ^= mul(g, factor); });
  });
  return resto;
}

function aBytesUtf8(texto) { return [...new TextEncoder().encode(texto)]; }

function codificarDatos(bytes, version) {
  const v = VERSIONES_M[version];
  const capacidad = v.grupos.reduce((s, [n, d]) => s + n * d, 0);
  const bits = [];
  const poner = (valor, largo) => { for (let i = largo - 1; i >= 0; i--) bits.push((valor >>> i) & 1); };
  poner(0b0100, 4);
  poner(bytes.length, version < 10 ? 8 : 16);
  bytes.forEach((b) => poner(b, 8));
  poner(0, Math.min(4, capacidad * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const datos = [];
  for (let i = 0; i < bits.length; i += 8) datos.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let pad = 0xec; datos.length < capacidad; pad ^= 0xec ^ 0x11) datos.push(pad);
  return datos;
}

function entrelazar(datos, version) {
  const v = VERSIONES_M[version];
  const bloques = []; let pos = 0;
  v.grupos.forEach(([n, d]) => { for (let i = 0; i < n; i++) { bloques.push(datos.slice(pos, pos + d)); pos += d; } });
  const ecs = bloques.map((b) => restoRS(b, v.ec));
  const salida = [];
  const maxD = Math.max(...bloques.map((b) => b.length));
  for (let i = 0; i < maxD; i++) bloques.forEach((b) => { if (i < b.length) salida.push(b[i]); });
  for (let i = 0; i < v.ec; i++) ecs.forEach((e) => salida.push(e[i]));
  return salida;
}

// ---- Matriz ----
function crearMatriz(version, codewords) {
  const n = 17 + 4 * version;
  const m = Array.from({ length: n }, () => new Array(n).fill(false));
  const fija = Array.from({ length: n }, () => new Array(n).fill(false));
  const poner = (x, y, oscuro) => { if (x >= 0 && y >= 0 && x < n && y < n) { m[y][x] = oscuro; fija[y][x] = true; } };

  const buscador = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const dist = Math.max(Math.abs(dx), Math.abs(dy));
      poner(cx + dx, cy + dy, dist !== 4 && dist !== 2);
    }
  };
  buscador(3, 3); buscador(n - 4, 3); buscador(3, n - 4);
  for (let i = 0; i < n; i++) { if (!fija[6][i]) poner(i, 6, i % 2 === 0); if (!fija[i][6]) poner(6, i, i % 2 === 0); }
  const al = ALINEACION[version];
  al.forEach((cy, i) => al.forEach((cx, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) poner(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));
  // reservar zonas de formato y versión
  const reservar = (x, y) => { if (!fija[y][x]) poner(x, y, false); }; // no pisar la línea de sincronía
  for (let i = 0; i < 9; i++) { reservar(8, i); reservar(i, 8); }
  for (let i = 0; i < 8; i++) { reservar(n - 1 - i, 8); reservar(8, n - 1 - i); }
  poner(8, n - 8, true);
  if (version >= 7) for (let i = 0; i < 18; i++) { poner(n - 11 + (i % 3), Math.floor(i / 3), false); poner(Math.floor(i / 3), n - 11 + (i % 3), false); }

  // colocar datos en zigzag
  let i = 0;
  for (let derecha = n - 1; derecha >= 1; derecha -= 2) {
    if (derecha === 6) derecha = 5;
    for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) {
      const x = derecha - j;
      const arriba = ((derecha + 1) & 2) === 0;
      const y = arriba ? n - 1 - vert : vert;
      if (!fija[y][x] && i < codewords.length * 8) { m[y][x] = ((codewords[i >> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
    }
  }
  return { m, fija, n };
}

const MASCARAS = [
  (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function aplicarMascara(base, mascara) {
  const { m, fija, n } = base;
  return m.map((fila, y) => fila.map((v, x) => (fija[y][x] ? v : v !== MASCARAS[mascara](x, y))));
}

function bchFormato(datos) { let r = datos; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); return ((datos << 10) | r) ^ 0x5412; }
function bchVersion(v) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); return (v << 12) | r; }

function escribirInfo(m, n, version, mascara) {
  const bits = bchFormato((0 << 3) | mascara); // nivel M = 00
  const b = (i) => ((bits >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) m[i][8] = b(i);
  m[7][8] = b(6); m[8][8] = b(7); m[8][7] = b(8);
  for (let i = 9; i < 15; i++) m[8][14 - i] = b(i);
  for (let i = 0; i < 8; i++) m[8][n - 1 - i] = b(i);
  for (let i = 8; i < 15; i++) m[n - 15 + i][8] = b(i);
  m[n - 8][8] = true;
  if (version >= 7) {
    const vb = bchVersion(version);
    for (let i = 0; i < 18; i++) { const bit = ((vb >>> i) & 1) === 1; const a = n - 11 + (i % 3); const c = Math.floor(i / 3); m[c][a] = bit; m[a][c] = bit; }
  }
}

function penalizacion(m) {
  const n = m.length; let p = 0;
  const lineas = [...m, ...m.map((_, x) => m.map((fila) => fila[x]))];
  lineas.forEach((l) => {
    let corrida = 1;
    for (let i = 1; i <= n; i++) {
      if (i < n && l[i] === l[i - 1]) corrida++;
      else { if (corrida >= 5) p += 3 + (corrida - 5); corrida = 1; }
    }
    const txt = l.map((v) => (v ? 1 : 0)).join("");
    p += 40 * ((txt.match(/(?=10111010000|00001011101)/g) ?? []).length);
  });
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
  const oscuros = m.flat().filter(Boolean).length;
  p += Math.floor(Math.abs((oscuros * 100) / (n * n) - 50) / 5) * 10;
  return p;
}

// Devuelve una matriz de booleanos (true = módulo oscuro), sin zona de silencio.
export function crearQR(texto) {
  const bytes = aBytesUtf8(texto);
  let version = 1;
  const capacidad = (v) => VERSIONES_M[v].grupos.reduce((s, [n, d]) => s + n * d, 0) - (v < 10 ? 2 : 3);
  while (version <= 10 && bytes.length > capacidad(version)) version++;
  if (version > 10) throw new Error("La dirección es demasiado larga para el QR (máximo 213 caracteres).");
  const base = crearMatriz(version, entrelazar(codificarDatos(bytes, version), version));
  let mejor = null; let mejorP = Infinity;
  for (let mk = 0; mk < 8; mk++) {
    const m = aplicarMascara(base, mk);
    escribirInfo(m, base.n, version, mk);
    const p = penalizacion(m);
    if (p < mejorP) { mejorP = p; mejor = m; }
  }
  return mejor;
}

// SVG listo para mostrar o descargar (incluye la zona de silencio de 4 módulos).
export function qrComoSvg(texto, { modulo = 8, color = "#0F2D24" } = {}) {
  const m = crearQR(texto); const borde = 4; const lado = (m.length + borde * 2) * modulo;
  let rects = "";
  m.forEach((fila, y) => fila.forEach((v, x) => { if (v) rects += `M${(x + borde) * modulo} ${(y + borde) * modulo}h${modulo}v${modulo}h-${modulo}z`; }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}" width="${lado}" height="${lado}" role="img" aria-label="Código QR del menú"><rect width="${lado}" height="${lado}" fill="#fff"/><path d="${rects}" fill="${color}"/></svg>`;
}
