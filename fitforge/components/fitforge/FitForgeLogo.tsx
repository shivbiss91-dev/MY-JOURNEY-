import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FitForgeColors, FitForgeRadii } from '@/constants/theme';

interface FitForgeLogoProps {
  compact?: boolean;
}

export function FitForgeLogo({ compact = false }: FitForgeLogoProps) {
  return (
    <View style={styles.container} accessible accessibilityLabel="MY JOURNEY FitForge logo">
      <View style={styles.mark}>
        <Ionicons name="flame" size={compact ? 18 : 20} color={FitForgeColors.textOnAccent} />
      </View>
      <View style={styles.wordmarkWrap}>
        <Text style={[styles.wordmark, compact && styles.wordmarkCompact]}>
          FIT<Text style={styles.wordmarkAccent}>FORGE</Text>
        </Text>
        {!compact && <Text style={styles.tag}>MY JOURNEY ECOSYSTEM</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mark: {
    width: 36,
    height: 36,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmarkWrap: {
    justifyContent: 'center',
  },
  wordmark: {
    color: FitForgeColors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  wordmarkCompact: {
    fontSize: 16,
  },
  wordmarkAccent: {
    color: FitForgeColors.accent,
  },
  tag: {
    color: FitForgeColors.textMuted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginTop: 1,
  },
});
