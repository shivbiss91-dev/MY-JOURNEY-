import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

export function DailyActivityGrid() {
  const { width, isDesktop } = useResponsiveLayout();
  const {
    workoutDurationMinutes,
    caloriesLogged,
    waterLiters,
    addWater,
    weeklyConsistencyPercent,
    completedSessionsThisWeek,
    totalPlannedSessionsThisWeek,
  } = useFitForge();

  const columns = isDesktop ? 4 : width >= 540 ? 2 : 1;

  const cardWidth =
    columns === 4 ? '23.6%' : columns === 2 ? '48.8%' : '100%';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sectionTitle}>Daily Activity</Text>
        <Text style={styles.sectionMeta}>Live prototype state</Text>
      </View>

      <View style={styles.grid}>
        <View style={[styles.card, { width: cardWidth }]} accessible accessibilityLabel="Workout duration">
          <View style={styles.cardTop}>
            <View style={styles.iconWrap}>
              <Ionicons name="stopwatch-outline" size={18} color={FitForgeColors.accent} />
            </View>
            <Text style={styles.cardTag}>TODAY</Text>
          </View>
          <Text style={styles.value}>{workoutDurationMinutes} min</Text>
          <Text style={styles.label}>Workout duration</Text>
          <Text style={styles.subLabel}>
            {workoutDurationMinutes > 0 ? 'Push Day logged' : '50 min target queued'}
          </Text>
        </View>

        <View style={[styles.card, { width: cardWidth }]} accessible accessibilityLabel="Calories logged">
          <View style={styles.cardTop}>
            <View style={styles.iconWrap}>
              <Ionicons name="flame-outline" size={18} color={FitForgeColors.accent} />
            </View>
            <Text style={styles.cardTag}>INTAKE</Text>
          </View>
          <Text style={styles.value}>{caloriesLogged.toLocaleString()} kcal</Text>
          <Text style={styles.label}>Calories logged</Text>
          <Text style={styles.subLabel}>2,400 kcal daily target</Text>
        </View>

        <View style={[styles.card, { width: cardWidth }]} accessible accessibilityLabel="Water intake">
          <View style={styles.cardTop}>
            <View style={styles.iconWrap}>
              <Ionicons name="water-outline" size={18} color={FitForgeColors.info} />
            </View>
            <Pressable
              onPress={() => addWater(0.25)}
              accessibilityRole="button"
              accessibilityLabel="Add 250 milliliters of water"
              style={({ pressed }) => [styles.waterAddBtn, pressed && styles.pressed]}
            >
              <Text style={styles.waterAddText}>+250 ml</Text>
            </Pressable>
          </View>
          <Text style={styles.value}>{waterLiters.toFixed(2)} L</Text>
          <Text style={styles.label}>Water intake</Text>
          <Text style={styles.subLabel}>3.00 L daily target</Text>
        </View>

        <View style={[styles.card, { width: cardWidth }]} accessible accessibilityLabel="Weekly consistency">
          <View style={styles.cardTop}>
            <View style={styles.iconWrap}>
              <Ionicons name="pulse-outline" size={18} color={FitForgeColors.accent} />
            </View>
            <Text style={styles.cardTag}>WEEK</Text>
          </View>
          <Text style={styles.value}>{weeklyConsistencyPercent}%</Text>
          <Text style={styles.label}>Weekly consistency</Text>
          <Text style={styles.subLabel}>
            {completedSessionsThisWeek} of {totalPlannedSessionsThisWeek} sessions done
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: FitForgeSpacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  sectionMeta: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FitForgeSpacing.md,
  },
  card: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    minWidth: 0,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTag: {
    color: FitForgeColors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  value: {
    color: FitForgeColors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  label: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  subLabel: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
  waterAddBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accentMuted,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  waterAddText: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.78,
  },
});
