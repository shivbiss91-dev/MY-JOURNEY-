import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';

export function RightInsightsPanel() {
  const {
    weeklySchedule,
    weeklyConsistencyPercent,
    completedSessionsThisWeek,
    totalPlannedSessionsThisWeek,
    fitnessGoals,
    user,
    practiceTasks,
    gatewayOnline,
  } = useFitForge();

  const practiceDone = practiceTasks.filter((t) => t.isCompleted).length;

  return (
    <View style={styles.panel} accessibilityLabel="Weekly activity and goal summary panel">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Weekly Rhythm</Text>
            <View style={styles.streakBadge}>
              <Ionicons name="flame" size={14} color={FitForgeColors.accent} />
              <Text style={styles.streakText}>{user.streakDays}d</Text>
            </View>
          </View>
          <Text style={styles.bigNumber}>{weeklyConsistencyPercent}%</Text>
          <Text style={styles.subtitle}>
            {completedSessionsThisWeek} of {totalPlannedSessionsThisWeek} planned workouts complete
          </Text>

          <View style={styles.barsRow}>
            {weeklySchedule.map((day) => {
              const isDone = day.status === 'completed';
              const isToday = day.status === 'today';
              const barHeight =
                day.status === 'rest'
                  ? 18
                  : isDone
                    ? 64
                    : isToday
                      ? 42
                      : 28;
              return (
                <View key={day.id} style={styles.barItem}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: barHeight,
                          backgroundColor: isDone
                            ? FitForgeColors.accent
                            : isToday
                              ? FitForgeColors.accentBorder
                              : FitForgeColors.borderStrong,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barLabel, isToday && styles.barLabelActive]}>
                    {day.shortLabel.slice(0, 1)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Career & XP Pulse</Text>
            <Text style={styles.xpBadge}>{user.xpPoints} XP</Text>
          </View>
          <Text style={styles.careerTitle}>{user.primaryCareer}</Text>
          <Text style={styles.subtitle}>
            Daily Practice: {practiceDone}/{practiceTasks.length} completed · Level {user.level}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Active Targets</Text>
          <View style={styles.goalsList}>
            {fitnessGoals.map((goal) => {
              const pct = Math.round(goal.progress * 100);
              return (
                <View key={goal.id} style={styles.goalItem}>
                  <View style={styles.goalRow}>
                    <Text style={styles.goalTitle} numberOfLines={1}>
                      {goal.title}
                    </Text>
                    <Text style={styles.goalPct}>{pct}%</Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${pct}%` }]} />
                  </View>
                  <Text style={styles.goalMeta}>
                    {goal.currentLabel} / {goal.targetLabel}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.prototypeNote}>
          <Ionicons
            name={gatewayOnline ? 'cloud-done-outline' : 'layers-outline'}
            size={16}
            color={gatewayOnline ? FitForgeColors.accent : FitForgeColors.textSecondary}
          />
          <Text style={styles.prototypeNoteText}>
            {gatewayOnline
              ? 'FastAPI AI Router online (₹0 budget guard · Gemini primary).'
              : 'Offline mode ready · Local state & fallback AI active.'}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: 308,
    borderLeftWidth: 1,
    borderLeftColor: FitForgeColors.border,
    backgroundColor: FitForgeColors.surface,
    paddingHorizontal: FitForgeSpacing.lg,
    paddingVertical: FitForgeSpacing.xl,
  },
  scrollContent: {
    gap: FitForgeSpacing.lg,
  },
  card: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: FitForgeColors.accentMuted,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.pill,
  },
  streakText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  xpBadge: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '800',
  },
  careerTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  bigNumber: {
    color: FitForgeColors.accent,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    marginTop: 2,
    lineHeight: 18,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingTop: 8,
  },
  barItem: {
    alignItems: 'center',
    gap: 6,
  },
  barTrack: {
    width: 18,
    height: 68,
    borderRadius: 6,
    backgroundColor: FitForgeColors.surface,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 6,
  },
  barLabel: {
    color: FitForgeColors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  barLabelActive: {
    color: FitForgeColors.accent,
  },
  goalsList: {
    gap: FitForgeSpacing.md,
    marginTop: 14,
  },
  goalItem: {
    gap: 6,
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  goalTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  goalPct: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: FitForgeColors.accent,
    borderRadius: FitForgeRadii.pill,
  },
  goalMeta: {
    color: FitForgeColors.textMuted,
    fontSize: 11,
  },
  prototypeNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: FitForgeRadii.md,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  prototypeNoteText: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
});
