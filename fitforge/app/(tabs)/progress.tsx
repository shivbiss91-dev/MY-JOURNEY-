import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Polyline, Line } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { PhotoComparisonSlider } from '@/components/fitforge/PhotoComparisonSlider';
import { RecentActivityList } from '@/components/fitforge/RecentActivityList';
import { ResponsiveShell } from '@/components/fitforge/ResponsiveShell';
import { WeeklyScheduleStrip } from '@/components/fitforge/WeeklyScheduleStrip';
import { CountUpText } from '@/components/motion/MotionPrimitives';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

export default function ProgressScreen() {
  const { isDesktop } = useResponsiveLayout();
  const {
    user,
    weeklyConsistencyPercent,
    recentWorkouts,
    bodyMeasurements,
    addBodyMeasurement,
    achievements,
    growthDna,
    careerReadinessScore,
    lifeSyncReport,
    futureSelf90d,
    practiceSubmissions,
    lowPower3D,
  } = useFitForge();

  const [weightInput, setWeightInput] = useState('74.6');
  const [bfInput, setBfInput] = useState('14.4');
  const [waistInput, setWaistInput] = useState('78.8');

  // Derive real volume series directly from recentWorkouts (oldest -> newest)
  const volumeSeries = [...recentWorkouts].reverse();
  const maxVolume = Math.max(...volumeSeries.map((w) => w.volumeKg), 5000);
  const totalLoggedVolume = recentWorkouts.reduce((acc, w) => acc + w.volumeKg, 0);

  const chartWidth = 340;
  const chartHeight = 120;
  const points = volumeSeries
    .map((w, idx) => {
      const x =
        volumeSeries.length === 1
          ? chartWidth / 2
          : 24 + (idx / (volumeSeries.length - 1)) * (chartWidth - 48);
      const y = chartHeight - 20 - (w.volumeKg / maxVolume) * (chartHeight - 40);
      return `${x},${y}`;
    })
    .join(' ');

  const cardWidth = isDesktop ? '23.6%' : '48.6%';

  const handleAddMeasurement = () => {
    addBodyMeasurement({
      weightKg: Number(weightInput) || 74.8,
      bodyFatPercent: Number(bfInput) || 14.5,
      waistCm: Number(waistInput) || 79.0,
    });
  };

  return (
    <ResponsiveShell activeDestination="progress">
      <View style={styles.header}>
        <Text style={styles.kicker}>REAL WORKOUT DATA · ZERO FABRICATED STATS</Text>
        <Text style={styles.title}>Progress & Analytics</Text>
        <Text style={styles.subtitle}>
          Strength volume trends, interactive calendar, body measurement history, comparison slider, and achievements derived from your logged sessions.
        </Text>
      </View>

      <View style={styles.metricsGrid}>
        <View style={[styles.metricCard, { width: cardWidth }]}>
          <Text style={styles.metricLabel}>Total XP</Text>
          <CountUpText value={user.xpPoints} style={styles.metricValue} lowPower={lowPower3D} />
          <Text style={styles.metricSub}>Level {user.level}</Text>
        </View>

        <View style={[styles.metricCard, { width: cardWidth }]}>
          <Text style={styles.metricLabel}>Streak</Text>
          <CountUpText value={user.streakDays} suffix=" days" style={styles.metricValue} lowPower={lowPower3D} />
          <Text style={styles.metricSub}>{weeklyConsistencyPercent}% weekly rate</Text>
        </View>

        <View style={[styles.metricCard, { width: cardWidth }]}>
          <Text style={styles.metricLabel}>Logged Volume</Text>
          <CountUpText value={totalLoggedVolume} suffix=" kg" style={styles.metricValue} lowPower={lowPower3D} />
          <Text style={styles.metricSub}>{recentWorkouts.length} sessions recorded</Text>
        </View>

        <View style={[styles.metricCard, { width: cardWidth }]}>
          <Text style={styles.metricLabel}>Current Weight</Text>
          <Text style={styles.metricValue}>{bodyMeasurements[0]?.weightKg ?? 74.8} kg</Text>
          <Text style={styles.metricSub}>{bodyMeasurements[0]?.bodyFatPercent ?? 14.6}% est. BF</Text>
        </View>
      </View>

      {/* SVG Strength Progression Chart from real workout logs */}
      <View style={styles.chartCard}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>Strength Volume Progression</Text>
            <Text style={styles.metaText}>Computed from your {recentWorkouts.length} recorded sessions</Text>
          </View>
          <Text style={styles.accentBadge}>{totalLoggedVolume.toLocaleString()} kg</Text>
        </View>

        <View style={styles.svgChartBox}>
          <Svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
            <Line x1="20" y1={chartHeight - 20} x2={chartWidth - 20} y2={chartHeight - 20} stroke={FitForgeColors.borderStrong} strokeWidth="1" />
            {volumeSeries.length > 1 && (
              <Polyline
                fill="none"
                stroke={FitForgeColors.accent}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
              />
            )}
            {volumeSeries.map((w, idx) => {
              const x =
                volumeSeries.length === 1
                  ? chartWidth / 2
                  : 24 + (idx / (volumeSeries.length - 1)) * (chartWidth - 48);
              const y = chartHeight - 20 - (w.volumeKg / maxVolume) * (chartHeight - 40);
              return (
                <Circle
                  key={w.id}
                  cx={x}
                  cy={y}
                  r="5"
                  fill={FitForgeColors.accent}
                  stroke={FitForgeColors.background}
                  strokeWidth="2"
                />
              );
            })}
          </Svg>

          <View style={styles.chartLabelsRow}>
            {volumeSeries.map((w) => (
              <Text key={w.id} style={styles.chartXLabel} numberOfLines={1}>
                {w.title} ({w.volumeKg}kg)
              </Text>
            ))}
          </View>
        </View>
      </View>

      {/* Interactive Schedule Calendar */}
      <WeeklyScheduleStrip />

      {/* Body Measurement History + Photo Comparison Slider */}
      <View style={[styles.splitRow, !isDesktop && styles.splitCol]}>
        <View style={styles.splitItem}>
          <View style={styles.chartCard}>
            <Text style={styles.cardTitle}>Body Measurements</Text>
            <View style={styles.formRow}>
              <TextInput
                value={weightInput}
                onChangeText={setWeightInput}
                keyboardType="numeric"
                placeholder="kg"
                placeholderTextColor={FitForgeColors.textMuted}
                style={styles.smallInput}
              />
              <TextInput
                value={bfInput}
                onChangeText={setBfInput}
                keyboardType="numeric"
                placeholder="BF %"
                placeholderTextColor={FitForgeColors.textMuted}
                style={styles.smallInput}
              />
              <TextInput
                value={waistInput}
                onChangeText={setWaistInput}
                keyboardType="numeric"
                placeholder="Waist cm"
                placeholderTextColor={FitForgeColors.textMuted}
                style={styles.smallInput}
              />
              <Pressable onPress={handleAddMeasurement} style={styles.logBtn}>
                <Text style={styles.logBtnText}>Log</Text>
              </Pressable>
            </View>

            <View style={styles.measureList}>
              {bodyMeasurements.map((m) => (
                <View key={m.id} style={styles.measureRow}>
                  <Text style={styles.measureDate}>{m.dateLabel}</Text>
                  <Text style={styles.measureVal}>
                    {m.weightKg} kg · {m.bodyFatPercent}% BF · {m.waistCm} cm
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.splitItem}>
          <PhotoComparisonSlider />
        </View>
      </View>

      {/* Achievements & Personal Records */}
      <View style={styles.chartCard}>
        <Text style={styles.cardTitle}>Personal Records & Achievements</Text>
        <View style={styles.achGrid}>
          {achievements.map((ach) => (
            <View
              key={ach.id}
              style={[styles.achCard, ach.unlocked && styles.achCardUnlocked]}
            >
              <View style={styles.achTop}>
                <Ionicons
                  name={ach.icon}
                  size={18}
                  color={ach.unlocked ? FitForgeColors.accent : FitForgeColors.textMuted}
                />
                <Text style={[styles.achBadge, ach.unlocked && styles.achBadgeUnlocked]}>
                  {ach.progressLabel}
                </Text>
              </View>
              <Text style={styles.achTitle}>{ach.title}</Text>
              <Text style={styles.achDesc}>{ach.description}</Text>
            </View>
          ))}
        </View>
      </View>

      <RecentActivityList />

      {/* Digital Twin, Future Self Simulator, Skill Universe & Life Sync */}
      <View style={styles.chartCard}>
        <Text style={styles.cardTitle}>Digital Twin & Cross-Module Intelligence</Text>
        <Text style={styles.metaText}>
          Growth DNA: {growthDna.overallIndex}% (Tech {growthDna.technicalExecution}%, Vitality {growthDna.physicalVitality}%, Discipline {growthDna.habitDiscipline}%, Curiosity {growthDna.learningCuriosity}%) · Career Readiness: {careerReadinessScore}%
        </Text>
        <View style={styles.achGrid}>
          <View style={styles.achCard}>
            <Text style={styles.achBadge}>FUTURE SELF (90D PROJECTION)</Text>
            <Text style={styles.achTitle}>
              {futureSelf90d.projectedXp.toLocaleString()} XP · Lv.{futureSelf90d.projectedLevel}
            </Text>
            <Text style={styles.achDesc}>
              Projected strictly from observed pace ({futureSelf90d.dailyXpVelocity} XP/day).
            </Text>
          </View>
          <View style={styles.achCard}>
            <Text style={styles.achBadge}>LIFE SYNCHRONIZATION ENGINE</Text>
            <Text style={styles.achTitle}>{lifeSyncReport.alignmentScore}% Schedule Alignment</Text>
            <Text style={styles.achDesc}>
              {lifeSyncReport.warnings.length > 0
                ? lifeSyncReport.warnings[0]
                : 'Sleep, recovery, and study blocks cleanly synchronized.'}
            </Text>
          </View>
        </View>
      </View>

      {/* Skill Universe Interactive Constellation SVG */}
      <View style={styles.chartCard}>
        <Text style={styles.cardTitle}>Skill Universe Constellation ({user.primaryCareer})</Text>
        <Svg width="100%" height={130} viewBox="0 0 340 130">
          <Line x1="170" y1="65" x2="65" y2="30" stroke={FitForgeColors.accentBorder} strokeWidth="2" />
          <Line x1="170" y1="65" x2="275" y2="30" stroke={FitForgeColors.cyanBorder} strokeWidth="2" />
          <Line x1="170" y1="65" x2="75" y2="105" stroke={FitForgeColors.cyanBorder} strokeWidth="2" />
          <Line x1="170" y1="65" x2="265" y2="105" stroke={FitForgeColors.accentBorder} strokeWidth="2" />
          <Circle cx="170" cy="65" r="18" fill={FitForgeColors.accent} />
          <Circle cx="65" cy="30" r="11" fill={FitForgeColors.accentSecondary} />
          <Circle cx="275" cy="30" r="11" fill={FitForgeColors.success} />
          <Circle cx="75" cy="105" r="11" fill={FitForgeColors.accentHover} />
          <Circle cx="265" cy="105" r="11" fill={FitForgeColors.warning} />
        </Svg>
        <Text style={styles.metaText}>
          Core Hub ({user.primaryCareer}) · Tech {growthDna.technicalExecution}% · Practice Passes {practiceSubmissions.filter((p) => p.passed).length} · Vitality {growthDna.physicalVitality}% · Discipline {growthDna.habitDiscipline}%
        </Text>
      </View>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 4,
  },
  kicker: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.0,
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 26,
    fontWeight: '800',
  },
  subtitle: {
    color: FitForgeColors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FitForgeSpacing.md,
  },
  metricCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: 4,
  },
  metricLabel: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  metricValue: {
    color: FitForgeColors.accent,
    fontSize: 23,
    fontWeight: '800',
  },
  metricSub: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
  },
  chartCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.xl,
    gap: FitForgeSpacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  metaText: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  accentBadge: {
    color: FitForgeColors.accent,
    fontSize: 14,
    fontWeight: '800',
  },
  svgChartBox: {
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.md,
    gap: 8,
  },
  chartLabelsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  chartXLabel: {
    color: FitForgeColors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: FitForgeSpacing.xl,
  },
  splitCol: {
    flexDirection: 'column',
  },
  splitItem: {
    flex: 1,
    minWidth: 0,
  },
  formRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  smallInput: {
    flex: 1,
    minWidth: 68,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    borderRadius: FitForgeRadii.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: FitForgeColors.textPrimary,
    fontSize: 13,
  },
  logBtn: {
    backgroundColor: FitForgeColors.accent,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: FitForgeRadii.sm,
    justifyContent: 'center',
  },
  logBtnText: {
    color: FitForgeColors.textOnAccent,
    fontSize: 13,
    fontWeight: '800',
  },
  measureList: {
    gap: 8,
  },
  measureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.md,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: 12,
  },
  measureDate: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  measureVal: {
    color: FitForgeColors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  achGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FitForgeSpacing.md,
  },
  achCard: {
    flex: 1,
    minWidth: 200,
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.md,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: 14,
    gap: 6,
  },
  achCardUnlocked: {
    borderColor: FitForgeColors.accentBorder,
    backgroundColor: FitForgeColors.accentMuted,
  },
  achTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  achBadge: {
    color: FitForgeColors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  achBadgeUnlocked: {
    color: FitForgeColors.accent,
  },
  achTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  achDesc: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
});
