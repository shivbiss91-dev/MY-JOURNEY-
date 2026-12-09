import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AiCoachPromoCard } from '@/components/fitforge/AiCoachPromoCard';
import { CareerSnapshotCard } from '@/components/fitforge/CareerSnapshotCard';
import { DailyActivityGrid } from '@/components/fitforge/DailyActivityGrid';
import { FloatingAiOrb } from '@/components/fitforge/FloatingAiOrb';
import { GoalProgressSection } from '@/components/fitforge/GoalProgressSection';
import { RecentActivityList } from '@/components/fitforge/RecentActivityList';
import { ResponsiveShell } from '@/components/fitforge/ResponsiveShell';
import { TodayWorkoutCard } from '@/components/fitforge/TodayWorkoutCard';
import { WeeklyScheduleStrip } from '@/components/fitforge/WeeklyScheduleStrip';
import { WelcomeHeader } from '@/components/fitforge/WelcomeHeader';
import {
  ActivityRingsSvg,
  AnimatedEntrance,
  CelebrationBanner,
  CountUpText,
  SkeletonCard,
} from '@/components/motion/MotionPrimitives';
import { HeroAthlete3D } from '@/components/three/HeroAthlete3D';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

export default function HomeScreen() {
  const { isTablet: isTwoCol, isDesktop } = useResponsiveLayout();
  const {
    isLoadingDashboard,
    celebrationMessage,
    dismissCelebration,
    caloriesLogged,
    workoutDurationMinutes,
    waterLiters,
    growthDna,
    lifeSyncReport,
    futureSelf90d,
    syncStatusLabel,
    lowPower3D,
    setLowPower3D,
  } = useFitForge();

  const caloriesRatio = caloriesLogged / 2400;
  const trainRatio = workoutDurationMinutes / 50;
  const waterRatio = waterLiters / 3.0;

  return (
    <View style={styles.screenWrap}>
      <ResponsiveShell activeDestination="home" showRightPanel>
        <WelcomeHeader />

        <CelebrationBanner message={celebrationMessage} onDismiss={dismissCelebration} />

        {isLoadingDashboard ? (
          <View style={styles.skeletonStack}>
            <SkeletonCard height={210} />
            <SkeletonCard height={120} />
          </View>
        ) : (
          <>
            {/* Cinematic 3D Hero + Animated Activity Rings */}
            <AnimatedEntrance lowPower={lowPower3D}>
              <View style={[styles.heroGrid, !isDesktop && styles.heroStack]}>
                <View style={styles.heroLeft}>
                  <HeroAthlete3D height={240} lightweight={lowPower3D} />
                </View>

                <View style={styles.ringsCard}>
                  <View style={styles.ringsTop}>
                    <View>
                      <Text style={styles.ringsKicker}>DAILY RINGS</Text>
                      <Text style={styles.ringsTitle}>Live Readiness</Text>
                    </View>
                    <Pressable
                      onPress={() => setLowPower3D(!lowPower3D)}
                      accessibilityRole="button"
                      accessibilityLabel="Toggle lightweight 3D mode"
                      style={styles.perfPill}
                    >
                      <Ionicons
                        name={lowPower3D ? 'leaf-outline' : 'cube-outline'}
                        size={13}
                        color={FitForgeColors.accent}
                      />
                      <Text style={styles.perfText}>{lowPower3D ? 'Lite 3D' : 'WebGL 3D'}</Text>
                    </Pressable>
                  </View>

                  <View style={styles.ringsBody}>
                    <ActivityRingsSvg
                      caloriesRatio={caloriesRatio}
                      trainRatio={trainRatio}
                      waterRatio={waterRatio}
                      size={146}
                    />

                    <View style={styles.ringStats}>
                      <View style={styles.ringStatRow}>
                        <View style={[styles.ringDot, { backgroundColor: FitForgeColors.accent }]} />
                        <View>
                          <Text style={styles.ringStatLabel}>Calories</Text>
                          <CountUpText
                            value={caloriesLogged}
                            suffix=" / 2,400"
                            style={styles.ringStatVal}
                            lowPower={lowPower3D}
                          />
                        </View>
                      </View>

                      <View style={styles.ringStatRow}>
                        <View style={[styles.ringDot, { backgroundColor: FitForgeColors.success }]} />
                        <View>
                          <Text style={styles.ringStatLabel}>Workout</Text>
                          <CountUpText
                            value={workoutDurationMinutes}
                            suffix=" / 50 min"
                            style={styles.ringStatVal}
                            lowPower={lowPower3D}
                          />
                        </View>
                      </View>

                      <View style={styles.ringStatRow}>
                        <View style={[styles.ringDot, { backgroundColor: FitForgeColors.info }]} />
                        <View>
                          <Text style={styles.ringStatLabel}>Hydration</Text>
                          <Text style={styles.ringStatVal}>{waterLiters.toFixed(2)} / 3.0 L</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            </AnimatedEntrance>

            <AnimatedEntrance delay={60} lowPower={lowPower3D}>
              <TodayWorkoutCard />
            </AnimatedEntrance>

            <AnimatedEntrance delay={90} lowPower={lowPower3D}>
              <View style={styles.twinCard}>
                <View style={styles.ringsTop}>
                  <Text style={styles.ringsKicker}>DIGITAL TWIN · PROACTIVE BRIEFING</Text>
                  <Text style={styles.ringStatLabel}>{syncStatusLabel}</Text>
                </View>
                <View style={styles.twinRow}>
                  <View style={styles.twinPill}>
                    <Text style={styles.ringStatLabel}>Growth DNA</Text>
                    <Text style={styles.ringStatVal}>{growthDna.overallIndex}%</Text>
                  </View>
                  <View style={styles.twinPill}>
                    <Text style={styles.ringStatLabel}>Life Alignment</Text>
                    <Text style={styles.ringStatVal}>{lifeSyncReport.alignmentScore}%</Text>
                  </View>
                  <View style={styles.twinPill}>
                    <Text style={styles.ringStatLabel}>90d Pace Projection</Text>
                    <Text style={styles.ringStatVal}>{futureSelf90d.projectedXp.toLocaleString()} XP</Text>
                  </View>
                </View>
              </View>
            </AnimatedEntrance>

            <AnimatedEntrance delay={110} lowPower={lowPower3D}>
              <CareerSnapshotCard />
            </AnimatedEntrance>

            <AnimatedEntrance delay={150} lowPower={lowPower3D}>
              <WeeklyScheduleStrip />
            </AnimatedEntrance>

            <AnimatedEntrance delay={190} lowPower={lowPower3D}>
              <DailyActivityGrid />
            </AnimatedEntrance>

            <AnimatedEntrance delay={230} lowPower={lowPower3D}>
              <View style={[styles.splitRow, !isTwoCol && styles.splitColumn]}>
                <View style={styles.splitColItem}>
                  <GoalProgressSection />
                </View>
                <View style={styles.splitColItem}>
                  <RecentActivityList />
                </View>
              </View>
            </AnimatedEntrance>

            <AnimatedEntrance delay={260} lowPower={lowPower3D}>
              <AiCoachPromoCard />
            </AnimatedEntrance>
          </>
        )}
      </ResponsiveShell>

      <FloatingAiOrb />
    </View>
  );
}

const styles = StyleSheet.create({
  screenWrap: {
    flex: 1,
  },
  skeletonStack: {
    gap: FitForgeSpacing.lg,
  },
  heroGrid: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: FitForgeSpacing.lg,
  },
  heroStack: {
    flexDirection: 'column',
  },
  heroLeft: {
    flex: 1.15,
    minWidth: 0,
  },
  ringsCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    justifyContent: 'space-between',
    gap: FitForgeSpacing.md,
  },
  ringsTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  ringsKicker: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.0,
  },
  ringsTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  perfPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
  },
  perfText: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '700',
  },
  ringsBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: FitForgeSpacing.md,
  },
  ringStats: {
    gap: 10,
  },
  ringStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  ringDot: {
    width: 9,
    height: 9,
    borderRadius: 99,
  },
  ringStatLabel: {
    color: FitForgeColors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  ringStatVal: {
    color: FitForgeColors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: FitForgeSpacing.xl,
  },
  splitColumn: {
    flexDirection: 'column',
  },
  splitColItem: {
    flex: 1,
    minWidth: 0,
  },
  twinCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: 10,
  },
  twinRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  twinPill: {
    flex: 1,
    minWidth: 140,
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.md,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: 12,
    gap: 3,
  },
});
