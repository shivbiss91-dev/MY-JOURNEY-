import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ExerciseDemo3D } from '@/components/three/ExerciseDemo3D';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';

export function WorkoutSessionModal() {
  const {
    workoutModalVisible,
    closeWorkoutModal,
    todayWorkout,
    completedExerciseIds,
    toggleExerciseCompleted,
    updateExerciseWeight,
    substituteExercise,
    completeTodaysWorkout,
    workoutCompletedToday,
    activeDemoExercise,
    setActiveDemoExercise,
    lowPower3D,
  } = useFitForge();

  const [restSecondsLeft, setRestSecondsLeft] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!timerRunning) return;
    const timer = setInterval(() => {
      setRestSecondsLeft((s) => {
        const next = Math.max(0, s - 1);
        if (next === 0) {
          setTimerRunning(false);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timerRunning]);

  const currentExercise = activeDemoExercise ?? todayWorkout.exercises[0];

  const startRestTimer = (seconds: number) => {
    setRestSecondsLeft(seconds);
    setTimerRunning(true);
  };

  return (
    <Modal
      visible={workoutModalVisible}
      transparent
      animationType="fade"
      onRequestClose={closeWorkoutModal}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet} accessibilityLabel="Push Day workout session with 3D demonstration">
          <View style={styles.header}>
            <View style={styles.headerTitleWrap}>
              <Text style={styles.kicker}>3D WORKOUT EXECUTION & TRACKER</Text>
              <Text style={styles.title}>{todayWorkout.title}</Text>
              <Text style={styles.subtitle}>
                {todayWorkout.muscleFocus} · {todayWorkout.exerciseCount} exercises · ~{todayWorkout.estimatedMinutes} min
              </Text>
            </View>
            <Pressable
              onPress={closeWorkoutModal}
              accessibilityRole="button"
              accessibilityLabel="Close workout session preview"
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
            >
              <Ionicons name="close" size={20} color={FitForgeColors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
            <ExerciseDemo3D exercise={currentExercise} lightweight={lowPower3D} />

            {/* Rest Timer Strip */}
            <View style={styles.timerBar}>
              <View style={styles.timerLeft}>
                <Ionicons name="timer-outline" size={18} color={FitForgeColors.accent} />
                <Text style={styles.timerText}>
                  Rest Timer: {restSecondsLeft > 0 ? `${restSecondsLeft}s remaining` : `${currentExercise.restSeconds}s recommended`}
                </Text>
              </View>
              <View style={styles.timerActions}>
                <Pressable
                  onPress={() => startRestTimer(currentExercise.restSeconds)}
                  style={styles.timerBtn}
                >
                  <Text style={styles.timerBtnText}>
                    {timerRunning ? 'Restart' : `Start ${currentExercise.restSeconds}s`}
                  </Text>
                </Pressable>
                {timerRunning && (
                  <Pressable
                    onPress={() => setTimerRunning(false)}
                    style={styles.timerStopBtn}
                  >
                    <Text style={styles.timerStopText}>Stop</Text>
                  </Pressable>
                )}
              </View>
            </View>

            {todayWorkout.exercises.map((exercise, index) => {
              const isChecked = completedExerciseIds.includes(exercise.id);
              const isPreviewing = currentExercise.id === exercise.id;
              return (
                <View
                  key={exercise.id}
                  style={[
                    styles.exerciseRow,
                    isChecked && styles.exerciseRowDone,
                    isPreviewing && styles.exerciseRowActive,
                  ]}
                >
                  <Pressable
                    onPress={() => toggleExerciseCompleted(exercise.id)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isChecked }}
                    accessibilityLabel={`${exercise.name}, ${exercise.sets} sets of ${exercise.reps} reps`}
                    style={[styles.checkBox, isChecked && styles.checkBoxDone]}
                  >
                    {isChecked ? (
                      <Ionicons name="checkmark" size={16} color={FitForgeColors.textOnAccent} />
                    ) : (
                      <Text style={styles.indexText}>{index + 1}</Text>
                    )}
                  </Pressable>

                  <Pressable
                    onPress={() => setActiveDemoExercise(exercise)}
                    style={styles.exerciseInfo}
                  >
                    <Text style={[styles.exerciseName, isChecked && styles.exerciseNameDone]}>
                      {exercise.name}
                    </Text>
                    <Text style={styles.exerciseMeta}>
                      {exercise.muscleGroup} · {exercise.sets} sets × {exercise.reps} reps · {exercise.weightKg} kg
                    </Text>
                    <Text style={styles.exerciseCue}>{exercise.cue}</Text>

                    <View style={styles.exToolsRow}>
                      <Pressable
                        onPress={() => updateExerciseWeight(exercise.id, -2.5)}
                        style={styles.toolChip}
                      >
                        <Text style={styles.toolChipText}>-2.5 kg</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => updateExerciseWeight(exercise.id, 2.5)}
                        style={styles.toolChip}
                      >
                        <Text style={styles.toolChipText}>+2.5 kg</Text>
                      </Pressable>
                      {exercise.alternative && (
                        <Pressable
                          onPress={() => substituteExercise(exercise.id)}
                          style={styles.toolChipSwap}
                        >
                          <Ionicons name="swap-horizontal" size={12} color={FitForgeColors.accent} />
                          <Text style={styles.toolChipSwapText}>Swap: {exercise.alternative}</Text>
                        </Pressable>
                      )}
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>

          <View style={styles.footer}>
            <Text style={styles.footerStatus}>
              {completedExerciseIds.length} of {todayWorkout.exerciseCount} exercises checked
            </Text>

            <View style={styles.footerActions}>
              <Pressable
                onPress={closeWorkoutModal}
                accessibilityRole="button"
                accessibilityLabel="Back to dashboard"
                style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
              >
                <Text style={styles.secondaryBtnText}>Close</Text>
              </Pressable>

              <Pressable
                onPress={completeTodaysWorkout}
                accessibilityRole="button"
                accessibilityLabel={
                  workoutCompletedToday ? 'Workout already completed' : 'Complete Push Day workout'
                }
                style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              >
                <Ionicons name="checkmark-circle" size={18} color={FitForgeColors.textOnAccent} />
                <Text style={styles.primaryBtnText}>
                  {workoutCompletedToday ? 'Done for Today' : 'Complete Workout'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: FitForgeColors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: FitForgeSpacing.md,
  },
  sheet: {
    width: '100%',
    maxWidth: 680,
    maxHeight: '92%',
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    padding: FitForgeSpacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: FitForgeColors.border,
  },
  headerTitleWrap: {
    flex: 1,
    minWidth: 0,
  },
  kicker: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.0,
    marginBottom: 4,
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flexGrow: 0,
  },
  listContent: {
    padding: FitForgeSpacing.lg,
    gap: FitForgeSpacing.md,
  },
  timerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.md,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  timerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerText: {
    color: FitForgeColors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  timerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  timerBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accentMuted,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  timerBtnText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  timerStopBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.card,
  },
  timerStopText: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    borderRadius: FitForgeRadii.md,
    padding: 14,
  },
  exerciseRowActive: {
    borderColor: FitForgeColors.borderStrong,
  },
  exerciseRowDone: {
    borderColor: FitForgeColors.accentBorder,
    backgroundColor: FitForgeColors.accentMuted,
  },
  checkBox: {
    width: 28,
    height: 28,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkBoxDone: {
    backgroundColor: FitForgeColors.accent,
    borderColor: FitForgeColors.accent,
  },
  indexText: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  exerciseInfo: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  exerciseName: {
    color: FitForgeColors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  exerciseNameDone: {
    color: FitForgeColors.accent,
  },
  exerciseMeta: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  exerciseCue: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  exToolsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  toolChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  toolChipText: {
    color: FitForgeColors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  toolChipSwap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  toolChipSwapText: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '700',
  },
  footer: {
    padding: FitForgeSpacing.lg,
    borderTopWidth: 1,
    borderTopColor: FitForgeColors.border,
    gap: 10,
  },
  footerStatus: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  footerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  secondaryBtn: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: FitForgeRadii.md,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  secondaryBtnText: {
    color: FitForgeColors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: FitForgeRadii.md,
    backgroundColor: FitForgeColors.accent,
  },
  primaryBtnText: {
    color: FitForgeColors.textOnAccent,
    fontSize: 14,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.82,
  },
});
