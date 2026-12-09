import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';
import type { NavDestinationKey } from '@/types/fitforge';
import { FitForgeLogo } from './FitForgeLogo';

interface SidebarNavProps {
  activeDestination: NavDestinationKey;
}

const NAV_ITEMS: {
  key: NavDestinationKey;
  label: string;
  href: '/' | '/train' | '/progress' | '/community' | '/career' | '/mylife' | '/ai-coach' | '/profile';
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  badge?: string;
}[] = [
  { key: 'home', label: 'Home', href: '/', icon: 'home-outline', activeIcon: 'home' },
  { key: 'train', label: 'Train & 3D', href: '/train', icon: 'barbell-outline', activeIcon: 'barbell' },
  { key: 'progress', label: 'Analytics', href: '/progress', icon: 'stats-chart-outline', activeIcon: 'stats-chart' },
  { key: 'community', label: 'Community', href: '/community', icon: 'people-outline', activeIcon: 'people' },
  { key: 'career', label: 'Career & Learn', href: '/career', icon: 'map-outline', activeIcon: 'map' },
  { key: 'mylife', label: 'My Life & Food', href: '/mylife', icon: 'calendar-outline', activeIcon: 'calendar' },
  { key: 'ai-coach', label: 'AI Coach', href: '/ai-coach', icon: 'sparkles-outline', activeIcon: 'sparkles', badge: 'Live' },
  { key: 'profile', label: 'Profile & AI', href: '/profile', icon: 'person-outline', activeIcon: 'person' },
];

export function SidebarNav({ activeDestination }: SidebarNavProps) {
  const router = useRouter();
  const { user, openWorkoutModal, workoutCompletedToday, gatewayOnline } = useFitForge();

  return (
    <View style={styles.sidebar} accessibilityRole="menu" accessibilityLabel="Desktop navigation sidebar">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.topSection}>
        <View style={styles.logoRow}>
          <FitForgeLogo />
        </View>

        <View style={styles.navList}>
          {NAV_ITEMS.map((item) => {
            const isActive = activeDestination === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => router.navigate(item.href)}
                accessibilityRole="menuitem"
                accessibilityLabel={`Navigate to ${item.label}`}
                accessibilityState={{ selected: isActive }}
                style={({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) => [
                  styles.navItem,
                  isActive && styles.navItemActive,
                  !isActive && hovered && styles.navItemHover,
                  pressed && styles.navItemPressed,
                ]}
              >
                <View style={styles.navItemLeft}>
                  <Ionicons
                    name={isActive ? item.activeIcon : item.icon}
                    size={19}
                    color={isActive ? FitForgeColors.accent : FitForgeColors.textSecondary}
                  />
                  <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                    {item.label}
                  </Text>
                </View>

                {item.badge && (
                  <View style={[styles.badgePill, gatewayOnline && styles.badgePillLive]}>
                    <Text style={[styles.badgeText, gatewayOnline && styles.badgeTextLive]}>
                      {gatewayOnline ? 'Live' : 'Auto'}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.bottomSection}>
        <Pressable
          onPress={() => openWorkoutModal()}
          accessibilityRole="button"
          accessibilityLabel={workoutCompletedToday ? 'Review completed Push Day workout' : 'Quick start Push Day workout'}
          style={({ pressed }) => [styles.quickAction, pressed && styles.navItemPressed]}
        >
          <Ionicons
            name={workoutCompletedToday ? 'checkmark-circle' : 'play-circle'}
            size={18}
            color={FitForgeColors.textOnAccent}
          />
          <Text style={styles.quickActionText}>
            {workoutCompletedToday ? 'Push Day Complete' : 'Start Push Day'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.navigate('/profile')}
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          style={({ pressed }) => [styles.profileCard, pressed && styles.navItemPressed]}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.initials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName} numberOfLines={1}>
              {user.name}
            </Text>
            <Text style={styles.profileSub} numberOfLines={1}>
              Lv.{user.level} · {user.xpPoints} XP · {user.streakDays}d streak
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={FitForgeColors.textMuted} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 260,
    backgroundColor: FitForgeColors.surface,
    borderRightWidth: 1,
    borderRightColor: FitForgeColors.border,
    paddingHorizontal: FitForgeSpacing.lg,
    paddingVertical: FitForgeSpacing.xl,
    justifyContent: 'space-between',
    gap: FitForgeSpacing.lg,
  },
  topSection: {
    gap: FitForgeSpacing.xxl,
  },
  logoRow: {
    paddingHorizontal: FitForgeSpacing.xs,
  },
  navList: {
    gap: 4,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: FitForgeRadii.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  navItemActive: {
    backgroundColor: FitForgeColors.accentMuted,
    borderColor: FitForgeColors.accentBorder,
  },
  navItemHover: {
    backgroundColor: FitForgeColors.card,
  },
  navItemPressed: {
    opacity: 0.82,
  },
  navItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  navLabel: {
    color: FitForgeColors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  navLabelActive: {
    color: FitForgeColors.textPrimary,
    fontWeight: '700',
  },
  badgePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.cardElevated,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  badgePillLive: {
    backgroundColor: FitForgeColors.accentMuted,
    borderColor: FitForgeColors.accentBorder,
  },
  badgeText: {
    color: FitForgeColors.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  badgeTextLive: {
    color: FitForgeColors.accent,
  },
  bottomSection: {
    gap: FitForgeSpacing.md,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: FitForgeColors.accent,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: FitForgeRadii.md,
  },
  quickActionText: {
    color: FitForgeColors.textOnAccent,
    fontSize: 14,
    fontWeight: '700',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    borderRadius: FitForgeRadii.md,
    padding: 10,
  },
  avatar: {
    width: 36,
    height: 36,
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
  profileInfo: {
    flex: 1,
    minWidth: 0,
  },
  profileName: {
    color: FitForgeColors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  profileSub: {
    color: FitForgeColors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
});
