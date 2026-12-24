"""Reel navideño SevenLab: "¿Quién alcanza el gorro?" — cada persona salta y le cae el gorro de Santa.
Un corte por persona al ritmo de la música, cierre congelado con "¡Feliz Navidad!" y logo.
Audio: solo música, "Nouvelle Noel" de Kevin MacLeod (incompetech.com), CC BY 4.0 -> crédito en el copy.
Uso: python3 editar.py"""
import glob, os, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, f"{D}/../navidad-piramide")
import editar as arbol                     # reutiliza el texto "¡FELIZ NAVIDAD!" con gorro y el estilo

ORIG = os.environ.get("ORIG", "/root/.claude/uploads/38331336-8526-510c-a9bf-830381f0b460")
SRC = sorted(glob.glob(f"{ORIG}/*WhatsApp_Video_2026-12-23_at_12.41.50_1*"))[0]
MUSICA = f"{D}/musica/Nouvelle_Noel.mp3"
TMP, OUT = f"{D}/trabajo", f"{D}/ENTREGA"
W, H, FPS = 1080, 1920, 30
B = 0.44118                                  # un tiempo de la canción
GOLPE = 22.29                               # cambio fuerte de la canción -> cae en el "¡Feliz Navidad!"
GRADO = ("eq=contrast=1.14:saturation=1.28:gamma=0.94:brightness=-0.015,"
         "curves=master='0/0 0.25/0.2 0.7/0.74 1/0.93',colorbalance=rm=0.03:bm=-0.03,unsharp=5:5:0.5")
# momentos en que a cada persona le cae el gorro (segundos del original)
SALTOS = [1.53, 4.93, 8.20, 11.87, 15.27, 19.07, 22.60, 25.40, 29.73]
# (inicio, tiempos de música): primero con más entrada, luego 2 tiempos por persona, el de verde con su carrerita, y el último
CORTES = ([(SALTOS[0] + 0.85 - 6 * B, 6)] + [(p - 0.5, 3) for p in SALTOS[1:]]
          + [(35.43, 8), (38.90, 4)])
HOLD, CIERRE = 4.0, 2.0
BLANCO, LIMA = (255, 255, 255), (138, 210, 84)


def run(c):
    subprocess.run(c, check=True)


def frase(lineas, nombre, y=1470):
    f = ImageFont.truetype(f"{D}/marca/Inter-Bold.otf", 84)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for i, l in enumerate(lineas):
        arbol.texto_c(ImageDraw.Draw(sh), y + i * 100 + 6, l, f, (0, 0, 0, 200))
        arbol.texto_c(ImageDraw.Draw(im), y + i * 100, l, f, BLANCO)
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0)); out.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10))); out.alpha_composite(im)
    out.save(f"{TMP}/{nombre}.png")


def marca_agua():
    """logo chico arriba a la derecha (al centro está colgando el gorro)."""
    lg = arbol.logo(180); im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); x, y = W - lg.width - 70, 110
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sh.paste((0, 0, 0, 170), (x, y), lg.split()[3])
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8))); im.alpha_composite(lg, (x, y))
    im.save(f"{TMP}/marca.png")


def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)
    arbol.TMP = TMP
    marca_agua()
    frase(["¿Quién alcanza", "el gorro?"], "t1"); frase(["la familia SevenLab", "en modo navideño"], "t2")
    segs = []
    t_acum = 0.0
    for i, (a, nb) in enumerate(CORTES):
        d = nb * B
        out = f"{TMP}/s{i:02d}.mp4"
        txt = ""
        # sin textos durante los saltos: solo el "¡Feliz Navidad!" del final
        ins = ["-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", SRC, "-loop", "1", "-i", f"{TMP}/marca.png"]
        fc = (f"[0:v]scale={W}:{H}:flags=lanczos,{GRADO},fps={FPS},"
              f"scale=w='trunc({W}*(1+0.08*pow(max(0,1-t/0.2),2))/2)*2':h=-2:eval=frame,crop={W}:{H}[v0];"
              "[v0][1:v]overlay=0:0:shortest=1[v1]")
        if txt:
            ins += ["-loop", "1", "-i", f"{TMP}/{txt}.png"]
            ent = 0.15 if i in (0, 4) else 0
            fc += f";[2:v]format=rgba,fade=t=in:st={ent}:d=0.15:alpha=1[tx];[v1][tx]overlay=0:0:shortest=1[v2]"
            last = "v2"
        else:
            last = "v1"
        fc += f";[{last}]format=yuv420p[v]"
        run(["ffmpeg", "-v", "error", "-y", *ins, "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-filter_complex", fc,
             "-map", "[v]", "-map", f"{len(ins)//(4) if False else (3 if txt else 2)}:a", "-t", f"{d:.3f}",
             "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-c:a", "aac", out])
        segs.append(out); t_acum += d
    dur_a = t_acum
    fin_src = CORTES[-1][0] + CORTES[-1][1] * B
    # cuadro congelado con el gorro puesto + "¡Feliz Navidad!"
    run(["ffmpeg", "-v", "error", "-y", "-ss", f"{fin_src - 0.05:.3f}", "-i", SRC, "-frames:v", "1", "-vf", f"scale={W}:{H}:flags=lanczos,{GRADO}", f"{TMP}/foto.png"])
    txt = arbol.capa_texto()
    os.makedirs(f"{TMP}/fin", exist_ok=True)
    n = int(HOLD * FPS)
    for fr in range(n):
        t = fr / FPS
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        fl = max(0, 1 - t / 0.2)
        if fl > 0: im.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(170 * fl))))
        kt = arbol.back((t - 0.15) / 0.3)
        if kt > 0:
            s = 0.82 + 0.18 * kt
            tt = txt.resize((int(W * s), int(txt.height * s)), Image.LANCZOS)
            tt.putalpha(tt.split()[3].point(lambda v: int(v * min(1, kt))))
            im.alpha_composite(tt, (int((W - tt.width) / 2), int(1370 + (txt.height - tt.height) / 2)))
        im.save(f"{TMP}/fin/{fr:04d}.png")
    run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-framerate", str(FPS), "-t", str(HOLD), "-i", f"{TMP}/foto.png",
         "-framerate", str(FPS), "-i", f"{TMP}/fin/%04d.png", "-loop", "1", "-i", f"{TMP}/marca.png",
         "-f", "lavfi", "-t", str(HOLD), "-i", "anullsrc=r=48000:cl=stereo", "-filter_complex",
         f"[0:v]scale=w='trunc({W}*(1+0.05*t/{HOLD})/2)*2':h=-2:eval=frame,crop={W}:{H}[b];"
         f"[b][2:v]overlay=0:0:shortest=1[b2];[b2][1:v]overlay=0:0:shortest=1,fps={FPS},format=yuv420p[v]",
         "-map", "[v]", "-map", "3:a", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-c:a", "aac", "-t", str(HOLD), f"{TMP}/hold.mp4"])
    # cierre negro con logo
    lg = arbol.logo(560); c = Image.new("RGBA", (W, H), (0, 0, 0, 0)); c.alpha_composite(lg, ((W - lg.width) // 2, (H - lg.height) // 2 - 60))
    arbol.texto_c(ImageDraw.Draw(c), (H + lg.height) // 2 + 10, "FELICES FIESTAS", ImageFont.truetype(f"{D}/marca/Montserrat-800-normal.ttf", 52), LIMA)
    c.save(f"{TMP}/logo.png")
    run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-t", str(CIERRE), "-i", f"color=black:s={W}x{H}:r={FPS}",
         "-loop", "1", "-framerate", str(FPS), "-t", str(CIERRE), "-i", f"{TMP}/logo.png",
         "-f", "lavfi", "-t", str(CIERRE), "-i", "anullsrc=r=48000:cl=stereo", "-filter_complex",
         "[1:v]format=rgba,fade=t=in:st=0.1:d=0.4:alpha=1[l];[0:v][l]overlay=0:0,format=yuv420p[v]",
         "-map", "[v]", "-map", "2:a", "-c:v", "libx264", "-crf", "17", "-c:a", "aac", "-t", str(CIERRE), f"{TMP}/cierre.mp4"])
    segs += [f"{TMP}/hold.mp4", f"{TMP}/cierre.mp4"]
    with open(f"{TMP}/lista.txt", "w") as fh:
        fh.writelines(f"file '{s}'\n" for s in segs)
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{TMP}/lista.txt", "-c", "copy", f"{TMP}/base.mp4"])
    total = dur_a + HOLD + CIERRE
    ini = GOLPE - dur_a
    run(["ffmpeg", "-v", "error", "-y", "-i", f"{TMP}/base.mp4", "-ss", f"{ini:.3f}", "-t", f"{total:.3f}", "-i", MUSICA,
         "-filter_complex", f"[1:a]afade=t=in:d=0.2,afade=t=out:st={total-1.6:.2f}:d=1.6,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[a]",
         "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
         f"{OUT}/SevenLab_Navidad_Gorro.mp4"])
    shutil.copy(__file__, f"{OUT}/editar.py")
    print(f"duración total: {total:.2f}s  (música desde {ini:.2f}s)")


if __name__ == "__main__":
    main()
