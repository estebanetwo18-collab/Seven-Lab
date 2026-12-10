import React from 'react';
import { staticFile } from 'remotion';
import { C } from './kit';

/* Personajes originales en ilustración plana 2D (caricatura).
   Coordenadas locales: 360 × 900, los pies apoyan en y = 900, centro x = 180. */

export const OL = '#071624';
const SW = 6;

export type Prop = 'pointer' | 'bottle' | 'bottleOpen' | 'card' | 'none';
export type Pose = {
  la: [number, number]; // brazo izquierdo (de quien mira): [hombro, codo], 0 = colgando, + = afuera/arriba
  ra: [number, number];
  lp?: Prop; // objeto en la mano izquierda / derecha
  rp?: Prop;
  tilt?: number;
  look?: [number, number];
  brow?: number; // 0..1 cejas arriba
  mouth?: number; // 0..1 hablando
  grin?: boolean;
  wink?: boolean;
  bob?: number;
  lean?: number;
  legs?: number; // 0..1 abiertas
  stride?: number; // grados: piernas alternadas (caminar/correr)
  eyes?: number; // escala de ojos (1 normal, 1.6 enormes)
  panic?: boolean; // boca de pánico
  sad?: boolean; // boca temblorosa (traición)
  frown?: boolean; // cejas de traición / enojo
  dizzy?: boolean; // ojos en espiral
  sweat?: number; // 0..1 gotas de sudor saltando
  shake?: number; // la cabeza dice que no (grados)
};

type Look = { skin: string; skinShade: string; tee: string; teeShade: string; bottom: string; shoe: string; shoeSole: string; sock: string; hair: string };

const MARIO: Look = { skin: '#F0C4A2', skinShade: '#D79E7C', tee: C.navyTee, teeShade: '#0F2C48', bottom: '#727B83', shoe: C.lime, shoeSole: '#F5F4F0', sock: '#F5F4F0', hair: '#111214' };
const DANI: Look = { skin: '#E9B994', skinShade: '#CC9670', tee: '#E9EEF1', teeShade: '#C5D0D6', bottom: C.petrol, shoe: '#F5F4F0', shoeSole: '#B8C4CB', sock: '#F5F4F0', hair: '#4A2E1C' };

function PropShape({ kind, side }: { kind: Prop; side: 1 | -1 }) {
  if (kind === 'pointer')
    return (
      <g>
        <rect x={-6} y={0} width={12} height={300} rx={6} fill="#C99A5B" stroke={OL} strokeWidth={4} />
        <circle cx={0} cy={300} r={10} fill={C.lime} stroke={OL} strokeWidth={4} />
      </g>
    );
  if (kind === 'bottle' || kind === 'bottleOpen')
    return (
      <g transform="rotate(180) translate(0 -10)">
        <rect x={-20} y={-10} width={40} height={96} rx={12} fill="#7FD4E0" stroke={OL} strokeWidth={5} />
        <rect x={-20} y={30} width={40} height={22} fill={C.lime} stroke={OL} strokeWidth={4} />
        {kind === 'bottle' && <rect x={-12} y={-30} width={24} height={22} rx={5} fill={C.petrol} stroke={OL} strokeWidth={4} />}
      </g>
    );
  if (kind === 'card')
    return (
      <g transform={`scale(${side} 1) rotate(180) translate(-10 -20)`}>
        <rect x={-120} y={-150} width={240} height={150} rx={14} fill="#FFFFFF" stroke={OL} strokeWidth={6} />
        <text x={0} y={-92} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={44} fill={C.bg}>BIEN</text>
        <text x={0} y={-40} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={44} fill={C.petrol}>HECHO</text>
        <path d="M78 -140 l14 14 l26 -30" stroke={C.lime} strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>
    );
  return null;
}

function Arm({ x, y, a, side, look, prop, wrist }: {
  x: number; y: number; a: [number, number]; side: 1 | -1; look: Look; prop: Prop; wrist?: 'watch' | 'bracelet' | 'band';
}) {
  const L1 = 118;
  const L2 = 112;
  return (
    <g transform={`translate(${x} ${y}) scale(${side} 1) rotate(${a[0]})`}>
      <rect x={-20} y={-8} width={40} height={L1 + 10} rx={20} fill={look.skin} stroke={OL} strokeWidth={SW} />
      <g transform={`translate(0 ${L1}) rotate(${a[1]})`}>
        <rect x={-18} y={-10} width={36} height={L2 + 6} rx={18} fill={look.skin} stroke={OL} strokeWidth={SW} />
        {wrist === 'watch' && <rect x={-18} y={L2 - 30} width={36} height={16} rx={4} fill="#111" stroke={OL} strokeWidth={3} />}
        {wrist === 'bracelet' && (
          <g>
            <rect x={-18} y={L2 - 28} width={36} height={12} rx={6} fill={C.lime} stroke={OL} strokeWidth={3} />
            {[-11, -3, 5, 13].map((bx) => <circle key={bx} cx={bx} cy={L2 - 22} r={2.6} fill={OL} />)}
          </g>
        )}
        <g transform={`translate(0 ${L2})`}>
          {prop === 'pointer' && <PropShape kind={prop} side={side} />}
          {/* mano tipo mitón, sin dedos */}
          <ellipse cx={0} cy={15} rx={22} ry={23} fill={look.skin} stroke={OL} strokeWidth={SW} />
          {prop !== 'pointer' && prop !== 'none' && <PropShape kind={prop} side={side} />}
        </g>
      </g>
      <path d="M-24 -14 Q0 -30 24 -14 L24 52 Q0 60 -24 52 Z" fill={look.tee} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
    </g>
  );
}

function Eye({ cx, cy, s, look, wink, dizzy, t }: { cx: number; cy: number; s: number; look: [number, number]; wink: boolean; dizzy: boolean; t: number }) {
  if (wink) return <path d={`M${cx - 14} ${cy + 2} Q${cx} ${cy - 8} ${cx + 14} ${cy + 2}`} stroke={OL} strokeWidth={5} fill="none" strokeLinecap="round" />;
  const rx = 13 * s, ry = 15 * s;
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" stroke={OL} strokeWidth={4} />
      {dizzy ? (
        <path transform={`rotate(${t * 720} ${cx} ${cy})`} d={`M${cx} ${cy} m-3 0 a3 3 0 1 1 6 0 a6 6 0 1 1 -12 0 a9 9 0 1 1 18 0`} stroke={OL} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <circle cx={cx + look[0] * 5 * s} cy={cy + 2 + look[1] * 5 * s} r={7 * Math.min(1.25, s)} fill={OL} />
          <circle cx={cx + look[0] * 5 * s + 2.5} cy={cy - 1 + look[1] * 5 * s} r={2.4} fill="#fff" />
        </g>
      )}
    </g>
  );
}

function Face({ p, shade, brows, browW, t, dani }: { p: Pose; shade: string; brows: string; browW: number; t: number; dani: boolean }) {
  const look = p.look ?? [0, 0];
  const brow = (p.brow ?? 0) * 10;
  const m = p.mouth ?? 0;
  const s = p.eyes ?? 1;
  const ey = 244 - (s - 1) * 6;
  const fr = p.frown ? 1 : 0;
  return (
    <g>
      {/* cejas: con "frown" se inclinan hacia adentro (cara de traición) */}
      <path d={`M${138 - (s - 1) * 6} ${222 - brow - (s - 1) * 16 - fr * 6} Q152 ${213 - brow - (s - 1) * 16} ${166 + (s - 1) * 4} ${220 - brow - (s - 1) * 16 + fr * 10}`} stroke={brows} strokeWidth={browW} fill="none" strokeLinecap="round" />
      <path d={`M${194 - (s - 1) * 4} ${220 - brow - (s - 1) * 16 + fr * 10 - (p.wink ? 4 : 0)} Q208 ${213 - brow - (s - 1) * 16} ${222 + (s - 1) * 6} ${222 - brow - (s - 1) * 16 - fr * 6}`} stroke={brows} strokeWidth={browW} fill="none" strokeLinecap="round" />
      <Eye cx={152 - (s - 1) * 4} cy={ey} s={s} look={look} wink={false} dizzy={!!p.dizzy} t={t} />
      <Eye cx={208 + (s - 1) * 4} cy={ey} s={s} look={look} wink={!!p.wink} dizzy={!!p.dizzy} t={t + 0.2} />
      <path d={dani ? 'M180 258 Q194 276 176 278' : 'M182 252 Q190 270 178 273'} stroke={shade} strokeWidth={5} fill="none" strokeLinecap="round" />
      {p.panic ? (
        <g>
          <ellipse cx={180} cy={300} rx={24 + m * 4} ry={20 + m * 6} fill="#5A1E1E" stroke={OL} strokeWidth={4.5} />
          <path d="M162 288 Q180 282 198 288" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      ) : p.sad ? (
        <path d={`M154 298 Q160 ${290 + Math.sin(t * 40) * 3} 167 296 Q174 ${290 - Math.sin(t * 40) * 3} 180 296 Q187 ${290 + Math.sin(t * 40) * 3} 194 296 Q200 290 206 298`} stroke={OL} strokeWidth={5} fill="none" strokeLinecap="round" />
      ) : p.grin ? (
        <g>
          <path d={`M146 285 Q180 ${322 + m * 8} 214 285 Z`} fill="#5A1E1E" stroke={OL} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M150 287 Q180 296 210 287 L208 292 Q180 300 152 292 Z" fill="#fff" />
        </g>
      ) : m > 0.05 ? (
        <g>
          <ellipse cx={180} cy={291} rx={17 - m * 3} ry={5 + m * 12} fill="#5A1E1E" stroke={OL} strokeWidth={4.5} />
          <path d={`M${166 + m * 2} ${284 - m * 2} Q180 ${281 - m * 4} ${194 - m * 2} ${284 - m * 2}`} stroke="#fff" strokeWidth={4} fill="none" />
        </g>
      ) : (
        <path d="M156 286 Q180 304 204 286" stroke={OL} strokeWidth={5} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
}

/** gotas de sudor que saltan de la cabeza */
function Sweat({ k, t }: { k: number; t: number }) {
  if (k <= 0.01) return null;
  return (
    <g opacity={Math.min(1, k * 2)}>
      {[0, 1, 2].map((i) => {
        const ph = (t * 2.2 + i / 3) % 1;
        const side = i === 1 ? -1 : 1;
        const x = 180 + side * (96 + ph * 50) + (i === 2 ? 10 : 0);
        const y = 170 + (i === 2 ? 30 : 0) - Math.sin(ph * Math.PI) * 60 + ph * 50;
        return <path key={i} d={`M${x} ${y - 18} Q${x + 12} ${y} ${x} ${y + 8} Q${x - 12} ${y} ${x} ${y - 18} Z`} fill="#8FD8F0" stroke={OL} strokeWidth={3.5} opacity={1 - ph * 0.6} />;
      })}
    </g>
  );
}

export function Person({ kind, x, y, s = 1, p, flip = false, t = 0, backpack = false, hat = false, sx = 1, sy = 1, rot = 0, children }: {
  kind: 'coach' | 'dani'; x: number; y: number; s?: number; p: Pose; flip?: boolean; t?: number; backpack?: boolean; hat?: boolean;
  sx?: number; sy?: number; rot?: number; children?: React.ReactNode;
}) {
  const isCoach = kind === 'coach';
  const L = isCoach ? MARIO : DANI;
  const bob = p.bob ?? 0;
  const legs = p.legs ?? 0;
  const stride = p.stride ?? 0;
  const headS = isCoach ? 1 : 1.1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${(flip ? -s : s) * sx} ${s * sy}) translate(-180 -900)`}>
      <ellipse cx={180} cy={898} rx={120} ry={16} fill="#000" opacity={0.35} />
      <g transform={`translate(0 ${-bob})`}>
        {backpack && (
          <g>
            <rect x={70} y={380} width={220} height={230} rx={40} fill="#0B4F55" stroke={OL} strokeWidth={SW} />
            <path d="M92 430 H268" stroke={C.lime} strokeWidth={8} />
          </g>
        )}
        {[[148, -1], [212, 1]].map(([lx, d], i) => (
          <g key={lx} transform={`rotate(${d * legs * 10 + (i === 0 ? stride : -stride)} ${lx} 640)`}>
            <rect x={lx - 20} y={640} width={40} height={214} rx={16} fill={L.skin} stroke={OL} strokeWidth={SW} />
            <rect x={lx - 20} y={834} width={40} height={26} rx={6} fill={L.sock} stroke={OL} strokeWidth={4} />
            <path d={`M${lx - 26 + d * 6} 900 Q${lx - 30 + d * 6} 860 ${lx + d * 6} 856 Q${lx + 34 + d * 6} 858 ${lx + 34 + d * 6} 900 Z`} fill={L.shoe} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M${lx - 26 + d * 6} 893 H${lx + 34 + d * 6}`} stroke={L.shoeSole} strokeWidth={6} />
          </g>
        ))}
        <g transform={`rotate(${p.lean ?? 0} 180 640)`}>
          <path d="M112 560 L248 560 L258 700 L188 706 L180 650 L172 706 L102 700 Z" fill={L.bottom} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M100 346 Q180 324 260 346 L264 574 Q180 590 96 574 Z" fill={L.tee} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M108 520 Q180 540 256 520 L262 574 Q180 590 98 574 Z" fill={L.teeShade} opacity={0.7} />
          {isCoach ? (
            <image href={staticFile('logo_sevenlab_blanco.png')} x={126} y={396} width={108} height={66} />
          ) : (
            <g>
              {/* número de principiante en la camiseta */}
              <circle cx={180} cy={444} r={34} fill={C.lime} stroke={OL} strokeWidth={5} />
              <text x={180} y={461} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={46} fill={C.bg}>1</text>
            </g>
          )}
          {backpack && (
            <g>
              <path d="M118 352 Q112 450 122 560" stroke="#0B4F55" strokeWidth={18} fill="none" strokeLinecap="round" />
              <path d="M242 352 Q248 450 238 560" stroke="#0B4F55" strokeWidth={18} fill="none" strokeLinecap="round" />
            </g>
          )}
          <rect x={160} y={300} width={40} height={50} rx={10} fill={L.skin} stroke={OL} strokeWidth={SW} />
          <path d="M156 342 Q180 360 204 342" stroke={OL} strokeWidth={SW} fill={L.tee} />
          <Arm x={106} y={366} a={p.la} side={1} look={L} prop={p.lp ?? 'none'} wrist={isCoach ? 'bracelet' : undefined} />
          <Arm x={254} y={366} a={p.ra} side={-1} look={L} prop={p.rp ?? 'none'} wrist={isCoach ? 'watch' : undefined} />
          {/* cabeza */}
          <g transform={`rotate(${(p.tilt ?? 0) + (p.shake ?? 0)} 180 310) translate(180 320) scale(${headS}) translate(-180 -320)`}>
            <ellipse cx={104} cy={252} rx={15} ry={20} fill={L.skin} stroke={OL} strokeWidth={SW} />
            <ellipse cx={256} cy={252} rx={15} ry={20} fill={L.skin} stroke={OL} strokeWidth={SW} />
            <ellipse cx={180} cy={232} rx={78} ry={90} fill={L.skin} stroke={OL} strokeWidth={SW} />
            {isCoach && (
              <path d="M106 252 Q112 318 180 322 Q248 318 254 252 Q240 306 180 308 Q120 306 106 252 Z M150 279 Q180 270 210 279 Q206 284 180 280 Q154 284 150 279 Z" fill="#2A2A2E" opacity={0.16} />
            )}
            {!isCoach && (
              // cachetes
              <g opacity={0.35}>
                <ellipse cx={126} cy={276} rx={14} ry={9} fill="#E07A6A" />
                <ellipse cx={234} cy={276} rx={14} ry={9} fill="#E07A6A" />
              </g>
            )}
            <Face p={p} shade={L.skinShade} brows={isCoach ? '#111214' : L.hair} browW={isCoach ? 8 : 7} t={t} dani={!isCoach} />
            {isCoach ? (
              <g>
                <path d="M104 204 L110 252 L122 212 Z M256 204 L250 252 L238 212 Z" fill="#111214" />
                <path d="M100 200 Q100 116 180 112 Q260 116 260 200 Z" fill="#17191C" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
                <path d="M130 140 Q180 120 230 140" stroke="#2C3036" strokeWidth={8} fill="none" strokeLinecap="round" />
                <path d="M92 198 Q180 176 268 198 Q274 214 258 216 Q180 198 102 216 Q86 214 92 198 Z" fill="#202328" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
              </g>
            ) : hat ? (
              <PRHat />
            ) : (
              // pelo desordenado en picos
              <path d="M100 226 Q86 190 104 176 Q86 150 116 140 Q110 108 146 116 Q154 84 184 104 Q208 80 226 112 Q262 104 254 140 Q282 152 262 176 Q276 196 260 226 Q252 184 224 176 Q210 190 186 178 Q166 196 140 182 Q112 190 100 226 Z" fill={L.hair} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
            )}
          </g>
          {!isCoach && <Sweat k={p.sweat ?? 0} t={t} />}
        </g>
      </g>
      {children}
    </g>
  );
}

/** sombrero con banderita para el chiste de "PR" (diseño propio) */
function PRHat() {
  return (
    <g>
      <path d="M70 196 Q180 170 290 196 Q296 212 280 214 Q180 196 80 214 Q64 212 70 196 Z" fill="#F3E3B5" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M112 196 Q112 120 180 116 Q248 120 248 196 Z" fill="#F3E3B5" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M114 178 Q180 166 246 178 L246 192 Q180 180 114 192 Z" fill="#D7263D" stroke={OL} strokeWidth={4} />
      {/* banderita de Puerto Rico en un palito */}
      <g transform="translate(236 120) rotate(14)">
        <rect x={-3} y={-110} width={6} height={112} fill="#8B6B4A" stroke={OL} strokeWidth={3} />
        <g transform="translate(3 -110)">
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={0} y={i * 12} width={96} height={12} fill={i % 2 ? '#FFFFFF' : '#D7263D'} />)}
          <path d="M0 0 L52 30 L0 60 Z" fill="#2B5DB8" />
          <path d="M16 24 l4 8 h8 l-6 5 l2 8 l-8 -5 l-8 5 l2 -8 l-6 -5 h8 Z" fill="#fff" />
          <rect x={0} y={0} width={96} height={60} fill="none" stroke={OL} strokeWidth={3} />
        </g>
      </g>
    </g>
  );
}
