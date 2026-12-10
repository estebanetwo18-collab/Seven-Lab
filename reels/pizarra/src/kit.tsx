import React from 'react';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import TL from './timeline.json';

export const C = {
  bg: '#0E2940',
  bgDeep: '#081B2C',
  petrol: '#026D74',
  lime: '#C6ED08',
  off: '#F5F4F0',
  ink: '#06121F',
  navyTee: '#16395C',
  card: '#FFFFFF',
  muted: '#5C6B78',
} as const;

export const TITLE = `'Montserrat', sans-serif`;
export const BODY = `'Inter', sans-serif`;
export const CHALK = `'Marker', 'Montserrat', sans-serif`;
export const W = 1080;
export const H = 1920;
/** true cuando está public/logo_sevenlab.png (el logo original de SevenLab) */
export const LOGO = true;
export const EV = TL.events as Record<string, number>;
export const SC = TL.scenes as number[];

// ---------------------------------------------------------------- fuentes
const FONTS: [string, string, string][] = [
  ['Montserrat', 'fonts/Montserrat-900-normal.ttf', '900'],
  ['Montserrat', 'fonts/Montserrat-800-normal.ttf', '800'],
  ['Inter', 'fonts/Inter-Regular.otf', '400'],
  ['Inter', 'fonts/Inter-Medium.otf', '500'],
  ['Inter', 'fonts/Inter-SemiBold.otf', '600'],
  ['Inter', 'fonts/Inter-Bold.otf', '700'],
  ['Marker', 'fonts/PermanentMarker-Regular.ttf', '400'],
];
let fontsLoaded: Promise<void> | null = null;
export function useFonts() {
  const [handle] = React.useState(() => delayRender('fuentes'));
  React.useEffect(() => {
    if (!fontsLoaded) {
      fontsLoaded = Promise.all(
        FONTS.map(([fam, url, weight]) => {
          const f = new FontFace(fam, `url(${staticFile(url)})`, { weight });
          return f.load().then((ff) => {
            (document.fonts as any).add(ff);
          });
        })
      ).then(() => undefined);
    }
    fontsLoaded.then(() => continueRender(handle));
  }, [handle]);
}

// ---------------------------------------------------------------- tiempo y curvas
export function useT() {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
}
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const prog = (t: number, t0: number, d: number) => clamp((t - t0) / d);
export const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);
export const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
/** rebote leve de entrada: 0 → 1 con un poco de sobrepaso */
export function bounce(t: number, t0: number, d = 0.45) {
  const k = clamp((t - t0) / d);
  if (k <= 0) return 0;
  const c1 = 1.6;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
}
/** valor por cuadros clave [[t, v], ...] con interpolación suave */
export function kf(t: number, keys: [number, number][]) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1] = keys[i];
      return lerp(v0, v1, easeInOut((t - t0) / (t1 - t0)));
    }
  }
  return keys[keys.length - 1][1];
}

/** ¿está hablando coach / dani en t? 0..1 para mover la boca */
const WORDS: { s: number; e: number; who: string }[] = (TL.subs as any[]).flatMap((s) =>
  s.words.map((w: any) => ({ s: w.s, e: Math.max(w.e, w.s + 0.12), who: s.who }))
);
export function talk(t: number, who: 'coach' | 'dani' = 'coach') {
  const w = WORDS.find((x) => x.who === who && t >= x.s && t < x.e - 0.02);
  if (!w) return 0;
  const k = (t - w.s) / Math.max(0.08, w.e - w.s);
  return 0.35 + 0.65 * Math.abs(Math.sin(k * Math.PI * Math.max(1, Math.round((w.e - w.s) / 0.16))));
}

/** entrada / salida de escena: 0,3 s */
export function sceneVis(t: number, a: number, b: number) {
  const tin = a === 0 ? 1 : prog(t, a, 0.3);
  const tout = 1 - prog(t, b - 0.3, 0.3);
  return Math.min(tin, tout);
}

// ---------------------------------------------------------------- títulos
export type Seg = { t: string; c?: string };
export function Title({ t, at, segs, y = 300, size = 84, sub, subColor = C.lime }: {
  t: number; at: number; segs: Seg[][]; y?: number; size?: number; sub?: string; subColor?: string;
}) {
  const k = bounce(t, at, 0.5);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center', transform: `scale(${0.6 + 0.4 * k})`, opacity: clamp(k * 2), transformOrigin: '50% 0%' }}>
      {segs.map((line, i) => (
        <div key={i} style={{ fontFamily: TITLE, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -1, color: C.off, textTransform: 'uppercase', textShadow: '0 6px 0 rgba(0,0,0,.25)' }}>
          {line.map((s, j) => (
            <span key={j} style={{ color: s.c ?? C.off }}>{s.t}</span>
          ))}
        </div>
      ))}
      {sub && (
        <div style={{ marginTop: 16, fontFamily: BODY, fontWeight: 600, fontSize: 44, color: subColor, opacity: clamp((t - at - 0.25) / 0.3) }}>{sub}</div>
      )}
    </div>
  );
}

/** número de paso en círculo lima */
export function StepTitle({ t, at, n, text, y = 290 }: { t: number; at: number; n: number; text: string[]; y?: number }) {
  const k = bounce(t, at, 0.5);
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: y, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, transform: `scale(${0.6 + 0.4 * k})`, opacity: clamp(k * 2) }}>
      <div style={{ width: 104, height: 104, borderRadius: 52, background: C.lime, color: C.bg, fontFamily: TITLE, fontWeight: 900, fontSize: 66, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', boxShadow: '0 6px 0 rgba(0,0,0,.25)' }}>{n}</div>
      <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 66, lineHeight: 1.0, color: C.off, textTransform: 'uppercase', letterSpacing: -1, textShadow: '0 6px 0 rgba(0,0,0,.25)' }}>
        {text.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </div>
  );
}
