import React from 'react';
import type { ExerciseItem } from '@/types/fitforge';
import { ExerciseDemoFallback } from './ExerciseDemoFallback';

export function ExerciseDemo3D({
  exercise,
  lightweight = false,
}: {
  exercise: ExerciseItem;
  lightweight?: boolean;
}) {
  return <ExerciseDemoFallback exercise={exercise} lightweight={lightweight} />;
}
