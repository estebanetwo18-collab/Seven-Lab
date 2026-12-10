"""Monta el diálogo (COACH + DANI) tal cual, sin cortarlo, y arma música, efectos y subtítulos.

- voz_dialogo.mp3 entra completo a partir de OFF segundos (no se edita el audio).
- dialogo_words.json (Whisper) -> subtítulos (máx. 2 líneas) y eventos de animación.
- Música: Mixkit "Games Worldbeat" (#466), baja bajo la voz.
- Efectos cómicos de Mixkit en cada remate.
- Salidas: ../src/timeline.json, ../entregables/subtitulos.srt, ../public/audio/mezcla.wav
"""
import json, subprocess
from pathlib import Path
import numpy as np

D = Path(__file__).resolve().parent
R = D.parent
SR = 48000
FPS = 30
OFF = 0.0

# frases del diálogo en el audio original: (inicio, fin, quién)
LINES = [
    (0.00, 1.62, "coach"), (2.36, 6.38, "dani"), (7.32, 14.42, "coach"), (14.98, 17.28, "dani"),
    (18.40, 20.66, "coach"), (21.04, 23.70, "dani"), (23.90, 28.06, "coach"), (28.56, 33.78, "coach"),
    (34.30, 38.52, "dani"), (39.24, 45.14, "coach"), (45.96, 48.54, "dani"), (49.02, 55.38, "coach"),
    (55.70, 59.16, "coach"), (59.72, 60.36, "dani"), (61.30, 66.24, "coach"), (66.66, 69.56, "coach"),
    (70.14, 72.12, "dani"), (73.54, 75.88, "coach"), (76.28, 78.42, "dani"), (79.26, 81.68, "coach"),
    (81.92, 85.40, "dani"),
]
FIX = {"Diair,": "¡Diay,", "¡Diair,": "¡Diay,", "Squilled": "Scaled", "record.": "récord."}
# escenas: 1 intro · 2 clase · 3 WOD · 4 AMRAP · 5 EMOM · 6 FOR TIME · 7 RX/SCALED · 8 glosario · 9 final · cierre
SCENES = [0, 7.1, 20.9, 28.3, 38.95, 48.8, 55.55, 66.45, 81.75, 84.2, 86.0]
TOTAL = SCENES[-1]
KEYWORDS = {"física", "cuántica", "partes", "calentamiento", "técnica", "fuerza", "wod", "cierre", "entreno", "día",
            "sabores", "amrap", "rondas", "tiempo", "fijo", "12", "minutos", "cuenta", "emom", "minuto", "descanso",
            "agua", "for", "time", "rápido", "bien", "hecho", "rx", "tal", "cual", "pizarra", "scaled", "nivel",
            "rep", "repetición", "set", "pr", "personal", "record", "box", "aquí", "clase"}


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


# ---------------------------------------------------------------- voz (tal cual)
src = load(D / "voz_completa.mp3")[:int(TOTAL * SR)]
voice = np.zeros(int(TOTAL * SR), np.float32)
i = int(OFF * SR); voice[i:i + len(src)] = src
voice = ffbuf(voice, "highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1.5")
spans = [{"s": round(a + OFF, 3), "e": round(b + OFF, 3), "who": w} for a, b, w in LINES]

words = []
for w in json.loads((D / "completa_words.json").read_text()):
    mid = (w["s"] + w["e"]) / 2
    li = min(range(len(LINES)), key=lambda k: 0 if LINES[k][0] - 0.1 <= mid <= LINES[k][1] + 0.1 else min(abs(mid - LINES[k][0]), abs(mid - LINES[k][1])))
    words.append({"t": FIX.get(w["t"], w["t"]), "s": round(w["s"] + OFF, 3), "e": round(w["e"] + OFF, 3), "line": li + 1, "who": LINES[li][2]})


# ---------------------------------------------------------------- subtítulos
def key(t): return "".join(c for c in t.lower() if c.isalnum() or c in "áéíóúñü")


FUNC = {"del", "de", "la", "el", "los", "las", "y", "su", "sus", "que", "por", "en", "un", "una", "se", "lo", "le", "a", "o", "si", "no", "como", "es", "me", "al", "ni"}
chunks, cur = [], []
for idx, w in enumerate(words):
    cur.append(w)
    txt = " ".join(x["t"] for x in cur)
    nxt = words[idx + 1] if idx + 1 < len(words) else None
    rest = []
    for x in words[idx + 1:]:
        if x["line"] != w["line"]: break
        rest.append(x["t"])
        if x["t"][-1] in ".?!:": break
    rest_len = len(" ".join(rest))
    brk = (w["t"][-1] in ".?!:" or nxt is None or nxt["line"] != w["line"]
           or (nxt and nxt["s"] - w["e"] > 0.45)
           or (w["t"][-1] == "," and len(txt) >= 18 and rest_len > 10)
           or (len(txt) >= 30 and rest_len > 10 and key(w["t"]) not in FUNC))
    # frases muy cortas seguidas de la misma persona se juntan ("No, no, no.", "Tranqui, Dani.")
    if brk and nxt is not None and nxt["line"] == w["line"] and len(txt) + 1 + rest_len <= 30 and nxt["s"] - w["e"] < 0.6:
        brk = False
    if brk:
        chunks.append(cur); cur = []
subs = []
for i, c in enumerate(chunks):
    end = c[-1]["e"] + 0.35
    if i + 1 < len(chunks): end = min(end, chunks[i + 1][0]["s"] - 0.03)
    txt = [x["t"] for x in c]
    best = None
    for k in range(1, len(txt)):
        a, b = " ".join(txt[:k]), " ".join(txt[k:])
        sc = max(len(a), len(b)) + (8 if key(txt[k - 1]) in FUNC else 0) - (4 if txt[k - 1][-1] in ",.?!" else 0)
        if best is None or sc < best[0]: best = (sc, k)
    split = best[1] if best and len(" ".join(txt)) > 24 else len(txt)
    subs.append({"s": round(max(0, c[0]["s"] - 0.05), 3), "e": round(end, 3), "split": split, "who": c[0]["who"],
                 "words": [{"t": x["t"], "s": x["s"], "e": x["e"], "k": key(x["t"]) in KEYWORDS} for x in c]})


def ts(x):
    ms = int(round(x * 1000)); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"


srt = []
for i, s in enumerate(subs):
    t = [w["t"] for w in s["words"]]
    lines = [" ".join(t[:s["split"]]), " ".join(t[s["split"]:])]
    lines[0] = ("COACH: " if s["who"] == "coach" else "DANI: ") + lines[0]
    srt.append(f"{i+1}\n{ts(s['s'])} --> {ts(s['e'])}\n" + "\n".join(l for l in lines if l) + "\n")
(R / "entregables").mkdir(exist_ok=True)
(R / "entregables" / "subtitulos.srt").write_text("\n".join(srt))


def wt(word, nth=1, after=0.0):
    n = 0
    for w in words:
        if w["s"] >= after and key(w["t"]) == key(word):
            n += 1
            if n == nth: return w["s"]
    raise KeyError(word)


EV = {
    "fisica": wt("física"), "cuantica": wt("cuántica"), "tranqui": wt("Tranqui"), "partes": wt("partes"),
    "calent": wt("Calentamiento"), "tecnica": wt("técnica"), "wod1": wt("WOD"), "cierre1": wt("cierre"),
    "diay": wt("Diay"), "mevoy": wt("Me"), "nonono": wt("No"), "venga": wt("Venga"),
    "quees": wt("qué"), "wod2": wt("WOD", 2), "wod3": wt("WOD", 3), "entreno": wt("entreno", after=24), "sabores": wt("sabores"),
    "amrap": wt("AMRAP"), "rondas": wt("rondas"), "doce": wt("12"),
    "una": wt("Una", after=34), "dos": wt("dos"), "tres": wt("tres"), "cuatro": wt("cuatro"), "ay": wt("Ay"),
    "emom": wt("EMOM"), "arranca": wt("arranca"), "descanso": wt("descanso"), "descanso2": wt("descanso", 2),
    "agua": wt("agua"), "fortime": wt("For"), "rapido": wt("rápido"), "pero": wt("Pero"), "bien2": wt("Bien", after=54),
    "rx": wt("RX"), "pizarra": wt("pizarra"), "ayudeme": wt("Ayúdeme"), "scaled": wt("Scaled"), "escalar": wt("Escalar"),
    "rep": wt("Rep"), "set": wt("Set"), "pr": wt("PR"), "puerto": wt("Puerto"), "personal": wt("Personal"),
    "box": wt("box"), "caja": wt("caja"), "box2": wt("box", 2), "aqui": wt("aquí"), "aqui2": wt("Aquí", 2),
    "ah": wt("Ah", after=81), "ok": wt("Ok"), "hora": wt("hora"),
}
EV["splat"] = round(EV["ayudeme"] - 0.25, 2)
EV["levanta"] = round(EV["scaled"] + 0.9, 2)
EV["choca"] = round(EV["ok"] - 0.05, 2)
EV["cierre"] = SCENES[-2]
timeline = {"fps": FPS, "total": TOTAL, "scenes": SCENES, "events": EV, "subs": subs, "voice": spans}
(R / "src" / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=1))

# ---------------------------------------------------------------- efectos (Mixkit)
# (tiempo, archivo, dB, duración máx.)
S = SCENES
SFX = [(s - 0.12, "mixkit-1491.mp3", -20, None) for s in S[1:-1]]
SFX += [
    (0.25, "mixkit-2364.mp3", -14, None),
    (EV["fisica"] + 0.2, "mixkit-2888.mp3", -12, None),          # cabeza gira
    (EV["cuantica"] + 0.75, "mixkit-1927.mp3", -8, None),        # grillos
    (EV["calent"], "mixkit-2568.mp3", -12, None), (EV["tecnica"], "mixkit-2568.mp3", -12, None),
    (EV["wod1"], "mixkit-2568.mp3", -12, None), (EV["cierre1"], "mixkit-2568.mp3", -12, None),
    (EV["mevoy"], "mixkit-2888.mp3", -12, None),
    (EV["nonono"], "mixkit-616.mp3", -12, None),
    (EV["venga"] + 0.35, "mixkit-2894.mp3", -10, None),
    (EV["wod2"] + 0.2, "mixkit-1491.mp3", -10, None),            # zoom a la cara de Dani
    (EV["entreno"] - 0.1, "mixkit-1492.mp3", -14, None),
    (EV["sabores"] + 0.1, "mixkit-2568.mp3", -14, None), (EV["sabores"] + 0.35, "mixkit-2568.mp3", -14, None),
    (EV["sabores"] + 0.6, "mixkit-2568.mp3", -14, None),
    (EV["amrap"], "mixkit-578.mp3", -14, None),
    (EV["rondas"], "mixkit-988.mp3", -18, 0.5),
    (EV["una"], "mixkit-2568.mp3", -10, None), (EV["dos"], "mixkit-2568.mp3", -10, None),
    (EV["tres"], "mixkit-2568.mp3", -10, None), (EV["cuatro"] - 0.1, "mixkit-395.mp3", -12, None),
    (EV["ay"] - 0.15, "mixkit-2151.mp3", -8, None), (EV["ay"], "mixkit-746.mp3", -14, None),
    (EV["arranca"], "mixkit-988.mp3", -16, 0.5),
    (45.3, "mixkit-988.mp3", -12, 0.6),                          # ¡bip! antes de tomar agua
    (45.55, "mixkit-2876.mp3", -15, None),                       # traición
    (EV["fortime"] + 0.4, "mixkit-2888.mp3", -12, None), (EV["rapido"], "mixkit-1492.mp3", -14, None),
    (EV["pero"] - 0.05, "mixkit-616.mp3", -12, None),
    (EV["pero"] + 0.6, "mixkit-2364.mp3", -12, None),
    (55.42, "mixkit-578.mp3", -14, None),                        # ba-dum-tss
    (EV["splat"] - 0.45, "mixkit-2895.mp3", -10, None), (EV["splat"], "mixkit-2889.mp3", -8, None),
    (EV["scaled"], "mixkit-1491.mp3", -14, None), (EV["levanta"], "mixkit-2063.mp3", -14, None),
    (EV["rep"], "mixkit-2568.mp3", -10, None), (EV["set"], "mixkit-2568.mp3", -10, None),
    (EV["pr"], "mixkit-2568.mp3", -10, None), (EV["puerto"] + 0.3, "mixkit-2886.mp3", -14, None),
    (EV["personal"] - 0.3, "mixkit-1927.mp3", -10, None),
    (EV["box"], "mixkit-2568.mp3", -10, None), (EV["caja"] + 0.2, "mixkit-2894.mp3", -10, None),
    (EV["box2"] - 0.1, "mixkit-1492.mp3", -14, None),
    (EV["choca"], "mixkit-2151.mp3", -8, None), (EV["choca"] + 0.05, "mixkit-2063.mp3", -14, None),
    (EV["cierre"], "mixkit-1492.mp3", -14, None),
]
(R / "src" / "sfx.json").write_text(json.dumps(SFX))

# ---------------------------------------------------------------- música
music = load(D / "musica_mixkit-466.mp3", 0.0, TOTAL + 1, ch=2)[:int(TOTAL * SR)]
music = ffbuf(music, "loudnorm=I=-14:TP=-2:LRA=11", ch=2)[:int(TOTAL * SR)]
t = np.arange(int(TOTAL * SR)) / SR
g = np.full_like(t, -10.0)
for sp in spans:
    m = (t >= sp["s"] - 0.2) & (t <= sp["e"] + 0.35)
    g[m] = -22.0
gain = db(g)
k = int(0.18 * SR)
gain = np.convolve(gain, np.ones(k) / k, mode="same")
gain *= np.clip(t / 0.5, 0, 1) * np.clip((TOTAL - t) / 2.0, 0, 1)
mix = music * gain[:, None] + voice[:, None]
for at, f, gdb, dur in SFX:
    x = load(D / f, ch=2)
    if dur:
        n = int(dur * SR); x = x[:n].copy(); fd = int(0.05 * SR); x[-fd:] *= np.linspace(1, 0, fd)[:, None]
    i = int(at * SR); n = min(len(x), len(mix) - i)
    if n > 0: mix[i:i + n] += x[:n] * db(gdb)
out = R / "public" / "audio"; out.mkdir(parents=True, exist_ok=True)
tmp = D / "_mix.f32"
tmp.write_bytes(mix.astype(np.float32).tobytes())
meas = subprocess.run(["ffmpeg", "-nostdin", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", str(tmp),
                       "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                      capture_output=True, text=True).stderr
j = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", str(tmp),
                "-af", f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
                       f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",
                "-ar", str(SR), str(out / "mezcla.wav")], check=True)
tmp.unlink()
print("eventos:", {k: round(v, 2) for k, v in EV.items()})
for s in subs:
    t_ = [w["t"] for w in s["words"]]
    print(f"  {s['s']:6.2f}-{s['e']:6.2f} {s['who'][0]} {' '.join(t_[:s['split']])} / {' '.join(t_[s['split']:])}")
