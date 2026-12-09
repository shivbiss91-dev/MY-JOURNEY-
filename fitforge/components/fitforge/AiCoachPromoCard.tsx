import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

export function AiCoachPromoCard() {
  const router = useRouter();
  const { isCompact } = useResponsiveLayout();
  const { gatewayOnline } = useFitForge();

  return (
    <View style={styles.card} accessibilityLabel="MY JOURNEY AI Companion and Coach card">
      <View style={[styles.row, isCompact && styles.rowCompact]}>
        <View style={styles.leftCol}>
          <View style={styles.badge}>
            <Ionicons name="sparkles" size={13} color={FitForgeColors.accent} />
            <Text style={styles.badgeText}>
              {gatewayOnline ? 'LIVE MULTI-PROVIDER AI · ₹0 BUDGET' : 'AUTO AI ROUTER + OFFLINE MODE'}
            </Text>
          </View>

          <Text style={styles.title}>FitForge AI Coach & Career Coordinator</Text>
          <Text style={styles.desc}>
            9 specialized agents (Career, Learning, Fitness, Nutrition, Planning & more) routed automatically across Gemini, NVIDIA NIM, OpenAI & Claude.
          </Text>
        </View>

        <Pressable
          onPress={() => router.navigate('/ai-coach')}
          accessibilityRole="button"
          accessibilityLabel="Open live AI Coach screen"
          style={({ pressed }) => [
            styles.button,
            isCompact && styles.buttonFull,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="sparkles-outline" size={18} color={FitForgeColors.textOnAccent} />
          <Text style={styles.buttonText}>Open AI Coach</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
    padding: FitForgeSpacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: FitForgeSpacing.xl,
  },
  rowCompact: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: FitForgeSpacing.lg,
  },
  leftCol: {
    flex: 1,
    minWidth: 0,
    gap: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accentMuted,
  },
  badgeText: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  desc: {
    color: FitForgeColors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: FitForgeRadii.md,
    backgroundColor: FitForgeColors.accent,
    minHeight: 48,
  },
  buttonFull: {
    width: '100%',
  },
  buttonText: {
    color: FitForgeColors.textOnAccent,
    fontSize: 14,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.82,
  },
});
