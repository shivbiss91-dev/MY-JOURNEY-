import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

export function TodayWorkoutCard() {
  const { isCompact } = useResponsiveLayout();
  const { todayWorkout, workoutCompletedToday, completedExerciseIds, openWorkoutModal } = useFitForge();

  return (
    <View
      style={[styles.card, workoutCompletedToday && styles.cardCompleted]}
      accessibilityLabel="Today's workout card"
    >
      <View style={styles.topRow}>
        <View style={styles.badge}>
          <View style={[styles.dot, workoutCompletedToday && styles.dotCompleted]} />
          <Text style={styles.badgeText}>
            {workoutCompletedToday ? 'COMPLETED TODAY' : "TODAY'S WORKOUT"}
          </Text>
        </View>

        <Text style={styles.progressTag}>
          {completedExerciseIds.length}/{todayWorkout.exerciseCount} done
        </Text>
      </View>

      <View style={[styles.mainRow, isCompact && styles.mainRowCompact]}>
        <View style={styles.infoCol}>
          <Text style={styles.title}>{todayWorkout.title}</Text>
          <Text style={styles.focus}>{todayWorkout.muscleFocus}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaChip}>
              <Ionicons name="barbell-outline" size={15} color={FitForgeColors.accent} />
              <Text style={styles.metaText}>{todayWorkout.exerciseCount} exercises</Text>
            </View>
            <View style={styles.metaChip}>
              <Ionicons name="time-outline" size={15} color={FitForgeColors.accent} />
              <Text style={styles.metaText}>Approx. {todayWorkout.estimatedMinutes} min</Text>
            </View>
          </View>
        </View>

        <Pressable
          onPress={() => openWorkoutModal()}
          accessibilityRole="button"
          accessibilityLabel={
            workoutCompletedToday ? 'View completed Push Day workout' : 'Start Push Day workout'
          }
          style={({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) => [
            styles.ctaButton,
            isCompact && styles.ctaButtonFull,
            workoutCompletedToday && styles.ctaButtonDone,
            hovered && !workoutCompletedToday && styles.ctaButtonHover,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name={workoutCompletedToday ? 'checkmark-done' : 'play'}
            size={18}
            color={workoutCompletedToday ? FitForgeColors.accent : FitForgeColors.textOnAccent}
          />
          <Text
            style={[
              styles.ctaText,
              workoutCompletedToday && styles.ctaTextDone,
            ]}
          >
            {workoutCompletedToday ? 'Review Session' : 'Start Workout'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
    padding: FitForgeSpacing.xl,
    gap: FitForgeSpacing.lg,
  },
  cardCompleted: {
    borderColor: FitForgeColors.accentBorder,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: FitForgeColors.accentMuted,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: FitForgeRadii.pill,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: FitForgeColors.accent,
  },
  dotCompleted: {
    backgroundColor: FitForgeColors.success,
  },
  badgeText: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  progressTag: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: FitForgeSpacing.xl,
  },
  mainRowCompact: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: FitForgeSpacing.lg,
  },
  infoCol: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  focus: {
    color: FitForgeColors.textSecondary,
    fontSize: 15,
    lineHeight: 21,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: FitForgeRadii.sm,
  },
  metaText: {
    color: FitForgeColors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: FitForgeColors.accent,
    paddingHorizontal: 22,
    paddingVertical: 15,
    borderRadius: FitForgeRadii.md,
    minHeight: 50,
  },
  ctaButtonFull: {
    width: '100%',
  },
  ctaButtonDone: {
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  ctaButtonHover: {
    backgroundColor: FitForgeColors.accentHover,
  },
  ctaText: {
    color: FitForgeColors.textOnAccent,
    fontSize: 15,
    fontWeight: '800',
  },
  ctaTextDone: {
    color: FitForgeColors.accent,
  },
  pressed: {
    opacity: 0.85,
  },
});
