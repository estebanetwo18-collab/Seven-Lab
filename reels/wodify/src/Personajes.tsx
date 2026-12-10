import React from 'react';
import { C } from './kit';

/* Personajes originales en ilustración plana 2D.
   Coordenadas locales: 360 × 900, los pies apoyan en y = 900, centro x = 180. */

const OL = '#071624';
const SW = 6;

export type Hand = 'fist' | 'open' | 'thumb' | 'point';
export type Pose = {
  la: [number, number]; // brazo izquierdo (de quien mira): [hombro, codo] en grados, 0 = colgando, + = hacia afuera/arriba
  ra: [number, number];
  lh?: Hand;
  rh?: Hand;
  tilt?: number; // cabeza
  look?: [number, number];
  brow?: number; // 0..1 cejas arriba
  mouth?: number; // 0..1 boca abierta (hablando)
  grin?: boolean; // sonrisa grande con dientes
  wink?: boolean;
  bob?: number; // rebote vertical en px
  lean?: number; // inclinación del cuerpo en grados
  legs?: number; // 0..1 piernas abiertas (salto/celebración)
};

type Look = {
  skin: string; skinShade: string; tee: string; teeShade: string; bottom: string; shoe: string; shoeSole: string; sock: string;
};

const MARIO: Look = { skin: '#F0C4A2', skinShade: '#D79E7C', tee: C.navyTee, teeShade: '#0F2C48', bottom: '#727B83', shoe: C.lime, shoeSole: '#F5F4F0', sock: '#F5F4F0' };
const ATLETA: Look = { skin: '#E6B08A', skinShade: '#C98F69', tee: '#E6ECEF', teeShade: '#C5D0D6', bottom: C.petrol, shoe: '#F5F4F0', shoeSole: '#B8C4CB', sock: '#F5F4F0' };

function HandShape({ kind, skin }: { kind: Hand; skin: string; shade: string }) {
  // manos tipo mitón, sin dedos. +y sigue la dirección del antebrazo
  const big = kind === 'open';
  return (
    <g>
      <ellipse cx={0} cy={big ? 20 : 15} rx={big ? 24 : 22} ry={big ? 28 : 23} fill={skin} stroke={OL} strokeWidth={SW} />
    </g>
  );
}

function Arm({ x, y, a, side, look, hand, wrist }: {
  x: number; y: number; a: [number, number]; side: 1 | -1; look: Look; hand: Hand; wrist?: 'watch' | 'bracelet' | 'band';
}) {
  const L1 = 118;
  const L2 = 112;
  return (
    <g transform={`translate(${x} ${y}) scale(${side} 1) rotate(${a[0]})`}>
      {/* brazo */}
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
        {wrist === 'band' && <rect x={-18} y={L2 - 26} width={36} height={12} rx={5} fill={C.lime} stroke={OL} strokeWidth={3} />}
        <g transform={`translate(0 ${L2})`}>
          <HandShape kind={hand} skin={look.skin} shade={look.skinShade} />
        </g>
      </g>
      {/* manga */}
      <path d="M-24 -14 Q0 -30 24 -14 L24 52 Q0 60 -24 52 Z" fill={look.tee} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
    </g>
  );
}

function Face({ p, skin, shade, isCoach }: { p: Pose; skin: string; shade: string; isCoach: boolean }) {
  const [lx, ly] = p.look ?? [0, 0];
  const brow = (p.brow ?? 0) * 8;
  const m = p.mouth ?? 0;
  const eye = (cx: number, wink: boolean) =>
    wink ? (
      <path d={`M${cx - 14} 246 Q${cx} 236 ${cx + 14} 246`} stroke={OL} strokeWidth={5} fill="none" strokeLinecap="round" />
    ) : (
      <g>
        <ellipse cx={cx} cy={244} rx={13} ry={15} fill="#fff" stroke={OL} strokeWidth={4} />
        <circle cx={cx + lx * 5} cy={246 + ly * 5} r={7} fill={OL} />
        <circle cx={cx + lx * 5 + 2.5} cy={243 + ly * 5} r={2.2} fill="#fff" />
      </g>
    );
  return (
    <g>
      {/* cejas */}
      <path d={`M138 ${222 - brow} Q152 ${213 - brow} 166 ${220 - brow}`} stroke={isCoach ? "#111214" : "#3A2417"} strokeWidth={isCoach ? 8 : 6} fill="none" strokeLinecap="round" />
      <path d={`M194 ${220 - brow - (p.wink ? 4 : 0)} Q208 ${213 - brow - (p.wink ? 4 : 0)} 222 ${222 - brow}`} stroke={isCoach ? "#111214" : "#3A2417"} strokeWidth={isCoach ? 8 : 6} fill="none" strokeLinecap="round" />
      {eye(152, false)}
      {eye(208, !!p.wink)}
      {/* nariz */}
      <path d="M182 252 Q190 270 178 273" stroke={shade} strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* boca */}
      {p.grin ? (
        <g>
          <path d={`M148 285 Q180 ${318 + m * 8} 212 285 Z`} fill="#5A1E1E" stroke={OL} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M152 287 Q180 296 208 287 L206 292 Q180 300 154 292 Z" fill="#fff" />
        </g>
      ) : m > 0.05 ? (
        <g>
          <ellipse cx={180} cy={291} rx={17 - m * 3} ry={5 + m * 11} fill="#5A1E1E" stroke={OL} strokeWidth={4.5} />
          <path d={`M${166 + m * 2} ${284 - m * 2} Q180 ${281 - m * 4} ${194 - m * 2} ${284 - m * 2}`} stroke="#fff" strokeWidth={4} fill="none" />
        </g>
      ) : (
        <path d="M156 286 Q180 304 204 286" stroke={OL} strokeWidth={5} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
}

export function Person({ kind, x, y, s = 1, p, flip = false }: { kind: 'coach' | 'atleta'; x: number; y: number; s?: number; p: Pose; flip?: boolean }) {
  const isCoach = kind === 'coach';
  const L = isCoach ? MARIO : ATLETA;
  const bob = p.bob ?? 0;
  const legs = p.legs ?? 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(-180 -900)`}>
      {/* sombra */}
      <ellipse cx={180} cy={898} rx={120} ry={16} fill="#000" opacity={0.35} />
      <g transform={`translate(0 ${-bob})`}>
        {/* piernas */}
        {[[148, -1], [212, 1]].map(([lx, d]) => (
          <g key={lx} transform={`rotate(${d * legs * 10} ${lx} 640)`}>
            <rect x={lx - 20} y={640} width={40} height={214} rx={16} fill={isCoach ? L.skin : L.bottom} stroke={OL} strokeWidth={SW} />
            <rect x={lx - 20} y={834} width={40} height={26} rx={6} fill={L.sock} stroke={OL} strokeWidth={4} />
            <path d={`M${lx - 26 + d * 6} 900 Q${lx - 30 + d * 6} 860 ${lx + d * 6} 856 Q${lx + 34 + d * 6} 858 ${lx + 34 + d * 6} 900 Z`} fill={L.shoe} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M${lx - 26 + d * 6} 893 H${lx + 34 + d * 6}`} stroke={L.shoeSole} strokeWidth={6} />
          </g>
        ))}
        <g transform={`rotate(${p.lean ?? 0} 180 640)`}>
          {/* short (coach) / cintura (atleta) */}
          {isCoach ? (
            <path d="M112 560 L248 560 L258 700 L188 706 L180 650 L172 706 L102 700 Z" fill={L.bottom} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          ) : (
            <path d="M118 560 L242 560 L240 660 L120 660 Z" fill={L.bottom} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          )}
          {/* torso */}
          <path d="M100 346 Q180 324 260 346 L264 574 Q180 590 96 574 Z" fill={L.tee} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M108 520 Q180 540 256 520 L262 574 Q180 590 98 574 Z" fill={L.teeShade} opacity={0.7} />
          {isCoach ? (
            <g>
              {/* logo SevenLab: cinta en S + "even / lab" */}
              <g transform="translate(118 384)">
                {[0, 11].map((dy) => (
                  <path key={dy} d={`M42 ${2 + dy} C42 ${12 + dy} 8 ${8 + dy} 8 ${20 + dy} C8 ${32 + dy} 40 ${28 + dy} 40 ${40 + dy} C40 ${52 + dy} 6 ${48 + dy} 4 ${60 + dy}`}
                    stroke={dy ? C.lime : '#9FD3C9'} strokeWidth={5.5} fill="none" strokeLinecap="round" />
                ))}
                <text x={48} y={38} fontFamily="Montserrat" fontWeight={800} fontSize={30} fill={C.lime} letterSpacing={-0.5}>even</text>
                <text x={48} y={68} fontFamily="Montserrat" fontWeight={800} fontSize={30} fill={C.off} letterSpacing={-0.5}>lab</text>
              </g>
            </g>
          ) : (
            <path d="M126 470 L234 470" stroke={C.lime} strokeWidth={8} strokeLinecap="round" opacity={0.9} />
          )}
          {/* cuello */}
          <rect x={160} y={300} width={40} height={50} rx={10} fill={L.skin} stroke={OL} strokeWidth={SW} />
          <path d="M156 342 Q180 360 204 342" stroke={OL} strokeWidth={SW} fill={L.tee} />
          {/* brazos */}
          <Arm x={106} y={366} a={p.la} side={1} look={L} hand={p.lh ?? 'fist'} wrist={isCoach ? 'bracelet' : 'band'} />
          <Arm x={254} y={366} a={p.ra} side={-1} look={L} hand={p.rh ?? 'fist'} wrist={isCoach ? 'watch' : undefined} />
          {/* cabeza */}
          <g transform={`rotate(${p.tilt ?? 0} 180 310)`}>
            {!isCoach && (
              // cola de caballo
              <path d={`M236 170 Q${300 + Math.sin(bob * 0.4) * 6} 190 ${290 + Math.sin(bob * 0.4) * 10} 300 Q262 250 238 220 Z`} fill="#3A2417" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
            )}
            <ellipse cx={104} cy={252} rx={15} ry={20} fill={L.skin} stroke={OL} strokeWidth={SW} />
            <ellipse cx={256} cy={252} rx={15} ry={20} fill={L.skin} stroke={OL} strokeWidth={SW} />
            <ellipse cx={180} cy={232} rx={78} ry={90} fill={L.skin} stroke={OL} strokeWidth={SW} />
            {isCoach && (
              // barba de pocos días
              <path d="M106 252 Q112 318 180 322 Q248 318 254 252 Q240 306 180 308 Q120 306 106 252 Z M150 279 Q180 270 210 279 Q206 284 180 280 Q154 284 150 279 Z" fill="#2A2A2E" opacity={0.16} />
            )}
            <Face p={p} skin={L.skin} shade={L.skinShade} isCoach={isCoach} />
            {isCoach ? (
              <g>
                {/* patillas */}
                <path d="M104 204 L110 252 L122 212 Z M256 204 L250 252 L238 212 Z" fill="#111214" />
                {/* gorra negra */}
                <path d="M100 200 Q100 116 180 112 Q260 116 260 200 Z" fill="#17191C" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
                <path d="M130 140 Q180 120 230 140" stroke="#2C3036" strokeWidth={8} fill="none" strokeLinecap="round" />
                <path d="M92 198 Q180 176 268 198 Q274 214 258 216 Q180 198 102 216 Q86 214 92 198 Z" fill="#202328" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
                <circle cx={180} cy={160} r={17} fill={C.lime} stroke={OL} strokeWidth={4} />
                <text x={180} y={168} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={22} fill={C.bg}>S</text>
              </g>
            ) : (
              <g>
                {/* pelo con raya al lado */}
                <path d="M102 222 Q96 132 180 128 Q266 132 258 222 Q246 172 206 164 Q170 186 118 186 Q108 200 102 222 Z" fill="#3A2417" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
}

/** Mano grande que toca la pantalla (del atleta). Punta del dedo en (x, y). */
export function TapHand({ x, y, press = 0 }: { x: number; y: number; press?: number }) {
  const sk = ATLETA.skin;
  return (
    <g transform={`translate(${x} ${y}) scale(${1 - press * 0.06}) rotate(-18)`}>
      <rect x={-20} y={-6} width={40} height={110} rx={20} fill={sk} stroke={OL} strokeWidth={6} />
      <rect x={-44} y={70} width={100} height={110} rx={40} fill={sk} stroke={OL} strokeWidth={6} />
      <rect x={-52} y={96} width={30} height={64} rx={15} fill={sk} stroke={OL} strokeWidth={6} transform="rotate(-25 -37 128)" />
      <path d="M-10 84 Q0 92 12 84" stroke={ATLETA.skinShade} strokeWidth={5} fill="none" strokeLinecap="round" />
      <rect x={-40} y={176} width={92} height={160} fill="#E6ECEF" stroke={OL} strokeWidth={6} />
    </g>
  );
}
