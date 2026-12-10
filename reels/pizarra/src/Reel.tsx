import React from 'react';
import { AbsoluteFill, Audio, Img, staticFile } from 'remotion';
import { Fondo } from './Fondo';
import { Cierre, Escena1, Escena2, Escena3, Escena4, Escena5, Escena6, Escena7, Escena8, Escena9, FY } from './Escenas';
import { BODY, C, EV, H, TITLE, W, clamp, easeOut, prog, useFonts, useT } from './kit';
import { BoardFrame, ChalkDefs } from './Pizarra';
import { Person } from './Personajes';
import TL from './timeline.json';

type Sub = { s: number; e: number; split: number; who: string; words: { t: string; s: number; k: boolean }[] };

function Subs({ t }: { t: number }) {
  const sub = (TL.subs as Sub[]).find((x) => t >= x.s && t < x.e);
  if (!sub) return null;
  const k = clamp((t - sub.s) / 0.1);
  const lines = [sub.words.slice(0, sub.split), sub.words.slice(sub.split)].filter((l) => l.length);
  const coach = sub.who === 'coach';
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 1385, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k, transform: `scale(${0.94 + 0.06 * k})` }}>
      <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 34, letterSpacing: 3, color: coach ? C.bg : C.bg, background: coach ? C.lime : C.off, borderRadius: 14, padding: '4px 18px', marginBottom: -8, zIndex: 1 }}>{coach ? 'COACH' : 'DANI'}</div>
      <div style={{ background: 'rgba(6,18,31,.85)', borderRadius: 26, padding: '20px 32px 14px', textAlign: 'center', border: `3px solid ${coach ? C.lime : C.off}` }}>
        {lines.map((l, i) => (
          <div key={i} style={{ fontFamily: BODY, fontWeight: 600, fontSize: 60, lineHeight: 1.2, color: C.off }}>
            {l.map((w, j) => (
              <span key={j} style={{ color: w.k ? C.lime : C.off, fontWeight: w.k ? 800 : 600 }}>{w.t}{j < l.length - 1 ? ' ' : ''}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** zoom rápido a la cara de Dani en los remates */
const ZOOMS: [number, number, number, number][] = [
  [EV.wod2 - 0.05, EV.wod2 + 1.1, 300, 860],
  [45.35, 46.6, 300, 860],
  [EV.puerto - 0.1, EV.puerto + 0.95, 300, 860],
];
function cam(t: number) {
  for (const [a, b, x, y] of ZOOMS) {
    if (t >= a && t < b + 0.25) {
      const k = easeOut(prog(t, a, 0.15)) * (1 - easeOut(prog(t, b, 0.25)));
      return { s: 1 + 0.75 * k, x, y };
    }
  }
  return { s: 1, x: 540, y: 960 };
}

export const PizarraReel: React.FC = () => {
  useFonts();
  const t = useT();
  const c = cam(t);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <ChalkDefs />
      <AbsoluteFill style={{ transform: `scale(${c.s})`, transformOrigin: `${c.x}px ${c.y}px` }}>
        <Fondo t={t} />
        <BoardFrame t={t} glow={t > EV.box2 - 0.2 && t < 81.6 ? Math.sin(prog(t, EV.box2 - 0.2, 1.6) * Math.PI) : 0} />
        <Escena1 t={t} />
        <Escena2 t={t} />
        <Escena3 t={t} />
        <Escena4 t={t} />
        <Escena5 t={t} />
        <Escena6 t={t} />
        <Escena7 t={t} />
        <Escena8 t={t} />
        <Escena9 t={t} />
      </AbsoluteFill>
      <Cierre t={t} />
      <Subs t={t} />
      <Audio src={staticFile('audio/mezcla.wav')} />
    </AbsoluteFill>
  );
};

export const Portada: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <ChalkDefs />
      <Fondo t={0} glow="lime" />
      <BoardFrame t={0} />
      <div style={{ position: 'absolute', left: 90, right: 90, top: 440, textAlign: 'center', fontFamily: "'Marker'", fontSize: 92, lineHeight: 1.05, color: C.off, filter: 'url(#tiza)' }}>
        WOD · AMRAP<br />EMOM · RX<br />FOR TIME
      </div>
      <div style={{ position: 'absolute', left: 50, right: 50, top: 110, textAlign: 'center', fontFamily: TITLE, fontWeight: 900, fontSize: 96, lineHeight: 1, color: C.off, letterSpacing: -2, textShadow: '0 8px 0 rgba(0,0,0,.35)' }}>
        LA PIZARRA,<br /><span style={{ color: C.lime }}>EXPLICADA</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1360, textAlign: 'center', fontFamily: TITLE, fontWeight: 900, fontSize: 84, color: C.lime, textShadow: '0 8px 0 rgba(0,0,0,.35)' }}>(PARA DANI)</div>
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <Person kind="dani" x={330} y={FY} s={0.72} t={0.3} p={{ la: [150, 20], ra: [150, 20], eyes: 1.7, brow: 1, panic: true, sweat: 1, look: [0.3, -1], tilt: -8 }} />
        <Person kind="coach" x={790} y={FY} s={0.72} p={{ la: [120, 20], ra: [14, 8], lp: 'pointer', grin: true, wink: true, brow: 1, look: [-0.6, 0] }} />
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center' }}>
        <Img src={staticFile('logo_sevenlab_blanco.png')} style={{ width: 300 }} />
      </div>
    </AbsoluteFill>
  );
};
