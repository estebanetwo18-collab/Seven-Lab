"""Monta la voz de Mario (ElevenLabs) en las escenas, mezcla música y efectos.

- Corta voz_mario.mp3 en 7 frases (por los silencios) y coloca cada una al
  inicio de su escena. En la frase 1 acorta la pausa "igual? … Tranqui" para
  que entre en los 5 s de la escena 1.
- Pasa los tiempos de palabra (mario_words.json, de Whisper) al tiempo del video
  y arma los bloques de subtítulos (máx. 2 líneas) -> ../src/timeline.json y
  ../entregables/subtitulos.srt
- Música: Mixkit #51 (licencia gratuita de Mixkit), baja ~12 dB bajo la voz.
- Efectos de Mixkit en los eventos de la animación.
- Salida: ../public/audio/mezcla.wav a -14 LUFS, pico -1.5 dBTP.
"""
import json, subprocess
from pathlib import Path
import numpy as np

D = Path(__file__).resolve().parent
R = D.parent
SR = 48000
FPS = 30

# (inicio en el video, [(src_ini, src_fin), ...], tempo)
LINES = [
    (0.10, [(0.00, 2.94), (3.34, 5.45)], 1.03),
    (5.55, [(6.09, 10.98)], 1.0),
    (11.40, [(11.87, 17.20)], 1.0),
    (18.20, [(17.69, 20.99)], 1.0),
    (22.80, [(21.44, 28.19)], 1.0),
    (30.80, [(28.70, 32.65)], 1.0),
    (36.80, [(33.11, 37.14)], 1.0),
]
# ritmo rápido: cada escena corta poco después de su frase
SCENES = [0, 5.4, 11.2, 18.0, 22.6, 30.6, 36.6, 44.6]
TOTAL = SCENES[-1]
KEYWORDS = {"wodify", "minuto", "app", "clases", "resultados", "membresía", "reserve", "día", "hora",
            "listo", "campo", "entreno", "tiempo", "rondas", "peso", "récord", "avisos", "semanas",
            "usuario", "whatsapp"}


def load(path, ss=0.0, t=None, ch=1):
    a = ["ffmpeg", "-nostdin", "-v", "error", "-ss", str(ss), "-i", str(path)]
    if t: a += ["-t", str(t)]
    a += ["-f", "f32le", "-ac", str(ch), "-ar", str(SR), "-"]
    x = np.frombuffer(subprocess.run(a, capture_output=True, check=True).stdout, np.float32).copy()
    return x.reshape(-1, ch) if ch > 1 else x


def ffbuf(x, af, ch=1):
    p = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", str(ch), "-i", "-",
                        "-af", af, "-f", "f32le", "-ar", str(SR), "-ac", str(ch), "-"],
                       input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    y = np.frombuffer(p.stdout, np.float32).copy()
    return y.reshape(-1, ch) if ch > 1 else y


def db(v): return 10 ** (v / 20)


def edge(x, ms=12):
    k = int(SR * ms / 1000); w = np.sin(np.linspace(0, np.pi / 2, k)) ** 2
    x[:k] *= w; x[-k:] *= w[::-1]; return x


# ---------------------------------------------------------------- voz
src = load(D / "voz_mario.mp3")
words_src = json.loads((D / "mario_words.json").read_text())
voice = np.zeros(int(TOTAL * SR), np.float32)
words = []
spans = []
for li, (at, segs, tempo) in enumerate(LINES):
    parts, cursor, maps = [], 0.0, []
    for s0, s1 in segs:
        parts.append(edge(src[int(s0 * SR):int(s1 * SR)].copy()))
        maps.append((s0, s1, cursor)); cursor += s1 - s0
    clip = np.concatenate(parts)
    if tempo != 1.0:
        clip = ffbuf(clip, f"atempo={tempo}")
    i = int(at * SR); voice[i:i + len(clip)] += clip
    spans.append((at, at + len(clip) / SR))
    for w in words_src:
        for s0, s1, c in maps:
            if w["e"] > s0 + 0.05 and w["s"] < s1 - 0.05:
                ws = at + (max(w["s"], s0) - s0 + c) / tempo
                we = at + (min(w["e"], s1) - s0 + c) / tempo
                words.append({"t": w["t"], "s": round(ws, 3), "e": round(we, 3), "line": li + 1})
                break

voice = ffbuf(voice, "highpass=f=80,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1:g=1.5,"
                     "acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2")

# ---------------------------------------------------------------- subtítulos
def clean(t): return t.strip()
def key(t): return "".join(c for c in t.lower() if c.isalnum() or c in "áéíóúñü")

FUNC = {"del","de","la","el","los","las","y","su","sus","que","por","en","un","se","lo","le","a","o","si","no","como"}
chunks, cur = [], []
for idx, w in enumerate(words):
    cur.append(w)
    txt = " ".join(x["t"] for x in cur)
    nxt = words[idx + 1] if idx + 1 < len(words) else None
    # lo que falta hasta el próximo punto: si es corto, no se deja colgando
    rest = []
    for x in words[idx + 1:]:
        if x["line"] != w["line"]: break
        rest.append(x["t"])
        if x["t"][-1] in ".?!:": break
    rest_len = len(" ".join(rest))
    brk = (w["t"][-1] in ".?!:" or nxt is None or nxt["line"] != w["line"]
           or (nxt and nxt["s"] - w["e"] > 0.45)
           or (w["t"][-1] == "," and len(txt) >= 18 and rest_len > 10)
           or (nxt and key(nxt["t"]) == "y" and len(txt) >= 18)
           or (len(txt) >= 30 and rest_len > 10 and key(w["t"]) not in FUNC))
    if brk and w["t"][-1] not in ".?!:" and nxt is not None and nxt["line"] == w["line"] and 0 < rest_len <= 10 and len(txt) + rest_len < 42:
        brk = False
    if brk:
        chunks.append(cur); cur = []
subs = []
for i, c in enumerate(chunks):
    end = c[-1]["e"] + 0.35
    if i + 1 < len(chunks): end = min(end, chunks[i + 1][0]["s"] - 0.03)
    # dos líneas como máximo: parte en la palabra que deja las líneas más parejas
    txt = [x["t"] for x in c]
    best = None
    for k in range(1, len(txt)):
        a, b = " ".join(txt[:k]), " ".join(txt[k:])
        sc = max(len(a), len(b)) + (8 if key(txt[k - 1]) in FUNC else 0) - (4 if txt[k - 1][-1] in ",.?" else 0)
        if best is None or sc < best[0]: best = (sc, k)
    split = best[1] if best and len(" ".join(txt)) > 20 else len(txt)
    subs.append({"s": round(c[0]["s"] - 0.05, 3), "e": round(end, 3), "split": split,
                 "words": [{"t": x["t"], "s": x["s"], "k": key(x["t"]) in KEYWORDS} for x in c]})


def ts(x):
    ms = int(round(x * 1000)); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"


srt = []
for i, s in enumerate(subs):
    t = [w["t"] for w in s["words"]]
    lines = [" ".join(t[:s["split"]]), " ".join(t[s["split"]:])]
    srt.append(f"{i+1}\n{ts(s['s'])} --> {ts(s['e'])}\n" + "\n".join(l for l in lines if l) + "\n")
(R / "entregables").mkdir(exist_ok=True)
(R / "entregables" / "subtitulos.srt").write_text("\n".join(srt))


def wt(line, word, nth=1):
    """tiempo del video de una palabra (para sincronizar animaciones)."""
    n = 0
    for w in words:
        if w["line"] == line and key(w["t"]) == key(word):
            n += 1
            if n == nth: return w["s"]
    raise KeyError((line, word))


EV = {
    "clases": wt(2, "clases"), "resultados": wt(2, "resultados"), "membresia": wt(2, "membresía"),
    "dia": wt(3, "día"), "hora": wt(3, "hora"), "listo": wt(3, "listo"), "campo": wt(3, "campo"),
    "entreno": wt(4, "entreno"), "termina": wt(5, "termina"), "tiempo": wt(5, "tiempo"),
    "rondas": wt(5, "rondas"), "peso": wt(5, "peso"), "rompio": wt(5, "rompió"), "record": wt(5, "récord"),
    "avisos": wt(6, "avisos"), "semanas": wt(6, "semanas"), "usuario": wt(7, "usuario"),
    "whatsapp": wt(7, "WhatsApp"), "hacemos": wt(7, "hacemos"),
}
EV["cierre"] = round(EV["hacemos"] + 0.75, 2)
timeline = {"fps": FPS, "total": TOTAL, "scenes": SCENES, "events": EV, "subs": subs,
            "voice": [{"s": round(a, 3), "e": round(b, 3)} for a, b in spans]}
(R / "src" / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- efectos (Mixkit)
# 1491 whoosh · 1492 swoosh amplio · 2568 pop · 1119 clic · 2350 tic de cifra
SFX = [(s + 0.0, "mixkit-1491.mp3", -20) for s in SCENES[1:-1]]  # cambio de escena
SFX += [(EV[k], "mixkit-2568.mp3", -18) for k in ("clases", "resultados", "membresia")]
SFX += [(EV["dia"] + 0.15, "mixkit-1119.mp3", -14), (EV["hora"] + 0.15, "mixkit-1119.mp3", -14),
        (EV["listo"] + 0.1, "mixkit-2568.mp3", -12)]
SFX += [(EV["entreno"] + 0.2 + i * 0.35, "mixkit-2568.mp3", -20) for i in range(3)]
SFX += [(EV["record"], "mixkit-1492.mp3", -14), (EV["record"] + 0.05, "mixkit-2568.mp3", -12)]
SFX += [(EV["avisos"] - 0.2, "mixkit-2568.mp3", -14)]
SFX += [(SCENES[6] + 0.75, "mixkit-1119.mp3", -10), (EV["cierre"], "mixkit-1492.mp3", -16)]
(R / "src" / "sfx.json").write_text(json.dumps(SFX))

# ---------------------------------------------------------------- música
music = load(D / "musica_mixkit-51.mp3", 0.0, TOTAL + 1, ch=2)[:int(TOTAL * SR)]
music = ffbuf(music, "loudnorm=I=-14:TP=-2:LRA=11", ch=2)[:int(TOTAL * SR)]
t = np.arange(int(TOTAL * SR)) / SR
g = np.full_like(t, -9.0)
for a, b in spans:  # baja bajo la voz con rampas suaves
    m = (t >= a - 0.25) & (t <= b + 0.45)
    g[m] = -21.0
gain = db(g)
k = int(0.18 * SR)  # suaviza las rampas
gain = np.convolve(gain, np.ones(k) / k, mode="same")
gain *= np.clip(t / 0.6, 0, 1) * np.clip((TOTAL - t) / 1.8, 0, 1)
gain[t >= EV["cierre"]] *= db(3)  # sube un poco en el cierre
mix = music * gain[:, None]
mix += voice[:, None] * db(0)
for at, f, gdb in SFX:
    x = load(D / f, ch=2)
    i = int(at * SR); n = min(len(x), len(mix) - i)
    if n > 0: mix[i:i + n] += x[:n] * db(gdb)
out = R / "public" / "audio"; out.mkdir(parents=True, exist_ok=True)
tmp = D / "_mix.f32"
tmp.write_bytes(mix.astype(np.float32).tobytes())
for p in (1,):
    meas = subprocess.run(["ffmpeg", "-nostdin", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", str(tmp),
                           "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                          capture_output=True, text=True).stderr
    j = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", str(tmp),
                "-af", f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
                       f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",
                "-ar", str(SR), str(out / "mezcla.wav")], check=True)
tmp.unlink()
print("frases:", [(round(a, 2), round(b, 2)) for a, b in spans])
print("eventos:", {k: round(v, 2) for k, v in EV.items()})
print("subtítulos:", len(subs))
for s in subs:
    t_ = [w["t"] for w in s["words"]]
    print(f"  {s['s']:6.2f}-{s['e']:6.2f}  {' '.join(t_[:s['split']])} / {' '.join(t_[s['split']:])}")
