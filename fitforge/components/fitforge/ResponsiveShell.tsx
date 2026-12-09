import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FitForgeColors, FitForgeSpacing } from '@/constants/theme';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import type { NavDestinationKey } from '@/types/fitforge';
import { RightInsightsPanel } from './RightInsightsPanel';
import { SidebarNav } from './SidebarNav';

interface ResponsiveShellProps {
  activeDestination: NavDestinationKey;
  showRightPanel?: boolean;
  children: React.ReactNode;
}

export function ResponsiveShell({
  activeDestination,
  showRightPanel = false,
  children,
}: ResponsiveShellProps) {
  const { isDesktop, isWideDesktop } = useResponsiveLayout();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: isDesktop ? 0 : insets.top }]}>
      <View style={styles.body}>
        {isDesktop && <SidebarNav activeDestination={activeDestination} />}

        <View style={styles.mainColumn}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={[
              styles.scrollContent,
              isDesktop ? styles.scrollContentDesktop : styles.scrollContentMobile,
              !isDesktop && { paddingBottom: Math.max(insets.bottom, 16) + 24 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.maxWidthContainer}>{children}</View>
          </ScrollView>
        </View>

        {isWideDesktop && showRightPanel && <RightInsightsPanel />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: FitForgeColors.background,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
  },
  mainColumn: {
    flex: 1,
    minWidth: 0,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
  scrollContentMobile: {
    paddingHorizontal: FitForgeSpacing.lg,
    paddingTop: FitForgeSpacing.lg,
  },
  scrollContentDesktop: {
    paddingHorizontal: FitForgeSpacing.xxxl,
    paddingVertical: FitForgeSpacing.xxl,
  },
  maxWidthContainer: {
    width: '100%',
    maxWidth: 940,
    gap: FitForgeSpacing.xl,
  },
});
