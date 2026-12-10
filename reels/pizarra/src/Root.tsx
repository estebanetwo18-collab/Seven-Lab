import React from 'react';
import { Composition, Still } from 'remotion';
import TL from './timeline.json';
import { PizarraReel, Portada } from './Reel';
export const Root: React.FC = () => (
  <>
    <Composition id="PizarraReel" component={PizarraReel} width={1080} height={1920} fps={30} durationInFrames={Math.round(TL.total * 30)} />
    <Still id="Portada" component={Portada} width={1080} height={1920} />
  </>
);
