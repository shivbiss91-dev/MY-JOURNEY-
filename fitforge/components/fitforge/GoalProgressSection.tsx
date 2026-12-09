import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';

export function GoalProgressSection() {
  const { fitnessGoals } = useFitForge();

  return (
    <View style={styles.card} accessibilityLabel="Fitness goal progress section">
      <View style={styles.header}>
        <Text style={styles.title}>Fitness Goal Progress</Text>
        <Text style={styles.meta}>3 active goals</Text>
      </View>

      <View style={styles.list}>
        {fitnessGoals.map((goal) => {
          const pct = Math.round(goal.progress * 100);
          return (
            <View key={goal.id} style={styles.goalItem}>
              <View style={styles.goalHeader}>
                <View style={styles.titleWrap}>
                  <Text style={styles.category}>{goal.category.toUpperCase()}</Text>
                  <Text style={styles.goalTitle}>{goal.title}</Text>
                </View>
                <Text style={styles.pct}>{pct}%</Text>
              </View>

              <View style={styles.track}>
                <View style={[styles.fill, { width: `${pct}%` }]} />
              </View>

              <View style={styles.footerRow}>
                <Text style={styles.footerText}>{goal.currentLabel}</Text>
                <Text style={styles.footerTarget}>Target: {goal.targetLabel}</Text>
              </View>
            </View>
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
    padding: FitForgeSpacing.xl,
    gap: FitForgeSpacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  meta: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  list: {
    gap: FitForgeSpacing.lg,
  },
  goalItem: {
    gap: 8,
    paddingBottom: FitForgeSpacing.md,
    borderBottomWidth: 1,
    borderBottomColor: FitForgeColors.border,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleWrap: {
    flex: 1,
    minWidth: 0,
  },
  category: {
    color: FitForgeColors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: 2,
  },
  goalTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  pct: {
    color: FitForgeColors.accent,
    fontSize: 15,
    fontWeight: '800',
  },
  track: {
    height: 8,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: FitForgeColors.accent,
    borderRadius: FitForgeRadii.pill,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerText: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  footerTarget: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
  },
});
