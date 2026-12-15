"""Portada 1080×1920 del Reel Seven Move con el texto centrado (cabe en el recorte 4:5 y 3:4 del perfil)."""
import numpy as np
from PIL import Image, ImageDraw
import carrusel as c

W, H = 1080, 1920
im = Image.open(f"{c.FOT}/IMG_7596_2_1.95.jpg").convert("RGB")
img = c.grade(im).convert("RGBA")
# oscurecido parejo + viñeta para que el texto centrado se lea sobre el disco
yy, xx = np.mgrid[0:H, 0:W]
r = np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2)
a = np.clip(0.42 + r * 0.9, 0, 0.85)
ov = np.zeros((H, W, 4), np.uint8); ov[..., :3] = (8, 10, 22); ov[..., 3] = (a * 255).astype(np.uint8)
img.alpha_composite(Image.fromarray(ov, "RGBA"))
d = ImageDraw.Draw(img)
c.logo(img, 300, 0, 470, center=True)
c.label(img, "COMBO SEVEN MOVE", 0, 690, 46, center=True)
c.text(d, (W / 2, 860), "DISCOS + BARRA", c.font(c.F900I, 100), anchor="mm")
c.text(d, (W / 2, 970), "+ BANCA", c.font(c.F900I, 100), c.TEAL, anchor="mm")
c.strike(d, (W / 2, 1100), f"${c.PRECIO_NORMAL}", c.font(c.F900, 56), anchor="mm")
c.text(d, (W / 2, 1240), f"${c.PRECIO_OFERTA}", c.font(c.F900I, 190), anchor="mm")
c.pill(img, W / 2, 1400, f"AHORRÁS ${c.PRECIO_NORMAL - c.PRECIO_OFERTA}", c.font(c.F900, 48), c.TEAL, c.WHITE)
img.alpha_composite(c.gradient(W, 14), (0, H - 14))
img.convert("RGB").save(f"{c.ROOT}/edicion/SevenMove_Portada_centrada.jpg", quality=93)
print("ok")
