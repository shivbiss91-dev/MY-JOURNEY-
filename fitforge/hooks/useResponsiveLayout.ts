import { useEffect, useState } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { FitForgeBreakpoints } from '@/constants/theme';

export function useResponsiveLayout() {
  const { width: rnWidth, height } = useWindowDimensions();
  const [webWidth, setWebWidth] = useState<number>(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      return window.innerWidth;
    }
    return rnWidth;
  });

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return;
    }

    const syncWidth = () => {
      setWebWidth(window.innerWidth);
    };

    syncWidth();
    window.addEventListener('resize', syncWidth);
    return () => window.removeEventListener('resize', syncWidth);
  }, []);

  const width = Platform.OS === 'web' && webWidth > 0 ? webWidth : rnWidth;

  return {
    width,
    height,
    isCompact: width < 560,
    isTablet: width >= FitForgeBreakpoints.tablet,
    isDesktop: width >= FitForgeBreakpoints.desktop,
    isWideDesktop: width >= FitForgeBreakpoints.wideDesktop,
  };
}
