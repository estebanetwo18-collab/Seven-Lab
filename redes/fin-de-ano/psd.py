"""Escritor mínimo de PSD por capas (RGBA sin compresión), abre en Photoshop/Photopea."""
import struct
import numpy as np
from PIL import Image


def _pascal(name, pad=4):
    b = name.encode("latin-1", "replace")[:255]
    s = bytes([len(b)]) + b
    while len(s) % pad:
        s += b"\0"
    return s


def write_psd(path, layers, size):
    """layers: lista [(nombre, PIL RGBA)] de abajo hacia arriba."""
    W, H = size
    recs, chans = b"", b""
    for name, im in layers:
        a = np.array(im.convert("RGBA"))
        ys, xs = np.nonzero(a[..., 3])
        if len(xs) == 0:
            t = l = 0; b = r = 1
        else:
            t, l, b, r = ys.min(), xs.min(), ys.max() + 1, xs.max() + 1
        crop = a[t:b, l:r]
        ch_data = []
        for cid, idx in ((-1, 3), (0, 0), (1, 1), (2, 2)):
            raw = struct.pack(">H", 0) + crop[..., idx].tobytes()
            ch_data.append((cid, raw))
        rec = struct.pack(">iiii", t, l, b, r) + struct.pack(">H", 4)
        for cid, raw in ch_data:
            rec += struct.pack(">hI", cid, len(raw))
        rec += b"8BIM" + b"norm" + bytes([255, 0, 0, 0])
        # unicode name
        uname = name.encode("utf-16-be")
        luni = b"8BIMluni" + struct.pack(">I", 4 + len(uname) + 2 if (4 + len(uname)) % 4 == 0 else 4 + len(uname) + 2)
        body = struct.pack(">I", len(name)) + uname
        while len(body) % 4:
            body += b"\0"
        luni = b"8BIMluni" + struct.pack(">I", len(body)) + body
        extra = struct.pack(">I", 0) + struct.pack(">I", 0) + _pascal(name) + luni
        rec += struct.pack(">I", len(extra)) + extra
        recs += rec
        chans += b"".join(raw for _, raw in ch_data)
    layer_info = struct.pack(">h", len(layers)) + recs + chans
    if len(layer_info) % 2:
        layer_info += b"\0"
    layer_info = struct.pack(">I", len(layer_info)) + layer_info
    lmi = layer_info + struct.pack(">I", 0)
    # imagen compuesta
    comp = Image.new("RGBA", size)
    for _, im in layers:
        comp.alpha_composite(im.convert("RGBA"))
    c = np.array(comp.convert("RGB"))
    with open(path, "wb") as f:
        f.write(b"8BPS" + struct.pack(">H", 1) + b"\0" * 6 + struct.pack(">HIIHH", 3, H, W, 8, 3))
        f.write(struct.pack(">I", 0))  # color mode data
        f.write(struct.pack(">I", 0))  # image resources
        f.write(struct.pack(">I", len(lmi)) + lmi)
        f.write(struct.pack(">H", 0))
        for i in range(3):
            f.write(c[..., i].tobytes())
