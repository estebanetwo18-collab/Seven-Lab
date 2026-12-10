"""Edición del Reel Seven Move (discos + rack) a partir de la voz original de Mario.

python3 editar.py            -> renderiza ambas versiones (con y sin textos) + srt + portada
Todo el EDL está en este archivo; los originales no se tocan (se leen de originales/).
"""
import json, subprocess, sys, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
ORIG = f"{ROOT}/originales"; OUT = f"{ROOT}/edicion"; TMP = f"{ROOT}/trabajo"
W, H, FPS, SR = 1080, 1920, 30, 48000
TEAL = (70, 187, 193); PURPLE = (93, 34, 100); WHITE = (255, 255, 255)
F900 = f"{ROOT}/marca/Montserrat-900-normal.ttf"; F900I = f"{ROOT}/marca/Montserrat-900-italic.ttf"
F800 = f"{ROOT}/marca/Montserrat-800-normal.ttf"; F600 = f"{ROOT}/marca/Montserrat-600-normal.ttf"
LOGO_W = f"{ROOT}/marca/2.webp"

# ---------------------------------------------------------------- guion (audio)
# (clip, inicio, fin) en segundos del original. Cortes siempre en silencio.
PIECES = [
    ("A",  "IMG_7612", 0.64, 3.30),   # ¿Qué incluye este conjunto de accesorios?
    ("B1", "IMG_7611", 0.84, 1.84),   # El combo incluye
    ("B2", "IMG_7611", 2.30, 7.98),   # un par de discos de todos los pesos, desde 55 libras hasta 5 libras
    ("C1", "IMG_7612", 5.065, 9.50),   # 55, 45, 35, 25, 15, 10 y
    ("C2", "IMG_7612", 10.04, 12.62), # 5 libras junto con sus prensas
    # (los stand racks ya se vendieron: se quitó "Tenemos los stand racks, un par, y")
    ("D3", "IMG_7614", 4.06, 7.84),   # una barra, ya sea de 35 o 45 libras
    ("E",  "IMG_7611", 22.58, 24.20), # y una banca plana
]
END_CARD = 4.0
# precios que dio Mario (USD)
PRECIO_NORMAL, PRECIO_OFERTA, PRECIO_2027 = 1360, 1100, 1460
MUSIC = f"{ROOT}/musica/mixkit-130.mp3"   # Mixkit Stock Music Free License
MUSIC_START = 16.02                        # entra en el compás donde arranca el bajo
MUSIC_UNDER_VOICE_DB = -20                 # música ~20 dB por debajo de la voz

# duraciones redondeadas a frames para que audio y video coincidan exacto
P = []
f0 = 0
for pid, clip, s, e in PIECES:
    n = round((e - s) * FPS)
    P.append(dict(id=pid, clip=clip, s=s, e=s + n / FPS, o=f0 / FPS, n=n, f0=f0))
    f0 += n
VOICE_FRAMES = f0
TOTAL_FRAMES = VOICE_FRAMES + round(END_CARD * FPS)
PID = {p["id"]: p for p in P}
def out_t(pid, src_t):  # tiempo de salida de un instante del original dentro de una pieza
    p = PID[pid]; return p["o"] + (src_t - p["s"])

# ---------------------------------------------------------------- planos (video)
# ("sync", pieza)  -> imagen del mismo clip que el audio (labios sincronizados)
# ("broll", clip, src_inicio) -> plano de apoyo mudo; recortado para no mostrar la boca
# encuadre: (cx, cy, zoom_inicio, zoom_fin) en coordenadas normalizadas del original
def T(pid, src): return out_t(pid, src)
SHOTS = [
    (0.0,               1.10,              ("broll", "IMG_7611", 9.00),  (0.66, 0.56, 1.50, 1.62)),  # pila de discos
    (1.10,              T("A", 3.30),      ("sync", "A"),                (0.50, 0.50, 1.04, 1.12)),
    (T("B1", 0.84),     T("B1", 1.84),     ("sync", "B1"),               (0.50, 0.50, 1.00, 1.06)),
    (T("B2", 2.30),     T("B2", 4.84),     ("sync", "B2"),               (0.58, 0.50, 1.22, 1.32)),  # mano en el centro azul
    (T("B2", 4.84),     T("B2", 7.98),     ("sync", "B2"),               (0.68, 0.58, 1.55, 1.66)),  # señala el logo
    (T("C1", 5.065),     T("C1", 5.065)+1.86, ("broll", "IMG_7611", 10.00), (0.62, 0.58, 1.45, 1.55)),  # grosor de la pila
    (T("C1", 5.065)+1.86, T("C1", 9.50),    ("sync", "C1"),               (0.50, 0.52, 1.06, 1.14)),
    (T("C2", 10.04),    T("C2", 12.62),    ("sync", "C2"),               (0.47, 0.58, 1.42, 1.52)),  # logo de cerca
    # barra y banca: encuadres cerrados para que no se vean los stand racks (vendidos)
    # (encuadres bajados para dejar arriba el espacio de la tarjeta de precio)
    (T("D3", 4.06),     T("D3", 5.95),     ("sync", "D3"),               (0.49, 0.35, 1.62, 1.68)),  # Mario con la barra
    (T("D3", 5.95),     T("D3", 7.84),     ("sync", "D3"),               (0.50, 0.36, 1.70, 1.78)),  # punch-in barra + manos
    (T("E", 22.58),     T("E", 22.58)+0.60, ("sync", "E"),               (0.47, 0.30, 1.62, 1.66)),
    (T("E", 22.58)+0.60, T("E", 24.20),    ("broll", "IMG_7613", 3.75),  (0.50, 0.68, 1.48, 1.56)),  # banca plana
]

# textos de apoyo (máx. 3), todos con palabras que dice Mario (+ la marca impresa en los discos)
LABELS = [
    (T("B2", 2.30) + 0.05, T("B2", 7.98) - 0.05, "DISCOS SEVEN MOVE"),
    (T("C1", 5.065) + 0.05, T("C2", 12.62) - 0.05, "DE 55 A 5 LIBRAS"),
]
# tarjeta de precio mientras Mario habla de la barra y la banca
PRICE_IN = T("D3", 4.06) + 0.05
PRICE_SAVE = PRICE_IN + 0.8      # aparece "AHORRÁS"
PRICE_2027 = PRICE_IN + 2.2      # aparece "EN 2027…"
PRICE_OUT = T("E", 24.20)
KEYWORDS = {"DISCOS", "STAND", "RACKS", "BARRA", "BANCA", "PLANA", "COMBO", "PRENSAS", "ACCESORIOS"}

# ---------------------------------------------------------------- palabras (subtítulos)
def load_audio16(clip):
    a = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{ORIG}/{clip}.mov", "-ac", "1", "-ar", "16000",
                        "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(a, np.float32)

# tiempos corregidos a mano (medidos en la envolvente de audio) donde whisper se corre
WORD_FIX = {("IMG_7611", 21.94): (22.69, 22.86),   # "y"   (de "y una banca plana")
            ("IMG_7611", 22.52): (22.98, 23.08),   # "una"
            ("IMG_7612", 5.04): (4.95, 5.06),      # "de" (queda fuera del corte)
            ("IMG_7612", 9.24): (9.30, 9.48),      # "y"  (de "10 y 5")
                        ("IMG_7614", 3.66): (4.12, 4.30)}      # "una"

def words():
    tr = json.load(open(f"{TMP}/transcripcion.json"))
    env = {}
    out = []
    for p in P:
        clip = p["clip"]
        if clip not in env:
            a = load_audio16(clip); n = 160
            env[clip] = 20 * np.log10(np.sqrt(np.convolve(a**2, np.ones(n)/n, "same")[::n]) + 1e-9)  # 10 ms
        e = env[clip]
        for seg in tr[clip]:
            for w in seg["words"]:
                # whisper suele pegar la pausa previa al inicio de la palabra: lo movemos al primer
                # instante con voz real dentro de la palabra
                fix = WORD_FIX.get((clip, round(w["s"], 2)))
                if fix: w = dict(w, s=fix[0], e=fix[1])
                if w["e"] <= p["s"] or w["s"] >= p["e"]: continue
                ws_ = max(w["s"], p["s"] - 0.02)
                i0, i1 = int(ws_ * 100), max(int(w["e"] * 100), int(ws_ * 100) + 1)
                seg_e = e[i0:i1 + 6] > -31
                ok = seg_e[:-2] & seg_e[1:-1] & seg_e[2:] if len(seg_e) > 2 else seg_e
                on = int(np.argmax(ok)) if ok.any() else 0
                s = ws_ + on / 100
                if not (p["s"] - 0.03 <= s < p["e"] - 0.10): continue
                txt = w["w"].strip()
                if out and out[-1]["t"].lower() == "stand" and out[-1]["pid"] == p["id"]:
                    out[-1]["t"] += " " + txt; out[-1]["e"] = p["o"] + min(w["e"], p["e"]) - p["s"]; continue
                out.append(dict(t=txt, s=p["o"] + max(s, p["s"]) - p["s"], e=p["o"] + min(w["e"], p["e"]) - p["s"], pid=p["id"]))
    for a, b in zip(out, out[1:]):  # sin solapes
        a["e"] = min(a["e"], b["s"])
    return out

def chunks(ws):
    res, cur = [], []
    for w in ws:
        cur.append(w)
        txt = " ".join(x["t"] for x in cur)
        nxt_gap = None
        brk = w["t"][-1] in ",.?" or len(cur) >= 4 or len(txt) >= 16
        if brk: res.append(cur); cur = []
    if cur: res.append(cur)
    # nunca dejar una palabra suelta de 1-2 letras al final de un bloque
    fixed = []
    for c in res:
        if fixed and len(c) == 1 and len(c[0]["t"]) <= 3 and c[0]["t"][-1] not in ",.?" and len(fixed[-1]) < 4:
            fixed[-1] = fixed[-1] + c
        else: fixed.append(c)
    return fixed

def clean(t, up=True):
    t = t.replace(",", "").replace(".", "")
    return t.upper() if up else t

# ---------------------------------------------------------------- audio
def build_audio(path):
    XF = 0.012  # 24 ms de crossfade en cada unión
    total = int(round(TOTAL_FRAMES / FPS * SR))
    mix = np.zeros(total, np.float32)
    for i, p in enumerate(P):
        pre = XF if i > 0 else 0.0; post = XF if i < len(P) - 1 else 0.0
        ss = p["s"] - pre; dur = (p["e"] - p["s"]) + pre + post
        a = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{ss:.4f}", "-i", f"{ORIG}/{p['clip']}.mov", "-t", f"{dur:.4f}",
                            "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
        a = np.frombuffer(a, np.float32).copy()
        npre, npost = int(pre * 2 * SR), int(post * 2 * SR)
        f_in = int(0.006 * SR) if i == 0 else npre
        f_out = int(0.12 * SR) if i == len(P) - 1 else npost
        if f_in: a[:f_in] *= np.sin(np.linspace(0, np.pi / 2, f_in)) ** 2
        if f_out: a[-f_out:] *= np.cos(np.linspace(0, np.pi / 2, f_out)) ** 2
        st = int(round((p["o"] - pre) * SR))
        a = a[: total - st]; mix[st: st + len(a)] += a
    raw = f"{TMP}/voz_cruda.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", raw], input=mix.tobytes())
    chain = ("highpass=f=85,afftdn=nr=10:nf=-42:tn=1,"
             "equalizer=f=250:t=q:w=1.2:g=-2.5,equalizer=f=3500:t=q:w=1.0:g=2,"
             "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2")
    m = subprocess.run(["ffmpeg", "-v", "info", "-i", raw, "-af", chain + ",loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex("{"): m.rindex("}") + 1])
    ln = (f"loudnorm=I=-14:TP=-1.5:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
          f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    voice = f"{TMP}/voz_proc.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", chain + "," + ln + f",aresample={SR}",
                    "-ac", "2", voice], check=True)
    dur = TOTAL_FRAMES / FPS; vend = VOICE_FRAMES / FPS
    # música: -20 dB bajo la voz mientras Mario habla, sube en la placa final y cierra con fade
    g_lo = MUSIC_UNDER_VOICE_DB; g_hi = g_lo + 9
    vol = (f"volume='if(lt(t,{vend-0.1:.3f}),{10**(g_lo/20):.4f},"
           f"{10**(g_lo/20):.4f}+({10**(g_hi/20):.4f}-{10**(g_lo/20):.4f})*min(1,(t-{vend-0.1:.3f})/0.35))':eval=frame")
    fc = (f"[1:a]atrim=start={MUSIC_START}:duration={dur},asetpts=PTS-STARTPTS,aresample={SR},"
          f"loudnorm=I=-14:TP=-2:LRA=11,{vol},afade=t=in:d=0.25,afade=t=out:st={dur-1.0:.3f}:d=1.0[m];"
          f"[0:a][m]amix=inputs=2:normalize=0:duration=first,"
          f"loudnorm=I=-14:TP=-1.5:LRA=9,aresample={SR}[out]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voice, "-i", MUSIC, "-filter_complex", fc,
                    "-map", "[out]", "-ac", "2", path], check=True)

# ---------------------------------------------------------------- video helpers
class Reader:
    """Lee frames (ya rotados a vertical) de un clip desde src_t."""
    def __init__(self, clip, t):
        self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{t:.4f}", "-i", f"{ORIG}/{clip}.mov", "-an",
                                   "-vf", f"fps={FPS},scale={W}:{H}", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"],
                                  stdout=subprocess.PIPE)
        self.last = None
    def read(self):
        b = self.p.stdout.read(W * H * 3)
        if len(b) == W * H * 3: self.last = np.frombuffer(b, np.uint8).reshape(H, W, 3)
        return self.last
    def close(self):
        self.p.stdout.close(); self.p.kill(); self.p.wait()

def ease(x): return 1 - (1 - x) ** 3

def frame_zoom(img, cx, cy, z):
    # recorte de 1/z centrado en (cx,cy), limitado al cuadro, re-escalado a 1080x1920
    cw, ch = W / z, H / z
    x0 = min(max(cx * W - cw / 2, 0), W - cw); y0 = min(max(cy * H - ch / 2, 0), H - ch)
    M = np.float32([[z, 0, -x0 * z], [0, z, -y0 * z]])
    out = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    if z > 1.2:  # compensa la suavidad del zoom digital
        blur = cv2.GaussianBlur(out, (0, 0), 1.2)
        out = cv2.addWeighted(out, 1.35, blur, -0.35, 0)
    return out

def grade(img):
    # look natural del box: un poco más de contraste y negros firmes, sin filtros
    f = img.astype(np.float32) / 255
    f = np.clip((f - 0.5) * 1.06 + 0.5 - 0.01, 0, 1)
    g = f.mean(2, keepdims=True); f = np.clip(g + (f - g) * 1.05, 0, 1)
    return (f * 255).astype(np.uint8)

def font(path, size): return ImageFont.truetype(path, size)

def alpha_over(base, rgba, x, y):
    h, w = rgba.shape[:2]
    x0, y0 = max(x, 0), max(y, 0); x1, y1 = min(x + w, W), min(y + h, H)
    if x1 <= x0 or y1 <= y0: return
    sub = rgba[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32)
    a = sub[..., 3:4] / 255
    roi = base[y0:y1, x0:x1].astype(np.float32)
    base[y0:y1, x0:x1] = (roi * (1 - a) + sub[..., [2, 1, 0]] * a).astype(np.uint8)

# ---- subtítulos: bloques cortos, cada palabra entra cuando Mario la dice
SUB_SIZE = 82; SUB_Y = 1395  # centro vertical (zona segura: 250 arriba, 400 abajo)
_sub_cache = {}
def word_sprite(txt, color, scale):
    key = (txt, color, round(scale, 2))
    if key in _sub_cache: return _sub_cache[key]
    f = font(F900, int(SUB_SIZE * scale)); sw = max(3, int(9 * scale))
    l, t, r, b = f.getbbox(txt, stroke_width=sw)
    im = Image.new("RGBA", (r - l + 24, b - t + 30), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((12 - l, 16 - t), txt, font=f, fill=(0, 0, 0, 150), stroke_width=sw, stroke_fill=(0, 0, 0, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(5))
    ImageDraw.Draw(im).text((12 - l, 10 - t), txt, font=f, fill=color + (255,), stroke_width=sw, stroke_fill=(10, 10, 12, 255))
    out = Image.alpha_composite(sh, im)
    _sub_cache[key] = (np.array(out), -l, -t)
    return _sub_cache[key]

def draw_subs(img, t, CH):
    for c in CH:
        if not (c[0]["s"] - 0.02 <= t < c[-1]["e"] + 0.18): continue
        if CH.index(c) + 1 < len(CH) and t >= CH[CH.index(c) + 1][0]["s"] - 0.02: continue
        f = font(F900, SUB_SIZE); space = f.getlength(" ")
        items = [(clean(w["t"]), w) for w in c]
        widths = [f.getlength(s) for s, _ in items]
        total = sum(widths) + space * (len(items) - 1)
        scale_all = min(1.0, 940 / total)
        x = W / 2 - total * scale_all / 2
        for (s, w), wd in zip(items, widths):
            if t >= w["s"] - 0.03:
                k = min(1, (t - w["s"] + 0.03) / 0.09)
                sc = scale_all * (0.86 + 0.14 * ease(k))
                base = s.strip("¿?")
                color = TEAL if any(x in KEYWORDS for x in base.split()) else WHITE
                spr, ox, oy = word_sprite(s, color, sc)
                cx = x + wd * scale_all / 2
                alpha_over(img, spr, int(cx - spr.shape[1] / 2), int(SUB_Y - spr.shape[0] / 2))
            x += (wd + space) * scale_all

# ---- etiqueta de apoyo: banda inclinada degradé turquesa→morado como en las piezas de la marca
def label_sprite(text):
    size = 58
    while font(F900I, size).getlength(text) > 760: size -= 2
    f = font(F900I, size)
    l, t_, r, b = f.getbbox(text)
    tw, th = r - l, b - t_
    padx, pady, sk = 38, 22, 22
    w, h = tw + padx * 2 + sk, th + pady * 2
    grad = np.zeros((h, w, 4), np.uint8)
    xs = np.linspace(0, 1, w)[None, :, None]
    grad[..., :3] = (np.array(TEAL) * (1 - xs) + np.array(PURPLE) * xs).astype(np.uint8)
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).polygon([(sk, 0), (w, 0), (w - sk, h), (0, h)], fill=255)
    grad[..., 3] = np.array(mask)
    im = Image.fromarray(grad, "RGBA")
    ImageDraw.Draw(im).text((padx + sk / 2 - l, pady - t_), text, font=f, fill=WHITE + (255,))
    return np.array(im)

_label_cache = {}
def draw_label(img, t):
    for a, b, text in LABELS:
        if not (a <= t < b): continue
        spr = _label_cache.setdefault(text, label_sprite(text))
        h, w = spr.shape[:2]
        k_in = ease(min(1, (t - a) / 0.28)); k_out = ease(min(1, max(0, (b - t) / 0.2)))
        vis = int(w * k_in)
        s = spr.copy(); s[:, vis:, 3] = 0
        s[..., 3] = (s[..., 3] * k_out).astype(np.uint8)
        alpha_over(img, s, int(W / 2 - w / 2), 330)

# ---- tarjeta de precio
def money(n): return f"${n}"

def strike_text(d, xy, txt, f, fill, line_fill, anchor="mm", lw=7):
    d.text(xy, txt, font=f, fill=fill, anchor=anchor)
    l, t_, r, b = d.textbbox(xy, txt, font=f, anchor=anchor)
    y = (t_ + b) / 2 + 2
    d.line((l - 8, y + 6, r + 8, y - 6), fill=line_fill, width=lw)

def pill(d, cx, cy, txt, f, bg, fg, padx=44, h=None):
    tw = f.getlength(txt); h = h or int(f.size * 1.55)
    d.rounded_rectangle((cx - tw / 2 - padx, cy - h / 2, cx + tw / 2 + padx, cy + h / 2), h // 2, fill=bg)
    d.text((cx, cy), txt, font=f, fill=fg, anchor="mm")

def draw_price(img, t):
    if not (PRICE_IN <= t < PRICE_OUT): return
    k = ease(min(1, (t - PRICE_IN) / 0.3)); out = ease(min(1, max(0, (PRICE_OUT - t) / 0.15)))
    ov = Image.new("RGBA", (W, 760), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    al = lambda a=255: int(a * k * out)
    # sombra suave para legibilidad sobre cualquier fondo
    sh = Image.new("RGBA", ov.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    sd.rounded_rectangle((150, 270, 930, 600), 60, fill=(0, 0, 0, al(110)))
    sh = sh.filter(ImageFilter.GaussianBlur(40)); ov.alpha_composite(sh)
    dy = 30 * (1 - k)
    f1 = font(F800, 44); f2 = font(F900I, 176)
    d.text((W / 2 - 110, 310 + dy), "PRECIO NORMAL", font=f1, fill=(255, 255, 255, al()), anchor="mm",
           stroke_width=3, stroke_fill=(10, 10, 12, al()))
    strike_text(d, (W / 2 + 205, 310 + dy), money(PRECIO_NORMAL), font(F900, 52), (255, 255, 255, al()), (230, 40, 60, al()))
    d.text((W / 2, 440 + dy), money(PRECIO_OFERTA), font=f2, fill=(255, 255, 255, al()), anchor="mm",
           stroke_width=7, stroke_fill=(10, 10, 12, al()))
    if t >= PRICE_SAVE:
        k2 = ease(min(1, (t - PRICE_SAVE) / 0.18)); a2 = int(255 * k2 * out)
        sc = 0.8 + 0.2 * k2
        pill(d, W / 2, 575, f"AHORRÁS {money(PRECIO_NORMAL - PRECIO_OFERTA)}", font(F900, int(54 * sc)), TEAL + (a2,), WHITE + (a2,))
    img_rgba = None
    arr = np.array(ov)
    alpha_over(img, arr, 0, 0)
    if t >= PRICE_2027:
        sp = _label_cache.setdefault("2027", label_sprite(f"EN 2027 SUBE A {money(PRECIO_2027)} · ¡APROVECHÁ!"))
        h, w = sp.shape[:2]; kk = ease(min(1, (t - PRICE_2027) / 0.28))
        s2 = sp.copy(); s2[:, int(w * kk):, 3] = 0; s2[..., 3] = (s2[..., 3] * out).astype(np.uint8)
        alpha_over(img, s2, int(W / 2 - w / 2), 650)

# ---- pantalla final
def end_card(k):
    xs = np.linspace(0, 1, W)[None, :, None]
    bg = (np.array(TEAL) * (1 - xs) + np.array(PURPLE) * xs) * np.ones((H, 1, 1))
    # franjas diagonales translúcidas (recurso de las piezas de la marca), se desplazan lento
    yy, xx = np.mgrid[0:H, 0:W]
    band = ((xx + yy * 0.27 + k * 60) // 120) % 3 == 0
    bg = np.where(band[..., None], bg * 0.9 + 255 * 0.1, bg)
    img = Image.fromarray(bg.astype(np.uint8), "RGB").convert("RGBA")
    logo = Image.open(LOGO_W).convert("RGBA").crop((486, 793, 1514, 1207))
    lw = 640; lh = int(logo.height * lw / logo.width)
    a = ease(min(1, k / 0.45)); sc = 0.94 + 0.06 * a
    lg = logo.resize((int(lw * sc), int(lh * sc)), Image.LANCZOS)
    la = np.array(lg); la[..., 3] = (la[..., 3] * a).astype(np.uint8); lg = Image.fromarray(la)
    img.alpha_composite(lg, (int(W / 2 - lg.width / 2), int(H / 2 - 420 - lg.height / 2)))
    d = ImageDraw.Draw(img)
    b = ease(min(1, max(0, (k - 0.2) / 0.4)))
    # CTA centrado en el cuadro (pauta): placa blanca con texto morado y un pulso suave
    pulse = 1 + 0.025 * np.sin(max(0, k - 0.6) * 2 * np.pi * (123 / 60) / 2) * (k > 0.6)
    f1 = font(F900, int(76 * pulse)); txt = "REALIZÁ TU PEDIDO"
    tw = f1.getlength(txt); pw, ph = tw + 110 * pulse, 136 * pulse
    cy = H / 2 + 40 * (1 - b)
    pill = Image.new("RGBA", img.size, (0, 0, 0, 0)); pd = ImageDraw.Draw(pill)
    pd.rounded_rectangle((W / 2 - pw / 2, cy - ph / 2, W / 2 + pw / 2, cy + ph / 2), int(ph / 2), fill=(255, 255, 255, int(255 * b)))
    pd.text((W / 2, cy), txt, font=f1, fill=PURPLE + (int(255 * b),), anchor="mm")
    A = (255, 255, 255, int(255 * b)); yb = 20 * (1 - b)
    # precio sobre el CTA
    pd.text((W / 2 - 100, H / 2 - 250 + yb), "PRECIO NORMAL", font=font(F800, 40), fill=A, anchor="mm")
    strike_text(pd, (W / 2 + 190, H / 2 - 250 + yb), money(PRECIO_NORMAL), font(F900, 48), A, (230, 40, 60, int(255 * b)), lw=6)
    pd.text((W / 2, H / 2 - 148 + yb), money(PRECIO_OFERTA), font=font(F900I, 150), fill=A, anchor="mm")
    # debajo del CTA: ahorro + aviso 2027
    pd.text((W / 2, H / 2 + 128 + yb), f"AHORRÁS {money(PRECIO_NORMAL - PRECIO_OFERTA)}", font=font(F900, 56), fill=A, anchor="mm")
    pd.text((W / 2, H / 2 + 196 + yb), f"EN 2027 SUBE A {money(PRECIO_2027)} · ¡APROVECHÁ!", font=font(F800, 38), fill=A, anchor="mm")
    pd.text((W / 2, H / 2 + 280 + yb), "@sevenmove", font=font(F800, 46), fill=A, anchor="mm")
    img.alpha_composite(pill)
    return cv2.cvtColor(np.array(img.convert("RGB")), cv2.COLOR_RGB2BGR)

# ---------------------------------------------------------------- render
def shot_src_t(shot, t):
    a, b, src, _ = shot
    if src[0] == "sync":
        p = PID[src[1]]; return p["clip"], p["s"] + (t - p["o"])
    return src[1], src[2] + (t - a)

def render(path, overlays, CH):
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS),
                            "-i", "-", "-i", f"{TMP}/voz_final.wav", "-map", "0:v", "-map", "1:a",
                            "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
                            "-profile:v", "high", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", path], stdin=subprocess.PIPE)
    reader, cur = None, None
    cards = {}
    last_video = None
    for fi in range(TOTAL_FRAMES):
        t = fi / FPS
        if fi < VOICE_FRAMES:
            si = max(i for i, s in enumerate(SHOTS) if s[0] <= t + 1e-6)
            sh = SHOTS[si]
            if cur != si:
                if reader: reader.close()
                clip, st = shot_src_t(sh, sh[0])
                reader = Reader(clip, st + (t - sh[0])); cur = si; sh_f0 = fi
            raw = reader.read()
            cx, cy, z0, z1 = sh[3]
            k = (t - sh[0]) / max(sh[1] - sh[0], 1e-3)
            img = grade(frame_zoom(raw, cx, cy, z0 + (z1 - z0) * k))
            last_video = img
            if overlays:
                draw_label(img, t); draw_price(img, t); draw_subs(img, t, CH)
        else:
            k = (fi - VOICE_FRAMES) / FPS
            img = end_card(k)
            if k < 0.2:  # disolución corta desde el último plano
                m = k / 0.2; img = cv2.addWeighted(last_video, 1 - m, img, m, 0)
        enc.stdin.write(np.ascontiguousarray(img).tobytes())
    if reader: reader.close()
    enc.stdin.close(); enc.wait()

def srt(CH, path):
    def ts(x):
        ms = int(round(x * 1000)); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"
    lines = []
    for i, c in enumerate(CH):
        end = c[-1]["e"] + 0.18
        if i + 1 < len(CH): end = min(end, CH[i + 1][0]["s"] - 0.02)
        lines.append(f"{i+1}\n{ts(c[0]['s'])} --> {ts(end)}\n{' '.join(clean(w['t']) for w in c)}\n")
    open(path, "w").write("\n".join(lines))

def cover(path):
    r = Reader("IMG_7612", 9.80); img = r.read(); r.close()
    img = grade(frame_zoom(img, 0.46, 0.56, 1.12))
    # degradado inferior: el título va debajo del disco, sin tapar la cara ni el logo
    g = np.linspace(0, 1, H)[:, None, None]; g = np.clip((g - 0.66) / 0.22, 0, 1) * 0.72
    img = (img * (1 - g)).astype(np.uint8)
    pil = Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB)).convert("RGBA")
    d = ImageDraw.Draw(pil)
    f1 = font(F900I, 112)
    for i, line in enumerate(["DISCOS", "SEVEN MOVE"]):
        d.text((W / 2, 1515 + i * 118), line, font=f1, fill=WHITE if i == 0 else TEAL, anchor="mm",
               stroke_width=4, stroke_fill=(10, 10, 12))
    lab = label_sprite("DISCOS · BARRA · BANCA")
    pil.alpha_composite(Image.fromarray(lab), (int(W / 2 - lab.shape[1] / 2), 1385))
    pil.convert("RGB").save(path, quality=92)

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    WS = words(); CH = chunks(WS)
    json.dump([[dict(w) for w in c] for c in CH], open(f"{TMP}/bloques.json", "w"), ensure_ascii=False, indent=1)
    for c in CH: print(f"{c[0]['s']:6.2f}-{c[-1]['e']:6.2f}  " + " ".join(clean(w['t']) for w in c))
    print("voz:", VOICE_FRAMES / FPS, "total:", TOTAL_FRAMES / FPS)
    if "--solo-plan" in sys.argv: sys.exit()
    build_audio(f"{TMP}/voz_final.wav")
    srt(CH, f"{OUT}/subtitulos.srt")
    cover(f"{OUT}/SevenMove_Discos_Rack_Portada.jpg")
    render(f"{OUT}/SevenMove_Discos_Rack_Reel.mp4", True, CH)
    render(f"{OUT}/SevenMove_Discos_Rack_Reel_SINsubs.mp4", False, CH)
