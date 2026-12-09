import { useReducedMotion } from 'react-native-reanimated';

export function useMotionPreferences(lowPower3DOverride: boolean) {
  const systemReducedMotion = useReducedMotion();
  return {
    reducedMotion: Boolean(systemReducedMotion),
    lightweight3D: Boolean(systemReducedMotion) || lowPower3DOverride,
  };
}
