import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

export function CareerSnapshotCard() {
  const router = useRouter();
  const { isCompact } = useResponsiveLayout();
  const { activeCareer, careerStages, practiceTasks } = useFitForge();

  const completedStages = careerStages.filter((s) => s.status === 'completed').length;
  const activeStage =
    careerStages.find((s) => s.status === 'in_progress') ?? careerStages[0];
  const practiceDone = practiceTasks.filter((t) => t.isCompleted).length;

  return (
    <View style={styles.card} accessibilityLabel="Active career roadmap and daily practice card">
      <View style={[styles.row, isCompact && styles.rowCompact]}>
        <View style={styles.leftCol}>
          <View style={styles.topTags}>
            <View style={styles.tag}>
              <Ionicons name="map-outline" size={13} color={FitForgeColors.accent} />
              <Text style={styles.tagText}>CAREER PATH · {activeCareer.toUpperCase()}</Text>
            </View>
            <Text style={styles.stageCount}>
              {completedStages}/{careerStages.length} stages complete
            </Text>
          </View>

          <Text style={styles.title}>
            Stage {activeStage.number}: {activeStage.title}
          </Text>
          <Text style={styles.desc}>{activeStage.description}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaChip}>
              <Ionicons name="checkmark-circle-outline" size={15} color={FitForgeColors.accent} />
              <Text style={styles.metaText}>
                Daily Practice: {practiceDone}/{practiceTasks.length} tasks
              </Text>
            </View>
            <View style={styles.metaChip}>
              <Ionicons name="school-outline" size={15} color={FitForgeColors.accent} />
              <Text style={styles.metaText}>7 Free Verified Platforms</Text>
            </View>
          </View>
        </View>

        <Pressable
          onPress={() => router.navigate('/career')}
          accessibilityRole="button"
          accessibilityLabel="Open Career Roadmap and Practice"
          style={({ pressed }) => [
            styles.button,
            isCompact && styles.buttonFull,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.buttonText}>Open Roadmap</Text>
          <Ionicons name="arrow-forward" size={16} color={FitForgeColors.accent} />
        </Pressable>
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
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: FitForgeSpacing.xl,
  },
  rowCompact: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: FitForgeSpacing.lg,
  },
  leftCol: {
    flex: 1,
    minWidth: 0,
    gap: 8,
  },
  topTags: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accentMuted,
  },
  tagText: {
    color: FitForgeColors.accent,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  stageCount: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    color: FitForgeColors.textPrimary,
    fontSize: 19,
    fontWeight: '800',
  },
  desc: {
    color: FitForgeColors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.sm,
  },
  metaText: {
    color: FitForgeColors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: FitForgeRadii.md,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
    minHeight: 48,
  },
  buttonFull: {
    width: '100%',
  },
  buttonText: {
    color: FitForgeColors.accent,
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
