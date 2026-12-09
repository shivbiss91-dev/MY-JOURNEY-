import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { FitForgeLogo } from './FitForgeLogo';

export function WelcomeHeader() {
  const router = useRouter();
  const { isDesktop } = useResponsiveLayout();
  const { user, refreshPrototypeData, isLoadingDashboard } = useFitForge();

  const firstName = user.name.split(' ')[0];

  return (
    <View style={styles.container}>
      {!isDesktop && (
        <View style={styles.mobileTopBar}>
          <FitForgeLogo compact />
          <View style={styles.mobileActions}>
            <Pressable
              onPress={() => router.navigate('/progress')}
              accessibilityRole="button"
              accessibilityLabel="Open analytics screen"
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
            >
              <Ionicons name="stats-chart-outline" size={17} color={FitForgeColors.accent} />
            </Pressable>
            <Pressable
              onPress={refreshPrototypeData}
              accessibilityRole="button"
              accessibilityLabel="Refresh dashboard data"
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
            >
              <Ionicons
                name={isLoadingDashboard ? 'sync' : 'refresh-outline'}
                size={18}
                color={FitForgeColors.textSecondary}
              />
            </Pressable>
            <Pressable
              onPress={() => router.navigate('/profile')}
              accessibilityRole="button"
              accessibilityLabel="Open profile screen"
              style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}
            >
              <Text style={styles.avatarText}>{user.initials}</Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={styles.greetingRow}>
        <View style={styles.greetingTextWrap}>
          <Text style={styles.kicker}>MY JOURNEY × FITFORGE · LEVEL {user.level} ({user.xpPoints} XP)</Text>
          <Text style={[styles.greeting, isDesktop && styles.greetingDesktop]}>
            Welcome back, {firstName}
          </Text>
          <Text style={styles.subtitle}>
            Your Life. Your Goals. Your Journey. Push Day & {user.primaryCareer} are aligned for today.
          </Text>
        </View>

        {isDesktop && (
          <View style={styles.desktopRightActions}>
            <Pressable
              onPress={refreshPrototypeData}
              accessibilityRole="button"
              accessibilityLabel="Refresh dashboard data"
              style={({ pressed }) => [styles.desktopChip, pressed && styles.pressed]}
            >
              <Ionicons name="refresh-outline" size={16} color={FitForgeColors.textSecondary} />
              <Text style={styles.desktopChipText}>
                {isLoadingDashboard ? 'Syncing...' : 'Sync Status'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.navigate('/profile')}
              accessibilityRole="button"
              accessibilityLabel="Open profile screen"
              style={({ pressed }) => [styles.avatarButtonLarge, pressed && styles.pressed]}
            >
              <Text style={styles.avatarText}>{user.initials}</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: FitForgeSpacing.lg,
  },
  mobileTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mobileActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarButton: {
    width: 38,
    height: 38,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accentMuted,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarButtonLarge: {
    width: 44,
    height: 44,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accentMuted,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: FitForgeColors.accent,
    fontSize: 13,
    fontWeight: '800',
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: FitForgeSpacing.lg,
  },
  greetingTextWrap: {
    flex: 1,
    minWidth: 0,
  },
  kicker: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.0,
    marginBottom: 4,
  },
  greeting: {
    color: FitForgeColors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  greetingDesktop: {
    fontSize: 28,
  },
  subtitle: {
    color: FitForgeColors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  desktopRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  desktopChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  desktopChipText: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
  },
});
