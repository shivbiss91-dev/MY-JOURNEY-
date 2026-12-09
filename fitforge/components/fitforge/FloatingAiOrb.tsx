import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FitForgeColors, FitForgeRadii } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';
import { AiCoachOrb } from './AiCoachOrb';

export function FloatingAiOrb() {
  const router = useRouter();
  const { lowPower3D, gatewayOnline } = useFitForge();

  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <Pressable
        onPress={() => router.navigate('/ai-coach')}
        accessibilityRole="button"
        accessibilityLabel="Open FitForge AI Coach"
        style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
      >
        <AiCoachOrb size={40} lowPower={lowPower3D} />
        <View style={styles.labelCol}>
          <Text style={styles.title}>AI Coach</Text>
          <Text style={styles.sub}>{gatewayOnline ? 'Live :8000' : 'Auto Mode'}</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: 22,
    bottom: 22,
    zIndex: 40,
  },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: FitForgeColors.glass,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
    borderRadius: FitForgeRadii.pill,
    paddingVertical: 8,
    paddingLeft: 8,
    paddingRight: 16,
  },
  labelCol: {
    justifyContent: 'center',
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  sub: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
