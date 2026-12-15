"""Portada 1080×1920 del Reel Seven Move pensada para el feed.

Todo el contenido queda dentro del recorte 3:4 de la cuadrícula del perfil (y 240–1680) y casi todo
dentro del 4:5 del feed (y 285–1635). El disco con el logo queda limpio arriba; el texto, centrado abajo.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import carrusel as c

W, H = 1080, 1920
src = Image.open(f"{c.FOT}/IMG_7596_2_1.0.jpg").convert("RGB")
# subir el disco: escala 1.12 y corre la imagen para que el centro azul quede en y≈760
s = 1.15
src = src.resize((int(W * s), int(H * s)), Image.LANCZOS)
x0 = (src.width - W) // 2; y0 = int(0.5 * src.height - 640)
src = src.crop((x0, y0, x0 + W, y0 + H))
img = c.grade(src).convert("RGBA")
g = np.linspace(0, 1, H)[:, None]
a = (np.clip((g - 0.44) / 0.18, 0, 1) ** 1.2 * 0.9 + np.clip((0.22 - g) / 0.22, 0, 1) * 0.5)
a = np.clip(a, 0, 0.92)
a = np.maximum(a, np.clip((g - 0.80) / 0.10, 0, 1))  # funde a sólido abajo (fuera del recorte del perfil)
ov = np.zeros((H, W, 4), np.uint8); ov[..., :3] = (6, 6, 14); ov[..., 3] = (np.repeat(a, W, 1) * 255).astype(np.uint8)
img.alpha_composite(Image.fromarray(ov, "RGBA"))
d = ImageDraw.Draw(img)
c.logo(img, 230, 0, 1440, center=True)
c.label(img, "COMBO SEVEN MOVE", 0, 980, 42, center=True)
c.text(d, (W / 2, 1125), "DISCOS + BARRA", c.font(c.F900I, 92), anchor="mm")
c.text(d, (W / 2, 1225), "+ BANCA", c.font(c.F900I, 92), c.TEAL, anchor="mm")
fp = c.font(c.F900I, 116); fs = c.font(c.F900, 50)
pw = d.textlength(f"${c.PRECIO_OFERTA}", font=fp); sw = d.textlength(f"${c.PRECIO_NORMAL}", font=fs)
x = W / 2 - (pw + sw + 34) / 2
c.strike(d, (x, 1350), f"${c.PRECIO_NORMAL}", fs, anchor="lm", lw=6)
c.text(d, (x + sw + 34, 1350), f"${c.PRECIO_OFERTA}", fp, anchor="lm")
img.alpha_composite(c.gradient(W, 14), (0, H - 14))
img.convert("RGB").save(f"{c.ROOT}/edicion/SevenMove_Portada_centrada.jpg", quality=93)
print("ok")
