// Regenera todo: portadas, historias, preview.html, guia-de-publicacion.md y pendientes.md
// Uso:  node generar.mjs                 (todo)
//       node generar.mjs sevenlab:empeza (solo portadas + ese destacado; no toca los documentos)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(RAIZ, "contenido.json"), "utf8"));
const filtros = process.argv.slice(2).filter((a) => a.includes(":"));
const pad = (n) => String(n).padStart(2, "0");

// ---------- validación del contenido ----------
const textoPlano = (h) => [h.titulo, h.texto, h.nota, h.pregunta, h.respuesta, h.nombre, h.meta, h.frase, h.etiqueta, h.valor, h.unidad,
  ...(h.lista || []), ...(h.filas || []).flat(), ...(h.datos || []).flatMap((d) => [d.valor, d.unidad])].filter(Boolean).join(" ");
const palabras = (s) => s.replace(/[*\n]/g, " ").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const errores = [];
for (const d of data.destacados) for (const h of d.historias) {
  const id = `${d.marca}/${d.slug}/${h.n}`;
  const t = textoPlano(h);
  if (h.estado === "lista") {
    if (/\[|\]|CONFIRMAR|PENDIENTE/i.test(t)) errores.push(`${id}: está "lista" pero tiene un dato sin confirmar`);
    if (h.motivo) errores.push(`${id}: está "lista" pero conserva "motivo"`);
  } else if (h.estado === "pendiente") {
    if (!h.motivo) errores.push(`${id}: pendiente sin motivo`);
  } else errores.push(`${id}: estado desconocido "${h.estado}"`);
  if (!["lista", "tabla", "dato"].includes(h.tipo) && palabras(t) > 25) errores.push(`${id}: ${palabras(t)} palabras (máx. 25)`);
}
if (errores.length) { console.error("Contenido con errores:\n- " + errores.join("\n- ")); process.exit(1); }

// ---------- rutas ----------
const nombreBase = (d, n) => `${d.marca}-${pad(d.orden)}-${d.slug}${n == null ? "" : "-" + pad(n)}.png`;
const rutaPortada = (d) => `exports/${d.marca}/portadas/${nombreBase(d)}`;
const carpeta = (d) => `${pad(d.orden)}-${d.slug}`;
const rutaHistoria = (d, h, estado = h.estado) =>
  estado === "lista" ? `exports/${d.marca}/historias/${carpeta(d)}/${nombreBase(d, h.n)}` : `pendientes/${d.marca}/${carpeta(d)}/${nombreBase(d, h.n)}`;

// ---------- servidor local (para que las plantillas lean contenido.json, fuentes, íconos y fotos) ----------
const MIME = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ttf": "font/ttf" };
const server = http.createServer((req, res) => {
  const p = path.join(RAIZ, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": MIME[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URLBASE = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("Error en plantilla:", e.message));

async function exportar(url, destino) {
  await page.goto(URLBASE + url, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__listo === true, null, { timeout: 30000 });
  const problemas = await page.evaluate(() => window.__problemas || []);
  fs.mkdirSync(path.dirname(path.join(RAIZ, destino)), { recursive: true });
  await page.locator(".lienzo").screenshot({ path: path.join(RAIZ, destino) });
  return problemas;
}

const incluido = (d) => !filtros.length || filtros.includes(`${d.marca}:${d.slug}`);
const informe = [];
let nP = 0, nL = 0, nPend = 0;
for (const d of data.destacados) {
  const prob = await exportar(`/plantillas/portada.html?marca=${d.marca}&d=${d.slug}`, rutaPortada(d));
  nP++;
  if (!incluido(d)) continue;
  for (const h of d.historias) {
    // la pieza vive en un solo lugar: se borra la copia del otro estado
    for (const e of ["lista", "pendiente"]) fs.rmSync(path.join(RAIZ, rutaHistoria(d, h, e)), { force: true });
    const p = await exportar(`/plantillas/historia.html?marca=${d.marca}&d=${d.slug}&n=${h.n}`, rutaHistoria(d, h));
    h.estado === "lista" ? nL++ : nPend++;
    p.forEach((x) => informe.push(`${nombreBase(d, h.n)}: ${x}`));
  }
}

// limpia piezas que ya no existen en contenido.json
if (!filtros.length) {
  const esperadas = new Set(data.destacados.flatMap((d) => [rutaPortada(d), ...d.historias.map((h) => rutaHistoria(d, h))]));
  const barrer = (dir) => fs.existsSync(dir) && fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { barrer(p); if (!fs.readdirSync(p).length) fs.rmdirSync(p); }
    else if (p.endsWith(".png") && !esperadas.has(path.relative(RAIZ, p))) fs.rmSync(p);
  });
  barrer(path.join(RAIZ, "exports")); barrer(path.join(RAIZ, "pendientes"));
}
await browser.close();
server.close();

// ---------- control de tamaño de los PNG ----------
const medir = (f) => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const todos = [];
const listar = (dir) => fs.existsSync(dir) && fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => e.isDirectory() ? listar(path.join(dir, e.name)) : e.name.endsWith(".png") && todos.push(path.join(dir, e.name)));
listar(path.join(RAIZ, "exports")); listar(path.join(RAIZ, "pendientes"));
todos.forEach((f) => { const [w, h] = medir(f); if (w !== 1080 || h !== 1920) informe.push(`${path.relative(RAIZ, f)}: mide ${w}x${h}`); });

if (!filtros.length) {
  fs.writeFileSync(path.join(RAIZ, "preview.html"), preview());
  fs.writeFileSync(path.join(RAIZ, "guia-de-publicacion.md"), guia());
  fs.writeFileSync(path.join(RAIZ, "pendientes.md"), pendientes());
}
console.log(`Portadas: ${nP} · Historias listas: ${nL} · Pendientes: ${nPend} · PNG revisados: ${todos.length}`);
if (informe.length) { console.log("Revisar:\n- " + informe.join("\n- ")); process.exitCode = 2; } else console.log("Control automático: sin problemas.");

// =====================================================================================
function enlace(id) {
  const e = data.enlaces[id];
  if (!e) return { etiqueta: id, url: "", pendiente: "enlace desconocido" };
  if (e.plantilla) return e.numero
    ? { etiqueta: e.etiqueta, url: e.plantilla.replace("[NÚMERO]", e.numero), texto: e.texto_sticker }
    : { etiqueta: e.etiqueta, url: e.plantilla, texto: e.texto_sticker, pendiente: "falta el número de WhatsApp" };
  if (e.url) return { etiqueta: e.etiqueta, url: e.url, texto: e.texto_sticker };
  if (e.respaldo) { const r = enlace(e.respaldo); return { ...r, etiqueta: `${e.etiqueta} (mientras no exista, usar ${r.etiqueta})`, texto: e.texto_sticker, pendiente: ["falta la URL del catálogo", r.pendiente].filter(Boolean).join("; ") }; }
  return { etiqueta: e.etiqueta, url: e.nota || "", texto: e.texto_sticker, pendiente: e.nota ? "confirmar el lugar en Instagram" : "" };
}

function guia() {
  const L = [];
  L.push("# Guía de publicación de destacados", "",
    "Generado por `node generar.mjs` a partir de `contenido.json`. No lo edités a mano: cambiá `contenido.json` y volvé a generar.", "",
    "## Cómo regenerar", "", "```bash", "cd redes/destacados-seven", "node generar.mjs                 # todo", "node generar.mjs sevenlab:empeza # solo portadas + un destacado (prueba rápida)", "```", "",
    "Requisitos: Node 18+ y Playwright con Chromium (`npm i playwright && npx playwright install chromium` si no está instalado). Para editar una pieza en vivo: servir la carpeta (`npx serve .`) y abrir `plantillas/historia.html?marca=sevenlab&d=empeza&n=1&guias=1`.", "",
    "## Antes de subir", "",
    "1. Instagram muestra primero, a la izquierda, el destacado que se creó o actualizó de último. Creá los destacados **en orden inverso (8 → 1)** para que queden en el orden de esta guía. Si después agregás una historia a uno, revisá el orden.",
    "2. Subí cada historia como historia normal (podés ocultarla de tu lista de mejores amigos o publicarla en horario de poco tráfico) y agregala al destacado al terminar.",
    "3. La portada se pone en *Editar destacado → Editar portada*: elegí el PNG de `portadas/` y dejalo centrado (el ícono está dentro del círculo de 420 px).",
    "4. En las historias con sticker de enlace, agregá el sticker en Instagram y colocalo sobre el área libre: **700 × 160 px, centrada, entre y = 1330 y y = 1490 px** (justo arriba de la franja inferior de la interfaz). Abrí `plantillas/historia.html?…&guias=1` para ver el área marcada.",
    "5. Solo se suben los PNG de `exports/`. Lo que está en `pendientes/` todavía tiene datos sin confirmar.", "");
  for (const mId of ["sevenlab", "sevenmove"]) {
    const m = data.marcas[mId];
    L.push(`## ${m.nombre} (@${m.usuario})`, "");
    for (const d of data.destacados.filter((x) => x.marca === mId)) {
      const listas = d.historias.filter((h) => h.estado === "lista").length;
      L.push(`### ${d.orden}. ${d.nombre}`, "", `Portada: \`${rutaPortada(d)}\` · ${listas} de ${d.historias.length} historias listas.`, "",
        "| # | Archivo | Estado | Sticker | URL |", "|---|---|---|---|---|");
      for (const h of d.historias) {
        const e = h.sticker ? enlace(h.sticker) : null;
        const st = e ? `${e.etiqueta}${e.texto ? ` · texto: «${e.texto}»` : ""}` : "—";
        const url = e ? `${e.url}${e.pendiente ? ` **(${e.pendiente})**` : ""}` : "—";
        L.push(`| ${h.n} | \`${rutaHistoria(d, h)}\` | ${h.estado === "lista" ? "Lista" : "Pendiente: " + h.motivo} | ${st} | ${url} |`);
      }
      L.push("");
    }
  }
  return L.join("\n");
}

function pendientes() {
  const P = [], cuenta = {};
  for (const d of data.destacados) for (const h of d.historias) {
    if (h.sticker) { const e = enlace(h.sticker); if (e.pendiente) (cuenta[e.etiqueta] ||= []).push(nombreBase(d, h.n)); }
  }
  P.push("# Pendientes", "", "Generado por `node generar.mjs`. Cada pieza pendiente está en `pendientes/` con la banda amarilla PENDIENTE y el dato que falta.",
    "Para liberarla: completá el dato en `contenido.json`, quitá el `[CONFIRMAR …]`, cambiá `estado` a `\"lista\"`, borrá `motivo` y corré `node generar.mjs`. La pieza pasa sola a `exports/`.", "",
    "## Lo que más piezas desbloquea", "");
  P.push(...Object.entries(cuenta).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => `- **${k}**: ${v.length} historias exportadas necesitan este enlace para publicarse (${v.join(", ")}).`));
  const grupos = [
    ["Fotos, datos y permisos de personas (miembros, coaches y atletas)", /miembro|coach|atleta/],
    ["Precios, porcentajes y condiciones", /precio|porcentaje|vigencia|pago|garant/],
    ["Horarios, fechas y cupos", /horario|fecha|cupos/],
    ["Envíos, showroom y fisioterapia", /envío|showroom|fisioterapia|cita/],
  ];
  for (const [nombre, re] of grupos) {
    const ids = data.destacados.flatMap((d) => d.historias.filter((h) => h.estado !== "lista" && re.test(h.motivo)).map((h) => nombreBase(d, h.n)));
    if (ids.length) P.push(`- **${nombre}**: ${ids.length} historias pendientes.`);
  }
  P.push("");
  P.push("## Piezas pendientes por destacado", "");
  for (const d of data.destacados) {
    const ps = d.historias.filter((h) => h.estado !== "lista");
    if (!ps.length) continue;
    P.push(`### ${data.marcas[d.marca].nombre} · ${d.orden}. ${d.nombre}`, "");
    ps.forEach((h) => P.push(`- \`${rutaHistoria(d, h)}\`: falta ${h.motivo}.`));
    P.push("");
  }
  P.push("## Archivos y decisiones", "",
    "- **Tipografía**: no hay manual de marca ni tipografía oficial en la carpeta. SevenLab usa **Anton**, la del carrusel de horarios de fin de año (y **Inter** solo en la banda de pendientes). Seven Move usa **Montserrat** (900 itálica en titulares), la misma del reel y el carrusel de discos. Para cambiarlas: reemplazar `plantillas/fuentes/` y las reglas `@font-face` de `plantillas/estilos.css`. Si existe manual de marca, subirlo para confirmar.",
    "- **Logo de SevenLab en blanco**: se usa `plantillas/marca/logo-sevenlab-blanco.png`, el mismo del carrusel de horarios aprobado. Si existe un archivo oficial en negativo, reemplazarlo en esa ruta.",
    "- **Logo de Seven Move**: se usa el archivo original en blanco; sobre fondos claros va sobre una base azul noche.",
    "- **Fotos que faltan**: retratos de coaches (uno por historia), miembros con permiso, atletas usando producto, fotos de producto por categoría y del producto nuevo, foto de fisioterapia. Hoy hay fotos reales del box, de grupo y de discos Seven Move.",
    "- **Permisos de imagen**: confirmar que las personas que aparecen en las fotos de grupo, coaches, HYROX y clase aceptan salir en los destacados.",
    "- **Ubicación**: confirmar que el lugar de SevenLab exista en Instagram para el sticker de ubicación.",
    "- **Dato parcial**: Astrid indicó el 15-dic que los sábados normales hay clases a las 8, 9 y 10 a. m. No se publicó porque la historia también necesita domingo, feriados y la fecha de vigencia.", "",
    "## Diferencias con el PPTX de la auditoría", "",
    "- SevenLab: el brief pedía azul noche y lima #A1CF5F. Por indicación posterior se aplicó la gráfica del carrusel de horarios: verde #8AD254 sobre verde oscuro #01180E, Anton en mayúsculas, composición centrada, fotos con el mismo grado verde oscuro y logo blanco centrado (el mismo del carrusel aprobado).",
    "- Seven Move: el brief y el PPTX usan naranja #E8742A. Por indicación posterior se aplicó la gráfica del reel: degradado turquesa #46BBC1 → morado #5D2264, Montserrat 900 itálica y etiqueta inclinada. Las portadas llevan ese degradado con el ícono en blanco (no fondo noche liso).",
    "- Coaches: el PPTX usa un megáfono; se reemplazó por un silbato, como pide el brief.",
    "- SevenLab en @sevenmove: el PPTX propone un pase al box para quien compra para su casa [CONFIRMAR CON SEVENLAB]; el guion no lo incluye y no se publicó.",
    "- HYROX: el PPTX menciona 'Traé a un compa gratis' en el simulacro [CONFIRMAR]; no se publicó.",
    "- Íconos: el PPTX trae PNG de 256 px; se redibujaron en SVG (`iconos/`) con trazo de 2/24, remates y uniones redondeados.", "");
  return P.join("\n");
}

function preview() {
  const marcas = ["sevenlab", "sevenmove"].map((id) => ({
    id, ...data.marcas[id],
    destacados: data.destacados.filter((d) => d.marca === id).map((d) => ({
      nombre: d.nombre, portada: rutaPortada(d),
      historias: d.historias.map((h) => ({ img: rutaHistoria(d, h), lista: h.estado === "lista", motivo: h.motivo || "" })),
    })),
  }));
  return fs.readFileSync(path.join(RAIZ, "plantillas/preview-base.html"), "utf8").replace("/*DATOS*/null", JSON.stringify(marcas));
}
