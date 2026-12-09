import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ResponsiveShell } from '@/components/fitforge/ResponsiveShell';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';

const INTEREST_OPTIONS = ['AI Systems', 'Full-Stack Web', 'Hypertrophy', 'Data Science', 'Cybersecurity', 'Endurance'];

export default function ProfileScreen() {
  const router = useRouter();
  const {
    user,
    authUser,
    authError,
    registerAccount,
    loginAccount,
    logoutAccount,
    interests,
    toggleInterest,
    memoryControls,
    updateMemoryControls,
    growthDna,
    syncStatusLabel,
    syncNow,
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

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authBusy, setAuthBusy] = useState(false);

  const handleAuthSubmit = async () => {
    if (!emailInput.trim() || !passwordInput.trim() || authBusy) return;
    setAuthBusy(true);
    if (authMode === 'register') {
      await registerAccount({
        email: emailInput.trim(),
        password: passwordInput,
        fullName: nameInput.trim() || emailInput.split('@')[0],
        primaryCareer: user.primaryCareer,
      });
    } else {
      await loginAccount({ email: emailInput.trim(), password: passwordInput });
    }
    setAuthBusy(false);
  };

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

      {/* My Identity Account, JWT Sync & Privacy Memory Controls */}
      <View style={styles.controlCard}>
        <View style={styles.controlTop}>
          <View style={styles.controlTitleWrap}>
            <Text style={styles.cardTitle}>My Identity & Cross-Device Sync</Text>
            <Text style={styles.metaText}>{syncStatusLabel}</Text>
          </View>
          <Pressable
            onPress={syncNow}
            accessibilityRole="button"
            accessibilityLabel="Sync changes to backend"
            style={styles.refreshBtn}
          >
            <Ionicons name="cloud-upload-outline" size={15} color={FitForgeColors.accentSecondary} />
            <Text style={styles.refreshText}>{authUser ? 'Sync Now' : 'Offline Mode'}</Text>
          </Pressable>
        </View>

        {authUser ? (
          <View style={styles.authSignedInRow}>
            <Text style={styles.metaText}>
              Signed in as {authUser.full_name} ({authUser.email})
            </Text>
            <Pressable onPress={logoutAccount} accessibilityRole="button" style={styles.resetBtn}>
              <Text style={styles.resetBtnText}>Sign Out</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            <View style={styles.modeRow}>
              <Pressable
                onPress={() => setAuthMode('login')}
                accessibilityRole="button"
                style={[styles.modeBtn, authMode === 'login' && styles.modeBtnActive]}
              >
                <Text style={[styles.modeBtnText, authMode === 'login' && styles.modeBtnTextActive]}>Sign In</Text>
              </Pressable>
              <Pressable
                onPress={() => setAuthMode('register')}
                accessibilityRole="button"
                style={[styles.modeBtn, authMode === 'register' && styles.modeBtnActive]}
              >
                <Text style={[styles.modeBtnText, authMode === 'register' && styles.modeBtnTextActive]}>Create Account</Text>
              </Pressable>
            </View>
            {authMode === 'register' && (
              <TextInput
                value={nameInput}
                onChangeText={setNameInput}
                placeholder="Full Name"
                placeholderTextColor={FitForgeColors.textMuted}
                style={styles.authInput}
              />
            )}
            <TextInput
              value={emailInput}
              onChangeText={setEmailInput}
              placeholder="Email address"
              autoCapitalize="none"
              placeholderTextColor={FitForgeColors.textMuted}
              style={styles.authInput}
            />
            <TextInput
              value={passwordInput}
              onChangeText={setPasswordInput}
              placeholder="Password (min 8 chars)"
              secureTextEntry
              placeholderTextColor={FitForgeColors.textMuted}
              style={styles.authInput}
            />
            {authError && <Text style={{ color: FitForgeColors.warning, fontSize: 12 }}>{authError}</Text>}
            <Pressable onPress={handleAuthSubmit} accessibilityRole="button" style={styles.authSubmitBtn}>
              <Text style={styles.authSubmitText}>
                {authBusy ? 'Connecting...' : authMode === 'register' ? 'Register & Sync' : 'Sign In & Sync'}
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Personal Growth DNA & Interests */}
      <View style={styles.controlCard}>
        <Text style={styles.cardTitle}>Personal Growth DNA ({growthDna.overallIndex}%)</Text>
        <Text style={styles.metaText}>
          Tech {growthDna.technicalExecution}% · Vitality {growthDna.physicalVitality}% · Discipline {growthDna.habitDiscipline}% · Curiosity {growthDna.learningCuriosity}%
        </Text>
        <View style={styles.interestWrap}>
          {INTEREST_OPTIONS.map((tag) => {
            const active = interests.includes(tag);
            return (
              <Pressable
                key={tag}
                onPress={() => toggleInterest(tag)}
                style={[styles.interestChip, active && styles.interestChipActive]}
              >
                <Text style={[styles.interestText, active && styles.interestTextActive]}>{tag}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* AI Memory & Autonomous Permission Controls */}
      <View style={styles.controlCard}>
        <Text style={styles.cardTitle}>AI Memory & Autonomous Limits</Text>
        {(
          [
            { key: 'allow_career_memory', label: 'Share Career & Roadmap Telemetry' },
            { key: 'allow_fitness_memory', label: 'Share FitForge & Muscle Recovery' },
            { key: 'allow_nutrition_memory', label: 'Share Meals & Hydration' },
            { key: 'allow_journal_memory', label: 'Share Private Journal (Opt-In)' },
            { key: 'allow_auto_low_risk_actions', label: 'Auto-Execute Low-Risk Actions (Hydration)' },
          ] as { key: keyof typeof memoryControls; label: string }[]
        ).map((item) => (
          <View key={item.key} style={styles.controlTop}>
            <Text style={styles.metaText}>{item.label}</Text>
            <Switch
              value={Boolean(memoryControls[item.key])}
              onValueChange={(val) => updateMemoryControls({ [item.key]: val })}
              trackColor={{ false: FitForgeColors.borderStrong, true: FitForgeColors.accent }}
              thumbColor={FitForgeColors.textPrimary}
            />
          </View>
        ))}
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
  authSignedInRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  modeBtnActive: {
    backgroundColor: FitForgeColors.accent,
    borderColor: FitForgeColors.accent,
  },
  modeBtnText: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  modeBtnTextActive: {
    color: FitForgeColors.textOnAccent,
  },
  authInput: {
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    borderRadius: FitForgeRadii.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: FitForgeColors.textPrimary,
    fontSize: 13,
  },
  authSubmitBtn: {
    backgroundColor: FitForgeColors.accent,
    borderRadius: FitForgeRadii.md,
    paddingVertical: 11,
    alignItems: 'center',
  },
  authSubmitText: {
    color: FitForgeColors.textOnAccent,
    fontSize: 13,
    fontWeight: '800',
  },
  interestWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  interestChipActive: {
    backgroundColor: FitForgeColors.accentMuted,
    borderColor: FitForgeColors.accent,
  },
  interestText: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  interestTextActive: {
    color: FitForgeColors.accentSecondary,
    fontWeight: '700',
  },
});
