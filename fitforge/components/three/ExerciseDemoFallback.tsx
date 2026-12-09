import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import type { ExerciseItem } from '@/types/fitforge';

export function ExerciseDemoFallback({
  exercise,
}: {
  exercise: ExerciseItem;
  lightweight?: boolean;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.kicker}>KINEMATIC MOVEMENT DIAGRAM</Text>
        <Text style={styles.title}>{exercise.name}</Text>
      </View>

      <View style={styles.stage}>
        <Svg width={200} height={140} viewBox="0 0 200 140">
          <Rect x="25" y="110" width="150" height="8" rx="4" fill={FitForgeColors.borderStrong} />
          <Circle
            cx="100"
            cy="36"
            r="11"
            fill={FitForgeColors.cardElevated}
            stroke={FitForgeColors.accent}
            strokeWidth="2"
          />
          <Line
            x1="100"
            y1="48"
            x2="100"
            y2="88"
            stroke={FitForgeColors.accent}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <Line
            x1="60"
            y1="62"
            x2="140"
            y2="62"
            stroke={FitForgeColors.textPrimary}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <Circle cx="52" cy="62" r="8" fill={FitForgeColors.accent} />
          <Circle cx="148" cy="62" r="8" fill={FitForgeColors.accent} />
        </Svg>
        <Text style={styles.caption}>
          Target: {exercise.muscleGroup} · Lightweight Diagram Fallback
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.md,
    gap: 8,
  },
  header: {
    gap: 2,
  },
  kicker: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  caption: {
    color: FitForgeColors.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
});
