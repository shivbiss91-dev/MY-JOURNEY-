import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { FitForgeColors, FitForgeRadii } from '@/constants/theme';

export function HeroAthleteFallback({
  height = 240,
}: {
  height?: number;
  lightweight?: boolean;
}) {
  return (
    <View
      style={[styles.container, { height }]}
      accessible
      accessibilityLabel="FitForge futuristic athlete emblem"
    >
      <Svg width={200} height={200} viewBox="0 0 200 200">
        <Circle
          cx="100"
          cy="100"
          r="84"
          stroke={FitForgeColors.accentBorder}
          strokeWidth="1.5"
          strokeDasharray="6 6"
          fill="none"
        />
        <Ellipse
          cx="100"
          cy="106"
          rx="72"
          ry="24"
          stroke={FitForgeColors.accent}
          strokeWidth="1.5"
          strokeOpacity="0.45"
          fill="none"
        />
        <G fill={FitForgeColors.cardElevated} stroke={FitForgeColors.accent} strokeWidth="2">
          <Circle cx="100" cy="46" r="14" />
          <Path d="M74 70 L126 70 L118 118 L82 118 Z" />
          <Path d="M74 72 L52 108 L64 114 L82 86" />
          <Path d="M126 72 L148 108 L136 114 L118 86" />
          <Path d="M84 118 L76 164 L92 164 L98 128" />
          <Path d="M116 118 L124 164 L108 164 L102 128" />
        </G>
      </Svg>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>3D ATHLETE RIG · LIGHTWEIGHT</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: FitForgeRadii.lg,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  badge: {
    position: 'absolute',
    bottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  badgeText: {
    color: FitForgeColors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
});
