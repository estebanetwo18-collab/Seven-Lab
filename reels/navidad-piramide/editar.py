"""Reel navideño (audio: solo música, "Christmas Rap" de Kevin MacLeod, CC BY 4.0)
 SevenLab: árbol humano sobre los cajones (estilo de la referencia).
1) el armado se acelera, 2) congela la foto final y se prenden luces en forma de árbol + estrella,
3) "¡Feliz Navidad!", 4) cierre negro con el logo.  Uso: python3 editar.py"""
import glob, math, os, random, shutil, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
ORIG = os.environ.get("ORIG", "/root/.claude/uploads/38331336-8526-510c-a9bf-830381f0b460")
MUSICA = f"{D}/musica/Christmas_Rap.mp3"   # https://incompetech.com (descargar "Christmas Rap")
SRC = sorted(glob.glob(f"{ORIG}/*WhatsApp_Video_2026-12-23_at_12.41.50*"))[0]
TMP, OUT = f"{D}/trabajo", f"{D}/ENTREGA"
W, H, FPS = 1080, 1920, 30
INI, FOTO = 2.8, 29.9          # desde dónde arranca y el cuadro que se congela (segundos del original)
VEL = 1.6                      # aceleración del armado
HOLD, CIERRE = 4.0, 2.0
GRADO = "eq=contrast=1.06:saturation=1.12:gamma=0.98,unsharp=5:5:0.4"
LIMA, BLANCO = (138, 210, 84), (255, 255, 255)
K = W / 720                    # escala del original (720x1280) a 1080x1920
APEX, BASE_I, BASE_D = (367 * K, 405 * K), (-10 * K, 905 * K), (745 * K, 905 * K)


def run(c):
    subprocess.run(c, check=True)


def font(n, s):
    return ImageFont.truetype(f"{D}/marca/{n}", s)


def ease(x):
    x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3


def back(x):
    x = max(0.0, min(1.0, x)); c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


def bombillos():
    """bombillos sobre los dos lados del árbol y guirnaldas en curva por dentro."""
    random.seed(7)
    pts = []
    def lado(a, b, n):
        for i in range(n):
            u = i / (n - 1); pts.append((a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, u))
    lado(APEX, BASE_I, 44); lado(APEX, BASE_D, 44)
    for k, v in enumerate((0.34, 0.62, 0.88)):           # guirnaldas
        y = APEX[1] + (BASE_I[1] - APEX[1]) * v
        xa = APEX[0] + (BASE_I[0] - APEX[0]) * v; xb = APEX[0] + (BASE_D[0] - APEX[0]) * v
        n = int(18 + 26 * v)
        for i in range(1, n):
            u = i / n; pts.append((xa + (xb - xa) * u, y + math.sin(u * math.pi) * (40 + 30 * v), v))
    cols = [(255, 214, 120), (255, 190, 90), (255, 236, 180), (255, 120, 90), (150, 230, 110)]
    return [(x, y, u, random.choice(cols), random.random() * 6.28) for x, y, u in pts]


def estrella(d, cx, cy, r, fill):
    p = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5; rr = r if i % 2 == 0 else r * 0.45
        p.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(p, fill=fill)


def texto_c(d, y, s, f, fill):
    b = d.textbbox((0, 0), s, font=f); d.text(((W - (b[2] - b[0])) / 2 - b[0], y), s, font=f, fill=fill)


def gorro_santa(ancho):
    S = 4; w, h = 300 * S, 280 * S
    g = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
    def curva(p0, p1, p2, n=30):
        return [((1-t)**2*p0[0] + 2*(1-t)*t*p1[0] + t*t*p2[0], (1-t)**2*p0[1] + 2*(1-t)*t*p1[1] + t*t*p2[1]) for t in (i/n for i in range(n+1))]
    X = lambda pts: [(x*S, y*S) for x, y in pts]
    cuerpo = curva((40, 200), (70, 60), (170, 40)) + curva((170, 40), (245, 45), (262, 150)) + curva((262, 150), (225, 110), (200, 120)) + curva((200, 120), (215, 170), (240, 205))
    d.polygon(X(cuerpo), fill=(205, 22, 35))
    sombra = curva((170, 40), (245, 45), (262, 150)) + curva((262, 150), (230, 105), (196, 92)) + curva((196, 92), (190, 60), (170, 40))
    d.polygon(X(sombra), fill=(150, 10, 25))
    brillo = curva((70, 170), (85, 90), (150, 58)) + curva((150, 58), (110, 90), (95, 175))
    d.polygon(X(brillo), fill=(232, 60, 66))
    for i in range(12):                                   # piel blanca esponjosa
        x = 30 + i * 19; d.ellipse(((x - 22) * S, 182 * S, (x + 22) * S, 238 * S), fill=(247, 247, 247))
    d.rounded_rectangle((22 * S, 192 * S, 262 * S, 230 * S), 19 * S, fill=(252, 252, 252))
    for i in range(12):
        x = 30 + i * 19; d.ellipse(((x - 9) * S, 214 * S, (x + 9) * S, 232 * S), fill=(228, 228, 232))
    d.ellipse((232 * S, 128 * S, 292 * S, 188 * S), fill=(236, 236, 240))   # pompón
    d.ellipse((238 * S, 130 * S, 286 * S, 176 * S), fill=(255, 255, 255))
    g = g.rotate(-14, expand=True, resample=Image.BICUBIC)
    g = g.resize((ancho, round(g.height * ancho / g.width)), Image.LANCZOS)
    sh = Image.new("RGBA", g.size, (0, 0, 0, 0)); sh.putalpha(g.split()[3].point(lambda v: int(v * .55)))
    out = Image.new("RGBA", (g.width + 10, g.height + 10), (0, 0, 0, 0))
    out.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)), (5, 8)); out.alpha_composite(g, (0, 0))
    return out


def capa_texto():
    im = Image.new("RGBA", (W, 480), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    f1, f2 = font("Anton-Regular.ttf", 150), font("Anton-Regular.ttf", 190)
    for dd, col in ((ImageDraw.Draw(sh), (0, 0, 0, 190)), (ImageDraw.Draw(im), None)):
        off = 8 if col else 0
        texto_c(dd, 70 + off, "¡FELIZ", f1, col or BLANCO)
        texto_c(dd, 225 + off, "NAVIDAD!", f2, col or LIMA)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.alpha_composite(sh.filter(ImageFilter.GaussianBlur(12))); out.alpha_composite(im)
    # gorro de Santa sobre la F
    b = ImageDraw.Draw(out).textbbox((0, 0), "¡FELIZ", font=f1); x0 = (W - (b[2] - b[0])) / 2 - b[0]
    bf = ImageDraw.Draw(out).textbbox((0, 0), "¡", font=f1); xf = x0 + (bf[2] - bf[0]) + 8
    tope = 70 + b[1]
    out.alpha_composite(gorro_santa(150), (int(xf - 22), int(tope - 92)))
    return out


def cuadros_luces():
    os.makedirs(f"{TMP}/luces", exist_ok=True)
    bs, txt = bombillos(), capa_texto()
    # máscara de las personas (hecha una vez con segmentación): las luces quedan DETRÁS de la gente
    libre = Image.open(f"{D}/marca/mascara_personas.png").convert("L").point(lambda v: 255 - v)
    n = int(HOLD * FPS)
    for fr in range(n):
        t = fr / FPS
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); core = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        dg, dc = ImageDraw.Draw(glow), ImageDraw.Draw(core)
        for x, y, u, c, ph in bs:
            on = ease((t - 0.15 - (1 - u) * 0.7) / 0.18)         # se prenden de abajo hacia arriba
            if on <= 0: continue
            tw = 0.75 + 0.25 * math.sin(t * 7 + ph)
            a = int(255 * on * tw)
            dg.ellipse((x - 34, y - 34, x + 34, y + 34), fill=c + (int(a * 0.7),))
            dc.ellipse((x - 9, y - 9, x + 9, y + 9), fill=c + (a,))
            dc.ellipse((x - 4, y - 4, x + 4, y + 4), fill=(255, 252, 240, a))
        # estrella arriba
        ks = back((t - 1.0) / 0.35)
        if ks > 0:
            r = 62 * ks; cx, cy = APEX[0], APEX[1] - 40
            estrella(dg, cx, cy, r * 1.7, (255, 210, 90, int(150 * min(1, ks))))
            estrella(dc, cx, cy, r, (255, 222, 110, 255))
            estrella(dc, cx, cy, r * 0.5, (255, 248, 210, 255))
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        kf = ease((t - 0.2) / 0.9)
        if kf > 0:
            m = Image.new("L", (W, H), int(70 * kf)); ImageDraw.Draw(m).polygon([APEX, BASE_D, BASE_I], fill=0)
            dark = Image.new("RGBA", (W, H), (10, 5, 0, 255)); dark.putalpha(m.filter(ImageFilter.GaussianBlur(60))); im.alpha_composite(dark)
            wm = Image.new("L", (W, H), 0); ImageDraw.Draw(wm).polygon([APEX, BASE_D, BASE_I], fill=int(38 * kf))
            warm = Image.new("RGBA", (W, H), (255, 170, 60, 255)); wm = wm.filter(ImageFilter.GaussianBlur(50)); wm = Image.fromarray((np.asarray(wm, dtype=np.uint16) * np.asarray(libre) // 255).astype(np.uint8)); warm.putalpha(wm); im.alpha_composite(warm)
        luz = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        luz.alpha_composite(glow.filter(ImageFilter.GaussianBlur(14))); luz.alpha_composite(core)
        a = luz.split()[3]; luz.putalpha(Image.fromarray((np.asarray(a, dtype=np.uint16) * np.asarray(libre) // 255).astype(np.uint8)))
        im.alpha_composite(luz)
        # destello cuando sale la estrella
        fl = max(0, 1 - abs(t - 1.15) / 0.18)
        if fl > 0: im.alpha_composite(Image.new("RGBA", (W, H), (255, 245, 220, int(90 * fl))))
        # texto con pop
        kt = back((t - 1.35) / 0.3)
        if kt > 0:
            s = 0.82 + 0.18 * kt
            tt = txt.resize((int(W * s), int(txt.height * s)), Image.LANCZOS)
            al = tt.split()[3].point(lambda v: int(v * min(1, kt))); tt.putalpha(al)
            im.alpha_composite(tt, (int((W - tt.width) / 2), int(1370 + (txt.height - tt.height) / 2)))
        im.save(f"{TMP}/luces/{fr:04d}.png")


def frase(lineas, nombre):
    f = ImageFont.truetype(f"{D}/marca/Inter-Bold.otf", 84)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for i, l in enumerate(lineas):
        texto_c(ImageDraw.Draw(sh), 1440 + i * 100 + 6, l, f, (0, 0, 0, 200))
        texto_c(ImageDraw.Draw(im), 1440 + i * 100, l, f, BLANCO)
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0)); out.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10))); out.alpha_composite(im)
    out.save(f"{TMP}/{nombre}.png")


def marca_agua():
    lg = logo(230); im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); x = (W - lg.width) // 2
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sh.paste((0, 0, 0, 170), (x, 120), lg.split()[3])
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8))); im.alpha_composite(lg, (x, 120))
    im.save(f"{TMP}/marca.png")


def logo(w):
    lg = Image.open(f"{D}/marca/logo_sevenlab_blanco.png").convert("RGBA"); lg = lg.crop(lg.getbbox())
    return lg.resize((w, round(lg.height * w / lg.width)), Image.LANCZOS)


def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)
    cuadros_luces(); marca_agua()
    frase(["Así armamos nuestro", "árbol de Navidad"], "t1"); frase(["con toda la familia", "SevenLab"], "t2")
    lg = logo(560); c = Image.new("RGBA", (W, H), (0, 0, 0, 0)); c.alpha_composite(lg, ((W - lg.width) // 2, (H - lg.height) // 2 - 60))
    texto_c(ImageDraw.Draw(c), (H + lg.height) // 2 + 10, "FELICES FIESTAS", font("Montserrat-800-normal.ttf", 52), LIMA); c.save(f"{TMP}/logo.png")
    dur_a = (FOTO - INI) / VEL
    total = dur_a + HOLD + CIERRE
    # 1) armado acelerado
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(INI), "-t", str(FOTO - INI), "-i", SRC,
         "-loop", "1", "-i", f"{TMP}/marca.png", "-loop", "1", "-i", f"{TMP}/t1.png", "-loop", "1", "-i", f"{TMP}/t2.png",
         "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-filter_complex",
         f"[0:v]setpts=PTS/{VEL},scale={W}:{H}:flags=lanczos,{GRADO},fps={FPS}[v0];"
         "[2:v]format=rgba,fade=t=in:st=0.3:d=0.2:alpha=1,fade=t=out:st=4.6:d=0.2:alpha=1[t1];"
         "[3:v]format=rgba,fade=t=in:st=7.6:d=0.2:alpha=1,fade=t=out:st=12.4:d=0.2:alpha=1[t2];"
         "[v0][1:v]overlay=0:0:shortest=1[v1];[v1][t1]overlay=0:0:enable='between(t,0.3,4.8)'[v2];"
         "[v2][t2]overlay=0:0:enable='between(t,7.6,12.6)',format=yuv420p[v]",
         "-map", "[v]", "-map", "4:a", "-t", str(dur_a), "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-c:a", "aac", f"{TMP}/a.mp4"])
    # 2) foto congelada + luces (sin zoom, para que las luces calcen detrás de cada persona)
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(FOTO), "-i", SRC, "-frames:v", "1", "-vf", f"scale={W}:{H}:flags=lanczos,{GRADO}", f"{TMP}/foto.png"])
    run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-framerate", str(FPS), "-t", str(HOLD), "-i", f"{TMP}/foto.png",
         "-framerate", str(FPS), "-i", f"{TMP}/luces/%04d.png",
         "-f", "lavfi", "-t", str(HOLD), "-i", "anullsrc=r=48000:cl=stereo", "-loop", "1", "-i", f"{TMP}/marca.png",
         "-filter_complex",
         f"[0:v]eq=brightness='-0.06*min(1,t/0.5)':eval=frame[b];[b][1:v]overlay=0:0:shortest=1[b2];[b2][3:v]overlay=0:0:shortest=1,fps={FPS},format=yuv420p[v]",
         "-map", "[v]", "-map", "2:a", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-c:a", "aac", "-t", str(HOLD), f"{TMP}/b.mp4"])
    # 3) cierre negro con el logo
    run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-t", str(CIERRE), "-i", f"color=black:s={W}x{H}:r={FPS}",
         "-loop", "1", "-framerate", str(FPS), "-t", str(CIERRE), "-i", f"{TMP}/logo.png",
         "-f", "lavfi", "-t", str(CIERRE), "-i", "anullsrc=r=48000:cl=stereo", "-filter_complex",
         "[1:v]format=rgba,fade=t=in:st=0.1:d=0.4:alpha=1[l];[0:v][l]overlay=0:0,format=yuv420p[v]",
         "-map", "[v]", "-map", "2:a", "-c:v", "libx264", "-crf", "17", "-c:a", "aac", "-t", str(CIERRE), f"{TMP}/c.mp4"])
    with open(f"{TMP}/lista.txt", "w") as fh:
        fh.writelines(f"file '{TMP}/{x}.mp4'\n" for x in "abc")
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{TMP}/lista.txt", "-c", "copy", f"{TMP}/base.mp4"])
    # audio: SOLO música (nada del audio original).
    # "Christmas Rap" de Kevin MacLeod (incompetech.com), licencia CC BY 4.0 -> poner el crédito en el copy.
    # El cambio fuerte de la canción (51.39 s) cae justo cuando se prenden las luces.
    golpe = 51.39; ini = golpe - dur_a
    run(["ffmpeg", "-v", "error", "-y", "-i", f"{TMP}/base.mp4", "-ss", f"{ini:.3f}", "-t", f"{total:.3f}", "-i", MUSICA,
         "-filter_complex", f"[1:a]afade=t=in:d=0.25,afade=t=out:st={total-1.6:.2f}:d=1.6,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]",
         "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
         f"{OUT}/SevenLab_Navidad_Arbol.mp4"])
    # versión sin audio para poner la canción en Instagram/TikTok
    run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/SevenLab_Navidad_Arbol.mp4", "-c:v", "copy", "-an", f"{OUT}/SevenLab_Navidad_Arbol_SIN_AUDIO.mp4"])
    shutil.copy(__file__, f"{OUT}/editar.py")
    print(f"duración total: {total:.2f}s")


if __name__ == "__main__":
    main()
