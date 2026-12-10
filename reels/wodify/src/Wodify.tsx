import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { Fondo } from './Fondo';
import { Cierre, Escena1, Escena2, Escena3, Escena4, Escena5, Escena6, Escena7 } from './Escenas';
import { BODY, C, H, TITLE, W, bounce, clamp, useFonts, useT } from './kit';
import { Person } from './Personajes';
import { Phone } from './Ui';
import TL from './timeline.json';

type Sub = { s: number; e: number; split: number; words: { t: string; s: number; k: boolean }[] };

function Subs({ t }: { t: number }) {
  const sub = (TL.subs as Sub[]).find((x) => t >= x.s && t < x.e);
  if (!sub) return null;
  const k = clamp((t - sub.s) / 0.12);
  const lines = [sub.words.slice(0, sub.split), sub.words.slice(sub.split)].filter((l) => l.length);
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, bottom: 1920 - 1560, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: 'rgba(6,18,31,.78)', borderRadius: 26, padding: '16px 30px', textAlign: 'center', transform: `scale(${0.92 + 0.08 * k})`, opacity: k }}>
        {lines.map((l, i) => (
          <div key={i} style={{ fontFamily: BODY, fontWeight: 500, fontSize: 56, lineHeight: 1.22, color: C.off }}>
            {l.map((w, j) => (
              <span key={j} style={{ color: w.k ? C.lime : C.off, fontWeight: w.k ? 700 : 500 }}>{w.t}{j < l.length - 1 ? ' ' : ''}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export const WodifyReel: React.FC = () => {
  useFonts();
  const t = useT();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Fondo t={t} />
      <Escena1 t={t} />
      <Escena2 t={t} />
      <Escena3 t={t} />
      <Escena4 t={t} />
      <Escena5 t={t} />
      <Escena6 t={t} />
      <Escena7 t={t} />
      <Cierre t={t} />
      <Subs t={t} />
      <Audio src={staticFile('audio/mezcla.wav')} />
    </AbsoluteFill>
  );
};

/** Portada 1080×1920 con el título del video */
export const Portada: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Fondo t={0} glow="lime" />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 300, textAlign: 'center' }}>
        <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 112, lineHeight: 1.0, color: C.off, letterSpacing: -2, textShadow: '0 8px 0 rgba(0,0,0,.3)' }}>
          ¿QUÉ ES<br /><span style={{ color: C.lime }}>WODIFY</span><br />Y CÓMO<br />LO USÁS?
        </div>
      </div>
      <Phone x={600} y={880} w={380} h={460} k={1} screen={C.bg}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 150, height: 150, borderRadius: 40, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITLE, fontWeight: 900, fontSize: 96, color: C.bg }}>W</div>
        </div>
      </Phone>
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <Person kind="coach" x={330} y={1325} s={0.78} p={{ la: [150, 30], ra: [32, 150], lh: 'open', grin: true, wink: true, brow: 1, look: [0.5, 0] }} />
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1420, textAlign: 'center', fontFamily: TITLE, fontWeight: 900, fontSize: 44, color: C.off, letterSpacing: 6 }}>SEVENLAB</div>
    </AbsoluteFill>
  );
};
