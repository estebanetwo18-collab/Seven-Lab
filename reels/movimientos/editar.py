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
BLANCO = (255, 255, 255)
F900 = f"{D}/marca/Montserrat-900-normal.ttf"
F800 = f"{D}/marca/Montserrat-800-normal.ttf"
VOZ = "ElevenLabs_2026-12-17T21_19_24"

# frases de la voz (inicio, fin) en segundos del mp3, medidas con silencedetect
FRASES = {
    "gancho": (0.00, 2.45),   # Movimientos del box. ¿Cuál es tu favorito?
    "Deadlift": (3.16, 3.76), "Front Squat": (4.38, 4.86), "Muscle Clean": (5.59, 6.20),
    "Power Clean": (6.88, 7.51), "Squat Clean": (8.14, 8.86), "Shoulder Press": (9.51, 10.33),
    "Push Press": (10.90, 11.57), "Push Jerk": (12.12, 12.72), "Split Jerk": (13.29, 14.04),
    "cierre": (14.77, 16.91),  # Agendá tu clase de prueba. WhatsApp en bio.
}

# (nombre, toma, inicio, fin): una repetición completa, sin preparación ni soltada
CLIPS = [
    ("gancho", "IMG_7444", 4.4, 7.3),
    ("Deadlift", "IMG_7451", 2.3, 4.9),
    ("Front Squat", "IMG_7453", 4.4, 7.3),      # solo la sentadilla (el clean previo queda afuera)
    ("Muscle Clean", "IMG_7443", 6.6, 9.0),
    ("Power Clean", "IMG_7442", 1.9, 4.4),
    ("Squat Clean", "IMG_7445", 5.1, 7.9),
    ("Shoulder Press", "IMG_7454", 4.6, 7.3),   # arranca con la barra en los hombros
    ("Split Jerk", "IMG_7450", 2.0, 5.0),       # arranca con la barra en los hombros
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


def capa_nombre(nombre, idx, total):
    im = Image.new("RGBA", (W, 260), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    t = nombre.upper()
    s = 104
    while ancho(t, font(F900, s), -2) > W - 220:
        s -= 2
    f1, f2 = font(F900, s), font(F800, 34)
    etq = f"MOVIMIENTO {idx:02d}"
    texto(d, (W / 2, 8), etq, f2, LIMA, tr=6)
    sombra = Image.new("RGBA", im.size, (0, 0, 0, 0))
    texto(ImageDraw.Draw(sombra), (W / 2, 62), t, f1, (6, 16, 28, 200), tr=-2)
    sombra = sombra.filter(ImageFilter.GaussianBlur(10))
    im = Image.alpha_composite(sombra, im)
    d = ImageDraw.Draw(im)
    texto(d, (W / 2, 58), t, f1, BLANCO, tr=-2)
    # subrayado lima
    lw = 120
    d.rounded_rectangle((W / 2 - lw / 2, 58 + s * 1.16, W / 2 + lw / 2, 58 + s * 1.16 + 12), 6, fill=LIMA)
    return im


def capa_gancho():
    im = Image.new("RGBA", (W, 520), (0, 0, 0, 0))
    sombra = Image.new("RGBA", im.size, (0, 0, 0, 0))
    f1 = font(F900, 112)
    for dd, fill in ((ImageDraw.Draw(sombra), (6, 16, 28, 210)), (None, None)):
        pass
    ds = ImageDraw.Draw(sombra)
    texto(ds, (W / 2, 24), "MOVIMIENTOS", f1, (6, 16, 28, 210), tr=-3)
    texto(ds, (W / 2, 146), "DEL BOX", f1, (6, 16, 28, 210), tr=-3)
    sombra = sombra.filter(ImageFilter.GaussianBlur(12))
    im = Image.alpha_composite(im, sombra)
    d = ImageDraw.Draw(im)
    texto(d, (W / 2, 20), "MOVIMIENTOS", f1, BLANCO, tr=-3)
    texto(d, (W / 2, 142), "DEL BOX", f1, LIMA, tr=-3)
    # banda "¿CUÁL ES TU FAVORITO?"
    f2 = font(F900, 56)
    t = "¿CUÁL ES TU FAVORITO?"
    bw = ancho(t, f2, 1) + 80
    x0, y0 = W / 2 - bw / 2, 300
    d.rounded_rectangle((x0, y0, x0 + bw, y0 + 96), 18, fill=NAVY + (235,))
    texto(d, (W / 2, y0 + 16), t, f2, BLANCO, tr=1)
    return im


def fondo_cierre():
    im = Image.new("RGBA", (W, H), NAVY + (255,))
    im.alpha_composite(patron(0.07))
    # viñeta suave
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


def capa_cierre_texto():
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f1 = font(F900, 104)
    texto(d, (W / 2, 930), "AGENDÁ TU", f1, BLANCO, tr=-2)
    texto(d, (W / 2, 1046), "CLASE DE PRUEBA", f1, LIMA, tr=-2)
    return im


def capa_boton():
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f = font(F900, 58)
    t = "WhatsApp en bio"
    bw, bh = ancho(t, f) + 140, 136
    x0, y0 = W / 2 - bw / 2, 1240
    d.rounded_rectangle((x0, y0, x0 + bw, y0 + bh), bh / 2, fill=LIMA)
    texto(d, (W / 2, y0 + 30), t, f, NAVY)
    return im


# ---------------------------------------------------------------- video
def segmento(i, nombre, toma, a, b, con_texto):
    dur = round(b - a, 3)
    out = f"{TMP}/seg{i:02d}_{'t' if con_texto else 'n'}.mp4"
    ins = ["-ss", str(a), "-t", str(dur), "-i", orig(toma), "-loop", "1", "-t", str(dur), "-i", f"{TMP}/velo.png"]
    fc = f"[0:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},{GRADO},setsar=1[v0];"
    if con_texto:
        capa = f"{TMP}/gancho.png" if nombre == "gancho" else f"{TMP}/nombre{i:02d}.png"
        y0 = 228
        ins += ["-loop", "1", "-t", str(dur), "-i", capa]
        fc += "[v0][1:v]overlay=0:0[v1];"
        fc += "[2:v]format=rgba,fade=in:st=0:d=0.22:alpha=1[t];"
        fc += f"[v1][t]overlay=x=0:y='{y0}+46*pow(max(0\\,1-t/0.28)\\,2)':eval=frame,format=yuv420p[v]"
    else:
        fc += "[v0]format=yuv420p[v]"
    run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[v]", "-map", "0:a?",
         "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-r", str(FPS),
         "-c:a", "aac", "-ar", "48000", "-ac", "2", "-af", "volume=0.06", "-shortest", out])
    return out, dur


def cierre(con_texto):
    out = f"{TMP}/cierre_{'t' if con_texto else 'n'}.mp4"
    d = CIERRE
    ins = ["-loop", "1", "-t", str(d), "-i", f"{TMP}/fondo_cierre.png",
           "-loop", "1", "-t", str(d), "-i", f"{TMP}/logo.png"]
    fc = ("[1:v]format=rgba,fade=in:st=0:d=0.3:alpha=1[l];"
          f"[0:v][l]overlay=0:y='-30*pow(max(0\\,1-t/0.35)\\,2)':eval=frame[b0];")
    if con_texto:
        ins += ["-loop", "1", "-t", str(d), "-i", f"{TMP}/cierre_texto.png",
                "-loop", "1", "-t", str(d), "-i", f"{TMP}/boton.png"]
        fc += ("[2:v]format=rgba,fade=in:st=0.15:d=0.3:alpha=1[t];"
               "[b0][t]overlay=0:y='40*pow(max(0\\,1-(t-0.15)/0.35)\\,2)*gte(1\\,0)':eval=frame[b1];"
               "[3:v]format=rgba,fade=in:st=1.0:d=0.25:alpha=1[k];"
               "[b1][k]overlay=0:0,format=yuv420p[v]")
    else:
        fc += "[b0]format=yuv420p[v]"
    run(["ffmpeg", "-v", "error", "-y", *ins, "-f", "lavfi", "-t", str(d), "-i", "anullsrc=r=48000:cl=stereo",
         "-filter_complex", fc, "-map", "[v]", "-map", f"{len(ins)//6}:a",
         "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-r", str(FPS), "-c:a", "aac", "-shortest", out])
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
    run(["ffmpeg", "-v", "error", "-y", "-i", base, "-i", voz, "-filter_complex",
         "[0:a]volume=1[amb];[amb][1:a]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89[a]",
         "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
         f"{OUT}/{nombre}"])


def portada():
    src = orig("IMG_7450")
    run(["ffmpeg", "-v", "error", "-y", "-ss", "3.5", "-i", src, "-frames:v", "1", "-vf", GRADO, f"{TMP}/portada_foto.png"])
    im = Image.open(f"{TMP}/portada_foto.png").convert("RGBA").resize((W, H))
    # velo azul abajo + arriba
    v = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    px = v.load()
    for y in range(H):
        a = 0
        if y > 820:
            a = int(235 * min(1, (y - 820) / 520) ** 1.2)
        if y < 380:
            a = max(a, int(150 * (1 - y / 380)))
        for x in range(W):
            px[x, y] = NAVY + (a,)
    im.alpha_composite(v)
    d = ImageDraw.Draw(im)
    f1 = font(F900, 128)
    # título dentro del área central que se ve en el perfil (recorte 3:4, y 240-1680)
    texto(d, (W / 2, 1150), "MOVIMIENTOS", f1, BLANCO, tr=-4)
    texto(d, (W / 2, 1310), "DEL BOX", f1, LIMA, tr=-4)
    f2 = font(F800, 46)
    texto(d, (W / 2, 1490), "¿CUÁL ES TU FAVORITO?", f2, BLANCO, tr=3)
    im.alpha_composite(capa_logo(w=260, y=286))
    im.convert("RGB").save(f"{OUT}/SevenLab_Movimientos_del_box_portada.png")


def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    degradado_sup().save(f"{TMP}/velo.png")
    capa_gancho().save(f"{TMP}/gancho.png")
    nombres = [c for c in CLIPS if c[0] != "gancho"]
    for i, (nombre, *_r) in enumerate(CLIPS):
        if nombre != "gancho":
            capa_nombre(nombre, i, len(nombres)).save(f"{TMP}/nombre{i:02d}.png")
    fondo_cierre().save(f"{TMP}/fondo_cierre.png")
    capa_logo().save(f"{TMP}/logo.png")
    capa_cierre_texto().save(f"{TMP}/cierre_texto.png")
    capa_boton().save(f"{TMP}/boton.png")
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
