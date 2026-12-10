import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { C, H, W } from './kit';

const FLOOR = 1330;

/** Siluetas del box en petróleo: rack con barra, discos, kettlebells, cajón. */
function Siluetas({ t }: { t: number }) {
  const drift = Math.sin(t * 0.25) * 6;
  const P = C.petrol;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', left: drift, top: 0, opacity: 0.55 }}>
      {/* rack de fondo */}
      {[90, 380].map((x) => (
        <g key={x}>
          <rect x={x} y={760} width={26} height={FLOOR - 760} fill={P} />
          {Array.from({ length: 12 }).map((_, i) => (
            <circle key={i} cx={x + 13} cy={790 + i * 42} r={5} fill={C.bgDeep} />
          ))}
          <rect x={x - 30} y={FLOOR - 16} width={86} height={16} rx={4} fill={P} />
        </g>
      ))}
      <rect x={40} y={742} width={400} height={20} fill={P} />
      {/* barra cargada sobre el rack */}
      <rect x={20} y={880} width={460} height={12} rx={6} fill={P} />
      <rect x={30} y={820} width={34} height={132} rx={8} fill={P} />
      <rect x={66} y={836} width={22} height={100} rx={6} fill={P} />
      <rect x={436} y={820} width={34} height={132} rx={8} fill={P} />
      <rect x={412} y={836} width={22} height={100} rx={6} fill={P} />
      {/* pila de discos */}
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} cx={640} cy={FLOOR - 14 - i * 26} rx={92 - i * 8} ry={16} fill={P} stroke={C.bgDeep} strokeWidth={4} />
      ))}
      {/* kettlebells */}
      {[[790, 1], [880, 0.85], [955, 0.72]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} ${FLOOR}) scale(${s})`}>
          <path d="M-34 -62 Q-34 -110 0 -110 Q34 -110 34 -62" fill="none" stroke={P} strokeWidth={16} />
          <circle cx={0} cy={-38} r={44} fill={P} />
          <rect x={-30} y={-10} width={60} height={10} fill={P} />
        </g>
      ))}
      {/* cajón pliométrico */}
      <rect x={700} y={1060} width={250} height={170} rx={10} fill={P} opacity={0.75} />
      <rect x={730} y={1090} width={190} height={110} rx={6} fill="none" stroke={C.bgDeep} strokeWidth={6} opacity={0.6} />
      {/* cuerda colgando */}
      <path d={`M1010 380 Q${1000 + Math.sin(t * 1.3) * 10} 700 1012 1010`} stroke={P} strokeWidth={14} fill="none" strokeLinecap="round" />
      <rect x={960} y={360} width={100} height={22} rx={6} fill={P} />
    </svg>
  );
}

export function Fondo({ t, glow = 'mix' }: { t: number; glow?: 'mix' | 'lime' }) {
  const y = (t * 6) % 140;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg} 0%, #0C2438 62%, ${C.bgDeep} 100%)` }}>
      {/* patrón de S de la marca, teñido en petróleo */}
      <div
        style={{
          position: 'absolute', left: 0, top: -140 + y, width: W, height: H + 280,
          background: C.petrol, opacity: 0.2,
          WebkitMaskImage: `url(${staticFile('patron_s.png')})`, WebkitMaskSize: `${W}px ${H}px`, WebkitMaskRepeat: 'repeat',
        }}
      />
      {/* granulados de la marca: luz petróleo arriba, lima suave abajo */}
      <div style={{ position: 'absolute', left: -260, top: -220, width: 1100, height: 1100, background: C.petrol, opacity: 0.55,
        WebkitMaskImage: `url(${staticFile('grano.png')})`, WebkitMaskSize: '100% 100%' }} />
      <div style={{ position: 'absolute', left: 420 + Math.sin(t * 0.3) * 30, top: 640, width: 900, height: 900, background: glow === 'lime' ? C.lime : C.petrol, opacity: glow === 'lime' ? 0.28 : 0.38,
        WebkitMaskImage: `url(${staticFile('grano.png')})`, WebkitMaskSize: '100% 100%' }} />
      <Siluetas t={t} />
      {/* piso */}
      <div style={{ position: 'absolute', left: 0, top: FLOOR, width: W, height: H - FLOOR, background: `linear-gradient(180deg, #0A2235 0%, ${C.bgDeep} 60%)` }} />
      <svg width={W} height={H - FLOOR} style={{ position: 'absolute', top: FLOOR, left: 0, opacity: 0.35 }}>
        <line x1={0} y1={2} x2={W} y2={2} stroke={C.petrol} strokeWidth={4} />
        {Array.from({ length: 13 }).map((_, i) => {
          const x = -600 + i * 190;
          return <line key={i} x1={W / 2 + (x - W / 2) * 0.35} y1={0} x2={x} y2={H - FLOOR} stroke={C.petrol} strokeWidth={2} />;
        })}
      </svg>
      {/* viñeta */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(3,10,18,.55) 100%)' }} />
    </AbsoluteFill>
  );
}
export { FLOOR };
