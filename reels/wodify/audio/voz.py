"""Voz en off (edge-tts, es-CR-JuanNeural) frase por frase, con tiempos por palabra.

Lee audio/guion.tsv (id, inicio_s, duracion_max_s, texto). Para cada frase:
sintetiza, mide los tiempos de cada palabra (WordBoundary), recorta el silencio
inicial y final, acelera hasta 12 % si no entra en su ventana y guarda
audio/voz_<id>.wav. Escribe audio/voz.json con inicio real y palabras (s de video).
"""
import asyncio, json, os, subprocess, sys
from pathlib import Path
import certifi
if os.environ.get("SSL_CERT_FILE"):
    certifi.where = lambda: os.environ["SSL_CERT_FILE"]
import edge_tts

D = Path(__file__).resolve().parent
VOICE = sys.argv[1] if len(sys.argv) > 1 else "es-CR-JuanNeural"
RATE, PITCH = "+4%", "-3Hz"
RATE_LINE = {"1": "+16%"}  # la frase 1 tiene que entrar en la escena de 5 s
# cómo se pronuncia (el subtítulo conserva la palabra escrita)
SAY = {"Wodify": "Uódifai", "WhatsApp": "Guatsap"}

def ff(*a): subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *a], check=True)
def dur(p): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout)

async def synth(text, raw, rate):
    say = text
    for k, v in SAY.items(): say = say.replace(k, v)
    c = edge_tts.Communicate(say, VOICE, rate=rate, pitch=PITCH, boundary="WordBoundary")
    words = []
    with open(raw, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"s": ch["offset"] / 1e7, "e": (ch["offset"] + ch["duration"]) / 1e7, "said": ch["text"]})
    # vuelve a la grafía original, en orden
    written = text.split()
    i = 0
    for w in words:
        # avanza por las palabras escritas que contienen lo dicho
        while i < len(written) and not any(ch.isalnum() for ch in written[i]): i += 1
        w["t"] = written[i] if i < len(written) else w["said"]; i += 1
    return words

async def main():
    out, prev = [], 0.0
    for line in (D / "guion.tsv").read_text().strip().splitlines():
        fid, at, maxd, text = line.split("\t"); at, maxd = float(at), float(maxd)
        raw = D / f"_raw_{fid}.mp3"
        words = await synth(text, raw, RATE_LINE.get(fid, RATE))
        lead = max(0.0, words[0]["s"] - 0.03); tail = words[-1]["e"] + 0.12
        trim = D / f"_trim_{fid}.wav"
        ff("-i", str(raw), "-ss", f"{lead:.3f}", "-to", f"{tail:.3f}", "-ar", "48000", "-ac", "1", str(trim))
        tempo = min(1.12, max(1.0, dur(trim) / maxd))
        wav = D / f"voz_{fid}.wav"
        ff("-i", str(trim), "-af", f"atempo={tempo:.4f}", str(wav))
        raw.unlink(); trim.unlink()
        start = max(at, prev + 0.1); length = dur(wav); prev = start + length
        for w in words:
            w["s"] = round(start + (w["s"] - lead) / tempo, 3); w["e"] = round(start + (w["e"] - lead) / tempo, 3)
        out.append({"id": fid, "start": round(start, 3), "end": round(prev, 3), "tempo": round(tempo, 3), "text": text, "words": words})
        print(f"{fid}: {start:6.2f} → {prev:6.2f}  x{tempo:.2f}  win≤{at+maxd:.2f}  {text}")
    (D / "voz.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))

asyncio.run(main())
