"""Carrusel para pauta (Paid Media) del combo Seven Move: discos + barra + banca.

python3 carrusel.py  -> edicion/carrusel/SevenMove_Carrusel_0N.jpg (1080×1350, 4:5)
Misma gráfica del Reel: degradado turquesa → morado, Montserrat 900 itálica, etiquetas inclinadas.
Fotos: cuadros de los clips originales (carrusel/fotos). Ninguna muestra los stand racks (vendidos).
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
FOT = f"{ROOT}/carrusel/fotos"; OUT = f"{ROOT}/edicion/carrusel"
W, H = 1080, 1350
TEAL = (70, 187, 193); PURPLE = (93, 34, 100); WHITE = (255, 255, 255); RED = (230, 40, 60)
F900 = f"{ROOT}/marca/Montserrat-900-normal.ttf"; F900I = f"{ROOT}/marca/Montserrat-900-italic.ttf"
F800 = f"{ROOT}/marca/Montserrat-800-normal.ttf"; F600 = f"{ROOT}/marca/Montserrat-600-normal.ttf"
PRECIO_NORMAL, PRECIO_OFERTA, PRECIO_2027 = 1360, 1100, 1460
N = 6


def font(p, s): return ImageFont.truetype(p, s)


def grade(im):
    f = np.asarray(im, np.float32) / 255
    f = np.clip((f - 0.5) * 1.08 + 0.5 - 0.01, 0, 1)
    g = f.mean(2, keepdims=True); f = np.clip(g + (f - g) * 1.06, 0, 1)
    return Image.fromarray((f * 255).astype(np.uint8))


def photo(name, x0, x1, y0):
    """recorte 4:5 de un cuadro vertical 1080×1920: columnas x0..x1 (0..1), arranca en y0 (0..1)."""
    im = Image.open(f"{FOT}/{name}.jpg").convert("RGB")
    w = (x1 - x0) * im.width; h = w * H / W
    top = y0 * im.height
    top = min(top, im.height - h)
    im = im.crop((int(x0 * im.width), int(top), int(x0 * im.width + w), int(top + h))).resize((W, H), Image.LANCZOS)
    return grade(im).convert("RGBA")


def shade(img, start=0.45, strength=0.88, top=0.0):
    """oscurece abajo (y arriba si top>0) para que se lea el texto."""
    g = np.linspace(0, 1, H)[:, None]
    a = np.clip((g - start) / (1 - start), 0, 1) ** 1.2 * strength + np.clip((0.22 - g) / 0.22, 0, 1) * top
    ov = np.zeros((H, W, 4), np.uint8); ov[..., :3] = (8, 10, 22); ov[..., 3] = (np.repeat(a, W, 1) * 255).astype(np.uint8)
    img.alpha_composite(Image.fromarray(ov, "RGBA"))


def gradient(w, h, a=TEAL, b=PURPLE):
    xs = np.linspace(0, 1, w)[None, :, None]
    g = (np.array(a) * (1 - xs) + np.array(b) * xs) * np.ones((h, 1, 1))
    return Image.fromarray(g.astype(np.uint8), "RGB").convert("RGBA")


def label(img, text, x, y, size=50, center=False):
    f = font(F900I, size)
    l, t, r, b = f.getbbox(text)
    padx, pady, sk = 34, 20, 22
    w, h = r - l + padx * 2 + sk, b - t + pady * 2
    lab = gradient(w, h)
    m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).polygon([(sk, 0), (w, 0), (w - sk, h), (0, h)], fill=255)
    lab.putalpha(m)
    ImageDraw.Draw(lab).text((padx + sk / 2 - l, pady - t), text, font=f, fill=WHITE)
    if center: x = int(W / 2 - w / 2)
    img.alpha_composite(lab, (int(x), int(y)))
    return h


def text(d, xy, s, f, fill=WHITE, anchor="la", shadow=True):
    if shadow:
        d.text((xy[0] + 4, xy[1] + 6), s, font=f, fill=(0, 0, 0, 140), anchor=anchor)
    d.text(xy, s, font=f, fill=fill, anchor=anchor)


def strike(d, xy, s, f, fill=WHITE, anchor="la", lw=8):
    text(d, xy, s, f, fill, anchor)
    l, t, r, b = d.textbbox(xy, s, font=f, anchor=anchor)
    d.line((l - 6, (t + b) / 2 + 4, r + 6, (t + b) / 2 - 4), fill=RED, width=lw)


def pill(img, cx, cy, s, f, bg, fg, padx=40, h=None):
    d = ImageDraw.Draw(img)
    l, t, r, b = d.textbbox((0, 0), s, font=f)
    h = h or (b - t) + 40; w = (r - l) + padx * 2
    d.rounded_rectangle((cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), h // 2, fill=bg)
    d.text((cx, cy), s, font=f, fill=fg, anchor="mm")
    return w


def logo(img, w, x, y, center=False):
    lg = Image.open(f"{ROOT}/marca/2.webp").convert("RGBA").crop((486, 793, 1514, 1207))
    lg = lg.resize((w, int(lg.height * w / lg.width)), Image.LANCZOS)
    if center: x = int(W / 2 - w / 2)
    img.alpha_composite(lg, (int(x), int(y)))
    return lg.height


def chrome(img, i):
    """logo arriba, contador, barra de marca abajo y 'DESLIZÁ'."""
    logo(img, 230, 56, 52)
    d = ImageDraw.Draw(img)
    f = font(F800, 30)
    d.rounded_rectangle((W - 150, 56, W - 56, 106), 25, fill=(8, 10, 22, 150))
    d.text((W - 103, 81), f"{i}/{N}", font=f, fill=WHITE, anchor="mm")
    img.alpha_composite(gradient(W, 14), (0, H - 14))
    if i < N:
        text(d, (W - 118, H - 64), "DESLIZÁ", font(F900I, 34), WHITE, anchor="rs")
        ax, ay = W - 92, H - 77
        d.line((ax - 18, ay, ax + 18, ay), fill=WHITE, width=7)
        d.polygon([(ax + 30, ay), (ax + 10, ay - 15), (ax + 10, ay + 15)], fill=WHITE)


# ---------------------------------------------------------------- tarjetas
def s1():
    img = photo("IMG_7596_1.2", 0.0, 1.0, 0.16)
    shade(img, 0.42, 0.92, top=0.55)
    d = ImageDraw.Draw(img)
    y = 830
    label(img, "COMBO SEVEN MOVE", 56, y, 46)
    f = font(F900I, 92)
    text(d, (56, y + 100), "DISCOS + BARRA", f)
    text(d, (56, y + 196), "+ BANCA", f, TEAL)
    strike(d, (60, y + 330), f"${PRECIO_NORMAL}", font(F900, 58))
    text(d, (290, y + 300), f"${PRECIO_OFERTA}", font(F900I, 120))
    pill(img, 860, y + 370, f"AHORRÁS ${PRECIO_NORMAL - PRECIO_OFERTA}", font(F900, 38), TEAL, WHITE)
    chrome(img, 1)
    return img


def s2():
    img = photo("IMG_7593_0.5", 0.0, 1.0, 0.12)
    shade(img, 0.40, 0.92, top=0.55)
    d = ImageDraw.Draw(img)
    y = 790
    label(img, "DISCOS", 56, y, 46)
    text(d, (56, y + 100), "UN PAR DE", font(F900I, 92))
    text(d, (56, y + 196), "CADA PESO", font(F900I, 92), TEAL)
    xs = 56
    fchip = font(F900, 44)
    for p in [55, 45, 35, 25, 15, 10, 5]:
        wch = d.textlength(str(p), font=fchip) + 44
        d.rounded_rectangle((xs, y + 320, xs + wch, y + 392), 18, fill=(255, 255, 255, 235))
        d.text((xs + wch / 2, y + 356), str(p), font=fchip, fill=PURPLE, anchor="mm")
        xs += wch + 14
    text(d, (xs + 6, y + 384), "LB", font(F900I, 44), WHITE, anchor="ls")
    text(d, (56, y + 420), "+ sus prensas", font(F800, 44), WHITE)
    chrome(img, 2)
    return img


def s3():
    img = photo("IMG_7612_11.0", 0.0, 1.0, 0.18)
    shade(img, 0.48, 0.92, top=0.55)
    d = ImageDraw.Draw(img)
    y = 880
    label(img, "CALIDAD SEVEN MOVE", 56, y, 46)
    text(d, (56, y + 100), "DE 55 A 5", font(F900I, 100))
    text(d, (56, y + 205), "LIBRAS", font(F900I, 100), TEAL)
    chrome(img, 3)
    return img


def s4():
    img = photo("IMG_7614_6.2", 0.20, 0.80, 0.25)
    shade(img, 0.45, 0.92, top=0.55)
    d = ImageDraw.Draw(img)
    y = 880
    label(img, "BARRA", 56, y, 46)
    text(d, (56, y + 100), "DE 35 O 45", font(F900I, 100))
    text(d, (56, y + 205), "LIBRAS", font(F900I, 100), TEAL)
    chrome(img, 4)
    return img


def s5():
    img = photo("IMG_7613_3.75", 0.10, 0.90, 0.44)
    shade(img, 0.40, 0.92, top=0.55)
    d = ImageDraw.Draw(img)
    y = 880
    label(img, "BANCA", 56, y, 46)
    text(d, (56, y + 100), "BANCA", font(F900I, 100))
    text(d, (56, y + 205), "PLANA", font(F900I, 100), TEAL)
    chrome(img, 5)
    return img


def s6():
    # placa de cierre: precio + CTA sobre el degradado de la marca, con franjas diagonales
    bg = np.asarray(gradient(W, H).convert("RGB"), np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    band = ((xx + yy * 0.27) // 120) % 3 == 0
    bg = np.where(band[..., None], bg * 0.9 + 25.5, bg)
    img = Image.fromarray(bg.astype(np.uint8)).convert("RGBA")
    # disco con el logo, de fondo y tenue
    disco = Image.open(f"{FOT}/IMG_7596_1.9.jpg").convert("RGB").crop((0, 380, 1080, 1460)).resize((760, 760), Image.LANCZOS)
    m = Image.new("L", disco.size, 0); ImageDraw.Draw(m).ellipse((0, 0, 760, 760), fill=70)
    disco = disco.convert("RGBA"); disco.putalpha(m.filter(ImageFilter.GaussianBlur(30)))
    img.alpha_composite(disco, (W - 520, -160))
    d = ImageDraw.Draw(img)
    logo(img, 520, 0, 120, center=True)
    text(d, (W / 2 - 130, 470), "PRECIO NORMAL", font(F800, 40), WHITE, anchor="mm")
    strike(d, (W / 2 + 175, 470), f"${PRECIO_NORMAL}", font(F900, 54), anchor="mm")
    text(d, (W / 2, 620), f"${PRECIO_OFERTA}", font(F900I, 210), anchor="mm")
    pill(img, W / 2, 780, f"AHORRÁS ${PRECIO_NORMAL - PRECIO_OFERTA}", font(F900, 50), TEAL, WHITE)
    text(d, (W / 2, 880), f"EN 2027 SUBE A ${PRECIO_2027} · ¡APROVECHÁ!", font(F900I, 40), WHITE, anchor="mm")
    pill(img, W / 2, 1040, "REALIZÁ TU PEDIDO", font(F900, 66), WHITE, PURPLE, padx=56, h=130)
    text(d, (W / 2, 1170), "@sevenmove", font(F800, 50), WHITE, anchor="mm")
    img.alpha_composite(gradient(W, 14, PURPLE, TEAL), (0, H - 14))
    f = font(F800, 30)
    d.rounded_rectangle((W - 150, 56, W - 56, 106), 25, fill=(8, 10, 22, 120))
    d.text((W - 103, 81), f"{N}/{N}", font=f, fill=WHITE, anchor="mm")
    return img


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for i, fn in enumerate([s1, s2, s3, s4, s5, s6], 1):
        p = f"{OUT}/SevenMove_Carrusel_{i:02d}.jpg"
        fn().convert("RGB").save(p, quality=93)
        print("→", p)
