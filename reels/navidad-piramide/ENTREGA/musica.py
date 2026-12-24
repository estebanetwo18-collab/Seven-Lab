"""Arreglo de Jingle Bells (dominio público, 1857) sintetizado: celesta + campanas de trineo + bajo + bombo suave.
El coro dura 16 compases y termina justo en `fin_coro`; ahí entra el acorde final con brillo."""
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
C5, D5, E5, F5, G5, A5, B5, C6 = 72, 74, 76, 77, 79, 81, 83, 84
G4 = 67
# (nota, duración en negras)
MEL = [
    (E5,1),(E5,1),(E5,2), (E5,1),(E5,1),(E5,2), (E5,1),(G5,1),(C5,1.5),(D5,.5), (E5,4),
    (F5,1),(F5,1),(F5,1.5),(F5,.5), (F5,1),(E5,1),(E5,1),(E5,.5),(E5,.5), (E5,1),(D5,1),(D5,1),(E5,1), (D5,2),(G5,2),
    (E5,1),(E5,1),(E5,2), (E5,1),(E5,1),(E5,2), (E5,1),(G5,1),(C5,1.5),(D5,.5), (E5,4),
    (F5,1),(F5,1),(F5,1.5),(F5,.5), (F5,1),(E5,1),(E5,1),(E5,.5),(E5,.5), (G5,1),(G5,1),(F5,1),(D5,1), (C5,4),
]
ACO = ["C","C","C","C","F","C","D7","G7","C","C","C","C","F","C","G7","C"]
CH = {"C":[48,52,55,60], "F":[41,53,57,60], "D7":[50,54,57,60], "G7":[43,53,55,59]}


def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def celesta(f, dur):
    n = int(SR * (dur + 1.2)); t = np.arange(n) / SR
    s = (np.sin(2*np.pi*f*t) + .35*np.sin(2*np.pi*2*f*t)*np.exp(-t*6) + .18*np.sin(2*np.pi*3.01*f*t)*np.exp(-t*9)
         + .08*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*14))
    return s * env(n, .004, .55)


def piano_suave(f, dur):
    n = int(SR * (dur + .6)); t = np.arange(n) / SR
    s = sum(np.sin(2*np.pi*f*k*t) / k**1.6 for k in range(1, 6))
    return s * env(n, .01, .9) * np.clip((dur + .25 - t) / .25, 0, 1)


def bajo(f, dur):
    n = int(SR * dur); t = np.arange(n) / SR
    s = np.sin(2*np.pi*f*t) + .3*np.sin(2*np.pi*2*f*t)
    return s * env(n, .006, .35) * np.clip((dur - t) / .05, 0, 1)


def cascabel(rng, fuerte=1.0):
    n = int(SR * .22); t = np.arange(n) / SR
    s = rng.standard_normal(n)
    s = sosfilt(butter(4, [5500, 12000], "bandpass", fs=SR, output="sos"), s)
    s *= (1 + .6*np.sin(2*np.pi*38*t)) * env(n, .002, .05) * fuerte
    return s


def bombo():
    n = int(SR * .3); t = np.arange(n) / SR
    f = 50 + 70*np.exp(-t*30)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * env(n, .002, .12)


def add(buf, sig, at):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(sig)); buf[i:j] += sig[:j - i]


def generar(fin_coro, total, ruta):
    rng = np.random.default_rng(3)
    q = fin_coro / 64                      # duración de una negra (16 compases x 4)
    L = int(SR * (total + .5))
    mel, acomp, perc = np.zeros(L), np.zeros(L), np.zeros(L)
    t = 0.0
    for m, d in MEL:
        add(mel, celesta(hz(m), d*q), t); add(mel, .35*celesta(hz(m+12), d*q), t); t += d*q
    for b, a in enumerate(ACO):
        t0 = b * 4 * q; notas = CH[a]
        add(acomp, bajo(hz(notas[0] - 12 + 12), 2*q), t0); add(acomp, bajo(hz(notas[0] + 7), 2*q), t0 + 2*q)
        for k in (1, 3):
            for nn in notas[1:]: add(acomp, .22*piano_suave(hz(nn + 12), .9*q), t0 + k*q)
    for k in range(64):
        add(perc, cascabel(rng, 1.0 if k % 2 == 0 else .7), k*q); add(perc, cascabel(rng, .45), k*q + q/2)
        if k % 2 == 0: add(perc, .9*bombo(), k*q)
    # final: arpegio de arpa hacia arriba + acorde largo + brillo de campanas
    for i, m in enumerate([48,55,60,64,67,72,76,79,84,88,91,96]):
        add(mel, .55*celesta(hz(m), 3.5), fin_coro - .02 + i*.045)
    for nn in [36,48,55,60,64,67,72]:
        add(acomp, .35*piano_suave(hz(nn), 4.2), fin_coro)
    add(perc, 1.2*bombo(), fin_coro)
    for k in range(40):
        add(perc, cascabel(rng, .8*np.exp(-k/14)), fin_coro + k*q/2)
    for k in range(10):
        add(mel, .12*celesta(hz(96 + rng.integers(-5, 8)), .4), fin_coro + 1.0 + rng.random()*3.5)
    mezcla = .55*mel + .5*acomp + .32*perc
    # reverb sencilla
    ir_n = int(SR * 1.8); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n)/SR/0.45)
    ir = sosfilt(butter(2, 6000, "low", fs=SR, output="sos"), ir); ir /= np.abs(ir).sum() / 6
    wet = fftconvolve(mezcla, ir)[:L]
    out = mezcla + .28*wet
    tt = np.arange(L)/SR
    out *= np.clip((total - tt) / 1.6, 0, 1)                       # se apaga al final
    out /= np.abs(out).max() / .89
    est = np.stack([out, np.roll(out, int(.012*SR))*.96 + .04*out], 1)   # un poquito de estéreo
    import wave
    with wave.open(ruta, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((est[:int(SR*total)]*32767).astype("<i2").tobytes())
