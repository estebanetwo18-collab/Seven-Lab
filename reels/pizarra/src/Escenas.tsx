import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BODY, C, CHALK, EV, H, SC, TITLE, W, bounce, clamp, easeInOut, easeOut, kf, lerp, prog, talk } from './kit';
import { OL, Person, Pose } from './Personajes';
import { Atom, Balanza, BoardContent, Chalk, Clock, popStyle } from './Pizarra';

export const FY = 1330;
const S = 0.68;
const DX = 300;
const CX = 800;
const BEAT = 60 / 115;
const groove = (t: number, amp = 5) => amp * Math.abs(Math.sin((Math.PI * t) / BEAT));

function Stage({ children }: { children: React.ReactNode }) {
  return <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>;
}
/** visible dentro de [a, b) con un fundido corto */
function Sc({ t, a, b, children }: { t: number; a: number; b: number; children: React.ReactNode }) {
  if (t < a || t >= b) return null;
  const o = a === 0 ? 1 : clamp((t - a) / 0.12);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
}
/** título de escena: palabra clave en lima + línea blanca */
function Head({ t, at, big, small, out }: { t: number; at: number; big: string; small?: string; out?: number }) {
  if (t < at || (out !== undefined && t >= out)) return null;
  const k = bounce(t, at, 0.45);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 120, textAlign: 'center', transform: `scale(${0.5 + 0.5 * k})`, opacity: clamp(k * 2), transformOrigin: '50% 0%' }}>
      <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 104, lineHeight: 1, color: C.lime, letterSpacing: -2, textShadow: '0 7px 0 rgba(0,0,0,.3)' }}>{big}</div>
      {small && <div style={{ marginTop: 14, fontFamily: TITLE, fontWeight: 800, fontSize: 50, lineHeight: 1.05, color: C.off, textShadow: '0 5px 0 rgba(0,0,0,.3)' }}>{small}</div>}
    </div>
  );
}
const coach = (t: number, extra: Partial<Pose> = {}): Pose => ({ la: [12 + Math.sin(t * 2) * 3, 8], ra: [12 + Math.sin(t * 2 + 1) * 3, 8], bob: groove(t, 4), mouth: talk(t, 'coach'), ...extra });
const dani = (t: number, extra: Partial<Pose> = {}): Pose => ({ la: [10 + Math.sin(t * 2.4) * 3, 10], ra: [10 + Math.sin(t * 2.4 + 1) * 3, 10], bob: groove(t + 0.2, 3), mouth: talk(t, 'dani'), eyes: 1.25, brow: 0.5, look: [0.4, -0.3], ...extra });
/** ángulo de brazo izquierdo (de quien mira) para apuntar desde (sx,sy) hacia (tx,ty) */
const aim = (sx: number, sy: number, tx: number, ty: number) => (Math.atan2(-(tx - sx), ty - sy) * 180) / Math.PI;
const shoulderL = (x: number) => [x + (106 - 180) * S, FY + (366 - 900) * S] as const;

function Bubble({ x, y, text, t, at, size = 64, col = C.off }: { x: number; y: number; text: string; t: number; at: number; size?: number; col?: string }) {
  if (t < at) return null;
  return (
    <div style={{ position: 'absolute', left: x - 200, top: y, width: 400, display: 'flex', justifyContent: 'center', ...popStyle(t, at) }}>
      <div style={{ background: '#fff', border: `6px solid ${OL}`, borderRadius: 40, padding: '10px 30px', fontFamily: TITLE, fontWeight: 900, fontSize: size, color: col === C.off ? C.bg : col, boxShadow: '0 8px 0 rgba(0,0,0,.25)' }}>{text}</div>
    </div>
  );
}
function Stars({ x, y, t }: { x: number; y: number; t: number }) {
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const a = t * 5 + (i * Math.PI * 2) / 3;
        const px = x + Math.cos(a) * 80, py = y + Math.sin(a) * 24;
        return <path key={i} transform={`translate(${px} ${py}) scale(1.4)`} d="M0 -14 L4 -4 L14 -4 L6 2 L9 12 L0 6 L-9 12 L-6 2 L-14 -4 L-4 -4 Z" fill={C.lime} stroke={OL} strokeWidth={3} />;
      })}
    </g>
  );
}
function Speed({ x, y, t, dir = 1 }: { x: number; y: number; t: number; dir?: number }) {
  return (
    <g opacity={0.7}>
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={x - dir * (160 + ((t * 900 + i * 60) % 80))} y1={y - 250 + i * 90} x2={x - dir * (60 + ((t * 900 + i * 60) % 80))} y2={y - 250 + i * 90} stroke={C.off} strokeWidth={8} strokeLinecap="round" />
      ))}
    </g>
  );
}

// ---------------------------------------------------------------- 1 · intro
export function Escena1({ t }: { t: number }) {
  const q = prog(t, 3.1, 0.6); // las siglas se vuelven física cuántica
  const spin = easeOut(prog(t, EV.fisica, 1.0)) * 720;
  const ck = easeOut(prog(t, 0, 0.45));
  return (
    <Sc t={t} a={0} b={SC[1]}>
      <BoardContent t={t} a={0} b={SC[1]}>
        <div style={{ opacity: 1 - q }}>
          <Chalk t={t} at={0.1} x={200} y={40} size={110}>WOD</Chalk>
          <Chalk t={t} at={0.3} x={640} y={50} size={100}>AMRAP</Chalk>
          <Chalk t={t} at={0.5} x={240} y={200} size={100}>EMOM</Chalk>
          <Chalk t={t} at={0.7} x={700} y={210} size={110}>RX</Chalk>
          <Chalk t={t} at={0.9} x={460} y={340} size={80}>FOR TIME</Chalk>
        </div>
        {q > 0 && (
          <div style={{ opacity: q }}>
            <Atom x={150} y={140} r={90} t={t} k={q} />
            <Atom x={790} y={330} r={70} t={-t * 1.3} k={q} />
            {[['E = mc²', 470, 60, 0], ['ψ(x,t) = ∑ ħω', 430, 190, 1], ['∫ e^iπ dx', 250, 330, 2], ['Δx·Δp ≥ ħ/2', 640, 420, 3]].map(([s, x, y, i]) => (
              <div key={i as number} style={{ position: 'absolute', left: (x as number) - 250, top: (y as number) + Math.sin(t * 3 + (i as number)) * 14, width: 500, textAlign: 'center', fontFamily: CHALK, fontSize: 62, color: C.off, transform: `rotate(${Math.sin(t * 2 + (i as number)) * 6}deg)`, filter: 'url(#tiza)' }}>{s}</div>
            ))}
          </div>
        )}
      </BoardContent>
      <Head t={t} at={0.15} big="LA PIZARRA," small="EXPLICADA (PARA DANI)" />
      <Stage>
        <Person kind="coach" t={t} x={lerp(1250, 930, ck)} y={FY} s={S} p={coach(t, { lean: -12, tilt: -10, grin: t > 3 && t < 7, look: [-0.7, 0] })} />
        <Person kind="dani" t={t} x={DX + 40} y={FY} s={S} p={dani(t, { tilt: spin, dizzy: t > EV.fisica + 0.9, eyes: t > 3 ? 1.55 : 1.25, panic: t > EV.fisica && talk(t, 'dani') === 0, sweat: t > 3 ? 1 : 0.2, look: [0.2, -1], brow: 1 })}>
          {t > EV.fisica + 0.9 && <Stars x={180} y={110} t={t} />}
        </Person>
      </Stage>
    </Sc>
  );
}

// ---------------------------------------------------------------- 2 · partes de la clase
const BLOCKS: [string, number, number][] = [['CALENTAMIENTO', 20, 20], ['TÉCNICA / FUERZA', 462, 20], ['WOD', 20, 200], ['CIERRE', 462, 200]];
export function Escena2({ t }: { t: number }) {
  const lits = [EV.calent, EV.tecnica, EV.wod1, EV.cierre1];
  const cur = lits.filter((x) => t >= x).length - 1;
  const target = cur >= 0 ? [84 + BLOCKS[cur][1] + 215, 394 + BLOCKS[cur][2] + 85] : [500, 500];
  const [sx, sy] = shoulderL(CX);
  const pointA = aim(sx, sy, target[0], target[1]);
  // Dani se va y lo jalan de vuelta
  const leave = easeInOut(prog(t, EV.mevoy, 1.8));
  const back = bounce(t, EV.venga + 0.25, 0.5);
  const dx = t < EV.venga + 0.25 ? lerp(DX, -170, leave) : lerp(-170, DX, back);
  const walking = t > EV.mevoy && t < EV.mevoy + 1.8;
  const pulled = t > EV.venga + 0.2 && t < EV.venga + 1.0;
  const coachP = t > EV.nonono && t < EV.venga + 1.2
    ? coach(t, { la: [92, -8], lp: 'pointer', shake: t < EV.venga ? Math.sin(t * 16) * 8 : 0, brow: 1 })
    : coach(t, { la: t > EV.calent - 0.3 ? [pointA, 0] : [20, 10], lp: 'pointer' });
  return (
    <Sc t={t} a={SC[1]} b={SC[2]}>
      <BoardContent t={t} a={SC[1]} b={SC[2]}>
        {BLOCKS.map(([name, x, y], i) => {
          if (t < EV.partes + i * 0.15) return null;
          const on = t >= lits[i];
          return (
            <div key={name} style={{ position: 'absolute', left: x, top: y, width: 430, height: 170, borderRadius: 22, border: `6px solid ${on ? C.lime : 'rgba(245,244,240,.55)'}`,
              boxShadow: on && i === cur ? `0 0 30px ${C.lime}` : 'none', ...popStyle(t, EV.partes + i * 0.15) }}>
              <div style={{ position: 'absolute', left: 16, top: 10, fontFamily: TITLE, fontWeight: 900, fontSize: 40, color: on ? C.lime : C.off }}>{i + 1}</div>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: CHALK, fontSize: name.length > 10 ? 44 : 70, color: on ? C.lime : C.off,
                textShadow: on ? `0 0 16px ${C.lime}` : 'none' }}>{name}</div>
            </div>
          );
        })}
      </BoardContent>
      <Head t={t} at={SC[1] + 0.1} big="ASÍ ES" small="UNA CLASE" />
      <Stage>
        <Person kind="coach" t={t} x={CX} y={FY} s={S} p={coachP} />
        <Person kind="dani" t={t} x={dx} y={FY} s={S} flip={walking} backpack={t > EV.diay} p={dani(t, {
          stride: walking ? Math.sin(t * 14) * 22 : 0, bob: walking ? Math.abs(Math.sin(t * 14)) * 14 : groove(t, 3),
          grin: t > EV.diay && t < EV.nonono && talk(t, 'dani') === 0, look: walking ? [0.8, 0] : [0.5, -0.3],
          lean: pulled ? -18 : walking ? 6 : 0, panic: pulled, eyes: pulled ? 1.6 : 1.25, sweat: pulled ? 1 : 0, la: pulled ? [150, 20] : [10, 10], ra: pulled ? [150, 20] : [10, 10],
        })} />
        {pulled && <Speed x={dx} y={FY - 200} t={t} dir={1} />}
      </Stage>
    </Sc>
  );
}

// ---------------------------------------------------------------- 3 · WOD
function Cone({ x, y, label, t, at, col }: { x: number; y: number; label: string; t: number; at: number; col: string }) {
  if (t < at) return null;
  return (
    <div style={{ position: 'absolute', left: x - 90, top: y, width: 180, textAlign: 'center', ...popStyle(t, at) }}>
      <svg width={180} height={190} style={{ filter: 'url(#tiza)' }}>
        <circle cx={90} cy={62} r={54} fill={col} opacity={0.9} />
        <path d="M40 92 L90 186 L140 92 Z" fill="none" stroke={C.off} strokeWidth={7} strokeLinejoin="round" />
        <path d="M58 118 L118 118 M70 144 L108 144" stroke={C.off} strokeWidth={4} />
      </svg>
      <div style={{ fontFamily: CHALK, fontSize: 38, color: C.off, marginTop: -6 }}>{label}</div>
    </div>
  );
}
export function Escena3({ t }: { t: number }) {
  const ex = prog(t, EV.entreno - 0.2, 0.3);
  return (
    <Sc t={t} a={SC[2]} b={SC[3]}>
      <BoardContent t={t} a={SC[2]} b={SC[3]}>
        <div style={{ opacity: 1 - ex }}>
          <Chalk t={t} at={SC[2] + 0.2} lit={EV.wod3} x={456} y={60} size={230}>WOD</Chalk>
        </div>
        {[['W', 'orkout', 0], ['O', 'f the', 1], ['D', 'ay', 2]].map(([a, b, i]) => (
          <Chalk key={a as string} t={t} at={EV.entreno + (i as number) * 0.22} x={40} y={30 + (i as number) * 115} size={100} align="left" w={480}>
            <span style={{ color: C.lime, textShadow: `0 0 16px ${C.lime}` }}>{a}</span>{b}
          </Chalk>
        ))}
        <Cone x={590} y={150} label="AMRAP" t={t} at={EV.sabores + 0.1} col="#F2A1B5" />
        <Cone x={730} y={110} label="EMOM" t={t} at={EV.sabores + 0.35} col={C.lime} />
        <Cone x={865} y={150} label="FOR TIME" t={t} at={EV.sabores + 0.6} col="#8FD8F0" />
      </BoardContent>
      <Head t={t} at={EV.entreno} big="WOD =" small="EL ENTRENO DEL DÍA" />
      <Stage>
        <Person kind="coach" t={t} x={CX} y={FY} s={S} p={coach(t, { grin: t > EV.sabores && talk(t, 'coach') === 0, la: t > EV.wod3 - 0.2 && t < EV.sabores ? [140, 0] : [14, 8], lp: 'pointer', look: [-0.6, 0] })} />
        <Person kind="dani" t={t} x={DX} y={FY} s={S} p={dani(t, { eyes: t > EV.wod2 - 0.1 && t < EV.wod2 + 1.3 ? 1.7 : 1.25, brow: 1, tilt: t < EV.wod3 ? -8 : 0, look: [0.3, -1], la: [40, 130] })} />
      </Stage>
      {t < EV.wod3 && <Bubble x={DX + 150} y={600} text="¿GUOD?" t={t} at={EV.wod2 - 0.05} />}
    </Sc>
  );
}

// ---------------------------------------------------------------- 4 · AMRAP
export function Escena4({ t }: { t: number }) {
  const secs = Math.max(0, 720 - Math.max(0, t - EV.rondas) * 78);
  const clock = `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
  const fall = easeOut(prog(t, EV.cuatro + 0.75, 0.3));
  const counts: [number, string, number, number][] = [[EV.una, '1', DX - 130, 640], [EV.dos, '2', DX + 130, 640], [EV.tres, '3', DX - 130, 1180], [EV.cuatro, '¿4?', DX + 130, 1180]];
  const p = dani(t, {
    la: t > EV.una ? [160, 10] : [10, 10], ra: t > EV.dos ? [160, 10] : [10, 10],
    stride: t > EV.tres ? -14 : 0, legs: t > EV.cuatro ? 1 : 0, lean: t > EV.cuatro ? Math.sin(t * 18) * 8 : 0,
    eyes: t > EV.tres ? 1.6 : 1.3, sweat: t > EV.tres ? 1 : 0, dizzy: fall > 0.9, panic: t > EV.cuatro && fall < 0.9,
  });
  return (
    <Sc t={t} a={SC[3]} b={SC[4]}>
      <BoardContent t={t} a={SC[3]} b={SC[4]}>
        <Chalk t={t} at={SC[3] + 0.05} lit={EV.amrap} x={40} y={10} size={130} align="left" w={600}>AMRAP</Chalk>
        <Chalk t={t} at={EV.amrap + 0.5} x={40} y={160} size={40} align="left" w={600} dur={0.6}>As Many Rounds As Possible</Chalk>
        <Chalk t={t} at={EV.rondas - 0.3} lit={EV.rondas} x={690} y={200} size={140} w={420}>{clock}</Chalk>
        <Chalk t={t} at={EV.rondas - 0.3} x={690} y={140} size={40} w={420}>⏱ tiempo fijo</Chalk>
      </BoardContent>
      <Head t={t} at={EV.amrap} big="AMRAP" small="TODAS LAS RONDAS QUE PODÁS" />
      <Stage>
        <Person kind="coach" t={t} x={CX + 20} y={FY} s={S} p={coach(t, { grin: t > EV.ay - 0.2, la: t < EV.una ? [130, 0] : [20, -70], lp: t < EV.una ? 'pointer' : 'none', look: [-0.6, 0] })} />
        <Person kind="dani" t={t} x={DX + fall * 60} y={FY - fall * 40} s={S} rot={fall * -86} p={p}>
          {fall > 0.9 && <Stars x={180} y={90} t={t} />}
        </Person>
      </Stage>
      {counts.map(([at, n, x, y]) => t < EV.ay && <Bubble key={n} x={x} y={y - 120} text={n} t={t} at={at} size={56} />)}
    </Sc>
  );
}

// ---------------------------------------------------------------- 5 · EMOM
export function Escena5({ t }: { t: number }) {
  const BIP = 45.3;
  const k = t < EV.arranca ? 0 : clamp((t - EV.arranca) / (BIP - EV.arranca));
  const burpee = t > EV.arranca && t < 43.2;
  const down = burpee ? Math.abs(Math.sin((t - EV.arranca) * 5)) : 0;
  const drink = easeInOut(prog(t, 44.6, 0.6));
  const betray = t >= BIP;
  const p = dani(t, {
    bob: burpee ? -down * 70 : groove(t, 3),
    la: burpee ? [lerp(160, 20, down), 10] : t > 43.6 ? [lerp(40, 112, drink), lerp(60, 140, drink)] : [10, 10],
    ra: burpee ? [lerp(160, 20, down), 10] : [10, 10],
    lp: t > 43.6 ? (t > 44.35 ? 'bottleOpen' : 'bottle') : 'none',
    sweat: t > 42 ? 1 : 0, eyes: betray ? 1.7 : 1.25, frown: betray, sad: betray && talk(t, 'dani') === 0,
    look: betray ? [0.9, -0.5] : [0.3, -0.2], brow: betray ? 0 : 0.5, grin: t > 43.2 && t < BIP && drink < 0.6,
  });
  return (
    <Sc t={t} a={SC[4]} b={SC[5]}>
      <BoardContent t={t} a={SC[4]} b={SC[5]}>
        <Chalk t={t} at={SC[4] + 0.05} lit={EV.emom} x={40} y={10} size={130} align="left" w={600}>EMOM</Chalk>
        <Chalk t={t} at={EV.emom + 0.5} x={40} y={160} size={40} align="left" w={600} dur={0.6}>Every Minute On the Minute</Chalk>
        <Chalk t={t} at={EV.arranca} x={40} y={240} size={56} align="left" w={600}>tarea: 10 burpees</Chalk>
        <Chalk t={t} at={43.3} x={40} y={320} size={56} align="left" w={600} color={C.lime}>descanso ✓</Chalk>
        <Clock x={710} y={200} r={150} k={k} flash={betray && t < BIP + 0.9 ? 1 : 0} />
        {betray && <div style={{ position: 'absolute', left: 560, top: 380, width: 300, textAlign: 'center', fontFamily: TITLE, fontWeight: 900, fontSize: 70, color: '#FF5A4F', ...popStyle(t, BIP) }}>¡BIP!</div>}
      </BoardContent>
      <Head t={t} at={EV.emom} big="EMOM" small="CADA MINUTO, UNA TAREA" />
      <Stage>
        <Person kind="coach" t={t} x={CX} y={FY} s={S} p={coach(t, { grin: betray && talk(t, 'coach') === 0, la: betray ? [60, 120] : [14, 8], ra: betray ? [60, 120] : [14, 8] })} />
        <Person kind="dani" t={t} x={DX} y={FY} s={S} p={p} />
        {t > 44.35 && t < 45 && <circle cx={DX - 100} cy={FY - 600 - (t - 44.35) * 500} r={16} fill={C.petrol} stroke={OL} strokeWidth={4} />}
      </Stage>
    </Sc>
  );
}

// ---------------------------------------------------------------- 6 · FOR TIME
export function Escena6({ t }: { t: number }) {
  const run = t > EV.fortime + 0.4 && t < EV.pero;
  const stopK = easeOut(prog(t, EV.pero, 0.2));
  const xRun = DX + 60 + Math.sin((t - EV.fortime) * 3.2) * 230;
  const dirv = Math.cos((t - EV.fortime) * 3.2) >= 0 ? 1 : -1;
  const dx = t < EV.fortime + 0.4 ? DX : run ? xRun : lerp(xRun, DX, stopK);
  const card = t > EV.pero + 0.55;
  const items = ['50 saltos', '30 sentadillas', '20 burpees'];
  return (
    <Sc t={t} a={SC[5]} b={SC[6]}>
      <BoardContent t={t} a={SC[5]} b={SC[6]}>
        <Chalk t={t} at={SC[5] + 0.05} lit={EV.fortime} x={40} y={10} size={120} align="left" w={700}>FOR TIME</Chalk>
        {items.map((s, i) => (
          <Chalk key={s} t={t} at={EV.fortime + 0.6 + i * 0.25} x={40} y={150 + i * 70} size={52} align="left" w={500}>
            {s} {t > EV.fortime + 1.4 + i * 0.6 && <span style={{ color: '#FF9F6B' }}>½</span>}
          </Chalk>
        ))}
        <Chalk t={t} at={EV.pero + 0.5} lit={EV.pero + 0.68} x={720} y={170} size={92} w={420}>BIEN<br />HECHO ✓</Chalk>
      </BoardContent>
      <Head t={t} at={EV.fortime} big="FOR TIME" small="RÁPIDO, PERO BIEN HECHO" />
      <Stage>
        <Person kind="coach" t={t} x={lerp(CX + 40, 720, stopK)} y={FY} s={S}
          p={coach(t, { la: t > EV.pero - 0.1 ? [92, -4] : [14, 8], lp: 'pointer', ra: card ? [168, 12] : [14, 8], rp: card ? 'card' : 'none', brow: t > EV.pero ? 1 : 0, look: [-0.8, 0] })} />
        {run && <Speed x={dx} y={FY - 200} t={t} dir={dirv} />}
        {run && <Person kind="dani" t={t} x={dx - dirv * 70} y={FY} s={S} flip={dirv < 0} p={dani(t, { stride: Math.sin(t * 30) * 26 })} sx={1} />}
        <Person kind="dani" t={t} x={dx} y={FY} s={S} flip={run && dirv < 0} p={dani(t, {
          stride: run ? Math.sin(t * 30) * 30 : 0, bob: run ? Math.abs(Math.sin(t * 30)) * 20 : groove(t, 3), lean: run ? dirv * 14 : t < EV.pero + 0.5 ? -16 * (1 - prog(t, EV.pero + 0.2, 0.3)) : 0,
          eyes: t > EV.pero && t < EV.pero + 0.8 ? 1.7 : 1.3, panic: t > EV.pero && t < EV.pero + 0.6, sweat: run ? 1 : 0, grin: t > EV.bien2 + 0.5,
          la: run ? [40 + Math.sin(t * 30) * 30, 60] : [10, 10], ra: run ? [40 - Math.sin(t * 30) * 30, 60] : [10, 10], look: [0.7, 0],
        })} />
      </Stage>
    </Sc>
  );
}

// ---------------------------------------------------------------- 7 · RX / SCALED
function Bar({ x, y, r, label, t, shake = 0 }: { x: number; y: number; r: number; label: string; t: number; shake?: number }) {
  const sh = Math.sin(t * 60) * shake;
  return (
    <g transform={`translate(${x} ${y + sh}) rotate(${sh * 0.4})`}>
      <rect x={-300} y={-8} width={600} height={16} rx={8} fill="#B9C3C8" stroke={OL} strokeWidth={4} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 220} 0)`}>
          <rect x={-r * 0.32} y={-r} width={r * 0.64} height={r * 2} rx={12} fill={label === 'RX' ? '#D7263D' : C.lime} stroke={OL} strokeWidth={5} />
          <text x={0} y={10} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={r > 60 ? 30 : 18} fill={label === 'RX' ? '#fff' : C.bg} transform="rotate(-90)">{label}</text>
        </g>
      ))}
    </g>
  );
}
export function Escena7({ t }: { t: number }) {
  const scaled = t >= EV.scaled - 0.3;
  const lift = scaled ? easeOut(prog(t, EV.levanta, 0.35)) : prog(t, 57.0, 1.6) * 0.75;
  const flat = !scaled && t >= EV.splat ? 1 : 0;
  const recover = bounce(t, 60.6, 0.4);
  const squash = flat ? 1 - recover : 0;
  const sy = lerp(1, 0.28, squash), sx = lerp(1, 1.5, squash);
  const a = lift * 168;
  const handY = 366 + 245 * Math.cos((a * Math.PI) / 180);
  const barY = squash > 0.5 ? FY - 70 : FY + (handY - 900) * S - groove(t, 3) * S;
  const p = dani(t, {
    la: [a, 0], ra: [a, 0], eyes: scaled ? 1.25 : 1.6, sweat: scaled ? 0 : 1, panic: !scaled && lift > 0.4 && !flat, grin: scaled && t > EV.levanta,
    bob: scaled && t > EV.levanta ? groove(t, 10) : 0, look: [0, -0.6], legs: lift > 0.3 && !scaled ? 0.6 : 0,
  });
  const tilt = t < EV.escalar ? -22 : lerp(-22, 0, bounce(t, EV.escalar, 0.6));
  return (
    <Sc t={t} a={SC[6]} b={SC[7]}>
      <BoardContent t={t} a={SC[6]} b={SC[7]}>
        <Chalk t={t} at={SC[6] + 0.05} lit={EV.rx} x={40} y={10} size={120} align="left" w={500}>RX</Chalk>
        <Chalk t={t} at={EV.rx + 0.6} x={40} y={140} size={44} align="left" w={500} dur={0.6}>= como está escrito</Chalk>
        <Chalk t={t} at={EV.scaled - 0.2} lit={EV.scaled} x={40} y={210} size={110} align="left" w={500}>SCALED</Chalk>
        <Chalk t={t} at={EV.scaled + 0.8} x={40} y={340} size={44} align="left" w={500} dur={0.6}>= a tu nivel</Chalk>
        <Balanza x={700} y={70} tilt={tilt} t={t} lit={t > EV.escalar} />
      </BoardContent>
      <Head t={t} at={EV.rx} out={EV.scaled} big="RX" small="= COMO ESTÁ ESCRITO" />
      <Head t={t} at={EV.scaled} big="SCALED" small="= A TU NIVEL" />
      <Stage>
        <Person kind="coach" t={t} x={CX + 30} y={FY} s={S} p={coach(t, { grin: (t > EV.splat && t < 61) || t > EV.levanta, la: t > EV.splat && t < 61 ? [150, 150] : [14, 8], look: [-0.7, 0.2] })} />
        <Person kind="dani" t={t} x={DX + 40} y={FY} s={S} sx={sx} sy={sy} p={{ ...p, mouth: talk(t, 'dani') }} />
        {lift > 0 || squash > 0 ? (
          <Bar x={DX + 40} y={barY} r={scaled ? 46 : 92} label={scaled ? 'SCALED' : 'RX'} t={t} shake={!scaled && !flat && lift > 0.2 ? 6 : 0} />
        ) : (
          <Bar x={DX + 40} y={FY - 92} r={92} label="RX" t={t} />
        )}
      </Stage>
      {scaled && t < EV.scaled + 0.4 && <div style={{ position: 'absolute', left: DX - 200, top: 980, width: 480, height: 300, borderRadius: 200, background: 'rgba(245,244,240,.5)', filter: 'blur(20px)', opacity: 1 - prog(t, EV.scaled - 0.3, 0.7) }} />}
    </Sc>
  );
}

// ---------------------------------------------------------------- 8 · glosario
const TERMS: [string, string, number, number][] = [['REP', '1 repetición', 0, 0], ['SET', 'grupo de reps', 0, 0], ['PR', 'Personal Record', 0, 0], ['BOX', '¡el gym!', 0, 0]];
export function Escena8({ t }: { t: number }) {
  const at = [EV.rep, EV.set, EV.pr, EV.box];
  const defAt = [EV.rep + 0.5, EV.set + 0.5, EV.personal, EV.box2];
  const cur = at.filter((x) => t >= x).length - 1;
  const hat = t > EV.puerto - 0.3 && t < 76.0;
  const inBox = t > EV.box - 0.1 && t < 81.0;
  const boxPop = bounce(t, EV.caja + 0.15, 0.4);
  const squat = (t > EV.rep + 0.3 && t < EV.rep + 0.9) ? Math.sin(prog(t, EV.rep + 0.3, 0.6) * Math.PI) : (t > EV.set + 0.3 && t < EV.set + 1.5) ? Math.abs(Math.sin(prog(t, EV.set + 0.3, 1.2) * Math.PI * 3)) : 0;
  const wide = t > EV.box2 - 0.2 && t < 81.6;
  return (
    <Sc t={t} a={SC[7]} b={SC[8]}>
      <BoardContent t={t} a={SC[7]} b={SC[8]}>
        {TERMS.map(([term, def], i) => {
          if (t < at[i]) return null;
          const on = i === cur;
          return (
            <div key={term} style={{ position: 'absolute', left: 10 + i * 226, top: 20, width: 210, height: 330, borderRadius: 20, border: `6px solid ${on ? C.lime : 'rgba(245,244,240,.5)'}`, boxShadow: on ? `0 0 26px ${C.lime}` : 'none', ...popStyle(t, at[i]) }}>
              <div style={{ marginTop: 40, textAlign: 'center', fontFamily: CHALK, fontSize: 84, color: on ? C.lime : C.off, textShadow: on ? `0 0 14px ${C.lime}` : 'none' }}>{term}</div>
              <div style={{ marginTop: 24, textAlign: 'center', fontFamily: CHALK, fontSize: 34, lineHeight: 1.1, color: C.off, padding: '0 12px', opacity: t >= defAt[i] ? 1 : 0 }}>{t >= defAt[i] ? def : ''}</div>
              {i === 2 && t >= EV.puerto && t < defAt[2] && <div style={{ marginTop: -10, textAlign: 'center', fontFamily: CHALK, fontSize: 40, color: '#FF9F6B' }}>¿Puerto Rico?</div>}
            </div>
          );
        })}
      </BoardContent>
      <Head t={t} at={SC[7] + 0.1} big="GLOSARIO" small="RÁPIDO" />
      {wide && <AbsoluteFill style={{ boxShadow: `inset 0 0 ${120 * Math.sin(prog(t, EV.box2 - 0.2, 1.6) * Math.PI)}px ${C.lime}` }} />}
      <Stage>
        <Person kind="coach" t={t} x={CX} y={FY} s={S} p={coach(t, {
          shake: t > EV.personal - 0.2 && t < EV.personal + 1.2 ? Math.sin(t * 16) * 12 : 0, la: wide ? [125, 10] : [14, 8], ra: wide ? [125, 10] : [14, 8], brow: wide ? 1 : 0, grin: wide && talk(t, 'coach') === 0,
        })} />
        <Person kind="dani" t={t} x={DX} y={FY + (inBox ? 40 - boxPop * 40 : 0)} s={S} hat={hat} p={dani(t, {
          bob: -squat * 80, la: squat > 0 ? [80, 10] : hat ? [150, 20] : [10, 10], ra: squat > 0 ? [80, 10] : hat ? [150, 20] : [10, 10],
          grin: hat && talk(t, 'dani') === 0, eyes: inBox ? 1.5 : 1.25, look: inBox ? [0.6, -0.4] : [0.4, -0.3],
        })} />
        {inBox && (
          <g transform={`translate(${DX} ${FY})`}>
            <path d="M-140 -330 L140 -330 L140 0 L-140 0 Z" fill="#C8975E" stroke={OL} strokeWidth={6} />
            <path d="M-140 -330 L-190 -280 M140 -330 L190 -280" stroke={OL} strokeWidth={6} />
            <path d="M-140 -330 L-196 -282 L-150 -270 Z M140 -330 L196 -282 L150 -270 Z" fill="#B78450" stroke={OL} strokeWidth={5} />
            <path d="M-40 -200 L40 -200" stroke="#8A5F33" strokeWidth={8} strokeLinecap="round" />
            <text x={0} y={-120} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={44} fill="#8A5F33">FRÁGIL</text>
          </g>
        )}
      </Stage>
    </Sc>
  );
}

// ---------------------------------------------------------------- 9 · final + cierre
const ALL = ['WOD', 'AMRAP', 'EMOM', 'FOR TIME', 'RX', 'SCALED', 'REP', 'SET', 'PR', 'BOX'];
export function Escena9({ t }: { t: number }) {
  const five = t > EV.choca - 0.35;
  const hit = bounce(t, EV.choca, 0.3);
  const dx = lerp(DX, 430, easeOut(prog(t, EV.choca - 0.5, 0.3)));
  const cx = lerp(CX, 660, easeOut(prog(t, EV.choca - 0.5, 0.3)));
  return (
    <Sc t={t} a={SC[8]} b={SC[10]}>
      <BoardContent t={t} a={SC[8]} b={SC[10] + 1}>
        {ALL.map((w, i) => (
          <Chalk key={w} t={t} at={SC[8] + 0.05 + i * 0.05} lit={EV.ah + 0.8} x={30 + (i % 3) * 300} y={20 + Math.floor(i / 3) * 88} size={50} align="left" w={300} dur={0.2}>✓ {w}</Chalk>
        ))}
      </BoardContent>
      <Head t={t} at={SC[8] + 0.1} big="GUARDALO" small="ANTES DE TU PRIMERA CLASE" />
      <Stage>
        <Person kind="coach" t={t} x={cx} y={FY} s={S} p={coach(t, { la: five ? [158, 10] : [14, 8], grin: true, look: [-0.7, -0.2] })} />
        <Person kind="dani" t={t} x={dx} y={FY} s={S} p={dani(t, { ra: five ? [158, 10] : [10, 10], grin: talk(t, 'dani') === 0, eyes: 1.5, brow: 1, bob: groove(t, 8) })}>
          {t > EV.ah && (
            <g transform={`translate(180 40) scale(${bounce(t, EV.ah, 0.4)})`}>
              <circle cx={0} cy={0} r={42} fill={C.lime} stroke={OL} strokeWidth={6} />
              <rect x={-18} y={36} width={36} height={26} rx={4} fill="#B9C3C8" stroke={OL} strokeWidth={5} />
              {[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1={0} y1={-60} x2={0} y2={-80} stroke={C.lime} strokeWidth={8} strokeLinecap="round" transform={`rotate(${a})`} />)}
            </g>
          )}
        </Person>
        {t > EV.choca && t < EV.choca + 0.6 && (
          <g transform={`translate(545 ${FY - 560}) scale(${hit})`} opacity={1 - prog(t, EV.choca + 0.25, 0.35)}>
            {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={0} y1={-50} x2={0} y2={-120} stroke={C.lime} strokeWidth={12} strokeLinecap="round" transform={`rotate(${i * 36})`} />)}
          </g>
        )}
      </Stage>
    </Sc>
  );
}

export function Cierre({ t }: { t: number }) {
  if (t < EV.cierre) return null;
  const r = easeInOut(prog(t, EV.cierre, 0.45)) * 1400;
  return (
    <AbsoluteFill style={{ clipPath: `circle(${r}px at 540px 900px)`, background: `radial-gradient(ellipse at 50% 40%, #13385A 0%, ${C.bg} 70%)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', ...popStyle(t, EV.cierre + 0.2) }}>
        <Img src={staticFile('logo_sevenlab_blanco.png')} style={{ width: 760 }} />
      </div>
      <div style={{ position: 'absolute', left: 40, right: 40, top: 1000, textAlign: 'center', fontFamily: TITLE, fontWeight: 800, fontSize: 46, color: C.off, ...popStyle(t, EV.cierre + 0.4) }}>
        AGENDÁ TU CLASE DE PRUEBA
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1090, display: 'flex', justifyContent: 'center', ...popStyle(t, EV.cierre + 0.55) }}>
        <div style={{ background: C.lime, color: C.bg, borderRadius: 60, padding: '20px 56px', fontFamily: TITLE, fontWeight: 900, fontSize: 60 }}>WhatsApp en bio</div>
      </div>
    </AbsoluteFill>
  );
}
