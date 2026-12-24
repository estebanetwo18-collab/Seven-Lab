"""Color de las fotos igual que el resto de piezas SevenLab (mismo tratamiento que carruseles/destacados),
en versión para foto suelta: azules y césped apagados, luces controladas, contraste, sombras verdosas, exposición pareja."""
import glob, os, sys
import numpy as np
import cv2
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, f"{D}/../fin-de-ano")
import horarios as Hz

for f in sorted(glob.glob(f"{D}/original/*.jpg")):
    a = np.array(Image.open(f).convert("RGB")).astype(np.float32)
    # exposición pareja: llevar el brillo medio (de tonos medios) a un mismo valor
    l = a.mean(axis=2); med = np.median(l)
    a = np.clip(a * (112 / max(med, 1)) ** 0.35, 0, 255)
    # proteger azules oscuros y saturados (ropa azul marino): el tratamiento apaga paredes azules, no la ropa
    hsv = cv2.cvtColor(a.astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    ropa = ((hsv[..., 0] * 2 > 200) & (hsv[..., 0] * 2 < 250) & (hsv[..., 1] > 60) & (hsv[..., 2] < 210)).astype(np.float32)
    ropa = cv2.GaussianBlur(ropa, (0, 0), 10)[..., None]
    g = Hz.grade(a, None, fondo_osc=1.0, tinte=0.18)
    g2 = Hz.grade(a, None, fondo_osc=1.0, tinte=0.0)
    # misma luminancia del tratamiento, con el color original de la ropa
    lo = a.mean(axis=2, keepdims=True); lg = g2.mean(axis=2, keepdims=True)
    g2 = a * np.clip(lg / (lo + 1), 0, 1.3) * 0.82
    g = g * (1 - ropa) + np.clip(g2, 0, 255) * ropa
    # curva en S (más contraste, negros densos) y un poco más de color
    x = np.clip(np.nan_to_num(g) / 255.0, 0, 1)
    x = np.where(x < 0.5, 0.5 * (2 * x) ** 1.25, 1 - 0.5 * (2 * (1 - x)) ** 1.25)
    g = x * 255
    gris = g.mean(axis=2, keepdims=True); g = gris + (g - gris) * 1.12
    g = np.clip(g, 0, 255)
    Image.fromarray(g.astype(np.uint8)).save(f"{D}/editadas/{os.path.basename(f)}", quality=95, subsampling=0)
    print(os.path.basename(f))
