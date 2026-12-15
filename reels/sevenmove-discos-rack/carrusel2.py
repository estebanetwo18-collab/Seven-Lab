"""Carrusel mixto para pauta (v2): estático · video · estático · video · estático. 1080×1350 (4:5).

python3 carrusel2.py -> edicion/carrusel_v2/
Más limpio que la v1: sin contador ni "deslizá", un solo bloque de texto por tarjeta y sin tomas de Mario.
Videos: tomas de carrusel/tomas (no van al repo; copialas ahí para regenerar).
"""
import os, subprocess
import numpy as np
from PIL import Image, ImageDraw
from carrusel import (F800, F900, F900I, PURPLE, TEAL, WHITE, PRECIO_NORMAL, PRECIO_OFERTA, PRECIO_2027,
                      W, H, font, gradient, grade, label, logo, photo, pill, strike, text)

ROOT = os.path.dirname(os.path.abspath(__file__))
TOM = f"{ROOT}/carrusel/tomas"; OUT = f"{ROOT}/edicion/carrusel_v2"; TMP = f"{ROOT}/trabajo"


def soft_shade(img, start=0.52, strength=0.8):
    g = np.linspace(0, 1, H)[:, None]
    a = np.clip((g - start) / (1 - start), 0, 1) ** 1.4 * strength + np.clip((0.16 - g) / 0.16, 0, 1) * 0.35
    ov = np.zeros((H, W, 4), np.uint8); ov[..., :3] = (8, 10, 22); ov[..., 3] = (np.repeat(a, W, 1) * 255).astype(np.uint8)
    img.alpha_composite(Image.fromarray(ov, "RGBA"))


def marca(img):
    logo(img, 190, 56, 56)
    img.alpha_composite(gradient(W, 12), (0, H - 12))


def bloque(img, lab, l1, l2, y=1010, size=88):
    d = ImageDraw.Draw(img)
    label(img, lab, 56, y, 40)
    text(d, (56, y + 86), l1, font(F900I, size))
    if l2: text(d, (56, y + 86 + size + 4), l2, font(F900I, size), TEAL)


def chips(img, y, x=56):
    d = ImageDraw.Draw(img)
    f = font(F900, 40)
    for p in [55, 45, 35, 25, 15, 10, 5]:
        w = d.textlength(str(p), font=f) + 40
        d.rounded_rectangle((x, y, x + w, y + 64), 16, fill=(255, 255, 255, 235))
        d.text((x + w / 2, y + 32), str(p), font=f, fill=PURPLE, anchor="mm")
        x += w + 12
    text(d, (x + 4, y + 56), "LB", font(F900I, 40), WHITE, anchor="ls")


# ---------------------------------------------------------------- estáticos
def e1():
    img = photo("IMG_7596_1.2", 0.0, 1.0, 0.16)
    soft_shade(img, 0.48, 0.85)
    d = ImageDraw.Draw(img)
    y = 900
    label(img, "COMBO SEVEN MOVE", 56, y, 40)
    text(d, (56, y + 86), "DISCOS + BARRA", font(F900I, 84))
    text(d, (56, y + 176), "+ BANCA", font(F900I, 84), TEAL)
    text(d, (W - 56, y + 300), f"${PRECIO_OFERTA}", font(F900I, 104), anchor="rs")
    strike(d, (W - 56, y + 190), f"${PRECIO_NORMAL}", font(F900, 44), anchor="rs", lw=6)
    marca(img)
    return img


def e3():
    img = photo("IMG_7595_2_0.15", 0.0, 1.0, 0.12)
    soft_shade(img, 0.45, 0.88)
    bloque(img, "DISCOS", "DE 55 A 5", "LIBRAS", y=830)
    chips(img, 1160)
    text(ImageDraw.Draw(img), (56, 1250), "+ sus prensas", font(F800, 38), WHITE)
    marca(img)
    return img


def e5():
    bg = np.asarray(gradient(W, H).convert("RGB"), np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    band = ((xx + yy * 0.27) // 140) % 3 == 0
    bg = np.where(band[..., None], bg * 0.93 + 18, bg)
    img = Image.fromarray(bg.astype(np.uint8)).convert("RGBA")
    d = ImageDraw.Draw(img)
    logo(img, 460, 0, 150, center=True)
    text(d, (W / 2, 470), "DISCOS · BARRA · BANCA", font(F900I, 44), WHITE, anchor="mm")
    strike(d, (W / 2, 580), f"${PRECIO_NORMAL}", font(F900, 54), anchor="mm")
    text(d, (W / 2, 720), f"${PRECIO_OFERTA}", font(F900I, 200), anchor="mm")
    pill(img, W / 2, 870, f"AHORRÁS ${PRECIO_NORMAL - PRECIO_OFERTA}", font(F900, 44), TEAL, WHITE)
    pill(img, W / 2, 1040, "REALIZÁ TU PEDIDO", font(F900, 62), WHITE, PURPLE, padx=56, h=122)
    text(d, (W / 2, 1160), "@sevenmove", font(F800, 46), WHITE, anchor="mm")
    text(d, (W / 2, 1255), f"En 2027 sube a ${PRECIO_2027}", font(F800, 32), (235, 235, 245), anchor="mm", shadow=False)
    return img


# ---------------------------------------------------------------- videos
def capa(name, build):
    """capa de texto transparente (va encima del video con fundido)."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    build(img)
    p = f"{TMP}/{name}.png"; img.save(p); return p


def sombra_png(name, start, strength):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); soft_shade(img, start, strength)
    p = f"{TMP}/{name}_sombra.png"; img.save(p); return p


def video(src, y_off, layer, shade, out, ss=0.0, dur=None, speed=1.0):
    vf = (f"[0:v]setpts=PTS/{speed},crop=1080:1350:0:{y_off},eq=contrast=1.06:saturation=1.05[v];"
          f"[v][1:v]overlay=0:0[s];[2:v]format=rgba,fade=in:st=0.25:d=0.4:alpha=1[t];[s][t]overlay=0:0,format=yuv420p")
    if dur is None:
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src],
                                   capture_output=True, text=True).stdout) - ss
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(ss), "-i", src, "-loop", "1", "-i", shade,
        "-loop", "1", "-i", layer, "-filter_complex", vf, "-t", f"{dur / speed:.3f}",
        "-an", "-r", "30", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)
    e1().convert("RGB").save(f"{OUT}/SevenMove_Carrusel_1.jpg", quality=93)
    e3().convert("RGB").save(f"{OUT}/SevenMove_Carrusel_3.jpg", quality=93)
    e5().convert("RGB").save(f"{OUT}/SevenMove_Carrusel_5.jpg", quality=93)
    # 2 · video: órbita sobre la pila de discos
    l2 = capa("v2", lambda im: (bloque(im, "DISCOS", "UN PAR DE", "CADA PESO"), marca(im)))
    video(f"{TOM}/IMG_7593_2.mov", 260, l2, sombra_png("v2", 0.52, 0.85), f"{OUT}/SevenMove_Carrusel_2.mp4")
    # 4 · video: barra cargada
    l4 = capa("v4", lambda im: (bloque(im, "BARRA", "DE 35 O 45", "LIBRAS"), marca(im)))
    video(f"{TOM}/IMG_7602.mov", 420, l4, sombra_png("v4", 0.52, 0.85), f"{OUT}/SevenMove_Carrusel_4.mp4")
    for f in sorted(os.listdir(OUT)): print("→", f)
