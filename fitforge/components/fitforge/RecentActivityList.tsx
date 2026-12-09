import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';

export function RecentActivityList() {
  const { recentWorkouts } = useFitForge();

  return (
    <View style={styles.card} accessibilityLabel="Recent workout activity">
      <View style={styles.header}>
        <Text style={styles.title}>Recent Workout Activity</Text>
        <Text style={styles.meta}>{recentWorkouts.length} sessions</Text>
      </View>

      {recentWorkouts.length === 0 ? (
        <View style={styles.emptyBox}>
          <Ionicons name="barbell-outline" size={26} color={FitForgeColors.textMuted} />
          <Text style={styles.emptyTitle}>No workouts logged yet</Text>
          <Text style={styles.emptyText}>
            Complete today’s Push Day session to record your first workout here.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {recentWorkouts.map((item) => {
            const isBest = item.status === 'Personal Best';
            return (
              <View key={item.id} style={styles.row}>
                <View style={styles.iconBox}>
                  <Ionicons name="checkmark-done" size={18} color={FitForgeColors.accent} />
                </View>

                <View style={styles.infoCol}>
                  <View style={styles.titleRow}>
                    <Text style={styles.itemTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <View style={[styles.badge, isBest && styles.badgeBest]}>
                      <Text style={[styles.badgeText, isBest && styles.badgeTextBest]}>
                        {item.status}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.itemSub} numberOfLines={1}>
                    {item.focus}
                  </Text>
                  <Text style={styles.itemDate}>
                    {item.dateLabel} · {item.durationMinutes} min · {item.caloriesBurned} kcal
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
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
    gap: FitForgeSpacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    borderRadius: FitForgeRadii.md,
    padding: 14,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCol: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  itemTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  badgeBest: {
    backgroundColor: FitForgeColors.accentMuted,
    borderColor: FitForgeColors.accentBorder,
  },
  badgeText: {
    color: FitForgeColors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  badgeTextBest: {
    color: FitForgeColors.accent,
  },
  itemSub: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
  },
  itemDate: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    gap: 8,
  },
  emptyTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  emptyText: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    maxWidth: 320,
  },
});
