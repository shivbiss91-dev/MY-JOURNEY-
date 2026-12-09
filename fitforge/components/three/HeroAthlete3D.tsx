import React from 'react';
import { HeroAthleteFallback } from './HeroAthleteFallback';

export function HeroAthlete3D({
  height = 240,
  lightweight = false,
}: {
  height?: number;
  lightweight?: boolean;
}) {
  return <HeroAthleteFallback height={height} lightweight={lightweight} />;
}
