import React from 'react';
import { Composition, Still } from 'remotion';
import { Test } from './Test';
import TL from './timeline.json';
import { Portada, WodifyReel } from './Wodify';
export const Root: React.FC = () => (
  <>
    <Composition id="WodifyReel" component={WodifyReel} width={1080} height={1920} fps={30} durationInFrames={Math.round(TL.total * 30)} />
    <Still id="Portada" component={Portada} width={1080} height={1920} />
    <Still id="Test" component={Test} width={1080} height={1920} />
  </>
);
