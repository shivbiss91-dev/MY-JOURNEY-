import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';

export function WeeklyScheduleStrip() {
  const { weeklySchedule, selectedDayId, setSelectedDayId, selectedDay, openWorkoutModal } = useFitForge();

  const statusLabel =
    selectedDay.status === 'completed'
      ? 'Completed'
      : selectedDay.status === 'today'
        ? 'Scheduled Today'
        : selectedDay.status === 'rest'
          ? 'Recovery Day'
          : 'Upcoming';

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Weekly Schedule</Text>
        <Text style={styles.sectionHint}>Fitness + Career Rhythm</Text>
      </View>

      <View style={styles.daysGrid}>
        {weeklySchedule.map((day) => {
          const isSelected = day.id === selectedDayId;
          const isCompleted = day.status === 'completed';
          const isToday = day.status === 'today';

          return (
            <Pressable
              key={day.id}
              onPress={() => setSelectedDayId(day.id)}
              accessibilityRole="button"
              accessibilityLabel={`${day.fullLabel}, ${day.title}, ${day.status}`}
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                styles.dayCard,
                isSelected && styles.dayCardSelected,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.dayShort, isSelected && styles.dayShortSelected]}>
                {day.shortLabel}
              </Text>
              <Text style={[styles.dayNum, isSelected && styles.dayNumSelected]}>
                {day.dateNumber}
              </Text>

              <View style={styles.statusDotWrap}>
                {isCompleted ? (
                  <Ionicons name="checkmark-circle" size={14} color={FitForgeColors.accent} />
                ) : (
                  <View
                    style={[
                      styles.statusDot,
                      isToday && styles.statusDotToday,
                      day.status === 'rest' && styles.statusDotRest,
                    ]}
                  />
                )}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.detailCard}>
        <View style={styles.detailLeft}>
          <View style={styles.detailTop}>
            <Text style={styles.detailDay}>{selectedDay.fullLabel}</Text>
            <View
              style={[
                styles.statusPill,
                selectedDay.status === 'completed' && styles.statusPillDone,
                selectedDay.status === 'today' && styles.statusPillToday,
              ]}
            >
              <Text
                style={[
                  styles.statusPillText,
                  (selectedDay.status === 'completed' || selectedDay.status === 'today') &&
                    styles.statusPillTextAccent,
                ]}
              >
                {statusLabel}
              </Text>
            </View>
          </View>
          <Text style={styles.detailTitle}>{selectedDay.title}</Text>
          <Text style={styles.detailFocus}>
            {selectedDay.focus}
            {selectedDay.durationMinutes > 0 ? ` · ~${selectedDay.durationMinutes} min` : ''}
          </Text>
          <View style={styles.studyRow}>
            <Ionicons name="code-slash-outline" size={13} color={FitForgeColors.accent} />
            <Text style={styles.studyText}>{selectedDay.studyBlock}</Text>
          </View>
        </View>

        {selectedDay.id === 'wed' && (
          <Pressable
            onPress={() => openWorkoutModal()}
            accessibilityRole="button"
            accessibilityLabel="Open today's Push Day workout"
            style={({ pressed }) => [styles.previewBtn, pressed && styles.pressed]}
          >
            <Text style={styles.previewBtnText}>Open</Text>
            <Ionicons name="arrow-forward" size={14} color={FitForgeColors.accent} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: FitForgeSpacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  sectionHint: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    fontWeight: '500',
  },
  daysGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  dayCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    borderRadius: FitForgeRadii.md,
    paddingVertical: 12,
    paddingHorizontal: 4,
    alignItems: 'center',
    gap: 6,
  },
  dayCardSelected: {
    backgroundColor: FitForgeColors.accentMuted,
    borderColor: FitForgeColors.accent,
  },
  dayShort: {
    color: FitForgeColors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  dayShortSelected: {
    color: FitForgeColors.accent,
  },
  dayNum: {
    color: FitForgeColors.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  dayNumSelected: {
    color: FitForgeColors.textPrimary,
  },
  statusDotWrap: {
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: FitForgeColors.borderStrong,
  },
  statusDotToday: {
    backgroundColor: FitForgeColors.accent,
  },
  statusDotRest: {
    backgroundColor: FitForgeColors.textMuted,
  },
  detailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
  },
  detailLeft: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  detailTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  detailDay: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  statusPillDone: {
    backgroundColor: FitForgeColors.accentMuted,
    borderColor: FitForgeColors.accentBorder,
  },
  statusPillToday: {
    backgroundColor: FitForgeColors.accentMuted,
    borderColor: FitForgeColors.accentBorder,
  },
  statusPillText: {
    color: FitForgeColors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  statusPillTextAccent: {
    color: FitForgeColors.accent,
  },
  detailTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  detailFocus: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
  },
  studyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  studyText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '600',
  },
  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  previewBtnText: {
    color: FitForgeColors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
