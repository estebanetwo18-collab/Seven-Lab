import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Fondo } from './Fondo';
import { Person } from './Personajes';
import { useFonts } from './kit';
export const Test: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill>
      <Fondo t={0} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <Person kind="coach" x={300} y={1320} s={0.95} p={{ la: [150, 40], ra: [20, -10], lh: 'open', rh: 'thumb', mouth: 0.6, brow: 1, wink: true }} />
        <Person kind="atleta" x={780} y={1320} s={0.85} p={{ la: [10, 0], ra: [60, 100], rh: 'point', grin: true, look: [-1, 0] }} />
      </svg>
    </AbsoluteFill>
  );
};
