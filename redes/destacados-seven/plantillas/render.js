// Plantillas de portadas e historias. Lee contenido.json y dibuja una pieza de 1080 x 1920.
// Uso en navegador: historia.html?marca=sevenlab&d=empeza&n=1   ·   portada.html?marca=sevenlab&d=empeza
// Parámetro opcional &guias=1 muestra el área del sticker de enlace.

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// *texto* = palabra en acento · [CONFIRMAR …] = hueco pendiente · \n = salto de línea
export function fmt(s) {
  if (s == null) return "";
  return esc(s)
    .replace(/\[([^\]]+)\]/g, '<em class="hueco">[$1]</em>')
    .replace(/\*([^*]+)\*/g, '<span class="acc">$1</span>')
    .replace(/\n/g, "<br>");
}

const iconCache = {};
export async function icono(nombre, base) {
  if (!iconCache[nombre]) {
    const r = await fetch(`${base}iconos/${nombre}.svg`);
    iconCache[nombre] = await r.text();
  }
  return iconCache[nombre];
}

function cabecera(marca, dest, base) {
  return `<div class="cabecera">
    <div class="logo logo-${marca.id}"><img src="${base}${marca.logo}" alt="${esc(marca.nombre)}"></div>
    <div class="etiqueta">${esc(dest.nombre)}</div>
  </div>`;
}

const foto = (base, f) => (f ? `${base}fotos/${f.archivo}` : null);
const pos = (f) => (f && f.posicion ? `object-position:${f.posicion};` : "");

function bloqueTexto(h) {
  return `<h1 class="h1 ${h.tam || ""}">${fmt(h.titulo)}</h1>${h.texto ? `<p class="sub">${fmt(h.texto)}</p>` : ""}${h.nota ? `<p class="nota">${fmt(h.nota)}</p>` : ""}`;
}

// El área queda vacía en la pieza final; con ?guias=1 o en pendientes se marca con el nombre del enlace.
const sticker = (h, marcar) =>
  h.sticker ? `<div class="sticker" data-zona="sticker">${marcar ? `Sticker de enlace<br>${esc(h.sticker)}` : ""}</div>` : "";

const LAYOUTS = {
  async tipografica(h, ctx) {
    const ic = h.icono === false ? "" : `<div class="icono-grande" data-icono="210" data-trazo="22">${await icono(ctx.dest.icono, ctx.base)}</div>`;
    return `<div class="cuerpo centro">${ic}${bloqueTexto(h)}</div>`;
  },
  async foto(h, ctx) {
    ctx.fondo = `<img class="foto-fondo" src="${foto(ctx.base, h.foto)}" style="${pos(h.foto)}"><div class="velo"></div>`;
    return `<div class="cuerpo abajo">${bloqueTexto(h)}</div>`;
  },
  async "foto-arriba"(h, ctx) {
    ctx.fondo = `<div class="foto-panel"><img src="${foto(ctx.base, h.foto)}" style="${pos(h.foto)}"></div>`;
    return `<div class="cuerpo abajo">${bloqueTexto(h)}</div>`;
  },
  async lista(h, ctx) {
    const items = h.lista.map((t, i) => `<li><span class="num">${i + 1}</span><span>${fmt(t)}</span></li>`).join("");
    return `<div class="cuerpo centro"><h1 class="h1 ${h.tam || ""}">${fmt(h.titulo)}</h1>
      <ol class="lista ${h.lista.length > 5 ? "compacta" : ""}">${items}</ol>
      ${h.nota ? `<p class="nota">${fmt(h.nota)}</p>` : ""}</div>`;
  },
  async dato(h, ctx) {
    const filas = (h.datos || []).map((d) => `<div class="fila-dato"><div class="dato-valor" data-ajustar>${fmt(d.valor)}</div><div class="dato-unidad">${fmt(d.unidad || "")}</div></div>`).join("");
    const unico = h.valor != null
      ? `${h.etiqueta ? `<div class="dato-etq">${fmt(h.etiqueta)}</div>` : ""}<div class="dato-valor" data-ajustar>${fmt(h.valor)}</div>${h.unidad ? `<div class="dato-unidad">${fmt(h.unidad)}</div>` : ""}`
      : "";
    return `<div class="cuerpo centro">${h.titulo ? `<h1 class="h1 mediano" style="margin-bottom:64px">${fmt(h.titulo)}</h1>` : ""}${unico}${filas}
      ${h.texto ? `<p class="sub">${fmt(h.texto)}</p>` : ""}${h.nota ? `<p class="nota">${fmt(h.nota)}</p>` : ""}</div>`;
  },
  async tabla(h, ctx) {
    const filas = h.filas.map(([k, v]) => `<div class="fila"><span class="k">${fmt(k)}</span><span class="v">${fmt(v)}</span></div>`).join("");
    return `<div class="cuerpo centro"><h1 class="h1 mediano">${fmt(h.titulo)}</h1>
      <div class="tabla">${filas}</div>${h.nota ? `<p class="nota">${fmt(h.nota)}</p>` : ""}</div>`;
  },
  async perfil(h, ctx) {
    const img = h.foto ? `<img src="${foto(ctx.base, h.foto)}" style="${pos(h.foto)}">` : `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center"><em class="hueco" style="font-size:44px">[FOTO PENDIENTE]</em></div>`;
    return `<div class="cuerpo centro"><div class="perfil-foto">${img}</div>
      <div class="perfil-nombre">${fmt(h.nombre)}</div>
      <div class="perfil-meta">${fmt(h.meta)}</div>
      ${h.frase ? `<p class="perfil-frase">${fmt(h.frase)}</p>` : ""}</div>`;
  },
  async pregunta(h, ctx) {
    return `<div class="cuerpo centro"><h1 class="pregunta">${fmt(h.pregunta)}</h1>
      <p class="respuesta">${fmt(h.respuesta)}</p>${h.nota ? `<p class="nota">${fmt(h.nota)}</p>` : ""}</div>`;
  },
  async cta(h, ctx) {
    if (h.foto) ctx.fondo = `<div class="foto-panel" style="height:900px"><img src="${foto(ctx.base, h.foto)}" style="${pos(h.foto)}"></div>`;
    const ic = h.foto ? "" : `<div class="icono-grande" data-icono="210" data-trazo="22">${await icono(ctx.dest.icono, ctx.base)}</div>`;
    // el texto termina arriba del área del sticker (y absoluta 1330)
    return `<div class="cuerpo abajo" style="bottom:270px">${ic}${bloqueTexto(h)}</div>`;
  },
};

export async function renderPortada(data, marcaId, slug, base = "../") {
  const marca = data.marcas[marcaId];
  const dest = data.destacados.find((d) => d.marca === marcaId && d.slug === slug);
  return `<div class="lienzo portada marca-${marcaId}"><div class="icono" data-icono="400" data-trazo="40">${await icono(dest.icono, base)}</div></div>`;
}

export async function renderHistoria(data, marcaId, slug, n, base = "../", opts = {}) {
  const marca = { ...data.marcas[marcaId], id: marcaId };
  const dest = data.destacados.find((d) => d.marca === marcaId && d.slug === slug);
  const h = dest.historias.find((x) => x.n === Number(n));
  const ctx = { base, dest, marca, fondo: "" };
  const inner = await LAYOUTS[h.tipo](h, ctx);
  const pend = h.estado !== "lista";
  const clases = ["lienzo", `marca-${marcaId}`, h.tema === "claro" ? "tema-claro" : "", pend ? "pendiente" : "", opts.guias ? "con-guias" : ""].join(" ");
  const banda = pend
    ? `<div class="banda-pendiente"><b>PENDIENTE</b><span>Falta: ${esc(h.motivo || "")}</span></div><div class="marca-agua">PENDIENTE</div>`
    : "";
  return `<div class="${clases}">${ctx.fondo}${banda}<div class="zona">${cabecera(marca, dest, base)}${inner}${sticker(h, pend || opts.guias)}</div></div>`;
}

// Íconos: se centra la forma real (no la caja de 24) y todos quedan del mismo tamaño y grosor.
export function normalizarIconos(root) {
  root.querySelectorAll("[data-icono]").forEach((box) => {
    const svg = box.querySelector("svg");
    const lado = +box.dataset.icono, trazo = +box.dataset.trazo;
    const bb = svg.getBBox();
    const k = (lado - trazo) / Math.max(bb.width, bb.height);   // px por unidad
    const sw = trazo / k;
    svg.setAttribute("stroke-width", sw);
    svg.setAttribute("viewBox", `${bb.x - sw / 2} ${bb.y - sw / 2} ${bb.width + sw} ${bb.height + sw}`);
    svg.style.width = (bb.width + sw) * k + "px";
    svg.style.height = (bb.height + sw) * k + "px";
  });
}

// Achica los datos grandes hasta que entren en el ancho.
export function ajustar(root) {
  root.querySelectorAll("[data-ajustar]").forEach((el) => {
    let fs = parseFloat(getComputedStyle(el).fontSize);
    const max = el.parentElement.clientWidth;
    while (el.scrollWidth > max && fs > 80) { fs -= 4; el.style.fontSize = fs + "px"; }
  });
}

// Control de calidad: textos fuera de la zona segura, desbordes y cruces con el sticker.
export function revisar(root) {
  const L = root.querySelector(".lienzo").getBoundingClientRect();
  const Z = { l: L.left + 80, r: L.left + 1000, t: L.top + 250, b: L.top + 1580 };
  const st = root.querySelector(".sticker");
  const S = st ? st.getBoundingClientRect() : null;
  const out = [];
  root.querySelectorAll(".zona h1, .zona p, .zona li, .zona .dato-valor, .zona .dato-unidad, .zona .dato-etq, .zona .fila, .zona .perfil-nombre, .zona .perfil-meta, .zona .etiqueta, .zona .logo").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) return; // oculto (display: none)
    const name = (el.className || el.tagName) + " «" + el.textContent.trim().slice(0, 30) + "»";
    if (r.left < Z.l - 1 || r.right > Z.r + 1 || r.top < Z.t - 1 || r.bottom > Z.b + 1) out.push("fuera de zona segura: " + name);
    if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== "inline") out.push("texto cortado: " + name);
    if (S && !el.closest(".sticker") && r.bottom > S.top && r.top < S.bottom && r.right > S.left && r.left < S.right) out.push("pisa el sticker: " + name);
  });
  // se miden las cajas de los bloques (no scrollHeight: los acentos de Anton lo inflan sin que el texto se salga)
  root.querySelectorAll(".cuerpo").forEach((c) => {
    const R = c.getBoundingClientRect();
    for (const k of c.children) { const x = k.getBoundingClientRect(); if (x.height && (x.top < R.top - 2 || x.bottom > R.bottom + 2)) { out.push("el contenido no cabe en la zona segura"); break; } }
  });
  return out;
}

export async function esperarCarga(root) {
  await document.fonts.ready;
  await Promise.all([...root.querySelectorAll("img")].map((i) => (i.complete ? (i.decode ? i.decode().catch(() => {}) : 0) : new Promise((r) => { i.onload = i.onerror = r; }))));
}

// Arranque cuando se abre historia.html o portada.html
export async function montar(tipo) {
  const q = new URLSearchParams(location.search);
  const data = await (await fetch("../contenido.json", { cache: "no-store" })).json();
  const root = document.getElementById("pieza");
  root.innerHTML = tipo === "portada"
    ? await renderPortada(data, q.get("marca"), q.get("d"))
    : await renderHistoria(data, q.get("marca"), q.get("d"), q.get("n"), "../", { guias: q.get("guias") === "1" });
  await esperarCarga(root);
  normalizarIconos(root);
  ajustar(root);
  window.__problemas = tipo === "portada" ? [] : revisar(root);
  window.__listo = true;
}
