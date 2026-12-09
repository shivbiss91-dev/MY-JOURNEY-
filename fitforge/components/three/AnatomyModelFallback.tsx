import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import type { MuscleRecoveryInfo } from '@/context/FitForgeContext';
import type { MuscleGroupName } from '@/types/fitforge';

export interface AnatomyModelFallbackProps {
  selectedMuscle: MuscleGroupName;
  onSelectMuscle: (muscle: MuscleGroupName) => void;
  muscleRecovery: Record<MuscleGroupName, MuscleRecoveryInfo>;
  lightweight?: boolean;
}

const FRONT_NODES: { muscle: MuscleGroupName; label: string }[] = [
  { muscle: 'Chest', label: 'Chest' },
  { muscle: 'Shoulders', label: 'Shoulders' },
  { muscle: 'Biceps', label: 'Biceps' },
  { muscle: 'Abs', label: 'Abs' },
  { muscle: 'Legs', label: 'Legs (Quads)' },
];

const BACK_NODES: { muscle: MuscleGroupName; label: string }[] = [
  { muscle: 'Back', label: 'Back (Lats & Traps)' },
  { muscle: 'Shoulders', label: 'Rear Delts' },
  { muscle: 'Triceps', label: 'Triceps' },
  { muscle: 'Legs', label: 'Hamstrings & Glutes' },
];

export function AnatomyModelFallback({
  selectedMuscle,
  onSelectMuscle,
  muscleRecovery,
}: AnatomyModelFallbackProps) {
  const [view, setView] = useState<'front' | 'back'>('front');
  const nodes = view === 'front' ? FRONT_NODES : BACK_NODES;

  const getFill = (m: MuscleGroupName) => {
    if (selectedMuscle === m) return FitForgeColors.accent;
    const rec = muscleRecovery[m];
    if (rec?.statusLabel === 'Recovering') return FitForgeColors.warning;
    return '#232842';
  };

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.title}>Anatomy Visualizer</Text>
        <View style={styles.toggleRow}>
          {(['front', 'back'] as const).map((v) => {
            const isSel = view === v;
            return (
              <Pressable
                key={v}
                onPress={() => setView(v)}
                accessibilityRole="button"
                accessibilityLabel={`Switch to ${v} anatomy view`}
                style={[styles.toggleBtn, isSel && styles.toggleBtnActive]}
              >
                <Text style={[styles.toggleText, isSel && styles.toggleTextActive]}>
                  {v.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.svgWrap}>
        <Svg width={210} height={270} viewBox="0 0 210 270">
          <Circle cx="105" cy="28" r="18" fill="#1F2C24" stroke={FitForgeColors.borderStrong} />
          <G onPress={() => onSelectMuscle('Shoulders')}>
            <Circle cx="62" cy="64" r="14" fill={getFill('Shoulders')} />
            <Circle cx="148" cy="64" r="14" fill={getFill('Shoulders')} />
          </G>
          <G onPress={() => onSelectMuscle(view === 'front' ? 'Chest' : 'Back')}>
            <Rect
              x="72"
              y="56"
              width="66"
              height="44"
              rx="10"
              fill={getFill(view === 'front' ? 'Chest' : 'Back')}
            />
          </G>
          <G onPress={() => onSelectMuscle(view === 'front' ? 'Abs' : 'Back')}>
            <Rect
              x="80"
              y="104"
              width="50"
              height="46"
              rx="8"
              fill={getFill(view === 'front' ? 'Abs' : 'Back')}
            />
          </G>
          <G onPress={() => onSelectMuscle(view === 'front' ? 'Biceps' : 'Triceps')}>
            <Rect
              x="44"
              y="80"
              width="18"
              height="56"
              rx="9"
              fill={getFill(view === 'front' ? 'Biceps' : 'Triceps')}
            />
            <Rect
              x="148"
              y="80"
              width="18"
              height="56"
              rx="9"
              fill={getFill(view === 'front' ? 'Biceps' : 'Triceps')}
            />
          </G>
          <G onPress={() => onSelectMuscle('Legs')}>
            <Path d="M76 156 L100 156 L96 250 L78 250 Z" fill={getFill('Legs')} />
            <Path d="M110 156 L134 156 L132 250 L114 250 Z" fill={getFill('Legs')} />
          </G>
        </Svg>
      </View>

      <View style={styles.chipWrap}>
        {nodes.map((node) => {
          const isSel = selectedMuscle === node.muscle;
          const rec = muscleRecovery[node.muscle];
          return (
            <Pressable
              key={node.muscle}
              onPress={() => onSelectMuscle(node.muscle)}
              accessibilityRole="button"
              accessibilityLabel={`Select ${node.muscle} muscle group`}
              style={[styles.chip, isSel && styles.chipActive]}
            >
              <Text style={[styles.chipText, isSel && styles.chipTextActive]}>
                {node.label} · {rec?.recoveryPercent ?? 90}%
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: FitForgeSpacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 6,
  },
  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  toggleBtnActive: {
    backgroundColor: FitForgeColors.accent,
    borderColor: FitForgeColors.accent,
  },
  toggleText: {
    color: FitForgeColors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
  },
  toggleTextActive: {
    color: FitForgeColors.textOnAccent,
  },
  svgWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    paddingVertical: 10,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  chipActive: {
    backgroundColor: FitForgeColors.accent,
    borderColor: FitForgeColors.accent,
  },
  chipText: {
    color: FitForgeColors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  chipTextActive: {
    color: FitForgeColors.textOnAccent,
  },
});
