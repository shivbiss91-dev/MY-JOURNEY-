import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { FitForgeColors } from '@/constants/theme';
import { useMotionPreferences } from '@/hooks/useMotionPreferences';

export function AiCoachOrb({
  isThinking = false,
  size = 64,
  lowPower = false,
}: {
  isThinking?: boolean;
  size?: number;
  lowPower?: boolean;
}) {
  const { reducedMotion } = useMotionPreferences(lowPower);
  const pulse = useSharedValue(1);
  const ringOpacity = useSharedValue(0.35);

  useEffect(() => {
    if (reducedMotion || lowPower) {
      pulse.value = withTiming(1, { duration: 150 });
      ringOpacity.value = withTiming(0.35, { duration: 150 });
      return;
    }

    const duration = isThinking ? 520 : 1600;
    pulse.value = withRepeat(
      withSequence(
        withTiming(isThinking ? 1.12 : 1.05, { duration, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.0, { duration, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    ringOpacity.value = withRepeat(
      withSequence(
        withTiming(isThinking ? 0.75 : 0.5, { duration }),
        withTiming(0.22, { duration })
      ),
      -1,
      true
    );
  }, [isThinking, reducedMotion, lowPower, pulse, ringOpacity]);

  const orbStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [{ scale: pulse.value * 1.18 }],
  }));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          styles.halo,
          { width: size, height: size, borderRadius: size / 2 },
          haloStyle,
        ]}
      />
      <Animated.View
        style={[
          styles.core,
          { width: size * 0.76, height: size * 0.76, borderRadius: (size * 0.76) / 2 },
          orbStyle,
        ]}
      >
        <Ionicons
          name={isThinking ? 'pulse' : 'sparkles'}
          size={size * 0.34}
          color={FitForgeColors.textOnAccent}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  halo: {
    position: 'absolute',
    backgroundColor: FitForgeColors.accentMuted,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  core: {
    backgroundColor: FitForgeColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
