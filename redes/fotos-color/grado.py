"""Color de las fotos igual que el resto de piezas SevenLab (mismo tratamiento que carruseles/destacados),
en versión para foto suelta: azules y césped apagados, luces controladas, contraste, sombras verdosas, exposición pareja."""
import glob, os, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, f"{D}/../fin-de-ano")
import horarios as Hz

for f in sorted(glob.glob(f"{D}/original/*.jpg")):
    a = np.array(Image.open(f).convert("RGB")).astype(np.float32)
    # exposición pareja: llevar el brillo medio (de tonos medios) a un mismo valor
    l = a.mean(axis=2); med = np.median(l)
    a = np.clip(a * (112 / max(med, 1)) ** 0.35, 0, 255)
    g = Hz.grade(a, None, fondo_osc=1.0, tinte=0.18)
    # curva en S (más contraste, negros densos) y un poco más de color
    x = g / 255.0
    x = np.where(x < 0.5, 0.5 * (2 * x) ** 1.25, 1 - 0.5 * (2 * (1 - x)) ** 1.25)
    g = x * 255
    gris = g.mean(axis=2, keepdims=True); g = gris + (g - gris) * 1.12
    g = np.clip(g, 0, 255)
    Image.fromarray(g.astype(np.uint8)).save(f"{D}/editadas/{os.path.basename(f)}", quality=95, subsampling=0)
    print(os.path.basename(f))
