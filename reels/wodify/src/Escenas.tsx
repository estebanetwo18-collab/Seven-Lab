import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BODY, C, EV, H, SC, StepTitle, TITLE, Title, W, bounce, clamp, easeInOut, easeOut, kf, lerp, prog, sceneVis, talk } from './kit';
import { Person, Pose, TapHand } from './Personajes';
import { AppHeader, Card, Check, Chip, Confetti, ICON, IconBadge, Phone, Star, WD } from './Ui';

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
  const kin = a === 0 ? 1 : easeOut(prog(t, a, 0.3));
  const kout = easeInOut(prog(t, b - 0.3, 0.3));
  const x = (1 - kin) * 160 - kout * 160;
  const push = 1 + 0.03 * prog(t, a, b - a);
  return <AbsoluteFill style={{ opacity: Math.min(1, kin * 1.4) * (1 - kout * 0.9), transform: `translateX(${x}px) scale(${push})`, transformOrigin: '50% 60%' }}>{children}</AbsoluteFill>;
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
    <Wrap t={t} a={0} b={SC[1]}>
      <Title t={t} at={0.05} segs={[[{ t: 'WODIFY EN' }], [{ t: '1 MINUTO', c: C.lime }]]} y={280} size={96} />
      <Phone x={600} y={560} w={420} h={760} k={ph}>
        {/* 1) ícono de la app Wodify  2) abre con el logo del box */}
        {t < 3.1 && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: 1 - prog(t, 2.85, 0.25) }}>
            <Img src={staticFile('wodify_icono.png')} style={{ width: 190, height: 190, borderRadius: 46, transform: `scale(${bounce(t, 0.9, 0.45) * (1 + 0.25 * prog(t, 2.6, 0.5))})`, boxShadow: '0 12px 24px rgba(0,0,0,.25)' }} />
            <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 32, color: WD.ink, opacity: clamp((t - 1.2) / 0.3) }}>Wodify</div>
          </div>
        )}
        {t >= 2.85 && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34, opacity: prog(t, 2.85, 0.25) }}>
            <Img src={staticFile('logo_sevenlab.png')} style={{ width: 300, transform: `scale(${bounce(t, 2.95, 0.5)})` }} />
            <svg width={70} height={70} viewBox="0 0 50 50" style={{ transform: `rotate(${t * 300}deg)` }}>
              <circle cx="25" cy="25" r="19" fill="none" stroke={WD.line} strokeWidth={6} />
              <path d="M25 6 A19 19 0 0 1 44 25" fill="none" stroke={WD.coral} strokeWidth={6} strokeLinecap="round" />
            </svg>
          </div>
        )}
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
  const ph = bounce(t, SC[1] + 0.15, 0.55);
  const items = [
    { k: 'clases', name: 'Clases', icon: ICON.cal, sub: 'Horarios y reservas' },
    { k: 'resultados', name: 'Resultados', icon: ICON.chart, sub: 'Tus tiempos y marcas' },
    { k: 'membresia', name: 'Membresía', icon: ICON.card, sub: 'Tu plan y pagos' },
  ];
  const point = clamp((t - (EV.clases - 0.3)) / 0.3);
  const p: Pose = { ...coachIdle(t), ra: [lerp(12, 78, point), lerp(8, 30, point)], rh: 'fist', look: [1, -0.3], brow: 0.3 };
  return (
    <Wrap t={t} a={SC[1]} b={SC[2]}>
      <Title t={t} at={SC[1] + 0.05} segs={[[{ t: 'LA APP DE' }], [{ t: 'SEVENLAB', c: C.lime }]]} y={280} size={92} />
      <Phone x={410} y={520} w={600} h={800} k={ph}>
        <AppHeader title="Inicio" />
        <div style={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {items.map((it) => {
            const at = EV[it.k] - 0.12;
            const hi = clamp(1 - Math.abs(t - EV[it.k] - 0.4) / 0.8);
            return (
              <Card key={it.k} t={t} at={at} hi={hi}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                  <IconBadge>{it.icon}</IconBadge>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 36, color: WD.ink }}>{it.name}</div>
                    <div style={{ fontFamily: BODY, fontWeight: 400, fontSize: 24, color: WD.grey }}>{it.sub}</div>
                  </div>
                  <div style={{ fontFamily: BODY, fontWeight: 400, fontSize: 44, color: WD.grey }}>›</div>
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
  const ph = bounce(t, (SC[2] + 0.15), 0.55);
  const PX = 380, PY = 470, PW = 640, PH = 880;
  const days = [['Dom', 7], ['Lun', 8], ['Mar', 9], ['Mié', 10], ['Jue', 11], ['Vie', 12], ['Sáb', 13]];
  const hours = ['5:00 p. m.', '5:30 p. m.', '6:00 p. m.', '6:30 p. m.'];
  const dayOn = t >= EV.dia;
  const hourOn = t >= EV.hora;
  const done = t >= EV.listo;
  const SW_ = PW - 36, SH_ = PH - 36 - 46;
  const DX = (i: number) => 22 + ((SW_ - 44) / 7) * (i + 0.5);
  const CW = (SW_ - 48 - 20) / 2;
  const HPOS = (i: number): [number, number] => [24 + CW / 2 + (i % 2) * (CW + 20), 405 + Math.floor(i / 2) * 90];
  const BTN_Y = SH_ - 34 - 45;
  const ox = PX + 18, oy = PY + 18 + 46; // origen de la pantalla en el video
  const dayX = ox + DX(3), dayY = oy + 180 + 30 + 8 + 33;
  const hourX = ox + HPOS(3)[0], hourY = oy + HPOS(3)[1];
  const btnX = PX + PW / 2, btnY = oy + BTN_Y;
  const hx = kf(t, [[(SC[2] + 0.6), 1150], [EV.dia - 0.45, dayX], [EV.dia + 0.15, dayX], [EV.hora - 0.4, hourX], [EV.hora + 0.15, hourX], [EV.listo - 0.35, btnX], [EV.listo + 0.3, btnX], [EV.listo + 0.9, 1200]]);
  const hy = kf(t, [[(SC[2] + 0.6), 2100], [EV.dia - 0.45, dayY], [EV.dia + 0.15, dayY], [EV.hora - 0.4, hourY], [EV.hora + 0.15, hourY], [EV.listo - 0.35, btnY], [EV.listo + 0.3, btnY], [EV.listo + 0.9, 2200]]);
  const press = [EV.dia, EV.hora, EV.listo].reduce((m, e) => Math.max(m, 1 - Math.abs(t - e) / 0.12), 0);
  const cheer = t > EV.campo;
  const jump = cheer ? Math.max(0, Math.sin((t - EV.campo) * 7)) * 34 * (t < EV.campo + 2.4 ? 1 : 0) : 0;
  const p: Pose = cheer
    ? { la: [160, 10], ra: [160, 10], lh: 'open', rh: 'open', grin: true, bob: jump, legs: jump > 10 ? 1 : 0, look: [0, -1] }
    : { la: [14, 8], ra: [lerp(14, 30, clamp((t - SC[2] - 1) / 0.5)), lerp(8, 110, clamp((t - SC[2] - 1) / 0.5))], bob: Math.sin(t * 2) * 2, look: [1, -0.4], brow: t > EV.dia - 0.3 ? 0.6 : 0, grin: done };
  return (
    <Wrap t={t} a={SC[2]} b={SC[3]}>
      <StepTitle t={t} at={(SC[2] + 0.05)} n={1} text={['RESERVÁ', 'TU CLASE']} y={280} />
      <Phone x={PX} y={PY} w={PW} h={PH} k={ph}>
        <AppHeader title="Calendario de clases" />
        {/* días */}
        {days.map(([d, n], i) => {
          const on = i === 3 && dayOn;
          return (
            <div key={i} style={{ position: 'absolute', left: DX(i) - 40, top: 180, width: 80, textAlign: 'center' }}>
              <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 22, color: '#A7A29B' }}>{d}</div>
              <div style={{ marginTop: 8, height: 66, borderRadius: 16, background: on ? WD.coral : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BODY, fontWeight: 500, fontSize: 36, color: on ? '#fff' : WD.ink, transform: `scale(${on ? 1 + 0.1 * clamp(1 - (t - EV.dia) / 0.3) : 1})` }}>{n}</div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 28, top: 318, fontFamily: BODY, fontWeight: 600, fontSize: 34, color: WD.ink, opacity: dayOn ? 1 : 0.3 }}>Tarde</div>
        {hours.map((h, i) => {
          const k = bounce(t, EV.dia + 0.1 + i * 0.07, 0.35);
          const on = i === 3 && hourOn;
          const [cx, cy] = HPOS(i);
          return (
            <div key={h} style={{ position: 'absolute', left: cx - CW / 2, top: cy - 35, width: CW, height: 70, borderRadius: 16, border: `3px solid ${WD.coral}`, background: on ? WD.coral : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BODY, fontWeight: 500, fontSize: 32, color: on ? '#fff' : WD.ink, opacity: clamp(k * 2), transform: `scale(${0.8 + 0.2 * k})` }}>{h}</div>
          );
        })}
        <div style={{ position: 'absolute', left: 24, right: 24, top: BTN_Y - 45, height: 90, borderRadius: 18, background: hourOn ? WD.coral : '#F3C3B2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 36, color: '#fff', transform: `scale(${1 - 0.06 * clamp(1 - Math.abs(t - EV.listo) / 0.12)})` }}>Reservar</div>
        {/* confirmación */}
        {done && (
          <div style={{ position: 'absolute', inset: 0, background: `rgba(251,248,243,${0.97 * clamp((t - EV.listo) / 0.25)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
            <Check p={t - EV.listo} size={200} bg={WD.coral} fg="#fff" />
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 50, color: WD.ink, transform: `scale(${bounce(t, EV.listo + 0.25, 0.4)})` }}>¡Reservado!</div>
            <div style={{ background: WD.beige, borderRadius: 20, padding: '20px 30px', textAlign: 'center', opacity: clamp((t - EV.listo - 0.45) / 0.3) }}>
              <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 34, color: WD.ink }}>CrossFit</div>
              <div style={{ fontFamily: BODY, fontWeight: 400, fontSize: 28, color: WD.grey }}>Miércoles 10 @ 6:30 p. m.</div>
            </div>
            <div style={{ transform: `scale(${bounce(t, EV.campo, 0.45)})`, border: `3px solid ${WD.coral}`, color: WD.coral, fontFamily: BODY, fontWeight: 700, fontSize: 28, padding: '10px 24px', borderRadius: 40 }}>Campo confirmado</div>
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
  const ph = bounce(t, (SC[3] + 0.15), 0.55);
  const moves = [
    { n: '400 m', m: 'Correr', icon: ICON.run },
    { n: '15', m: 'Kettlebell swings', icon: ICON.kb },
    { n: '10', m: 'Burpees', icon: ICON.burpee },
  ];
  const nod = t > (SC[3] + 3.0) && t < (SC[3] + 3.9) ? Math.sin((t - (SC[3] + 3.0)) * 12) * 6 : 0;
  const pa: Pose = { la: [14, 8], ra: [14, 8], look: [-1, -0.2], tilt: nod, brow: 0.5, grin: t > SC[3] + 2.9, bob: Math.sin(t * 2) * 2 };
  const thumb = clamp((t - (SC[3] + 2.6)) / 0.3);
  const pc: Pose = { ...coachIdle(t), ra: [lerp(12, 34, thumb), lerp(8, 150, thumb)], wink: t > (SC[3] + 3.2) && t < (SC[3] + 3.7), grin: t > (SC[3] + 2.8) };
  const capK = bounce(t, (SC[3] + 2.2), 0.45);
  return (
    <Wrap t={t} a={SC[3]} b={SC[4]}>
      <StepTitle t={t} at={(SC[3] + 0.05)} n={2} text={['MIRÁ EL', 'ENTRENAMIENTO']} y={280} />
      <Phone x={250} y={500} w={580} h={820} k={ph}>
        <AppHeader title="Entreno del día" />
        <div style={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card t={t} at={EV.entreno - 0.25} style={{ padding: '18px 22px' }}>
            <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 32, color: WD.ink }}>CrossFit</div>
            <div style={{ fontFamily: BODY, fontWeight: 400, fontSize: 26, color: WD.grey }}>Miércoles 10 @ 6:30 p. m.</div>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: WD.coral, marginTop: 8 }}>3 rondas · por tiempo</div>
          </Card>
          {moves.map((mv, i) => (
            <Card key={i} t={t} at={EV.entreno + 0.2 + i * 0.35} style={{ padding: '14px 20px', background: '#fff', border: `3px solid ${WD.line}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <IconBadge size={62} bg={WD.beige}>{mv.icon}</IconBadge>
                <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 34, color: WD.ink, minWidth: 92 }}>{mv.n}</div>
                <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 28, color: WD.ink }}>{mv.m}</div>
              </div>
            </Card>
          ))}
          <div style={{ alignSelf: 'center', marginTop: 4, transform: `scale(${capK})`, border: `3px solid ${WD.coral}`, color: WD.coral, fontFamily: BODY, fontWeight: 700, fontSize: 28, padding: '10px 24px', borderRadius: 40, display: 'flex', gap: 10, alignItems: 'center' }}>
            <svg width={32} height={32} viewBox="0 0 48 48" fill="none" stroke={WD.coral} strokeWidth={5} strokeLinecap="round">{ICON.clock}</svg>
            Límite: 15 min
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
  const ph = bounce(t, (SC[4] + 0.15), 0.55);
  const T0 = (SC[4] + 0.5), T1 = EV.tiempo + 0.1;
  const secs = Math.round(easeOut(clamp((t - T0) / (T1 - T0))) * 512); // 08:32
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  const locked = t >= T1;
  const tabs = [['Tiempo', EV.tiempo], ['Rondas', EV.rondas], ['Peso', EV.peso]] as const;
  const active = t < EV.rondas ? 0 : t < EV.peso ? 1 : t < EV.peso + 0.7 ? 2 : 0;
  const rec = t >= EV.record;
  const jump = rec ? Math.max(0, Math.sin((t - EV.record) * 7)) * 36 * (t < EV.record + 2.8 ? 1 : 0) : 0;
  const pa: Pose = rec
    ? { la: [165, 10], ra: [165, 10], lh: 'open', rh: 'open', grin: true, bob: jump, legs: jump > 10 ? 1 : 0, look: [0, -1] }
    : { la: [14, 8], ra: [30, 110], look: [1, -0.2], brow: t > EV.rompio ? 1 : 0.2, bob: Math.sin(t * 2) * 2, mouth: t > EV.rompio ? 0.5 : 0 };
  return (
    <Wrap t={t} a={SC[4]} b={SC[5]}>
      <StepTitle t={t} at={(SC[4] + 0.05)} n={3} text={['REGISTRÁ TU', 'RESULTADO']} y={280} />
      <Phone x={390} y={500} w={600} h={820} k={ph}>
        <AppHeader title="Registrar resultado" />
        <div style={{ padding: '18px 26px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', gap: 8, background: WD.beige, borderRadius: 18, padding: 7 }}>
            {tabs.map(([name], i) => {
              const on = active === i && t > EV.tiempo - 0.1;
              return <div key={name} style={{ flex: 1, height: 60, borderRadius: 14, background: on ? WD.coral : 'transparent', color: on ? '#fff' : WD.grey, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 28 }}>{name}</div>;
            })}
          </div>
          <Card t={t} at={(SC[4] + 0.4)} style={{ textAlign: 'center', padding: '24px 20px' }}>
            <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 26, color: WD.grey }}>Tu tiempo</div>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 120, color: WD.ink, letterSpacing: -2, lineHeight: 1.08, transform: `scale(${locked ? 1 + 0.08 * clamp(1 - (t - T1) / 0.3) : 1})`, fontVariantNumeric: 'tabular-nums' }}>{mm}:{ss}</div>
            <div style={{ height: 12, borderRadius: 6, background: '#E3DED7', marginTop: 8, overflow: 'hidden' }}>
              <div style={{ width: `${clamp((t - T0) / (T1 - T0)) * 100}%`, height: '100%', background: WD.coral }} />
            </div>
          </Card>
          <Card t={t} at={EV.rompio - 0.1} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', border: `3px solid ${WD.line}` }}>
            <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 28, color: WD.grey }}>Marca anterior</div>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 34, color: WD.grey, textDecoration: rec ? 'line-through' : 'none', textDecorationColor: WD.coral, textDecorationThickness: 5 }}>09:05</div>
          </Card>
          <div style={{ alignSelf: 'center', transform: `scale(${bounce(t, EV.record + 0.15, 0.45)})`, background: WD.coral, color: '#fff', fontFamily: BODY, fontWeight: 700, fontSize: 38, padding: '14px 32px', borderRadius: 40, display: 'flex', alignItems: 'center', gap: 12 }}>★ ¡Récord personal!</div>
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
  const ph = bounce(t, (SC[5] + 0.15), 0.55);
  const nIn = easeOut(clamp((t - (EV.avisos - 0.35)) / 0.4)) * (1 - easeInOut(clamp((t - (EV.avisos + 2.3)) / 0.4)));
  const W0 = EV.semanas - 0.2;
  const weeks = 8;
  const filled = clamp((t - W0) / 2.6) * weeks;
  const n = Math.min(weeks, Math.floor(filled + 0.0001));
  const pump = t > W0 + 2.2 ? clamp((t - W0 - 2.2) / 0.3) : 0;
  const pc: Pose = { ...coachIdle(t), la: [lerp(12, 150, pump), lerp(8, 40, pump) + (pump > 0.9 ? Math.sin(t * 16) * 10 : 0)], lh: 'fist', grin: pump > 0.5, look: [1, -0.2] };
  return (
    <Wrap t={t} a={SC[5]} b={SC[6]}>
      <StepTitle t={t} at={(SC[5] + 0.05)} n={4} text={['AVISOS', 'Y RACHA']} y={280} />
      <Phone x={390} y={500} w={600} h={820} k={ph}>
        <AppHeader />
        <div style={{ padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ opacity: clamp((t - (SC[5] + 0.4)) / 0.3) }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 36, color: WD.ink }}>¡Seguí así!</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: BODY, fontWeight: 600, fontSize: 28, color: WD.ink }}>
                <svg width={34} height={34} viewBox="0 0 48 48" fill="none" stroke={WD.blue} strokeWidth={4} strokeLinejoin="round">{ICON.flame}</svg>
                {n} {n === 1 ? 'semana' : 'semanas'} de racha
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              {['D', 'L', 'K', 'M', 'J', 'V', 'S'].map((d, i) => {
                const on = [1, 2, 4].includes(i) || (i === 5 && t > W0 + 1.2);
                return <div key={d} style={{ width: 54, height: 54, borderRadius: 27, background: on ? WD.blue : WD.beige, border: on ? 'none' : `3px dashed ${'#B9C3CC'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 22, color: on ? '#fff' : WD.grey }}>{d}</div>;
              })}
            </div>
          </div>
          <Card t={t} at={(SC[5] + 0.6)}>
            <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 32, color: WD.ink }}>Racha semanal</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
              {Array.from({ length: weeks }).map((_, i) => {
                const on = i < n;
                const k = on ? bounce(t, W0 + ((i + 1) / weeks) * 2.6 - 0.32, 0.3) : 0;
                return (
                  <div key={i} style={{ flex: 1, height: 64, borderRadius: 12, background: on ? WD.coral : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 0.8 + 0.2 * k : 1})` }}>
                    {on && <svg width={28} height={28} viewBox="0 0 48 48" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"><path d="M10 25l9 9 19-20" /></svg>}
                  </div>
                );
              })}
            </div>
            <div style={{ height: 14, borderRadius: 7, background: '#fff', marginTop: 16, overflow: 'hidden' }}>
              <div style={{ width: `${(filled / weeks) * 100}%`, height: '100%', background: WD.coral }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 16 }}>
              <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 88, color: WD.ink, lineHeight: 1 }}>{n}</div>
              <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 30, color: WD.ink, lineHeight: 1.15 }}>semanas<br />sin fallar</div>
            </div>
          </Card>
        </div>
        {/* notificación del box */}
        <div style={{ position: 'absolute', left: 14, right: 14, top: lerp(-220, 10, nIn), background: 'rgba(255,255,255,.97)', borderRadius: 26, padding: '18px 20px', display: 'flex', gap: 18, alignItems: 'center', boxShadow: '0 14px 30px rgba(0,0,0,.28)', opacity: clamp(nIn * 2) }}>
          <div style={{ width: 74, height: 74, borderRadius: 18, background: WD.cream, border: `2px solid ${WD.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${Math.sin((t - EV.avisos) * 18) * 12 * clamp(1 - (t - EV.avisos) / 1.2)}deg)` }}>
            <svg width={44} height={44} viewBox="0 0 48 48" fill="none" stroke={WD.coral} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round">{ICON.bell}</svg>
          </div>
          <div>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 26, color: WD.ink }}>SevenLab · ahora</div>
            <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 28, color: WD.ink }}>Nuevo aviso del box</div>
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
  const up = clamp((t - (SC[6] + 0.2)) / 0.45);
  const hold = t < (SC[6] + 1.6) ? 1 : 1 - clamp((t - (SC[6] + 1.6)) / 0.4);
  const r = easeInOut(up) * hold;
  const hit = t - (SC[6] + 0.75);
  const pc: Pose = { ...coachIdle(t), ra: [lerp(12, 158, r), lerp(8, 4, r)], rh: 'open', grin: t > (SC[6] + 0.7), wink: t > (SC[6] + 2.2) && t < (SC[6] + 2.7), look: [1, -0.3] };
  const pa: Pose = { la: [lerp(12, 158, r), lerp(8, 4, r)], ra: [14, 8], lh: 'open', grin: t > (SC[6] + 0.7), look: [-1, -0.3], bob: hit > 0 && hit < 0.6 ? Math.sin(hit * 10) * 16 : Math.sin(t * 2) * 2 };
  return (
    <Wrap t={t} a={SC[6]} b={EV.cierre + 0.4}>
      <Title t={t} at={(SC[6] + 0.05)} segs={[[{ t: '¿NO TENÉS' }], [{ t: 'TU USUARIO?', c: C.lime }]]} y={280} size={92} sub="Escribinos por WhatsApp" />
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
      <div style={{ position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center' }}>
        {/* logo original de SevenLab (versión en blanco sobre el fondo oscuro) */}
        <Img src={staticFile('logo_sevenlab_blanco.png')} style={{ width: 760, transform: `scale(${bounce(t, a + 0.2, 0.55)})` }} />
        <br />
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, marginTop: 56, background: C.lime, color: C.bg, fontFamily: TITLE, fontWeight: 900, fontSize: 46, padding: '24px 44px', borderRadius: 60, transform: `scale(${bounce(t, a + 0.7, 0.45) * (1 + 0.03 * Math.sin((t - a) * 6))})`, boxShadow: '0 10px 0 rgba(0,0,0,.25)' }}>
          <svg width={50} height={50} viewBox="0 0 48 48" fill="none" stroke={C.bg} strokeWidth={5} strokeLinejoin="round"><path d="M8 40l3-9a16 16 0 1 1 6 6z" /></svg>
          Escribinos por WhatsApp
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 34, color: C.off, opacity: clamp((t - a - 1.0) / 0.4) * 0.85, marginTop: 34 }}>Lagunilla, Heredia</div>
      </div>
    </AbsoluteFill>
  );
}
