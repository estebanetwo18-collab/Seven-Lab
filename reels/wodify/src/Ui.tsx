import React from 'react';
import { Img, staticFile } from 'remotion';
import { BODY, C, LOGO, TITLE, bounce, clamp } from './kit';

/** Teléfono genérico (no imita ninguna interfaz real). Pantalla en HTML. */
export function Phone({ x, y, w, h, k = 1, children, screen = SCREEN }: {
  x: number; y: number; w: number; h: number; k?: number; children?: React.ReactNode; screen?: string;
}) {
  const r = w * 0.12;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `translateY(${(1 - k) * 120}px) scale(${0.7 + 0.3 * k})`, opacity: clamp(k * 2), transformOrigin: '50% 100%' }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: r, background: '#0A1622', border: `6px solid ${'#071624'}`, boxShadow: '0 30px 60px rgba(0,0,0,.45), inset 0 0 0 3px #24435E' }} />
      <div style={{ position: 'absolute', left: 18, top: 18, right: 18, bottom: 18, borderRadius: r - 14, background: screen, overflow: 'hidden' }}>
        {/* barra de estado */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 46, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', fontFamily: BODY, fontWeight: 700, fontSize: 20, color: screen === SCREEN ? C.bg : C.off, opacity: 0.8 }}>
          <span>9:41</span>
          <div style={{ width: 110, height: 28, borderRadius: 14, background: '#0A1622' }} />
          <span>●●●</span>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 46, bottom: 0 }}>{children}</div>
      </div>
    </div>
  );
}

export const SCREEN = '#FBF8F3';
/** colores de la app Wodify (para que el miembro la reconozca) */
export const WD = { coral: '#F26A3F', cream: '#FBF8F3', beige: '#F1ECE6', ink: '#1D252C', grey: '#6B7178', blue: '#5B9BF0', line: '#E3DED7' };
export const BEIGE = '#F1ECE6';
/** Logo del box: usa public/logo_sevenlab.png cuando está (LOGO = true en kit) */
export function BoxLogo({ h = 52, dark = true }: { h?: number; dark?: boolean }) {
  if (LOGO) return <Img src={staticFile('logo_sevenlab.png')} style={{ height: h }} />;
  return <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: h * 0.55, color: dark ? C.bg : C.off, letterSpacing: 1 }}>SEVENLAB</div>;
}
/** Barra superior estilo app del box: menú a la izquierda, logo al centro */
export function AppHeader({ title }: { title?: string }) {
  return (
    <div>
      <div style={{ height: 92, background: '#E9E6E1', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 30, top: 32, width: 40 }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ height: 4, borderRadius: 2, background: '#3B4650', marginBottom: 7 }} />)}
        </div>
        <BoxLogo h={58} />
      </div>
      {title && <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 38, color: '#1D252C', padding: '24px 28px 0' }}>{title}</div>}
    </div>
  );
}

/** Tarjeta simple que entra con rebote leve. */
export function Card({ t, at, children, style, hi = 0 }: { t: number; at: number; children: React.ReactNode; style?: React.CSSProperties; hi?: number }) {
  const k = bounce(t, at, 0.45);
  return (
    <div style={{
      background: BEIGE, borderRadius: 20, padding: '22px 24px',
      border: `4px solid ${hi > 0 ? `rgba(242,106,63,${hi})` : 'transparent'}`,
      transform: `translateY(${(1 - k) * 40}px) scale(${0.85 + 0.15 * k})`, opacity: clamp(k * 2.5), ...style,
    }}>
      {children}
    </div>
  );
}

export function IconBadge({ children, size = 76, bg = '#FFFFFF', fg = '#F26A3F' }: { children: React.ReactNode; size?: number; bg?: string; fg?: string }) {
  return (
    <div style={{ width: size, height: size, borderRadius: size * 0.3, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 48 48" fill="none" stroke={fg} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </div>
  );
}

export const ICON = {
  cal: (<><rect x="6" y="10" width="36" height="32" rx="5" /><path d="M6 20h36M16 6v8M32 6v8" /></>),
  chart: (<><path d="M8 40V26M20 40V14M32 40V22M44 40H4" /></>),
  card: (<><rect x="4" y="10" width="40" height="28" rx="5" /><circle cx="16" cy="23" r="5" /><path d="M26 20h12M26 28h8" /></>),
  clock: (<><circle cx="24" cy="27" r="16" /><path d="M24 27V18M20 5h8M24 5v6" /></>),
  bell: (<><path d="M12 34V22a12 12 0 0 1 24 0v12l4 4H8z" /><path d="M20 42a4 4 0 0 0 8 0" /></>),
  run: (<><circle cx="30" cy="8" r="4" /><path d="M14 22l8-6 8 4 6 8M22 16l-4 14-8 10M18 30l10 4 2 10" /></>),
  kb: (<><path d="M16 18a8 8 0 0 1 16 0" /><circle cx="24" cy="30" r="13" /></>),
  burpee: (<><circle cx="10" cy="30" r="4" /><path d="M14 32h18l10 6M24 32l-4 10M32 32l8 10" /></>),
  flame: (<><path d="M24 44c-9 0-14-6-14-13 0-9 9-12 9-22 6 4 8 9 8 13 2-2 3-4 3-7 5 4 8 9 8 16 0 7-5 13-14 13z" /></>),
};

/** Check que se dibuja (0..1) */
export function Check({ p, size = 160, bg = C.lime, fg = C.bg }: { p: number; size?: number; bg?: string; fg?: string }) {
  const k = bounce(p, 0, 0.5);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: `scale(${k})`, overflow: 'visible' }}>
      <circle cx="50" cy="50" r="46" fill={bg} />
      <path d="M28 52 L44 67 L74 35" fill="none" stroke={fg} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" pathLength={1}
        strokeDasharray={1} strokeDashoffset={1 - clamp((p - 0.15) / 0.35)} />
    </svg>
  );
}

/** Estrella de récord con destellos */
export function Star({ p, size = 220 }: { p: number; size?: number }) {
  const k = bounce(p, 0, 0.55);
  const pts = Array.from({ length: 10 }).map((_, i) => {
    const r = i % 2 ? 20 : 46;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: 'visible', transform: `scale(${k}) rotate(${(1 - k) * -40 + Math.sin(p * 3) * 4}deg)` }}>
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (Math.PI * 2 * i) / 12;
        const r0 = 54 + clamp(p * 2) * 6;
        const r1 = r0 + 14 * clamp(p * 3) * (1 - clamp((p - 0.6) / 0.6));
        return <line key={i} x1={50 + r0 * Math.cos(a)} y1={50 + r0 * Math.sin(a)} x2={50 + r1 * Math.cos(a)} y2={50 + r1 * Math.sin(a)} stroke={C.lime} strokeWidth={4} strokeLinecap="round" />;
      })}
      <polygon points={pts} fill={C.lime} stroke="#071624" strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
}

/** Confeti lima/blanco */
export function Confetti({ t, at, x, y, n = 26, spread = 420 }: { t: number; at: number; x: number; y: number; n?: number; spread?: number }) {
  const d = t - at;
  if (d < 0 || d > 2.6) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      {Array.from({ length: n }).map((_, i) => {
        const r1 = Math.sin(i * 12.9898) * 43758.5453;
        const rnd = r1 - Math.floor(r1);
        const ang = -Math.PI / 2 + (rnd - 0.5) * 2.2;
        const v = spread * (0.6 + 0.6 * ((i * 7919) % 13) / 13);
        const px = Math.cos(ang) * v * d;
        const py = Math.sin(ang) * v * d + 900 * d * d;
        const col = i % 3 === 0 ? C.off : i % 3 === 1 ? C.lime : '#3FD0C9';
        return <div key={i} style={{ position: 'absolute', left: px, top: py, width: 16, height: 26, background: col, borderRadius: 3, transform: `rotate(${d * 400 + i * 40}deg)`, opacity: 1 - clamp((d - 1.8) / 0.8) }} />;
      })}
    </div>
  );
}

export function Chip({ t, at, children, x, y, bg = C.lime, fg = C.bg, size = 30 }: { t: number; at: number; children: React.ReactNode; x: number; y: number; bg?: string; fg?: string; size?: number }) {
  const k = bounce(t, at, 0.4);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${k})`, background: bg, color: fg, fontFamily: TITLE, fontWeight: 900, fontSize: size, padding: '10px 22px', borderRadius: 40, whiteSpace: 'nowrap', boxShadow: '0 6px 0 rgba(0,0,0,.25)', textTransform: 'uppercase' }}>
      {children}
    </div>
  );
}
