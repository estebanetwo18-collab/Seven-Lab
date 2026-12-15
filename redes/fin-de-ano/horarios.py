"""Seven Lab · Carrusel horarios Navidad / Año Nuevo (campaña Seven Black).
6 slides 1080x1350. Exporta PNG final + capas separadas + SVG editable + PSD por capas.
uso: python3 horarios.py [n ...]
"""
import sys, os, base64, io
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from rembg import remove, new_session

D = os.path.dirname(os.path.abspath(__file__))
W, H = 1080, 1350
SS = 2  # supersampling para vectores
VERDE = (138, 210, 84)        # #8AD254
VERDE_OSC = (1, 24, 14)       # #01180E
VERDE_OSC2 = (0, 40, 24)      # #002818
BLANCO = (255, 255, 255)
ANTON = f"{D}/marca/Anton-Regular.ttf"
MONT = f"{D}/marca/Montserrat-900-italic.ttf"
M = 80  # margen de seguridad

# ---------- layout fijo (idéntico en todos los slides) ----------
LOGO_W, LOGO_Y = 196, 72
HEAD_SIZE = 158               # Anton, cap ~137 px
HEAD_GAP = 34
HEAD_BOTTOM = 1150            # base del titular
SEC_Y = 1176                  # tope de la línea secundaria
SEC_SIZE = 46
NOTE_Y = 1236
NOTE_SIZE = 34
# placa
PLACA = dict(x=588, y=196, w=410, h=262)

_fonts = {}
def F(path, size):
    k = (path, size)
    if k not in _fonts:
        _fonts[k] = ImageFont.truetype(path, size)
    return _fonts[k]

_seg = None
def seg():
    global _seg
    if _seg is None:
        os.environ.setdefault("REQUESTS_CA_BUNDLE", "/root/.ccr/ca-bundle.crt")
        _seg = new_session("u2net_human_seg")
    return _seg

# ---------------------------------------------------------------- foto
def encuadre(img, s, src_c, can_c):
    """Escala la foto s y la coloca de modo que src_c caiga en can_c. Lo que queda fuera
    de la foto se rellena con borde reflejado (luego queda bajo viñeta oscura)."""
    a = np.array(img).astype(np.float32)
    Mx = np.float32([[s, 0, can_c[0] - s * src_c[0]], [0, s, can_c[1] - s * src_c[1]]])
    out = cv2.warpAffine(a, Mx, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
    valid = cv2.warpAffine(np.ones(a.shape[:2], np.float32), Mx, (W, H), flags=cv2.INTER_LINEAR,
                           borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    return np.clip(out, 0, 255), valid, Mx


def mascara_sujeto(foto_u8, extra=None):
    m = remove(Image.fromarray(foto_u8), session=seg(), only_mask=True)
    m = np.array(m).astype(np.float32) / 255
    m = np.clip((m - 0.15) / 0.7, 0, 1)
    if extra is not None:
        m = m * extra
    m = cv2.GaussianBlur(m, (0, 0), 1.2)
    return m


def hsv_desat(rgb, hue_lo, hue_hi, k):
    """reduce saturación en un rango de tono (grados 0-360)."""
    hsv = cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    h = hsv[..., 0] * 2
    d = np.minimum(np.abs(h - (hue_lo + hue_hi) / 2), 360 - np.abs(h - (hue_lo + hue_hi) / 2))
    half = (hue_hi - hue_lo) / 2
    w = np.clip(1 - (d - half) / 20, 0, 1) * (hsv[..., 1] > 25)
    hsv[..., 1] *= 1 - k * w
    return cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.float32)


def comprimir_luces(rgb, umbral, fuerza):
    l = rgb.mean(axis=2, keepdims=True) / 255
    over = np.clip(l - umbral, 0, None)
    factor = 1 - fuerza * over / np.maximum(l, 1e-3)
    return rgb * factor


def grade(foto, mask, fondo_osc=0.78, blur=2.5, tinte=0.28, extra_osc=None):
    """Mismo tratamiento para las 3 fotos: azules/césped apagados, luces de piso bajas,
    fondo oscuro y desenfocado, sujeto nítido con piel natural."""
    f = foto.copy()
    f = hsv_desat(f, 175, 250, 0.78)     # pared azul / cian
    f = hsv_desat(f, 70, 165, 0.0)       # (césped se trata sólo en fondo)
    fondo = hsv_desat(f, 70, 165, 0.75)  # césped verde fuera del sujeto
    fondo = comprimir_luces(fondo, 0.45, 0.85)
    fondo = cv2.GaussianBlur(fondo, (0, 0), blur)
    fondo *= fondo_osc
    if extra_osc is not None:
        fondo *= extra_osc[..., None]
    # tinte verde-petróleo en sombras (como Seven Black)
    l = fondo.mean(axis=2, keepdims=True) / 255
    tint = np.array(VERDE_OSC2, np.float32)
    fondo = fondo * (1 - tinte * (1 - l)) + tint * tinte * (1 - l) * 2.2
    # sujeto: leve contraste, luces controladas, nitidez
    suj = comprimir_luces(f, 0.70, 0.55)
    suj = (suj - 128) * 1.06 + 124
    bl = cv2.GaussianBlur(suj, (0, 0), 1.4)
    suj = suj + 0.55 * (suj - bl)
    # transición muy suave (dodge & burn), nunca recorte duro
    m = (np.clip(cv2.GaussianBlur(mask, (0, 0), 30) * 1.4, 0, 1) * 0.85)[..., None]
    out = fondo * (1 - m) + suj * m
    return np.clip(out, 0, 255)


def vineta(rgb, abajo=0.97, borde=0.55, arriba=0.55):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    # radial
    r = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H * 0.42) / (H * 0.62)) ** 2)
    rad = np.clip((r - 0.55) / 0.6, 0, 1) ** 1.4 * borde
    # inferior denso (zona de texto) y superior (logo)
    bot = np.clip((yy - 640) / (H - 640 - 120), 0, 1) ** 1.25 * abajo
    top = np.clip(1 - yy / 260, 0, 1) ** 1.6 * arriba
    a = np.clip(1 - (1 - rad) * (1 - bot) * (1 - top), 0, 1)[..., None]
    col = np.zeros((H, W, 3), np.float32)
    g = np.clip((yy - 400) / 900, 0, 1)[..., None]
    col[:] = np.array(VERDE_OSC2, np.float32) * (1 - g) + np.array(VERDE_OSC, np.float32) * g
    return rgb * (1 - a) + col * a


def grano(rgb, k=5, seed=0):
    rng = np.random.default_rng(seed)
    n = rng.normal(0, k, (H, W, 1)).astype(np.float32)
    return np.clip(rgb + n, 0, 255)

# ---------------------------------------------------------------- vectores (en 2x)
def lienzo():
    return Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))


def bajar(im):
    return im.resize((W, H), Image.LANCZOS)


def texto_img(txt, path, size, fill, tracking=0):
    """texto en RGBA ajustado a su caja de tinta (escala SS)."""
    f = F(path, size * SS)
    if tracking == 0:
        bb = f.getbbox(txt)
        im = Image.new("RGBA", (bb[2] - bb[0] + 4, bb[3] - bb[1] + 4))
        ImageDraw.Draw(im).text((2 - bb[0], 2 - bb[1]), txt, font=f, fill=fill)
        return im
    parts = [texto_img(c, path, size, fill) if c != " " else None for c in txt]
    sp = int(size * SS * 0.22)
    widths = [p.width if p else sp for p in parts]
    hmax = max(p.height for p in parts if p)
    im = Image.new("RGBA", (sum(widths) + tracking * SS * (len(parts) - 1), hmax))
    x = 0
    for p, w in zip(parts, widths):
        if p:
            im.alpha_composite(p, (x, hmax - p.height))
        x += w + tracking * SS
    return im


def cap_top(path, size):
    """distancia (en SS) desde el origen de dibujo hasta la línea de mayúsculas."""
    return F(path, size * SS).getbbox("H")[1]


def linea_runs(runs, path, size):
    """runs = [(texto, color|'glow')] -> imagen RGBA alineada por línea base, + caja"""
    f = F(path, size * SS)
    asc, desc = f.getmetrics()
    total = sum(f.getlength(t) for t, _ in runs)
    pad = 40 * SS
    im = Image.new("RGBA", (int(total) + 2 * pad, asc + desc + 2 * pad))
    glow_layer = Image.new("RGBA", im.size)
    d = ImageDraw.Draw(im)
    x = pad
    for t, c in runs:
        w = f.getlength(t)
        if c == "glow":
            # degradado lima brillante + resplandor
            mk = Image.new("L", im.size)
            ImageDraw.Draw(mk).text((x, pad), t, font=f, fill=255)
            grad = Image.new("RGBA", im.size)
            gy = np.linspace(0, 1, im.size[1])[:, None]
            top_c = np.array([216, 255, 96]); bot_c = np.array([100, 214, 30])
            arr = (top_c * (1 - gy) + bot_c * gy)[:, None, :].repeat(im.size[0], 1).squeeze()
            arr = np.broadcast_to((top_c * (1 - gy[..., None]) + bot_c * gy[..., None]),
                                  (im.size[1], im.size[0], 3)) if arr.ndim != 3 else arr
            g = Image.fromarray(np.dstack([arr.astype(np.uint8), np.array(mk)]), "RGBA")
            halo = Image.new("RGBA", im.size, (120, 230, 40, 0))
            halo.putalpha(mk.filter(ImageFilter.GaussianBlur(9 * SS)).point(lambda v: min(255, int(v * 1.5))))
            glow_layer.alpha_composite(halo)
            glow_layer.alpha_composite(g)
        else:
            d.text((x, pad), t, font=f, fill=c)
        x += w
    glow_layer.alpha_composite(im)
    return glow_layer, pad, asc


def pegar_centrado(base, im, y_top_ink, path, size, pad, extra_x=0):
    """coloca la línea centrada horizontalmente con el tope de mayúsculas en y_top_ink."""
    bb = im.getbbox()
    cx = (bb[0] + bb[2]) / 2
    ct = cap_top(path, size)
    base.alpha_composite(im, (int(W * SS / 2 - cx + extra_x), int(y_top_ink * SS - pad - ct)))


def sombra(layer, rad=14, op=0.55, off=(0, 6)):
    a = layer.split()[3].filter(ImageFilter.GaussianBlur(rad * SS))
    sh = Image.new("RGBA", layer.size, (0, 10, 5, 0))
    sh.putalpha(a.point(lambda v: int(v * op)))
    out = Image.new("RGBA", layer.size)
    out.alpha_composite(sh, (off[0] * SS, off[1] * SS))
    out.alpha_composite(layer)
    return out


def titular(lineas, size=HEAD_SIZE, bottom=HEAD_BOTTOM, gap=HEAD_GAP):
    """lineas = [[(txt,color),...], ...]; el bloque termina (base) en `bottom`."""
    cap = F(ANTON, size * SS).getbbox("H")
    caph = (cap[3] - cap[1]) / SS
    lay = lienzo()
    n = len(lineas)
    for i, runs in enumerate(lineas):
        top = bottom - caph - (n - 1 - i) * (caph + gap)
        im, pad, asc = linea_runs(runs, ANTON, size)
        pegar_centrado(lay, im, top, ANTON, size, pad)
    return lay, bottom - n * caph - (n - 1) * gap


def secundaria(runs, y=SEC_Y, size=SEC_SIZE, lay=None):
    lay = lay or lienzo()
    im, pad, asc = linea_runs(runs, ANTON, size)
    pegar_centrado(lay, im, y, ANTON, size, pad)
    return lay


def flecha(lay, y, x_right=W - M):
    """flecha pequeña para deslizar (dibujada, sin íconos genéricos)."""
    d = ImageDraw.Draw(lay)
    s = SS
    cy = (y + 21) * s
    x1, x0 = x_right * s, (x_right - 64) * s
    d.line([(x0, cy), (x1 - 6 * s, cy)], fill=VERDE + (255,), width=6 * s)
    d.polygon([(x1, cy), (x1 - 20 * s, cy - 16 * s), (x1 - 20 * s, cy + 16 * s)], fill=VERDE + (255,))


# ---------------------------------------------------------------- placa verde
def placa(linea1, linea2):
    """paralelogramo inclinado con volumen lateral verde oscuro, degradado interior,
    texto itálico blanco y dos líneas blancas abajo (como la referencia "22% OFF")."""
    s = SS
    x, y, w, h = PLACA["x"] * s, PLACA["y"] * s, PLACA["w"] * s, PLACA["h"] * s
    sk = 44 * s  # inclinación
    rot = -2.2  # grados
    cara = [(x + sk, y), (x + w + sk * 0.25, y), (x + w - sk * 0.75, y + h), (x - sk * 0.0, y + h)]
    # volumen: desplazado a la derecha/abajo
    dx, dy = 20 * s, 14 * s
    lado = [(px + dx, py + dy) for px, py in cara]
    lay = lienzo()
    # sombra proyectada
    sh = Image.new("L", lay.size)
    ImageDraw.Draw(sh).polygon([(px + dx + 8 * s, py + dy + 16 * s) for px, py in cara], fill=150)
    sh = sh.filter(ImageFilter.GaussianBlur(22 * s))
    shl = Image.new("RGBA", lay.size, (0, 8, 4, 0)); shl.putalpha(sh)
    lay.alpha_composite(shl)
    d = ImageDraw.Draw(lay)
    # volumen lateral: une cara y desplazada
    for i in range(4):
        a, b = cara[i], cara[(i + 1) % 4]
        d.polygon([a, b, lado[(i + 1) % 4], lado[i]], fill=(24, 92, 26, 255))
    d.polygon(lado, fill=(22, 84, 24, 255))
    # cara con degradado
    mk = Image.new("L", lay.size); ImageDraw.Draw(mk).polygon(cara, fill=255)
    yy, xx = np.mgrid[0:lay.size[1], 0:lay.size[0]].astype(np.float32)
    t = np.clip(((xx - x) / w) * 0.55 + ((yy - y) / h) * 0.45, 0, 1)
    c0 = np.array([164, 228, 104], np.float32)  # luz arriba-izq
    c1 = np.array([118, 192, 66], np.float32)   # abajo-der
    grad = c0 * (1 - t[..., None]) + c1 * t[..., None]
    face = Image.fromarray(np.dstack([grad.astype(np.uint8), np.array(mk)]), "RGBA")
    lay.alpha_composite(face)
    # marco interior más claro (bisel)
    ins = 14 * s
    cara_in = [(cara[0][0] + ins * 0.9, cara[0][1] + ins), (cara[1][0] - ins * 1.1, cara[1][1] + ins),
               (cara[2][0] - ins * 0.9, cara[2][1] - ins), (cara[3][0] + ins * 1.1, cara[3][1] - ins)]
    bis = Image.new("RGBA", lay.size)
    ImageDraw.Draw(bis).polygon(cara_in, outline=(196, 246, 150, 140), width=3 * s)
    lay.alpha_composite(bis)
    # texto itálico (Anton inclinada, bloque compacto que llena la placa como "22% OFF")
    txt = Image.new("RGBA", lay.size)
    area_w = w - sk - 70 * s
    a_ = shear_img(texto_img(linea1, ANTON, 200, BLANCO), 0.2)
    b_ = shear_img(texto_img(linea2, ANTON, 200, BLANCO), 0.2)
    # línea 1 grande, línea 2 al mismo ancho como máximo y menor alto
    ka = min(area_w / a_.width, (h * 0.46) / a_.height)
    kb = min(area_w * 0.92 / b_.width, (h * 0.26) / b_.height, ka * 0.62)
    a_ = a_.resize((int(a_.width * ka), int(a_.height * ka)), Image.LANCZOS)
    b_ = b_.resize((int(b_.width * kb), int(b_.height * kb)), Image.LANCZOS)
    gap = int(10 * s)
    blk_h = a_.height + gap + b_.height
    top = int(y + 26 * s)
    cx = x + w / 2 + sk * 0.15
    # alineado a la derecha como "OFF" bajo el "%": línea 2 a la derecha del bloque
    left = int(cx - a_.width / 2)
    txt.alpha_composite(a_, (left, top))
    txt.alpha_composite(b_, (left + a_.width - b_.width - int(8 * s), top + a_.height + gap))
    base_y = top + blk_h
    txt = sombra(txt, rad=6, op=0.45, off=(3, 5))
    lay.alpha_composite(txt)
    # dos líneas blancas
    d = ImageDraw.Draw(lay)
    ly = y + h - 46 * s
    def xl(yv):  # borde izq. del paralelogramo a la altura yv
        tt = (yv - y) / h
        return cara[0][0] * (1 - tt) + cara[3][0] * tt
    def xr(yv):
        tt = (yv - y) / h
        return cara[1][0] * (1 - tt) + cara[2][0] * tt
    l1 = ly; l2 = ly + 16 * s
    d.line([(xl(l1) + 34 * s, l1), (xr(l1) - 30 * s, l1)], fill=BLANCO + (255,), width=6 * s)
    d.line([(xl(l2) + 34 * s, l2), (xr(l2) - 90 * s, l2)], fill=BLANCO + (255,), width=6 * s)
    lay = lay.rotate(rot, resample=Image.BICUBIC, center=(x + w / 2, y + h / 2))
    return lay


def shear_img(im, k):
    w, h = im.size
    nw = w + int(abs(k) * h)
    return im.transform((nw, h), Image.AFFINE, (1, k, -k * h if k > 0 else 0, 0, 1, 0), Image.BICUBIC)

# ---------------------------------------------------------------- logo
def logo_layer():
    lg = Image.open(f"{D}/marca/logo_sevenlab_blanco.png").convert("RGBA")
    lg = lg.crop(lg.getbbox())
    w = LOGO_W * SS
    lg = lg.resize((w, int(lg.height * w / lg.width)), Image.LANCZOS)
    lay = lienzo()
    lay.alpha_composite(lg, ((W * SS - w) // 2, LOGO_Y * SS))
    return sombra(lay, rad=10, op=0.35, off=(0, 3))

# ---------------------------------------------------------------- slides
FOTOS = {k: Image.open(f"{D}/fotos/{k}.jpg").convert("RGB") for k in ["_FRM2531", "_FRM4514", "IMG_9725"]}


def zona(xy0, xy1, feather=40):
    """máscara rectangular suave en coords de lienzo (para limitar el recorte de sujeto)."""
    m = np.zeros((H, W), np.float32)
    m[max(0, xy0[1]):xy1[1], max(0, xy0[0]):xy1[0]] = 1
    return cv2.GaussianBlur(m, (0, 0), feather)


def oscurecer_zona(cx, cy, rx, ry, k):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    return 1 - k * np.clip(1.4 - r, 0, 1).clip(0, 1)


def build_foto(cfg):
    foto, valid, Mx = encuadre(FOTOS[cfg["src"]], cfg["s"], cfg["src_c"], cfg["can_c"])
    if cfg.get("sujeto", True):
        z = cfg.get("zona"); mask = mascara_sujeto(foto.astype(np.uint8), zona(*z) if z else None)
    else:
        mask = np.zeros((H, W), np.float32)
    extra = cfg.get("extra_osc")
    extra = extra() if callable(extra) else None
    g = grade(foto, mask, fondo_osc=cfg.get("fondo_osc", 0.76), blur=cfg.get("blur", 2.5), extra_osc=extra)
    # fuera de la foto original: más oscuro
    g = g * (0.35 + 0.65 * cv2.GaussianBlur(valid, (0, 0), 30)[..., None])
    g = vineta(g, abajo=cfg.get("abajo", 0.96), borde=cfg.get("borde", 0.6), arriba=0.6)
    g = grano(g, 4.5, seed=hash(cfg["src"]) % 1000)
    return g.astype(np.uint8), mask, foto


SLIDES = {
    1: dict(src="_FRM2531", s=0.80, src_c=(1205, 760), can_c=(540, 585),
            zona=None, fondo_osc=0.84, blur=2,
            extra_osc=lambda: oscurecer_zona(170, 150, 330, 200, 0.92)),  # rótulo de pared
    2: dict(src="_FRM4514", s=1.42, src_c=(1060, 860), can_c=(470, 690),
            zona=((140, 330), (1000, 1120)), fondo_osc=0.84, blur=2),
    3: dict(src="_FRM4514", s=2.0, src_c=(125, 1050), can_c=(360, 690), sujeto=False,
            fondo_osc=0.62, blur=1.5, abajo=0.97, borde=0.7,
            extra_osc=lambda: oscurecer_zona(900, 150, 700, 420, 0.75)),
    4: dict(src="IMG_9725", s=1.0, src_c=(940, 820), can_c=(540, 930),
            zona=None, fondo_osc=0.84, blur=2),
    5: dict(src="_FRM4514", s=2.15, src_c=(1690, 740), can_c=(470, 640),
            zona=((150, 200), (1080, 1260)), fondo_osc=0.84, blur=1.8),
    6: dict(src="_FRM2531", s=0.80, src_c=(1205, 760), can_c=(540, 585), sujeto=False,
            fondo_osc=0.45, blur=10, abajo=0.9, borde=0.75,
            extra_osc=lambda: oscurecer_zona(320, 120, 380, 190, 0.6)),
}

G = "glow"
TEXTOS = {
    1: dict(head=[[("HORARIOS", BLANCO)], [("FIN DE AÑO", VERDE)]],
            sec=[("GUARDÁ ESTE POST", BLANCO)], placa=None),
    2: dict(head=[[("ABIERTO HASTA", BLANCO)], [("MEDIODÍA", VERDE)]],
            sec=[("JUEVES 24 Y JUEVES 31 DE DICIEMBRE", BLANCO)], placa=("24 Y 31", "DIC")),
    3: dict(head=[[("CERRADO", BLANCO)]],
            sec=[("VIERNES 25 DE DICIEMBRE Y VIERNES 1 DE ENERO", BLANCO)], placa=("25 DIC", "Y 1 ENE")),
    4: dict(head=[[("NO HAY CLASE", BLANCO)], [("DE ", BLANCO), ("5 A. M.", VERDE)]],
            sec=[("LUNES 28 A JUEVES 31 DE DICIEMBRE", BLANCO)],
            nota=[("EL 31 ABRIMOS SOLO ", BLANCO), ("HASTA MEDIODÍA", G)], placa=("28 AL 31", "DIC")),
    5: dict(head=[[("HORARIO", BLANCO)], [("NORMAL", VERDE)]],
            sec=[("SÁBADO 26 DE DICIEMBRE Y SÁBADO 2 DE ENERO", BLANCO)], placa=("26 DIC", "Y 2 ENE")),
    6: dict(head=[[("TODOS LOS ", BLANCO), ("HORARIOS", VERDE)]],
            sec=[("@sevenlab7", G)], placa=None),
}

LISTA = [
    ("JUE 24 DIC", ["HASTA MEDIODÍA"]),
    ("VIE 25 DIC", ["CERRADO"]),
    ("SÁB 26 DIC", ["NORMAL"]),
    ("LUN 28 A MIÉ 30 DIC", ["SIN CLASE DE 5 A. M."]),
    ("JUE 31 DIC", ["SIN CLASE DE 5 A. M.", "HASTA MEDIODÍA"]),
    ("VIE 1 ENE", ["CERRADO"]),
    ("SÁB 2 ENE", ["NORMAL"]),
]


def lista_layer():
    """tabla cronológica: fecha verde (izq.) · estado blanco (der.), separadores finos."""
    lay = lienzo(); d = ImageDraw.Draw(lay)
    size = 44
    f = F(ANTON, size * SS)
    ct = f.getbbox("H")[1]; caph = f.getbbox("H")[3] - ct
    x0, x1 = 112 * SS, (W - 112) * SS
    xs = 500 * SS  # columna estado
    y = 300
    row_gap = 30
    filas = []
    for fecha, estados in LISTA:
        hrow = len(estados) * caph / SS + (len(estados) - 1) * 14
        filas.append((fecha, estados, hrow))
    total = sum(r[2] for r in filas) + row_gap * 2 * len(filas)
    # panel translúcido
    top = 268; bottom = top + total + 10
    pan = Image.new("RGBA", lay.size)
    ImageDraw.Draw(pan).rounded_rectangle([(x0 - 34 * SS, top * SS), (x1 + 34 * SS, bottom * SS)],
                                          radius=10 * SS, fill=VERDE_OSC + (150,))
    lay.alpha_composite(pan)
    d = ImageDraw.Draw(lay)
    y = top + row_gap
    for i, (fecha, estados, hrow) in enumerate(filas):
        d.text((x0, y * SS - ct), fecha, font=f, fill=VERDE)
        for j, e in enumerate(estados):
            d.text((xs, (y + j * (caph / SS + 14)) * SS - ct), e, font=f, fill=BLANCO)
        y += hrow + row_gap
        if i < len(filas) - 1:
            d.line([(x0, y * SS), (x1, y * SS)], fill=(255, 255, 255, 46), width=2 * SS)
        y += row_gap
    return lay, (top, bottom)


def render(n):
    cfg = SLIDES[n]; tx = TEXTOS[n]
    foto, mask, foto_raw = build_foto(cfg)
    capas = {}
    capas["01_foto"] = Image.fromarray(foto).convert("RGBA")
    # placa + sujeto encima (la placa queda parcialmente detrás del sujeto)
    if tx["placa"]:
        pl = bajar(placa(*tx["placa"]))
        capas["02_placa"] = pl
        # sujeto recortado sobre la placa, sólo donde se cruzan
        pa = np.array(pl.split()[3]).astype(np.float32) / 255
        inter = cv2.dilate((pa > 0.05).astype(np.float32), np.ones((25, 25)))
        sm = mask * inter * cfg.get("sobre_placa", 1.0)
        suj = np.dstack([foto[..., :3], (sm * 255).astype(np.uint8)])
        capas["03_sujeto_sobre_placa"] = Image.fromarray(suj, "RGBA")
    # texto
    if n == 3:
        head, head_top = titular(tx["head"], size=236)
    elif n == 6:
        head, head_top = titular(tx["head"], size=112)
    else:
        head, head_top = titular(tx["head"])
    txt = sombra(head, rad=18, op=0.5, off=(0, 8))
    sec = secundaria(tx["sec"])
    if n == 1:
        flecha(sec, SEC_Y)
    if tx.get("nota"):
        secundaria(tx["nota"], y=NOTE_Y, size=NOTE_SIZE, lay=sec)
    txt.alpha_composite(sombra(sec, rad=10, op=0.5, off=(0, 4)))
    if n == 6:
        lst, _ = lista_layer()
        txt.alpha_composite(sombra(lst, rad=8, op=0.4, off=(0, 3)))
    capas["04_texto"] = bajar(txt)
    capas["05_logo"] = bajar(logo_layer())
    final = Image.new("RGBA", (W, H))
    for k in sorted(capas):
        final.alpha_composite(capas[k])
    return final.convert("RGB"), capas, mask


if __name__ == "__main__":
    ns = [int(a) for a in sys.argv[1:]] or list(SLIDES)
    os.makedirs(f"{D}/entregables", exist_ok=True)
    os.makedirs(f"{D}/editables", exist_ok=True)
    for n in ns:
        final, capas, mask = render(n)
        final.save(f"{D}/entregables/SevenLab_Horarios_{n}.png", optimize=True)
        cd = f"{D}/editables/slide_{n}"
        os.makedirs(cd, exist_ok=True)
        for k, im in capas.items():
            im.save(f"{cd}/{k}.png", optimize=True)
        from psd import write_psd
        nombres = {"01_foto": "Foto", "02_placa": "Placa verde", "03_sujeto_sobre_placa": "Sujeto sobre placa",
                   "04_texto": "Texto", "05_logo": "Logo"}
        write_psd(f"{D}/editables/SevenLab_Horarios_{n}.psd",
                  [(nombres[k], capas[k]) for k in sorted(capas)], (W, H))
        print("ok", n, flush=True)
