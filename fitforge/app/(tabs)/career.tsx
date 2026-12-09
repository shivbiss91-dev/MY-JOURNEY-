import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ResponsiveShell } from '@/components/fitforge/ResponsiveShell';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';

type CareerTab = 'roadmap' | 'learning' | 'practice';

export default function CareerScreen() {
  const {
    activeCareer,
    setActiveCareer,
    careerCategories,
    careerStages,
    toggleStageCompleted,
    freeResources,
    practiceTasks,
    togglePracticeTask,
    user,
  } = useFitForge();

  const [tab, setTab] = useState<CareerTab>('roadmap');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const [showCareerPicker, setShowCareerPicker] = useState<boolean>(false);

  const filteredResources = freeResources.filter((r) => {
    const matchesLevel = levelFilter === 'All' || r.level === levelFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      q.length === 0 ||
      r.title.toLowerCase().includes(q) ||
      r.provider.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q);
    return matchesLevel && matchesQuery;
  });

  const practiceCompletedCount = practiceTasks.filter((t) => t.isCompleted).length;

  return (
    <ResponsiveShell activeDestination="career">
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.kicker}>MY JOURNEY · SKILL & CAREER BUILDER</Text>
          <Text style={styles.title}>{activeCareer}</Text>
          <Text style={styles.subtitle}>
            9-stage progression roadmap, verified zero-cost learning platforms, and non-punitive daily practice.
          </Text>
        </View>

        <Pressable
          onPress={() => setShowCareerPicker((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel="Change active career path"
          style={({ pressed }) => [styles.switchBtn, pressed && styles.pressed]}
        >
          <Ionicons name="swap-horizontal-outline" size={16} color={FitForgeColors.accent} />
          <Text style={styles.switchBtnText}>Switch Career</Text>
        </Pressable>
      </View>

      {showCareerPicker && (
        <View style={styles.pickerCard}>
          <Text style={styles.pickerTitle}>DISCOVERY LIBRARY · SELECT PRIMARY FIELD</Text>
          {careerCategories.map((cat) => (
            <View key={cat.category} style={styles.pickerCategory}>
              <Text style={styles.pickerCatName}>{cat.category}</Text>
              <View style={styles.chipWrap}>
                {cat.fields.map((field) => {
                  const isSel = activeCareer === field;
                  return (
                    <Pressable
                      key={field}
                      onPress={() => {
                        setActiveCareer(field);
                        setShowCareerPicker(false);
                      }}
                      style={[styles.chip, isSel && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, isSel && styles.chipTextActive]}>{field}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={styles.tabRow}>
        {(
          [
            { key: 'roadmap', label: 'Career Roadmap' },
            { key: 'learning', label: 'Free Learning Hub' },
            { key: 'practice', label: `Daily Practice (${practiceCompletedCount}/${practiceTasks.length})` },
          ] as { key: CareerTab; label: string }[]
        ).map((item) => {
          const isSel = tab === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setTab(item.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSel }}
              style={[styles.tabPill, isSel && styles.tabPillActive]}
            >
              <Text style={[styles.tabPillText, isSel && styles.tabPillTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {tab === 'roadmap' && (
        <View style={styles.sectionList}>
          {careerStages.map((stage) => {
            const isDone = stage.status === 'completed';
            const isCurrent = stage.status === 'in_progress';
            return (
              <Pressable
                key={stage.number}
                onPress={() => toggleStageCompleted(stage.number)}
                accessibilityRole="button"
                accessibilityLabel={`Stage ${stage.number}: ${stage.title}, status ${stage.status}`}
                style={({ pressed }) => [
                  styles.stageCard,
                  isCurrent && styles.stageCardCurrent,
                  isDone && styles.stageCardDone,
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.stageNumBox,
                    isDone && styles.stageNumDone,
                    isCurrent && styles.stageNumCurrent,
                  ]}
                >
                  {isDone ? (
                    <Ionicons name="checkmark" size={16} color={FitForgeColors.textOnAccent} />
                  ) : (
                    <Text style={[styles.stageNumText, isCurrent && styles.stageNumTextCurrent]}>
                      {stage.number}
                    </Text>
                  )}
                </View>

                <View style={styles.stageInfo}>
                  <View style={styles.stageTop}>
                    <Text style={styles.stageTitle}>{stage.title}</Text>
                    <View style={[styles.statusTag, isDone && styles.statusTagDone]}>
                      <Text style={[styles.statusTagText, isDone && styles.statusTagTextDone]}>
                        {isDone ? 'COMPLETED' : isCurrent ? 'CURRENT' : 'UPCOMING'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.stageDesc}>{stage.description}</Text>
                  <Text style={styles.stageMeta}>
                    Est. {stage.estimatedWeeks} weeks · Tap to toggle completion (+120 XP)
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      {tab === 'learning' && (
        <View style={styles.sectionList}>
          <View style={styles.searchCard}>
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search SWAYAM, freeCodeCamp, Microsoft Learn..."
              placeholderTextColor={FitForgeColors.textMuted}
              style={styles.searchInput}
            />
            <View style={styles.chipWrap}>
              {['All', 'Beginner', 'Intermediate', 'All Levels'].map((lvl) => {
                const isSel = levelFilter === lvl;
                return (
                  <Pressable
                    key={lvl}
                    onPress={() => setLevelFilter(lvl)}
                    style={[styles.chip, isSel && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, isSel && styles.chipTextActive]}>{lvl}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {filteredResources.map((res) => (
            <View key={res.id} style={styles.resourceCard}>
              <View style={styles.resourceTop}>
                <View style={styles.providerPill}>
                  <Text style={styles.providerText}>{res.provider}</Text>
                </View>
                {res.hasCertificate && (
                  <View style={styles.certBadge}>
                    <Ionicons name="shield-checkmark" size={13} color={FitForgeColors.accent} />
                    <Text style={styles.certText}>Free Verified Certificate</Text>
                  </View>
                )}
              </View>

              <Text style={styles.resourceTitle}>{res.title}</Text>
              <Text style={styles.resourceDesc}>{res.description}</Text>

              <View style={styles.resourceFooter}>
                <Text style={styles.resourceMeta}>
                  {res.level} · {res.duration} · 100% Free Access
                </Text>
                <Pressable
                  onPress={() => Linking.openURL(res.url)}
                  accessibilityRole="link"
                  accessibilityLabel={`Open ${res.provider} course portal`}
                  style={({ pressed }) => [styles.openLinkBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.openLinkText}>Open Portal</Text>
                  <Ionicons name="open-outline" size={14} color={FitForgeColors.accent} />
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      )}

      {tab === 'practice' && (
        <View style={styles.sectionList}>
          <View style={styles.practiceBanner}>
            <View style={styles.practiceLeft}>
              <Text style={styles.practiceBannerTitle}>
                Day {user.streakDays} · Consistent Skill Progression
              </Text>
              <Text style={styles.practiceBannerSub}>
                {practiceCompletedCount} of {practiceTasks.length} tasks done · Sustainable pace, zero guilt if you rest.
              </Text>
            </View>
            <View style={styles.xpPill}>
              <Text style={styles.xpPillText}>{user.xpPoints} XP</Text>
            </View>
          </View>

          {practiceTasks.map((task) => (
            <Pressable
              key={task.id}
              onPress={() => togglePracticeTask(task.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: task.isCompleted }}
              style={({ pressed }) => [
                styles.taskCard,
                task.isCompleted && styles.taskCardDone,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.checkBox, task.isCompleted && styles.checkBoxDone]}>
                {task.isCompleted && (
                  <Ionicons name="checkmark" size={15} color={FitForgeColors.textOnAccent} />
                )}
              </View>
              <View style={styles.taskInfo}>
                <Text style={[styles.taskTitle, task.isCompleted && styles.taskTitleDone]}>
                  {task.title}
                </Text>
                <Text style={styles.taskMeta}>
                  {task.category} · {task.estimatedMinutes} min · +{task.xpReward} XP
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  headerText: {
    flex: 1,
    minWidth: 220,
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
  switchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: FitForgeRadii.md,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  switchBtnText: {
    color: FitForgeColors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  pickerCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
    padding: FitForgeSpacing.lg,
    gap: 14,
  },
  pickerTitle: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  pickerCategory: {
    gap: 8,
  },
  pickerCatName: {
    color: FitForgeColors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  tabRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tabPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.card,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  tabPillActive: {
    backgroundColor: FitForgeColors.accent,
    borderColor: FitForgeColors.accent,
  },
  tabPillText: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  tabPillTextActive: {
    color: FitForgeColors.textOnAccent,
  },
  sectionList: {
    gap: FitForgeSpacing.md,
  },
  stageCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
  },
  stageCardCurrent: {
    borderColor: FitForgeColors.accent,
  },
  stageCardDone: {
    borderColor: FitForgeColors.accentBorder,
  },
  stageNumBox: {
    width: 34,
    height: 34,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stageNumDone: {
    backgroundColor: FitForgeColors.accent,
    borderColor: FitForgeColors.accent,
  },
  stageNumCurrent: {
    borderColor: FitForgeColors.accent,
    backgroundColor: FitForgeColors.accentMuted,
  },
  stageNumText: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    fontWeight: '800',
  },
  stageNumTextCurrent: {
    color: FitForgeColors.accent,
  },
  stageInfo: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  stageTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  stageTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
  },
  statusTagDone: {
    backgroundColor: FitForgeColors.accentMuted,
  },
  statusTagText: {
    color: FitForgeColors.textMuted,
    fontSize: 10,
    fontWeight: '800',
  },
  statusTagTextDone: {
    color: FitForgeColors.accent,
  },
  stageDesc: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  stageMeta: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  searchCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: 12,
  },
  searchInput: {
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    borderRadius: FitForgeRadii.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: FitForgeColors.textPrimary,
    fontSize: 14,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  chipActive: {
    backgroundColor: FitForgeColors.accentMuted,
    borderColor: FitForgeColors.accent,
  },
  chipText: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: FitForgeColors.accent,
    fontWeight: '700',
  },
  resourceCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: 8,
  },
  resourceTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  providerPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
  },
  providerText: {
    color: FitForgeColors.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
  certBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accentMuted,
  },
  certText: {
    color: FitForgeColors.accent,
    fontSize: 11,
    fontWeight: '700',
  },
  resourceTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  resourceDesc: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  resourceFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  resourceMeta: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
  },
  openLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
  },
  openLinkText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  practiceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
    padding: FitForgeSpacing.lg,
  },
  practiceLeft: {
    flex: 1,
    minWidth: 200,
    gap: 4,
  },
  practiceBannerTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  practiceBannerSub: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
  },
  xpPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.accent,
  },
  xpPillText: {
    color: FitForgeColors.textOnAccent,
    fontSize: 13,
    fontWeight: '800',
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
  },
  taskCardDone: {
    borderColor: FitForgeColors.accentBorder,
    backgroundColor: FitForgeColors.accentMuted,
  },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxDone: {
    backgroundColor: FitForgeColors.accent,
    borderColor: FitForgeColors.accent,
  },
  taskInfo: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  taskTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  taskTitleDone: {
    color: FitForgeColors.accent,
    textDecorationLine: 'line-through',
  },
  taskMeta: {
    color: FitForgeColors.textMuted,
    fontSize: 12,
  },
  pressed: {
    opacity: 0.8,
  },
});
