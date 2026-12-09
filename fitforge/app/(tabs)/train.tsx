import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ResponsiveShell } from '@/components/fitforge/ResponsiveShell';
import { TodayWorkoutCard } from '@/components/fitforge/TodayWorkoutCard';
import { AnatomyModel3D } from '@/components/three/AnatomyModel3D';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';
import { ANATOMY_EXERCISES } from '@/data/sampleData';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import type { MuscleGroupName } from '@/types/fitforge';

const SPLITS = ['Push / Pull / Legs', 'Upper / Lower', 'Full Body', 'Strength 5x5'];

export default function TrainScreen() {
  const { isTablet } = useResponsiveLayout();
  const { muscleRecovery, openWorkoutModal, recentWorkouts, lowPower3D } = useFitForge();
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroupName>('Chest');
  const [activeSplit, setActiveSplit] = useState<string>('Push / Pull / Legs');

  const exercises = ANATOMY_EXERCISES.filter((e) => e.muscleGroup === selectedMuscle);
  const recovery = muscleRecovery[selectedMuscle];
  const muscleHistory = recentWorkouts.filter((w) => w.musclesTargeted.includes(selectedMuscle));

  return (
    <ResponsiveShell activeDestination="train">
      <View style={styles.headerRow}>
        <Text style={styles.kicker}>3D ANATOMY · RECOVERY · KINEMATIC DEMOS</Text>
        <Text style={styles.title}>Train & 3D Muscle Studio</Text>
        <Text style={styles.subtitle}>
          Rotate, zoom, and click muscles directly on the 3D body model to inspect live recovery derived from your workout history.
        </Text>
      </View>

      <TodayWorkoutCard />

      <View style={styles.splitSelectorCard}>
        <Text style={styles.sectionLabel}>ACTIVE TRAINING SPLIT</Text>
        <View style={styles.chipWrap}>
          {SPLITS.map((split) => {
            const isSel = activeSplit === split;
            return (
              <Pressable
                key={split}
                onPress={() => setActiveSplit(split)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSel }}
                style={({ pressed }) => [
                  styles.chip,
                  isSel && styles.chipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.chipText, isSel && styles.chipTextActive]}>{split}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.studioLayout, !isTablet && styles.studioColumn]}>
        <View style={styles.anatomyCol}>
          <AnatomyModel3D
            selectedMuscle={selectedMuscle}
            onSelectMuscle={setSelectedMuscle}
            muscleRecovery={muscleRecovery}
            lightweight={lowPower3D}
          />
        </View>

        <View style={styles.exercisesCol}>
          {/* Muscle Recovery & Training History Card */}
          <View style={styles.recoveryCard}>
            <View style={styles.recoveryTop}>
              <View>
                <Text style={styles.sectionLabel}>MUSCLE READINESS & HISTORY</Text>
                <Text style={styles.cardTitle}>{selectedMuscle}</Text>
              </View>
              <View
                style={[
                  styles.recoveryPill,
                  recovery.statusLabel === 'Recovering' && styles.recoveryPillWarn,
                ]}
              >
                <Text
                  style={[
                    styles.recoveryPillText,
                    recovery.statusLabel === 'Recovering' && styles.recoveryPillTextWarn,
                  ]}
                >
                  {recovery.recoveryPercent}% · {recovery.statusLabel}
                </Text>
              </View>
            </View>

            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  {
                    width: `${recovery.recoveryPercent}%`,
                    backgroundColor:
                      recovery.statusLabel === 'Recovering'
                        ? FitForgeColors.warning
                        : FitForgeColors.accent,
                  },
                ]}
              />
            </View>

            <Text style={styles.historySummary}>
              Last trained: {recovery.lastTrainedLabel} · {muscleHistory.length} recent session(s) targeting {selectedMuscle}
            </Text>
          </View>

          <View style={styles.exHeader}>
            <Text style={styles.cardTitle}>Recommended for {selectedMuscle}</Text>
            <Text style={styles.exCount}>{exercises.length} exercises</Text>
          </View>

          {exercises.map((ex) => (
            <View key={ex.id} style={styles.exerciseCard}>
              <View style={styles.exTopRow}>
                <Text style={styles.exName}>{ex.name}</Text>
                <View style={styles.exSetsPill}>
                  <Text style={styles.exSetsText}>
                    {ex.sets} × {ex.reps} · {ex.weightKg} kg
                  </Text>
                </View>
              </View>

              <Text style={styles.exCue}>Form Cue: {ex.cue}</Text>

              {ex.mistakes && (
                <View style={styles.mistakeBox}>
                  <Ionicons name="warning-outline" size={14} color={FitForgeColors.warning} />
                  <Text style={styles.mistakeText}>Avoid: {ex.mistakes}</Text>
                </View>
              )}

              <View style={styles.exFooter}>
                <Text style={styles.altText}>Alternative: {ex.alternative ?? 'Bodyweight variation'}</Text>
                <Pressable
                  onPress={() => openWorkoutModal(ex)}
                  accessibilityRole="button"
                  accessibilityLabel={`Launch 3D demonstration for ${ex.name}`}
                  style={({ pressed }) => [styles.demoBtn, pressed && styles.pressed]}
                >
                  <Ionicons name="cube-outline" size={14} color={FitForgeColors.accent} />
                  <Text style={styles.demoBtnText}>3D Demo</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    gap: 4,
  },
  kicker: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.0,
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    color: FitForgeColors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  splitSelectorCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: 10,
  },
  sectionLabel: {
    color: FitForgeColors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  chipActive: {
    backgroundColor: FitForgeColors.accentMuted,
    borderColor: FitForgeColors.accent,
  },
  chipText: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  chipTextActive: {
    color: FitForgeColors.accent,
    fontWeight: '700',
  },
  studioLayout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: FitForgeSpacing.xl,
  },
  studioColumn: {
    flexDirection: 'column',
  },
  anatomyCol: {
    flex: 1.05,
    minWidth: 270,
    width: '100%',
  },
  exercisesCol: {
    flex: 1.35,
    minWidth: 0,
    width: '100%',
    gap: FitForgeSpacing.md,
  },
  recoveryCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: 10,
  },
  recoveryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  recoveryPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accentMuted,
  },
  recoveryPillWarn: {
    backgroundColor: FitForgeColors.warningMuted,
  },
  recoveryPillText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  recoveryPillTextWarn: {
    color: FitForgeColors.warning,
  },
  track: {
    height: 7,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: FitForgeRadii.pill,
  },
  historySummary: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
  },
  cardTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  exHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  exCount: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  exerciseCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: 8,
  },
  exTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  exName: {
    color: FitForgeColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  exSetsPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accentMuted,
  },
  exSetsText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  exCue: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  mistakeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.warningMuted,
  },
  mistakeText: {
    color: FitForgeColors.warning,
    fontSize: 12,
    flex: 1,
  },
  exFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  altText: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    flex: 1,
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  demoBtnText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
