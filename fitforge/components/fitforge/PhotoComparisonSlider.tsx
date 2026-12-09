import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';

export function PhotoComparisonSlider() {
  const [sliderRatio, setSliderRatio] = useState<number>(0.5);
  const containerWidthRef = useRef<number>(320);

  const splitPct = Math.round(sliderRatio * 100);

  const handleTouchMove = (locationX: number) => {
    const w = Math.max(containerWidthRef.current, 1);
    const next = Math.min(0.92, Math.max(0.08, locationX / w));
    setSliderRatio(next);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>VISUAL CHECK-IN SLIDER</Text>
          <Text style={styles.title}>Progress Comparison</Text>
        </View>
        <Text style={styles.ratioBadge}>{splitPct}% Split</Text>
      </View>

      <Text style={styles.subtitle}>
        Reference comparison slider (camera/gallery uploads connect in Stage 2). Drag slider or use quick split controls.
      </Text>

      <View
        style={styles.stage}
        onLayout={(e) => {
          containerWidthRef.current = e.nativeEvent.layout.width;
        }}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={(e) => handleTouchMove(e.nativeEvent.locationX)}
        onResponderMove={(e) => handleTouchMove(e.nativeEvent.locationX)}
      >
        {/* Base Layer: Week 1 Baseline */}
        <View style={[styles.pane, styles.paneBefore]}>
          <Svg width={150} height={175} viewBox="0 0 150 175">
            <Circle cx="75" cy="30" r="14" fill="#232842" />
            <Path d="M48 54 L102 54 L94 116 L56 116 Z" fill="#232842" />
            <Rect x="56" y="118" width="16" height="48" rx="6" fill="#232842" />
            <Rect x="78" y="118" width="16" height="48" rx="6" fill="#232842" />
          </Svg>
          <View style={styles.tagLeft}>
            <Text style={styles.tagText}>BASELINE · 76.1 kg</Text>
          </View>
        </View>

        {/* Overlay Layer: Current Frame Clipped by Width */}
        <View style={[styles.paneAfterOverlay, { width: `${splitPct}%` }]}>
          <View style={styles.paneAfterInner}>
            <Svg width={150} height={175} viewBox="0 0 150 175">
              <Circle cx="75" cy="30" r="14" fill={FitForgeColors.accent} fillOpacity={0.85} />
              <Path d="M43 52 L107 52 L92 116 L58 116 Z" fill={FitForgeColors.accent} fillOpacity={0.75} />
              <Rect x="56" y="118" width="16" height="48" rx="6" fill={FitForgeColors.accent} fillOpacity={0.75} />
              <Rect x="78" y="118" width="16" height="48" rx="6" fill={FitForgeColors.accent} fillOpacity={0.75} />
            </Svg>
          </View>
          <View style={styles.tagRight}>
            <Text style={styles.tagTextAccent}>CURRENT · 74.8 kg</Text>
          </View>
        </View>

        {/* Divider Handle */}
        <View style={[styles.dividerLine, { left: `${splitPct}%` }]}>
          <View style={styles.handleKnob}>
            <Ionicons name="code-outline" size={14} color={FitForgeColors.textOnAccent} />
          </View>
        </View>
      </View>

      <View style={styles.presetsRow}>
        {[0.2, 0.5, 0.8].map((val) => {
          const pct = Math.round(val * 100);
          return (
            <Pressable
              key={val}
              onPress={() => setSliderRatio(val)}
              accessibilityRole="button"
              accessibilityLabel={`Set comparison slider to ${pct}%`}
              style={[styles.presetBtn, Math.abs(sliderRatio - val) < 0.08 && styles.presetBtnActive]}
            >
              <Text style={styles.presetText}>{pct}%</Text>
            </Pressable>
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
    gap: FitForgeSpacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  ratioBadge: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '800',
  },
  subtitle: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  stage: {
    height: 200,
    borderRadius: FitForgeRadii.lg,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
    overflow: 'hidden',
    position: 'relative',
  },
  pane: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paneBefore: {
    backgroundColor: '#101613',
  },
  paneAfterOverlay: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#16211A',
    overflow: 'hidden',
  },
  paneAfterInner: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagLeft: {
    position: 'absolute',
    right: 10,
    top: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.card,
  },
  tagText: {
    color: FitForgeColors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  tagRight: {
    position: 'absolute',
    left: 10,
    top: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accentMuted,
  },
  tagTextAccent: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '800',
  },
  dividerLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: FitForgeColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleKnob: {
    width: 28,
    height: 28,
    borderRadius: 99,
    backgroundColor: FitForgeColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  presetBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  presetBtnActive: {
    borderColor: FitForgeColors.accent,
    backgroundColor: FitForgeColors.accentMuted,
  },
  presetText: {
    color: FitForgeColors.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
});
