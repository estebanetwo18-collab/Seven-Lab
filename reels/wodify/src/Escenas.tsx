import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { BODY, C, EV, H, StepTitle, TITLE, Title, W, bounce, clamp, easeInOut, easeOut, kf, lerp, prog, sceneVis, talk } from './kit';
import { Person, Pose, TapHand } from './Personajes';
import { AppHeader, Card, Check, Chip, Confetti, ICON, IconBadge, Phone, Star } from './Ui';

const FLOOR_Y = 1325;
const BEAT = 60 / 123; // la música va a 123 BPM

function Stage({ children }: { children: React.ReactNode }) {
  return <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>;
}

/** rebote al ritmo (Mario es vacilón) */
const groove = (t: number, amp = 6) => amp * Math.abs(Math.sin((Math.PI * t) / BEAT));
const coachIdle = (t: number): Pose => ({ la: [12 + Math.sin(t * 2) * 3, 8], ra: [12 + Math.sin(t * 2 + 1) * 3, 8], bob: groove(t, 4), mouth: talk(t), look: [0, 0] });

function Wrap({ t, a, b, children }: { t: number; a: number; b: number; children: React.ReactNode }) {
  if (t < a - 0.01 || t > b + 0.01) return null;
  const v = sceneVis(t, a, b);
  return <AbsoluteFill style={{ opacity: v, transform: `translateY(${(1 - v) * 30}px)` }}>{children}</AbsoluteFill>;
}

// ---------------------------------------------------------------- 1 · 0–5 s
export function Escena1({ t }: { t: number }) {
  const ph = bounce(t, 0.35, 0.55);
  const wave = Math.sin(t * 9) * 22;
  const thumb = clamp((t - 2.85) / 0.25);
  const p: Pose = {
    la: t < 2.6 ? [118, 50 + wave] : [lerp(118, 14, clamp((t - 2.6) / 0.3)), lerp(50, 8, clamp((t - 2.6) / 0.3))],
    ra: [lerp(14, 32, thumb), lerp(8, 150, thumb)],
    lh: 'open', rh: 'fist',
    bob: groove(t, 6), mouth: talk(t), wink: t > 3.0 && t < 3.6, brow: t > 2.9 && t < 3.8 ? 1 : 0.2,
    tilt: Math.sin(t * 3) * 3 + (t > 3 && t < 3.8 ? 6 : 0), look: [0.6, 0],
  };
  const sw = (t * 12) % 60; // cronómetro corriendo
  return (
    <Wrap t={t} a={0} b={5}>
      <Title t={t} at={0.05} segs={[[{ t: 'WODIFY EN' }], [{ t: '1 MINUTO', c: C.lime }]]} y={280} size={96} />
      <Phone x={600} y={560} w={420} h={760} k={ph} screen={C.bg}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
          <div style={{ width: 150, height: 150, borderRadius: 40, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITLE, fontWeight: 900, fontSize: 96, color: C.bg, transform: `scale(${bounce(t, 0.7, 0.5)})` }}>W</div>
          <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 44, color: C.off, letterSpacing: 2, opacity: clamp((t - 0.9) / 0.3) }}>WODIFY</div>
          <svg width={170} height={170} viewBox="0 0 100 100" style={{ opacity: clamp((t - 1.1) / 0.3) }}>
            <circle cx="50" cy="55" r="38" fill="none" stroke={C.petrol} strokeWidth={8} />
            <circle cx="50" cy="55" r="38" fill="none" stroke={C.lime} strokeWidth={8} pathLength={60} strokeDasharray={`${sw} 60`} transform="rotate(-90 50 55)" />
            <rect x="44" y="6" width="12" height="9" rx="3" fill={C.lime} />
            <line x1="50" y1="55" x2={50 + 28 * Math.sin((sw / 60) * Math.PI * 2)} y2={55 - 28 * Math.cos((sw / 60) * Math.PI * 2)} stroke={C.off} strokeWidth={6} strokeLinecap="round" />
          </svg>
        </div>
      </Phone>
      <Stage>
        <Person kind="coach" x={300} y={FLOOR_Y} s={0.92} p={p} />
      </Stage>
      <Chip t={t} at={0.6} x={300} y={548} size={28}>Coach Mario</Chip>
    </Wrap>
  );
}

// ---------------------------------------------------------------- 2 · 5–14 s
export function Escena2({ t }: { t: number }) {
  const ph = bounce(t, 5.15, 0.55);
  const items = [
    { k: 'clases', name: 'CLASES', icon: ICON.cal, sub: 'Horarios y reservas' },
    { k: 'resultados', name: 'RESULTADOS', icon: ICON.chart, sub: 'Tus tiempos y marcas' },
    { k: 'membresia', name: 'MEMBRESÍA', icon: ICON.card, sub: 'Tu plan y pagos' },
  ];
  const point = clamp((t - 7.4) / 0.3);
  const p: Pose = { ...coachIdle(t), ra: [lerp(12, 78, point), lerp(8, 30, point)], rh: 'fist', look: [1, -0.3], brow: 0.3 };
  return (
    <Wrap t={t} a={5} b={14}>
      <Title t={t} at={5.05} segs={[[{ t: 'LA APP DE' }], [{ t: 'SEVENLAB', c: C.lime }]]} y={280} size={92} />
      <Phone x={410} y={520} w={600} h={800} k={ph}>
        <AppHeader title="WODIFY" />
        <div style={{ padding: '30px 26px', display: 'flex', flexDirection: 'column', gap: 24 }}>
          {items.map((it) => {
            const at = EV[it.k] - 0.12;
            const hi = clamp(1 - Math.abs(t - EV[it.k] - 0.4) / 0.8);
            return (
              <Card key={it.k} t={t} at={at} hi={hi}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                  <IconBadge>{it.icon}</IconBadge>
                  <div>
                    <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 36, color: C.bg }}>{it.name}</div>
                    <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 24, color: C.muted }}>{it.sub}</div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </Phone>
      <Stage>
        <Person kind="coach" x={210} y={FLOOR_Y} s={0.72} p={p} />
      </Stage>
    </Wrap>
  );
}

// ---------------------------------------------------------------- 3 · 14–28 s
export function Escena3({ t }: { t: number }) {
  const ph = bounce(t, 14.15, 0.55);
  const PX = 380, PY = 470, PW = 640, PH = 880;
  const days = [['LUN', 8], ['MAR', 9], ['MIÉ', 10], ['JUE', 11], ['VIE', 12], ['SÁB', 13]];
  const hours = ['6:00 a. m.', '12:00 m. d.', '5:30 p. m.', '6:30 p. m.'];
  const dayOn = t >= EV.dia;
  const hourOn = t >= EV.hora;
  const done = t >= EV.listo;
  // posiciones (en coordenadas del video) de los toques
  const dayX = PX + 18 + 24 + 2 * 98 + 44, dayY = PY + 283;
  const hourX = PX + PW - 150, hourY = PY + 404 + 3 * 70 + 30;
  const btnX = PX + PW / 2, btnY = PY + PH - 98;
  const hx = kf(t, [[14.6, 1150], [EV.dia - 0.45, dayX], [EV.dia + 0.15, dayX], [EV.hora - 0.4, hourX], [EV.hora + 0.15, hourX], [EV.listo - 0.35, btnX], [EV.listo + 0.3, btnX], [EV.listo + 0.9, 1200]]);
  const hy = kf(t, [[14.6, 2100], [EV.dia - 0.45, dayY], [EV.dia + 0.15, dayY], [EV.hora - 0.4, hourY], [EV.hora + 0.15, hourY], [EV.listo - 0.35, btnY], [EV.listo + 0.3, btnY], [EV.listo + 0.9, 2200]]);
  const press = [EV.dia, EV.hora, EV.listo].reduce((m, e) => Math.max(m, 1 - Math.abs(t - e) / 0.12), 0);
  const cheer = t > EV.campo;
  const jump = cheer ? Math.max(0, Math.sin((t - EV.campo) * 7)) * 34 * (t < EV.campo + 2.4 ? 1 : 0) : 0;
  const p: Pose = cheer
    ? { la: [160, 10], ra: [160, 10], lh: 'open', rh: 'open', grin: true, bob: jump, legs: jump > 10 ? 1 : 0, look: [0, -1] }
    : { la: [14, 8], ra: [lerp(14, 30, clamp((t - 15) / 0.5)), lerp(8, 110, clamp((t - 15) / 0.5))], bob: Math.sin(t * 2) * 2, look: [1, -0.4], brow: t > EV.dia - 0.3 ? 0.6 : 0, grin: done };
  return (
    <Wrap t={t} a={14} b={28}>
      <StepTitle t={t} at={14.05} n={1} text={['RESERVÁ', 'TU CLASE']} y={280} />
      <Phone x={PX} y={PY} w={PW} h={PH} k={ph}>
        <AppHeader title="RESERVAR CLASE" />
        <div style={{ padding: '30px 24px 0' }}>
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 24, color: C.muted, marginBottom: 14 }}>1 · ESCOGÉ EL DÍA</div>
          <div style={{ display: 'flex', gap: 10 }}>
            {days.map(([d, n], i) => {
              const on = i === 2 && dayOn;
              return (
                <div key={i} style={{ width: 88, height: 100, borderRadius: 20, background: on ? C.lime : '#FFFFFF', border: `3px solid ${on ? C.bg : '#DDE3E7'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 1 + 0.08 * clamp(1 - (t - EV.dia) / 0.3) : 1})` }}>
                  <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 22, color: on ? C.bg : C.muted }}>{d}</div>
                  <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 40, color: C.bg }}>{n}</div>
                </div>
              );
            })}
          </div>
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 24, color: C.muted, margin: '30px 0 12px', opacity: dayOn ? 1 : 0.35 }}>2 · ESCOGÉ LA HORA</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {hours.map((h, i) => {
              const k = bounce(t, EV.dia + 0.1 + i * 0.07, 0.35);
              const on = i === 3 && hourOn;
              return (
                <div key={h} style={{ height: 60, borderRadius: 16, background: on ? C.lime : '#FFFFFF', border: `3px solid ${on ? C.bg : '#DDE3E7'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', opacity: clamp(k * 2), transform: `translateX(${(1 - k) * 60}px)` }}>
                  <span style={{ fontFamily: TITLE, fontWeight: 800, fontSize: 30, color: C.bg }}>{h}</span>
                  <span style={{ fontFamily: BODY, fontWeight: 600, fontSize: 22, color: on ? C.bg : C.muted }}>CrossFit</span>
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ position: 'absolute', left: 24, right: 24, bottom: 34, height: 92, borderRadius: 46, background: hourOn ? C.bg : '#C9D2D8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITLE, fontWeight: 900, fontSize: 36, color: hourOn ? C.lime : C.off, transform: `scale(${1 - 0.06 * clamp(1 - Math.abs(t - EV.listo) / 0.12)})` }}>RESERVAR</div>
        {/* confirmación */}
        {done && (
          <div style={{ position: 'absolute', inset: 0, background: `rgba(14,41,64,${0.92 * clamp((t - EV.listo) / 0.25)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
            <Check p={t - EV.listo} size={230} />
            <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 56, color: C.off, transform: `scale(${bounce(t, EV.listo + 0.25, 0.4)})` }}>¡LISTO!</div>
            <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 32, color: C.lime, opacity: clamp((t - EV.listo - 0.45) / 0.3) }}>Mié 10 · 6:30 p. m.</div>
            <div style={{ marginTop: 10, transform: `scale(${bounce(t, EV.campo, 0.45)})`, background: C.lime, color: C.bg, fontFamily: TITLE, fontWeight: 900, fontSize: 30, padding: '14px 28px', borderRadius: 40 }}>CAMPO RESERVADO</div>
          </div>
        )}
      </Phone>
      <Stage>
        <Person kind="atleta" x={175} y={FLOOR_Y} s={0.7} p={p} />
        {t < EV.listo + 1 && <TapHand x={hx} y={hy} press={press} />}
        {[EV.dia, EV.hora, EV.listo].map((e, i) => {
          const d = t - e;
          if (d < 0 || d > 0.5) return null;
          const x = [dayX, hourX, btnX][i], y = [dayY, hourY, btnY][i];
          return <circle key={i} cx={x} cy={y} r={20 + d * 140} fill="none" stroke={C.lime} strokeWidth={6} opacity={1 - d / 0.5} />;
        })}
      </Stage>
      <Confetti t={t} at={EV.campo} x={PX + PW / 2} y={PY + 260} n={30} />
    </Wrap>
  );
}

// ---------------------------------------------------------------- 4 · 28–40 s
export function Escena4({ t }: { t: number }) {
  const ph = bounce(t, 28.15, 0.55);
  const moves = [
    { n: '400 m', m: 'Correr', icon: ICON.run },
    { n: '15', m: 'Kettlebell swings', icon: ICON.kb },
    { n: '10', m: 'Burpees', icon: ICON.burpee },
  ];
  const nod = t > 31.8 && t < 33.4 ? Math.sin((t - 31.8) * 12) * 6 : 0;
  const pa: Pose = { la: [14, 8], ra: [14, 8], look: [-1, -0.2], tilt: nod, brow: 0.5, grin: t > 32, bob: Math.sin(t * 2) * 2 };
  const thumb = clamp((t - 33.6) / 0.3);
  const pc: Pose = { ...coachIdle(t), ra: [lerp(12, 34, thumb), lerp(8, 150, thumb)], wink: t > 34.2 && t < 34.7, grin: t > 33.8 };
  const capK = bounce(t, 32.6, 0.45);
  return (
    <Wrap t={t} a={28} b={40}>
      <StepTitle t={t} at={28.05} n={2} text={['MIRÁ EL', 'ENTRENAMIENTO']} y={280} />
      <Phone x={250} y={500} w={580} h={820} k={ph}>
        <AppHeader title="ENTRENO DEL DÍA" />
        <div style={{ padding: '26px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Card t={t} at={EV.entreno - 0.25}>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 24, color: C.muted }}>MIÉ 10 · 6:30 P. M.</div>
            <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 44, color: C.bg, marginTop: 4 }}>3 RONDAS</div>
            <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 26, color: C.petrol }}>Por tiempo</div>
          </Card>
          {moves.map((mv, i) => (
            <Card key={i} t={t} at={EV.entreno + 0.2 + i * 0.35} style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <IconBadge size={68}>{mv.icon}</IconBadge>
                <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 38, color: C.bg, minWidth: 98 }}>{mv.n}</div>
                <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 28, color: C.bg }}>{mv.m}</div>
              </div>
            </Card>
          ))}
          <div style={{ alignSelf: 'center', marginTop: 6, transform: `scale(${capK})`, background: C.bg, color: C.lime, fontFamily: TITLE, fontWeight: 900, fontSize: 28, padding: '12px 26px', borderRadius: 40, display: 'flex', gap: 12, alignItems: 'center' }}>
            <svg width={34} height={34} viewBox="0 0 48 48" fill="none" stroke={C.lime} strokeWidth={5} strokeLinecap="round">{ICON.clock}</svg>
            LÍMITE 15:00
          </div>
        </div>
      </Phone>
      <Stage>
        <Person kind="coach" x={130} y={FLOOR_Y} s={0.6} p={pc} />
        <Person kind="atleta" x={950} y={FLOOR_Y} s={0.6} p={pa} />
      </Stage>
    </Wrap>
  );
}

// ---------------------------------------------------------------- 5 · 40–52 s
export function Escena5({ t }: { t: number }) {
  const ph = bounce(t, 40.15, 0.55);
  const T0 = 40.5, T1 = EV.tiempo + 0.1;
  const secs = Math.round(easeOut(clamp((t - T0) / (T1 - T0))) * 512); // 08:32
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  const locked = t >= T1;
  const tabs = [['TIEMPO', EV.tiempo], ['RONDAS', EV.rondas], ['PESO', EV.peso]] as const;
  const active = t < EV.rondas ? 0 : t < EV.peso ? 1 : t < EV.peso + 0.7 ? 2 : 0;
  const rec = t >= EV.record;
  const jump = rec ? Math.max(0, Math.sin((t - EV.record) * 7)) * 36 * (t < EV.record + 2.8 ? 1 : 0) : 0;
  const pa: Pose = rec
    ? { la: [165, 10], ra: [165, 10], lh: 'open', rh: 'open', grin: true, bob: jump, legs: jump > 10 ? 1 : 0, look: [0, -1] }
    : { la: [14, 8], ra: [30, 110], look: [1, -0.2], brow: t > EV.rompio ? 1 : 0.2, bob: Math.sin(t * 2) * 2, mouth: t > EV.rompio ? 0.5 : 0 };
  return (
    <Wrap t={t} a={40} b={52}>
      <StepTitle t={t} at={40.05} n={3} text={['REGISTRÁ TU', 'RESULTADO']} y={280} />
      <Phone x={390} y={500} w={600} h={820} k={ph}>
        <AppHeader title="MI RESULTADO" />
        <div style={{ padding: '28px 26px', display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', gap: 10, background: '#E3E9ED', borderRadius: 22, padding: 8 }}>
            {tabs.map(([name], i) => (
              <div key={name} style={{ flex: 1, height: 64, borderRadius: 16, background: active === i && t > EV.tiempo - 0.1 ? C.bg : 'transparent', color: active === i && t > EV.tiempo - 0.1 ? C.lime : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TITLE, fontWeight: 900, fontSize: 26 }}>{name}</div>
            ))}
          </div>
          <Card t={t} at={40.4} style={{ textAlign: 'center', padding: '30px 20px' }}>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 26, color: C.muted }}>TIEMPO</div>
            <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 132, color: C.bg, letterSpacing: -2, lineHeight: 1.05, transform: `scale(${locked ? 1 + 0.08 * clamp(1 - (t - T1) / 0.3) : 1})`, fontVariantNumeric: 'tabular-nums' }}>{mm}:{ss}</div>
            <div style={{ height: 14, borderRadius: 7, background: '#E3E9ED', marginTop: 10, overflow: 'hidden' }}>
              <div style={{ width: `${clamp((t - T0) / (T1 - T0)) * 100}%`, height: '100%', background: C.lime }} />
            </div>
          </Card>
          <Card t={t} at={EV.rompio - 0.1} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 28, color: C.muted }}>Tu marca anterior</div>
            <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 36, color: C.muted, textDecoration: rec ? 'line-through' : 'none', textDecorationColor: '#E0483E', textDecorationThickness: 5 }}>09:05</div>
          </Card>
          <div style={{ alignSelf: 'center', transform: `scale(${bounce(t, EV.record + 0.15, 0.45)}) rotate(-4deg)`, background: C.lime, color: C.bg, fontFamily: TITLE, fontWeight: 900, fontSize: 46, padding: '14px 34px', borderRadius: 50, border: `5px solid ${C.bg}` }}>¡RÉCORD!</div>
        </div>
      </Phone>
      {rec && (
        <div style={{ position: 'absolute', left: 820, top: 440 }}>
          <Star p={t - EV.record} size={230} />
        </div>
      )}
      <Stage>
        <Person kind="atleta" x={190} y={FLOOR_Y} s={0.72} p={pa} />
      </Stage>
      <Confetti t={t} at={EV.record} x={690} y={760} n={34} spread={520} />
    </Wrap>
  );
}

// ---------------------------------------------------------------- 6 · 52–62 s
export function Escena6({ t }: { t: number }) {
  const ph = bounce(t, 52.15, 0.55);
  const nIn = easeOut(clamp((t - (EV.avisos - 0.35)) / 0.4));
  const W0 = EV.semanas - 0.2;
  const weeks = 8;
  const filled = clamp((t - W0) / 2.6) * weeks;
  const n = Math.min(weeks, Math.floor(filled + 0.0001));
  const pump = t > W0 + 2.7 ? clamp((t - W0 - 2.7) / 0.3) : 0;
  const pc: Pose = { ...coachIdle(t), la: [lerp(12, 150, pump), lerp(8, 40, pump) + (pump > 0.9 ? Math.sin(t * 16) * 10 : 0)], lh: 'fist', grin: pump > 0.5, look: [1, -0.2] };
  return (
    <Wrap t={t} a={52} b={62}>
      <StepTitle t={t} at={52.05} n={4} text={['AVISOS', 'Y RACHA']} y={280} />
      <Phone x={390} y={500} w={600} h={820} k={ph}>
        <AppHeader title="INICIO" />
        <div style={{ padding: '28px 26px', display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Card t={t} at={52.5}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <IconBadge size={64}>{ICON.flame}</IconBadge>
              <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 34, color: C.bg }}>RACHA SEMANAL</div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 22 }}>
              {Array.from({ length: weeks }).map((_, i) => {
                const on = i < n;
                const k = on ? bounce(t, W0 + ((i + 1) / weeks) * 2.6 - 0.32, 0.3) : 0;
                return (
                  <div key={i} style={{ flex: 1, height: 70, borderRadius: 14, background: on ? C.lime : '#E3E9ED', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 0.8 + 0.2 * k : 1})` }}>
                    {on && <svg width={30} height={30} viewBox="0 0 48 48" fill="none" stroke={C.bg} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"><path d="M10 25l9 9 19-20" /></svg>}
                  </div>
                );
              })}
            </div>
            <div style={{ height: 16, borderRadius: 8, background: '#E3E9ED', marginTop: 18, overflow: 'hidden' }}>
              <div style={{ width: `${(filled / weeks) * 100}%`, height: '100%', background: C.petrol }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 18 }}>
              <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 96, color: C.bg, lineHeight: 1 }}>{n}</div>
              <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: C.bg, lineHeight: 1.15 }}>semanas<br />sin fallar</div>
            </div>
          </Card>
        </div>
        {/* notificación del box */}
        <div style={{ position: 'absolute', left: 16, right: 16, top: lerp(-200, 12, nIn), background: C.bg, borderRadius: 26, padding: '20px 22px', display: 'flex', gap: 18, alignItems: 'center', boxShadow: '0 14px 30px rgba(0,0,0,.35)', border: `3px solid ${C.lime}`, opacity: clamp(nIn * 2) }}>
          <div style={{ transform: `rotate(${Math.sin((t - EV.avisos) * 18) * 14 * clamp(1 - (t - EV.avisos) / 1.2)}deg)` }}>
            <IconBadge size={70}>{ICON.bell}</IconBadge>
          </div>
          <div>
            <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 28, color: C.lime }}>SEVENLAB · AHORA</div>
            <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 28, color: C.off }}>Nuevo aviso del box</div>
          </div>
        </div>
      </Phone>
      <Stage>
        <Person kind="coach" x={200} y={FLOOR_Y} s={0.72} p={pc} />
      </Stage>
    </Wrap>
  );
}

// ---------------------------------------------------------------- 7 · 62–70 s
export function Escena7({ t }: { t: number }) {
  const up = clamp((t - 62.2) / 0.45);
  const hold = t < 63.6 ? 1 : 1 - clamp((t - 63.6) / 0.4);
  const r = easeInOut(up) * hold;
  const hit = t - 62.75;
  const pc: Pose = { ...coachIdle(t), ra: [lerp(12, 158, r), lerp(8, 4, r)], rh: 'open', grin: t > 62.7, wink: t > 64.2 && t < 64.7, look: [1, -0.3] };
  const pa: Pose = { la: [lerp(12, 158, r), lerp(8, 4, r)], ra: [14, 8], lh: 'open', grin: t > 62.7, look: [-1, -0.3], bob: hit > 0 && hit < 0.6 ? Math.sin(hit * 10) * 16 : Math.sin(t * 2) * 2 };
  return (
    <Wrap t={t} a={62} b={67}>
      <Title t={t} at={62.05} segs={[[{ t: '¿NO TENÉS' }], [{ t: 'TU USUARIO?', c: C.lime }]]} y={280} size={92} sub="Escribinos por WhatsApp" />
      <Stage>
        <Person kind="coach" x={400} y={FLOOR_Y} s={0.92} p={pc} />
        <Person kind="atleta" x={690} y={FLOOR_Y} s={0.86} p={pa} />
        {hit > 0 && hit < 0.7 && (
          <g transform="translate(545 690)">
            {Array.from({ length: 10 }).map((_, i) => {
              const a = (Math.PI * 2 * i) / 10;
              const r0 = 40 + hit * 160, r1 = r0 + 40 * (1 - hit / 0.7);
              return <line key={i} x1={r0 * Math.cos(a)} y1={r0 * Math.sin(a)} x2={r1 * Math.cos(a)} y2={r1 * Math.sin(a)} stroke={C.lime} strokeWidth={9} strokeLinecap="round" />;
            })}
          </g>
        )}
      </Stage>
    </Wrap>
  );
}

// ---------------------------------------------------------------- cierre 66,6–70 s
export function Cierre({ t }: { t: number }) {
  const a = EV.cierre;
  if (t < a) return null;
  const k = easeInOut(clamp((t - a) / 0.4));
  return (
    <AbsoluteFill style={{ clipPath: `circle(${k * 130}% at 50% 62%)`, background: C.bg }}>
      <div style={{ position: 'absolute', inset: 0, background: C.petrol, opacity: 0.25, WebkitMaskImage: `url(${staticFile('patron_s.png')})`, WebkitMaskSize: `${W}px ${H}px` }} />
      <div style={{ position: 'absolute', left: 90, top: 520, width: 900, height: 900, background: C.lime, opacity: 0.22, WebkitMaskImage: `url(${staticFile('grano.png')})`, WebkitMaskSize: '100% 100%' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center' }}>
        <svg width={170} height={230} viewBox="0 0 50 72" style={{ transform: `scale(${bounce(t, a + 0.2, 0.5)})` }}>
          {[0, 11].map((dy) => (
            <path key={dy} d={`M42 ${2 + dy} C42 ${12 + dy} 8 ${8 + dy} 8 ${20 + dy} C8 ${32 + dy} 40 ${28 + dy} 40 ${40 + dy} C40 ${52 + dy} 6 ${48 + dy} 4 ${60 + dy}`} stroke={dy ? C.lime : C.petrol} strokeWidth={5} fill="none" strokeLinecap="round" />
          ))}
        </svg>
        <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 168, letterSpacing: -4, color: C.off, lineHeight: 1, marginTop: 10, transform: `scale(${bounce(t, a + 0.35, 0.5)})` }}>SEVENLAB</div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, marginTop: 56, background: C.lime, color: C.bg, fontFamily: TITLE, fontWeight: 900, fontSize: 46, padding: '24px 44px', borderRadius: 60, transform: `scale(${bounce(t, a + 0.7, 0.45) * (1 + 0.03 * Math.sin((t - a) * 6))})`, boxShadow: '0 10px 0 rgba(0,0,0,.25)' }}>
          <svg width={50} height={50} viewBox="0 0 48 48" fill="none" stroke={C.bg} strokeWidth={5} strokeLinejoin="round"><path d="M8 40l3-9a16 16 0 1 1 6 6z" /></svg>
          Escribinos por WhatsApp
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 34, color: C.off, opacity: clamp((t - a - 1.0) / 0.4) * 0.85, marginTop: 34 }}>Lagunilla, Heredia</div>
      </div>
    </AbsoluteFill>
  );
}
