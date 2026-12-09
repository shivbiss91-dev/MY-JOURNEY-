import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ResponsiveShell } from '@/components/fitforge/ResponsiveShell';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';

export default function ProfileScreen() {
  const router = useRouter();
  const {
    user,
    workoutCompletedToday,
    waterLiters,
    weeklyConsistencyPercent,
    resetPrototypeState,
    providerStatuses,
    gatewayOnline,
    budgetSummary,
    refreshGatewayStatus,
    lowPower3D,
    setLowPower3D,
  } = useFitForge();

  return (
    <ResponsiveShell activeDestination="profile">
      <View style={styles.header}>
        <Text style={styles.kicker}>PROFILE, PERFORMANCE & AI CONTROL CENTER</Text>
        <Text style={styles.title}>{user.name}</Text>
        <Text style={styles.subtitle}>
          Level {user.level} · {user.xpPoints} XP · Primary Career: {user.primaryCareer} · Goal: {user.primaryGoal}
        </Text>
      </View>

      {/* Quick Links for Mobile Access to Career, My Life & AI Coach */}
      <View style={styles.quickNavRow}>
        <Pressable onPress={() => router.navigate('/career')} style={styles.quickNavChip}>
          <Ionicons name="map-outline" size={15} color={FitForgeColors.accent} />
          <Text style={styles.quickNavText}>Career & Practice</Text>
        </Pressable>
        <Pressable onPress={() => router.navigate('/mylife')} style={styles.quickNavChip}>
          <Ionicons name="calendar-outline" size={15} color={FitForgeColors.accent} />
          <Text style={styles.quickNavText}>My Life & Nutrition</Text>
        </Pressable>
        <Pressable onPress={() => router.navigate('/ai-coach')} style={styles.quickNavChip}>
          <Ionicons name="sparkles-outline" size={15} color={FitForgeColors.accent} />
          <Text style={styles.quickNavText}>AI Companion</Text>
        </Pressable>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{user.streakDays} days</Text>
          <Text style={styles.statLabel}>Active Streak</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{weeklyConsistencyPercent}%</Text>
          <Text style={styles.statLabel}>Consistency</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{waterLiters.toFixed(2)} L</Text>
          <Text style={styles.statLabel}>Water Today</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{workoutCompletedToday ? 'Done' : 'Queued'}</Text>
          <Text style={styles.statLabel}>Push Day</Text>
        </View>
      </View>

      {/* 3D & Motion Accessibility Control */}
      <View style={styles.controlCard}>
        <View style={styles.controlTop}>
          <View style={styles.controlTitleWrap}>
            <Text style={styles.cardTitle}>3D & Motion Performance</Text>
            <Text style={styles.metaText}>
              Enable Lightweight 3D mode to use static/SVG fallbacks on low-powered devices or when reduced motion is preferred.
            </Text>
          </View>
          <Switch
            value={lowPower3D}
            onValueChange={setLowPower3D}
            trackColor={{ false: FitForgeColors.borderStrong, true: FitForgeColors.accent }}
            thumbColor={FitForgeColors.textPrimary}
            accessibilityLabel="Toggle lightweight 3D fallback mode"
          />
        </View>
      </View>

      <View style={styles.controlCard}>
        <View style={styles.controlTop}>
          <View style={styles.controlTitleWrap}>
            <Text style={styles.cardTitle}>Multi-Provider AI Control Center</Text>
            <Text style={styles.metaText}>
              Routing Mode: AUTOMATIC · Monthly Budget: ₹{budgetSummary.monthly_budget_inr} (Paid Disabled)
            </Text>
          </View>
          <Pressable
            onPress={refreshGatewayStatus}
            accessibilityRole="button"
            accessibilityLabel="Refresh AI provider statuses"
            style={({ pressed }) => [styles.refreshBtn, pressed && styles.pressed]}
          >
            <Ionicons name="refresh" size={15} color={FitForgeColors.accent} />
            <Text style={styles.refreshText}>{gatewayOnline ? 'Online' : 'Retry'}</Text>
          </Pressable>
        </View>

        <View style={styles.providersGrid}>
          {providerStatuses.map((prov) => (
            <View
              key={prov.name}
              style={[styles.provCard, prov.is_primary && styles.provCardPrimary]}
            >
              <View style={styles.provHeader}>
                <Text style={styles.provName}>{prov.name.toUpperCase()}</Text>
                <View style={[styles.provBadge, prov.is_primary && styles.provBadgePrimary]}>
                  <Text
                    style={[
                      styles.provBadgeText,
                      prov.is_primary && styles.provBadgeTextPrimary,
                    ]}
                  >
                    {prov.is_primary ? 'PRIMARY' : prov.is_enabled ? 'STANDBY' : 'GUARDED'}
                  </Text>
                </View>
              </View>
              <Text style={styles.provModel} numberOfLines={1}>
                {prov.model}
              </Text>
              <Text style={styles.provStatus}>
                {prov.is_configured ? 'Backend key secured' : 'Unconfigured'} ·{' '}
                {prov.is_available ? 'Healthy' : 'Circuit open'}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.actionsCard}>
        <View style={styles.flexCol}>
          <Text style={styles.cardTitle}>Prototype Controls</Text>
          <Text style={styles.metaText}>
            All API keys stay safely on the FastAPI backend (`backend/.env`). Resetting restores initial Stage 1 sample data.
          </Text>
        </View>

        <Pressable
          onPress={resetPrototypeState}
          accessibilityRole="button"
          accessibilityLabel="Reset Prototype State"
          style={({ pressed }) => [styles.resetBtn, pressed && styles.pressed]}
        >
          <Ionicons name="refresh-circle-outline" size={18} color={FitForgeColors.textPrimary} />
          <Text style={styles.resetBtnText}>Reset Prototype State</Text>
        </Pressable>
      </View>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  header: {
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
  quickNavRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickNavChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  quickNavText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FitForgeSpacing.md,
  },
  statBox: {
    flex: 1,
    minWidth: 130,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    borderRadius: FitForgeRadii.lg,
    padding: FitForgeSpacing.lg,
  },
  statVal: {
    color: FitForgeColors.accent,
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  controlCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.xl,
    gap: FitForgeSpacing.lg,
  },
  controlTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  controlTitleWrap: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  metaText: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  refreshText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  providersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FitForgeSpacing.md,
  },
  provCard: {
    flex: 1,
    minWidth: 190,
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.md,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: 14,
    gap: 6,
  },
  provCardPrimary: {
    borderColor: FitForgeColors.accent,
  },
  provHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  provName: {
    color: FitForgeColors.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  provBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.card,
  },
  provBadgePrimary: {
    backgroundColor: FitForgeColors.accentMuted,
  },
  provBadgeText: {
    color: FitForgeColors.textMuted,
    fontSize: 10,
    fontWeight: '800',
  },
  provBadgeTextPrimary: {
    color: FitForgeColors.accent,
  },
  provModel: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '600',
  },
  provStatus: {
    color: FitForgeColors.textMuted,
    fontSize: 11,
  },
  actionsCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 16,
  },
  flexCol: {
    flex: 1,
    minWidth: 220,
    gap: 4,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: FitForgeRadii.md,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
  },
  resetBtnText: {
    color: FitForgeColors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
