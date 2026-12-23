"""SevenLab · Reel "Movimientos del box" (1080x1920, 30 fps).
uso: python3 editar.py            -> ENTREGA/ (reel con textos, sin textos, portada)
Los originales no se tocan: se leen desde ORIG (carpeta de subidas) y se recortan con ffmpeg.
Para cambiar una toma o su recorte, editá la lista CLIPS (inicio y fin en segundos del original).
"""
import os, glob, subprocess, shutil
from PIL import Image, ImageDraw, ImageFont, ImageFilter

D = os.path.dirname(os.path.abspath(__file__))
ORIG = os.environ.get("ORIG", "/root/.claude/uploads/38331336-8526-510c-a9bf-830381f0b460")
OUT = f"{D}/ENTREGA"
TMP = f"{D}/trabajo"
W, H, FPS = 1080, 1920, 30
NAVY = (15, 40, 64)       # #0F2840
LIMA = (197, 236, 7)      # #C5EC07
VERDE = (134, 199, 87)    # verde de los textos de los reels de SevenLab
BLANCO = (255, 255, 255)
F900 = f"{D}/marca/Montserrat-900-normal.ttf"
F800 = f"{D}/marca/Montserrat-800-normal.ttf"
FINTER = f"{D}/marca/Inter-Bold.otf"   # misma letra de los textos de los reels anteriores
VOZ = "ElevenLabs_2026-12-17T21_19_24"
MUSICA = f"{D}/musica/Unleashed_Power.mp4"

# frases de la voz (inicio, fin) en segundos del mp3, medidas con silencedetect
FRASES = {
    "gancho": (0.00, 2.45),   # Movimientos del box. ¿Cuál es tu favorito?
    "Deadlift": (3.16, 3.76), "Front squat": (4.38, 4.86), "Muscle clean": (5.59, 6.20),
    "Power clean": (6.88, 7.51), "Squat clean": (8.14, 8.86), "Shoulder press": (9.51, 10.33),
    "Push press": (10.90, 11.57), "Push jerk": (12.12, 12.72), "Split jerk": (13.29, 14.04),
    "cierre": (14.77, 16.91),  # Agendá tu clase de prueba. WhatsApp en bio.
}

# (nombre, toma, inicio, fin): una repetición completa, sin preparación ni soltada
CLIPS = [
    ("gancho", "IMG_7444", 4.4, 7.3),
    ("Deadlift", "IMG_7451", 2.3, 4.9),
    ("Front squat", "IMG_7453", 4.4, 7.3),      # solo la sentadilla (el clean previo queda afuera)
    ("Muscle clean", "IMG_7454", 2.35, 4.75),
    ("Power clean", "IMG_7442", 1.9, 4.4),
    ("Squat clean", "IMG_7445", 5.1, 7.9),
    ("Shoulder press", "IMG_7455", 3.3, 6.3),   # press estricto, arranca con la barra en los hombros
    ("Push press", "IMG_7448", 4.2, 6.8),       # arranca con la barra en los hombros
    ("Push jerk", "IMG_7456", 5.0, 7.6),        # arranca con la barra en los hombros
    ("Split jerk", "IMG_7450", 2.0, 5.0),       # arranca con la barra en los hombros
]
CIERRE = 3.2
VOZ_RETARDO = 0.06   # el nombre suena apenas entra su clip
GRADO = "eq=contrast=1.05:saturation=1.06:gamma=0.98,unsharp=5:5:0.35"  # leve y parejo


def run(cmd):
    subprocess.run(cmd, check=True)


def orig(nombre):
    return sorted(glob.glob(f"{ORIG}/*{nombre}*"))[0]


def font(p, s):
    return ImageFont.truetype(p, s)


def ancho(txt, f, tr=0):
    return sum(f.getlength(c) for c in txt) + tr * (len(txt) - 1)


def texto(d, xy, txt, f, fill, tr=0, anchor_center=True):
    x, y = xy
    if anchor_center:
        x -= ancho(txt, f, tr) / 2
    for c in txt:
        d.text((x, y), c, font=f, fill=fill)
        x += f.getlength(c) + tr


def patron(alpha=0.08):
    p = Image.open(f"{D}/marca/patron_s.png").convert("RGBA")
    a = p.split()[3].point(lambda v: int(v * alpha))
    p.putalpha(a)
    return p


# ---------------------------------------------------------------- capas PNG
def degradado_sup():
    """velo azul arriba para que el texto se lea sobre cualquier toma."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    px = im.load()
    for y in range(0, 760):
        a = int(170 * max(0, 1 - y / 760) ** 1.6)
        for x in range(W):
            px[x, y] = NAVY + (a,)
    return im


# ---------------------------------------------------------------- animación tipo CapCut
# Cada texto entra con "pop": escala de 40 % a 100 % con rebote (ease-out-back) y sale con un pop corto.
def _bbox(im):
    bb = im.getbbox()
    return bb if bb else (0, 0, 1, 1)


ESC0, DUR_POP = 0.82, 0.12   # pop corto y sutil, como en CapCut


def ease_back(x, c=2.2):
    x = min(max(x, 0.0), 1.0) - 1
    return 1 + (c + 1) * x ** 3 + c * x ** 2


def pop_frames(capas, dur, alto, carpeta, salida=True, deriva=0.0):
    """capas: lista de (imagen RGBA de W x alto, segundo de entrada). Escribe un PNG por fotograma."""
    os.makedirs(carpeta, exist_ok=True)
    for f in glob.glob(f"{carpeta}/*.png"):
        os.remove(f)
    piezas = []
    for c in capas:
        im, t_in = c[0], c[1]
        t_out = c[2] if len(c) > 2 else None
        bb = _bbox(im)
        piezas.append((im.crop(bb), bb, t_in, t_out))
    n = int(round(dur * FPS))
    for k in range(n):
        t = k / FPS
        lienzo = Image.new("RGBA", (W, alto), (0, 0, 0, 0))
        for pieza, (x0, y0, x1, y1), t_in, t_out in piezas:
            loc = t - t_in
            if loc < 0 or (t_out is not None and t >= t_out):
                continue
            esc = (ESC0 + (1 - ESC0) * ease_back(loc / DUR_POP)) * (1 + deriva * loc)
            alfa = min(1.0, loc / 0.06)
            if salida and t > dur - 0.12:
                q = max(0.0, (dur - t) / 0.12)
                esc *= 0.7 + 0.3 * q
                alfa *= q
            if alfa <= 0:
                continue
            w, h = max(1, round(pieza.width * esc)), max(1, round(pieza.height * esc))
            pz = pieza.resize((w, h), Image.BICUBIC)
            if alfa < 1:
                pz.putalpha(pz.split()[3].point(lambda v: int(v * alfa)))
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            lienzo.alpha_composite(pz, (round(cx - w / 2), round(cy - h / 2)))
        lienzo.save(f"{carpeta}/{k:04d}.png")


def con_contorno(alto, dibujar, grosor=7):
    """texto con contorno y sombra azul oscuro, como los títulos de CapCut."""
    base = Image.new("RGBA", (W, alto), (0, 0, 0, 0))
    mask = Image.new("L", (W, alto), 0)
    dibujar(ImageDraw.Draw(mask), 255)
    borde = mask.filter(ImageFilter.MaxFilter(grosor * 2 + 1))
    sombra = borde.filter(ImageFilter.GaussianBlur(14))
    base.paste(Image.new("RGBA", (W, alto), (6, 16, 28, 150)), (0, 10), sombra)
    base.paste(Image.new("RGBA", (W, alto), NAVY + (255,)), (0, 0), borde)
    return base


ALTO_TXT, Y_TXT = 420, 1290   # franja de texto: palabra centrada en y ~ 1500, como en los reels anteriores


def palabra(txt, color=BLANCO, s=112):
    """una palabra (o el nombre del movimiento) en Inter Bold, tipo oración, con sombra suave."""
    while ancho(txt, font(FINTER, s)) > W - 200:
        s -= 2
    f = font(FINTER, s)
    im = Image.new("RGBA", (W, ALTO_TXT), (0, 0, 0, 0))
    y = ALTO_TXT / 2 - s * 0.62
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    texto(ImageDraw.Draw(sh), (W / 2, y + 5), txt, f, (0, 0, 0, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(9))
    im.alpha_composite(sh)
    texto(ImageDraw.Draw(im), (W / 2, y), txt, f, color)
    return im


def capas_nombre(nombre, idx):
    return [(palabra(nombre, BLANCO, 120), 0.04)]


# gancho como el reel anterior (título grande arriba + banda), con la letra de los reels (Inter Bold, blanco)
ALTO_GANCHO, Y_GANCHO = 600, 300


def capas_gancho():
    def linea(txt, y, sz):
        f = font(FINTER, sz)
        im = Image.new("RGBA", (W, ALTO_GANCHO), (0, 0, 0, 0))
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        texto(ImageDraw.Draw(sh), (W / 2, y + 6), txt, f, (0, 0, 0, 170))
        im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
        texto(ImageDraw.Draw(im), (W / 2, y), txt, f, BLANCO)
        return im
    l1 = linea("Movimientos", 0, 150)
    l2 = linea("del box", 165, 150)
    l3 = Image.new("RGBA", (W, ALTO_GANCHO), (0, 0, 0, 0))
    d = ImageDraw.Draw(l3)
    f2 = font(FINTER, 62)
    t = "¿Cuál es tu favorito?"
    bw = ancho(t, f2) + 90
    y0 = 380
    d.rounded_rectangle((W / 2 - bw / 2, y0, W / 2 + bw / 2, y0 + 110), 55, fill=(0, 0, 0, 150))
    texto(d, (W / 2, y0 + 18), t, f2, BLANCO)
    # entra al ritmo de la voz: "Movimientos" 0.2 s · "del box" 0.7 s · "¿Cuál es tu favorito?" 1.7 s
    return [(l1, 0.20), (l2, 0.70), (l3, 1.70)]


def marca_agua():
    """logo blanco chico arriba al centro, como en todos los reels."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    lg = capa_logo(w=230, y=120)
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sh.paste((0, 0, 0, 170), (0, 0), lg.split()[3].filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(8)))
    im.alpha_composite(sh)
    im.alpha_composite(lg)
    return im


def fondo_cierre():
    im = Image.new("RGBA", (W, H), NAVY + (255,))
    im.alpha_composite(patron(0.07))
    v = Image.new("L", (W, H), 0)
    ImageDraw.Draw(v).ellipse((-300, 200, W + 300, H - 200), fill=255)
    v = v.filter(ImageFilter.GaussianBlur(220))
    osc = Image.new("RGBA", (W, H), (8, 22, 36, 255))
    osc.putalpha(v.point(lambda p: 255 - p))
    im.alpha_composite(osc)
    return im


def capa_logo(w=520, y=560):
    lg = Image.open(f"{D}/marca/logo_sevenlab_blanco.png").convert("RGBA")
    lg = lg.crop(lg.getbbox())
    h = round(lg.height * w / lg.width)
    lg = lg.resize((w, h), Image.LANCZOS)   # proporción original
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    im.alpha_composite(lg, (round(W / 2 - w / 2), y))
    return im


def capas_cierre(con_texto):
    """cierre: solo el logo de SevenLab, centrado, entra con pop y queda con un zoom lento."""
    w = 600
    lg = Image.open(f"{D}/marca/logo_sevenlab_blanco.png").convert("RGBA")
    lg = lg.crop(lg.getbbox())
    h = round(lg.height * w / lg.width)
    return [(capa_logo(w=w, y=round(H / 2 - h / 2)), 0.12)]


# ---------------------------------------------------------------- video
FLASH = {1, 4, 7}   # clips que entran con un flash blanco corto (el resto, corte con zoom)
ZOOM = "scale=w='trunc({W}*(1+0.10*pow(max(0\\,1-t/0.22)\\,2))/2)*2':h=-2:eval=frame,crop={W}:{H}"


def segmento(i, nombre, toma, a, b, con_texto):
    dur = round(b - a, 3)
    out = f"{TMP}/seg{i:02d}_{'t' if con_texto else 'n'}.mp4"
    ins = ["-ss", str(a), "-t", str(dur), "-i", orig(toma), "-loop", "1", "-t", str(dur), "-i", f"{TMP}/marca.png"]
    fc = (f"[0:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},{GRADO},"
          + ZOOM.format(W=W, H=H) + ",setsar=1"
          + (",fade=t=in:st=0:d=0.14:color=white" if i in FLASH else "") + "[v0];")
    fc += "[v0][1:v]overlay=0:0[v1];"
    if con_texto:
        carpeta = f"{TMP}/anim{i:02d}"
        if nombre == "gancho":
            pop_frames(capas_gancho(), dur, ALTO_GANCHO, carpeta)
            y_txt = Y_GANCHO
        else:
            pop_frames(capas_nombre(nombre, i), dur, ALTO_TXT, carpeta)
            y_txt = Y_TXT
        ins += ["-framerate", str(FPS), "-i", f"{carpeta}/%04d.png"]
        fc += f"[v1][2:v]overlay=0:{y_txt}:eof_action=pass,format=yuv420p[v]"
    else:
        fc += "[v1]format=yuv420p[v]"
    run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[v]", "-map", "0:a?",
         "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-r", str(FPS),
         "-c:a", "aac", "-ar", "48000", "-ac", "2", "-af", "volume=0.06", "-t", str(dur), out])
    return out, dur


def cierre(con_texto):
    """cierre como los reels anteriores: fondo negro y el logo blanco animado."""
    out = f"{TMP}/cierre_{'t' if con_texto else 'n'}.mp4"
    d = CIERRE
    carpeta = f"{TMP}/anim_cierre"
    pop_frames(capas_cierre(con_texto), d, H, carpeta, salida=False, deriva=0.025)
    run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-t", str(d), "-i", f"color=c=black:s={W}x{H}:r={FPS}",
         "-framerate", str(FPS), "-i", f"{carpeta}/%04d.png",
         "-f", "lavfi", "-t", str(d), "-i", "anullsrc=r=48000:cl=stereo",
         "-filter_complex", "[0:v][1:v]overlay=0:0:eof_action=repeat,fade=t=in:st=0:d=0.14:color=white,format=yuv420p[v]",
         "-map", "[v]", "-map", "2:a",
         "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-r", str(FPS), "-c:a", "aac", "-t", str(d), out])
    return out


def pista_voz(inicios):
    """corta la voz por frase y la ubica en la línea de tiempo (sin cambiar velocidad ni tono)."""
    voz = orig(VOZ)
    partes, fc = [], ""
    for k, (frase, t0) in enumerate(inicios):
        a, b = FRASES[frase]
        ms = int(t0 * 1000)
        fc += (f"[0:a]atrim={max(0, a - 0.04)}:{b + 0.06},asetpts=PTS-STARTPTS,"
               f"afade=t=in:d=0.02,afade=t=out:st={b - a + 0.04}:d=0.06,adelay={ms}|{ms}[p{k}];")
        partes.append(f"[p{k}]")
    fc += "".join(partes) + f"amix=inputs={len(partes)}:normalize=0,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=7[a]"
    out = f"{TMP}/voz.wav"
    run(["ffmpeg", "-v", "error", "-y", "-i", voz, "-filter_complex", fc, "-map", "[a]", "-ar", "48000", "-ac", "2", out])
    return out


def armar(con_texto, total, voz):
    segs = []
    for i, (nombre, toma, a, b) in enumerate(CLIPS):
        segs.append(segmento(i, nombre, toma, a, b, con_texto)[0])
    segs.append(cierre(con_texto))
    lista = f"{TMP}/lista_{con_texto}.txt"
    with open(lista, "w") as fh:
        fh.writelines(f"file '{s}'\n" for s in segs)
    base = f"{TMP}/base_{con_texto}.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", base])
    nombre = "SevenLab_Movimientos_del_box.mp4" if con_texto else "SevenLab_Movimientos_del_box_SIN_TEXTOS.mp4"
    # música muy bajita (-20 dB) y se baja un poco más cuando habla la voz
    fin = round(total - 1.5, 2)
    run(["ffmpeg", "-v", "error", "-y", "-i", base, "-i", voz, "-i", MUSICA, "-filter_complex",
         f"[1:a]asplit=2[v1][v2];"
         f"[2:a]atrim=0:{total},asetpts=PTS-STARTPTS,volume=-20dB,afade=t=in:d=0.4,afade=t=out:st={fin}:d=1.5[m0];"
         f"[m0][v2]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[m];"
         "[0:a][v1][m]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.89[a]",
         "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
         f"{OUT}/{nombre}"])


def portada():
    """misma línea que las portadas de los reels (ej. "Pecados de box"): Anton blanco + caja lima, degradado azul."""
    anton = f"{D}/marca/Anton-Regular.ttf"
    src = orig("IMG_7450")
    run(["ffmpeg", "-v", "error", "-y", "-ss", "3.5", "-i", src, "-frames:v", "1", "-vf", GRADO, f"{TMP}/portada_foto.png"])
    im = Image.open(f"{TMP}/portada_foto.png").convert("RGBA").resize((W, H))
    v = Image.new("L", (W, H), 0)
    px = v.load()
    for y in range(H):
        a = int(255 * min(1, max(0, (y - 1050) / 750)) ** 1.1)
        for x in range(W):
            px[x, y] = a
    azul = Image.new("RGBA", (W, H), (8, 36, 72, 255))
    azul.putalpha(v)
    im.alpha_composite(azul)
    d = ImageDraw.Draw(im)
    f1 = font(anton, 180)
    texto(d, (W / 2, 1180), "MOVIMIENTOS", f1, (245, 245, 242))
    t2 = "DEL BOX"
    bw = ancho(t2, f1) + 60
    d.rectangle((W / 2 - bw / 2, 1410, W / 2 + bw / 2, 1570), fill=LIMA)
    texto(d, (W / 2, 1376), t2, f1, (12, 36, 64))
    f3 = font(F800, 40)
    texto(d, (W / 2, 1625), "SEVENLAB  ·  LAGUNILLA, HEREDIA", f3, BLANCO, tr=2)
    im.convert("RGB").save(f"{OUT}/SevenLab_Movimientos_del_box_portada.png")


def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    marca_agua().save(f"{TMP}/marca.png")
    # línea de tiempo de la voz
    t, inicios = 0.0, []
    for nombre, toma, a, b in CLIPS:
        inicios.append((nombre, t + (0.12 if nombre == "gancho" else VOZ_RETARDO)))
        t += round(b - a, 3)
    inicios.append(("cierre", t + 0.22))
    total = t + CIERRE
    voz = pista_voz(inicios)
    for frase, t0 in inicios:
        print(f"{t0:6.2f}s  {frase}")
    print(f"duración total: {total:.2f}s")
    armar(True, total, voz)
    armar(False, total, voz)
    portada()
    shutil.copy(__file__, f"{OUT}/editar.py")


if __name__ == "__main__":
    main()
