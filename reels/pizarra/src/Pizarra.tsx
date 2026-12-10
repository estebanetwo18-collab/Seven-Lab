import React from 'react';
import { C, CHALK, clamp, easeOut, prog, bounce } from './kit';

/* La pizarra del box: hilo conductor del video. */
export const BX = 70, BY = 380, BW = 940, BH = 560;
const BOARD = '#173B3C';

/** filtro de tiza: bordes rasposos + textura (se usa con filter: url(#tiza)) */
export function ChalkDefs() {
  return (
    <svg width={0} height={0} style={{ position: 'absolute' }}>
      <defs>
        <filter id="tiza" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={4} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.55" result="m" />
          <feComposite in="d" in2="m" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}

/** marco y superficie de la pizarra (fija en todo el video) */
export function BoardFrame({ t, glow = 0 }: { t: number; glow?: number }) {
  return (
    <div style={{ position: 'absolute', left: BX, top: BY, width: BW, height: BH }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 18, background: `radial-gradient(ellipse at 40% 35%, #1E4848 0%, ${BOARD} 60%, #11302F 100%)`,
        border: '14px solid #B9C3C8', boxShadow: `0 18px 0 rgba(0,0,0,.28), inset 0 0 60px rgba(0,0,0,.35), 0 0 ${40 * glow}px ${C.lime}` }} />
      {/* restos de tiza borrada */}
      <svg width={BW} height={BH} style={{ position: 'absolute', inset: 0, opacity: 0.12 }}>
        <path d="M80 420 Q300 380 520 430 T900 400" stroke="#fff" strokeWidth={40} fill="none" strokeLinecap="round" filter="url(#tiza)" />
        <path d="M120 120 Q260 90 420 140" stroke="#fff" strokeWidth={26} fill="none" strokeLinecap="round" filter="url(#tiza)" />
      </svg>
      {/* repisa de tizas */}
      <div style={{ position: 'absolute', left: 60, right: 60, bottom: -30, height: 22, borderRadius: 6, background: '#8E9AA1', boxShadow: '0 6px 0 rgba(0,0,0,.25)' }} />
      <div style={{ position: 'absolute', left: 150, bottom: -24, width: 50, height: 12, borderRadius: 6, background: '#F5F4F0' }} />
      <div style={{ position: 'absolute', left: 220, bottom: -24, width: 36, height: 12, borderRadius: 6, background: C.lime }} />
    </div>
  );
}

/** contenido de una escena dentro de la pizarra, con borrado al salir */
export function BoardContent({ t, a, b, children }: { t: number; a: number; b: number; children: React.ReactNode }) {
  if (t < a - 0.01 || t > b + 0.01) return null;
  const kin = a === 0 ? 1 : prog(t, a, 0.25);
  const kout = prog(t, b - 0.28, 0.28); // el borrador pasa de izquierda a derecha
  return (
    <div style={{ position: 'absolute', left: BX + 14, top: BY + 14, width: BW - 28, height: BH - 28, overflow: 'hidden', borderRadius: 6, opacity: kin,
      clipPath: `inset(0 0 0 ${kout * 100}%)` }}>
      {children}
      {kout > 0 && kout < 1 && (
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${kout * 100}%`, width: 90, marginLeft: -45, background: 'rgba(245,244,240,.18)', filter: 'blur(8px)' }} />
      )}
    </div>
  );
}

/** texto escrito con tiza; se escribe en `at` y se ilumina en lima en `lit` */
export function Chalk({ t, at, lit, children, x, y, size = 90, w, align = 'center', dur = 0.4, color }: {
  t: number; at: number; lit?: number; children: React.ReactNode; x: number; y: number; size?: number; w?: number; align?: 'left' | 'center'; dur?: number; color?: string;
}) {
  if (t < at) return null;
  const k = easeOut(prog(t, at, dur));
  const on = lit !== undefined && t >= lit;
  const pulse = on ? 1 + 0.12 * Math.max(0, 1 - (t - lit!) / 0.35) * Math.sin(Math.min(1, (t - lit!) / 0.35) * Math.PI) : 1;
  const col = color ?? (on ? C.lime : C.off);
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - (w ?? 800) / 2 : x, top: y, width: w ?? 800, textAlign: align,
      fontFamily: CHALK, fontSize: size, lineHeight: 1.05, color: col, clipPath: `inset(-20% ${(1 - k) * 100}% -20% -5%)`,
      transform: `scale(${pulse})`, transformOrigin: align === 'center' ? '50% 50%' : '0% 50%',
      textShadow: on ? `0 0 18px ${C.lime}, 0 0 40px rgba(198,237,8,.5)` : 'none', filter: on ? undefined : 'url(#tiza)' }}>
      {children}
    </div>
  );
}

/** átomo de caricatura que gira (escena 1) */
export function Atom({ x, y, r, t, k = 1 }: { x: number; y: number; r: number; t: number; k?: number }) {
  return (
    <svg width={r * 2.4} height={r * 2.4} style={{ position: 'absolute', left: x - r * 1.2, top: y - r * 1.2, transform: `scale(${k}) rotate(${t * 90}deg)`, filter: 'url(#tiza)' }}>
      <g transform={`translate(${r * 1.2} ${r * 1.2})`}>
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <ellipse rx={r} ry={r * 0.36} fill="none" stroke={C.off} strokeWidth={5} />
            <circle cx={r * Math.cos(t * 5 + a)} cy={r * 0.36 * Math.sin(t * 5 + a)} r={8} fill={C.lime} />
          </g>
        ))}
        <circle r={r * 0.16} fill={C.off} />
      </g>
    </svg>
  );
}

/** reloj circular (EMOM): `k` 0..1 vuelta del minuto */
export function Clock({ x, y, r, k, flash = 0 }: { x: number; y: number; r: number; k: number; flash?: number }) {
  const a = k * Math.PI * 2;
  return (
    <svg width={r * 2 + 20} height={r * 2 + 20} style={{ position: 'absolute', left: x - r - 10, top: y - r - 10 }}>
      <g transform={`translate(${r + 10} ${r + 10})`}>
        <circle r={r} fill="rgba(245,244,240,.06)" stroke={flash > 0 ? '#FF5A4F' : C.off} strokeWidth={8} filter="url(#tiza)" />
        <path d={`M0 0 L0 ${-r + 12} A${r - 12} ${r - 12} 0 ${k > 0.5 ? 1 : 0} 1 ${Math.sin(a) * (r - 12)} ${-Math.cos(a) * (r - 12)} Z`} fill={C.lime} opacity={0.35} />
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1={0} y1={-r + 8} x2={0} y2={-r + 24} stroke={C.off} strokeWidth={5} transform={`rotate(${i * 30})`} />
        ))}
        <line x1={0} y1={0} x2={Math.sin(a) * (r - 22)} y2={-Math.cos(a) * (r - 22)} stroke={flash > 0 ? '#FF5A4F' : C.lime} strokeWidth={10} strokeLinecap="round" />
        <circle r={10} fill={C.off} />
      </g>
    </svg>
  );
}

/** balanza (RX vs SCALED); `tilt` en grados (0 = equilibrada) */
export function Balanza({ x, y, tilt, t, lit }: { x: number; y: number; tilt: number; t: number; lit: boolean }) {
  const col = lit ? C.lime : C.off;
  const arm = 150;
  const rad = (tilt * Math.PI) / 180;
  const pans = [-1, 1].map((s) => [s * arm * Math.cos(rad), s * arm * Math.sin(rad)] as [number, number]);
  return (
    <svg width={420} height={330} style={{ position: 'absolute', left: x - 210, top: y - 40, filter: lit ? `drop-shadow(0 0 12px ${C.lime})` : 'url(#tiza)' }}>
      <g transform="translate(210 50)">
        <path d="M0 0 L0 240 M-70 250 L70 250" stroke={col} strokeWidth={8} strokeLinecap="round" />
        <circle r={12} fill={col} />
        <line x1={pans[0][0]} y1={pans[0][1]} x2={pans[1][0]} y2={pans[1][1]} stroke={col} strokeWidth={8} strokeLinecap="round" />
        {pans.map(([px, py], i) => (
          <g key={i} transform={`translate(${px} ${py})`}>
            <path d="M0 0 L-46 80 M0 0 L46 80" stroke={col} strokeWidth={4} />
            <path d="M-60 80 Q0 120 60 80 Z" fill="rgba(245,244,240,.1)" stroke={col} strokeWidth={6} />
            <text x={0} y={72} textAnchor="middle" fontFamily={CHALK} fontSize={30} fill={col}>{i === 0 ? 'RX' : 'SCALED'}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

/** pop con rebote para elementos HTML */
export const popStyle = (t: number, at: number): React.CSSProperties => {
  const k = bounce(t, at, 0.4);
  return { transform: `scale(${k})`, opacity: clamp(k * 3) };
};
