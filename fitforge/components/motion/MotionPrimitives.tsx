import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useMotionPreferences } from '@/hooks/useMotionPreferences';

export function AnimatedEntrance({
  children,
  delay = 0,
  lowPower = false,
}: {
  children: React.ReactNode;
  delay?: number;
  lowPower?: boolean;
}) {
  const { reducedMotion } = useMotionPreferences(lowPower);
  return (
    <Animated.View
      entering={reducedMotion || lowPower ? undefined : FadeInDown.duration(360).delay(delay)}
    >
      {children}
    </Animated.View>
  );
}

export function ScalePressable({
  children,
  onPress,
  style,
  accessibilityLabel,
  accessibilityRole = 'button',
}: {
  children: React.ReactNode;
  onPress: () => void;
  style?: object | object[];
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'menuitem' | 'tab';
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        style,
        pressed && { transform: [{ scale: 0.97 }], opacity: 0.88 },
      ]}
    >
      {children}
    </Pressable>
  );
}

export function CountUpText({
  value,
  suffix = '',
  prefix = '',
  style,
  lowPower = false,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  style?: object;
  lowPower?: boolean;
}) {
  const { reducedMotion } = useMotionPreferences(lowPower);
  const [displayValue, setDisplayValue] = useState<number>(value);
  const lastTargetRef = useRef<number>(value);

  useEffect(() => {
    if (reducedMotion || lowPower) {
      lastTargetRef.current = value;
      return;
    }

    const startVal = lastTargetRef.current;
    const diff = value - startVal;
    lastTargetRef.current = value;
    if (diff === 0) return;

    let frame = 0;
    const totalFrames = 18;
    let rafId = 0;

    const tick = () => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startVal + diff * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, reducedMotion, lowPower]);

  const shownValue = reducedMotion || lowPower ? value : displayValue;

  return (
    <Text style={style}>
      {prefix}
      {shownValue.toLocaleString()}
      {suffix}
    </Text>
  );
}

export function SkeletonCard({ height = 96 }: { height?: number }) {
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 750 }),
        withTiming(0.45, { duration: 750 })
      ),
      -1,
      true
    );
  }, [opacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.skeleton, { height }, animStyle]}>
      <View style={styles.skeletonBarLg} />
      <View style={styles.skeletonBarSm} />
    </Animated.View>
  );
}

export function ActivityRingsSvg({
  caloriesRatio,
  trainRatio,
  waterRatio,
  size = 152,
}: {
  caloriesRatio: number;
  trainRatio: number;
  waterRatio: number;
  size?: number;
}) {
  const center = size / 2;
  const strokeWidth = 11;
  const rOuter = center - 10;
  const rMid = rOuter - 15;
  const rInner = rMid - 15;

  const rings = [
    { r: rOuter, ratio: Math.min(1, Math.max(0.05, caloriesRatio)), color: FitForgeColors.accent },
    { r: rMid, ratio: Math.min(1, Math.max(0.05, trainRatio)), color: FitForgeColors.success },
    { r: rInner, ratio: Math.min(1, Math.max(0.05, waterRatio)), color: FitForgeColors.info },
  ];

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        {rings.map((ring, idx) => {
          const circumference = 2 * Math.PI * ring.r;
          const dashOffset = circumference * (1 - ring.ratio);
          return (
            <React.Fragment key={idx}>
              <Circle
                cx={center}
                cy={center}
                r={ring.r}
                stroke={FitForgeColors.surface}
                strokeWidth={strokeWidth}
                fill="none"
              />
              <Circle
                cx={center}
                cy={center}
                r={ring.r}
                stroke={ring.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                fill="none"
                transform={`rotate(-90 ${center} ${center})`}
              />
            </React.Fragment>
          );
        })}
      </Svg>
      <View style={styles.ringsCenterLabel}>
        <Text style={styles.ringsPct}>
          {Math.round(((caloriesRatio + trainRatio + waterRatio) / 3) * 100)}%
        </Text>
        <Text style={styles.ringsSub}>DAILY</Text>
      </View>
    </View>
  );
}

export function CelebrationBanner({
  message,
  onDismiss,
}: {
  message: string | null;
  onDismiss: () => void;
}) {
  if (!message) return null;

  return (
    <Animated.View entering={FadeInDown.duration(280)} style={styles.celebration}>
      <View style={styles.celebrationLeft}>
        <View style={styles.celebrationIcon}>
          <Ionicons name="trophy" size={18} color={FitForgeColors.textOnAccent} />
        </View>
        <Text style={styles.celebrationText}>{message}</Text>
      </View>
      <Pressable
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel="Dismiss celebration message"
        style={styles.celebrationClose}
      >
        <Ionicons name="close" size={16} color={FitForgeColors.accent} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    justifyContent: 'center',
    gap: 10,
  },
  skeletonBarLg: {
    width: '55%',
    height: 16,
    borderRadius: 6,
    backgroundColor: FitForgeColors.cardElevated,
  },
  skeletonBarSm: {
    width: '35%',
    height: 12,
    borderRadius: 6,
    backgroundColor: FitForgeColors.surface,
  },
  ringsCenterLabel: {
    position: 'absolute',
    alignItems: 'center',
  },
  ringsPct: {
    color: FitForgeColors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  ringsSub: {
    color: FitForgeColors.textMuted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  celebration: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.accent,
    borderRadius: FitForgeRadii.lg,
    padding: FitForgeSpacing.md,
  },
  celebrationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  celebrationIcon: {
    width: 34,
    height: 34,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  celebrationText: {
    color: FitForgeColors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
  },
  celebrationClose: {
    padding: 6,
  },
});
