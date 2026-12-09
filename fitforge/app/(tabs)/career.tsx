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
    careerReadinessScore,
    applications,
    addCareerApplication,
    cycleApplicationStatus,
    freeResources,
    flashcards,
    reviewFlashcardSm2,
    learningNotes,
    addLearningNote,
    practiceTasks,
    togglePracticeTask,
    practiceChallenges,
    practiceSubmissions,
    submitPracticeChallenge,
    user,
  } = useFitForge();

  const [tab, setTab] = useState<CareerTab>('roadmap');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const [showCareerPicker, setShowCareerPicker] = useState<boolean>(false);
  const [companyInput, setCompanyInput] = useState('');
  const [roleInput, setRoleInput] = useState('');
  const [flippedCardIds, setFlippedCardIds] = useState<string[]>([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [selectedChallengeId, setSelectedChallengeId] = useState(practiceChallenges[0]?.id ?? 'prac-code-1');
  const [practiceAnswer, setPracticeAnswer] = useState('');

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
          <View style={styles.pickerCard}>
            <View style={styles.stageTop}>
              <Text style={styles.pickerTitle}>CAREER READINESS ENGINE</Text>
              <Text style={styles.xpPillText}>{careerReadinessScore}% Ready</Text>
            </View>
            <Text style={styles.stageMeta}>
              Calculated from completed roadmap stages (45%), verified practice passes (35%), and active job pipeline (20%).
            </Text>

            <Text style={[styles.pickerTitle, { marginTop: 6 }]}>INTERNSHIP & JOB TRACKER</Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <TextInput
                value={companyInput}
                onChangeText={setCompanyInput}
                placeholder="Company"
                placeholderTextColor={FitForgeColors.textMuted}
                style={[styles.searchInput, { flex: 1, minWidth: 130 }]}
              />
              <TextInput
                value={roleInput}
                onChangeText={setRoleInput}
                placeholder="Role title"
                placeholderTextColor={FitForgeColors.textMuted}
                style={[styles.searchInput, { flex: 1, minWidth: 140 }]}
              />
              <Pressable
                onPress={() => {
                  addCareerApplication(companyInput, roleInput);
                  setCompanyInput('');
                  setRoleInput('');
                }}
                style={styles.switchBtn}
              >
                <Text style={styles.switchBtnText}>Track</Text>
              </Pressable>
            </View>

            {applications.map((app) => (
              <Pressable
                key={app.id}
                onPress={() => cycleApplicationStatus(app.id)}
                style={styles.appRow}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.stageTitle}>{app.roleTitle}</Text>
                  <Text style={styles.stageMeta}>{app.company} · Tap badge to cycle status</Text>
                </View>
                <View style={styles.statusTag}>
                  <Text style={styles.statusTagText}>{app.status.toUpperCase()}</Text>
                </View>
              </Pressable>
            ))}
          </View>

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

          {/* Learn OS: SM-2 Spaced Repetition Flashcards */}
          <View style={styles.pickerCard}>
            <Text style={styles.pickerTitle}>SPACED REPETITION FLASHCARDS (SM-2)</Text>
            {flashcards.map((card) => {
              const flipped = flippedCardIds.includes(card.id);
              return (
                <View key={card.id} style={styles.flashcardBox}>
                  <Pressable
                    onPress={() =>
                      setFlippedCardIds((p) => (p.includes(card.id) ? p.filter((x) => x !== card.id) : [...p, card.id]))
                    }
                  >
                    <Text style={styles.stageMeta}>
                      {card.topic} · Interval {card.intervalDays}d · Ease {card.easeFactor}
                    </Text>
                    <Text style={styles.stageTitle}>{flipped ? card.backAnswer : card.frontPrompt}</Text>
                    <Text style={styles.stageMeta}>{flipped ? 'Rate recall below (+20 XP):' : 'Tap card to reveal answer'}</Text>
                  </Pressable>
                  <View style={styles.chipWrap}>
                    {[
                      { q: 1, label: 'Again' },
                      { q: 3, label: 'Good' },
                      { q: 5, label: 'Easy' },
                    ].map((opt) => (
                      <Pressable
                        key={opt.label}
                        onPress={() => reviewFlashcardSm2(card.id, opt.q)}
                        accessibilityRole="button"
                        accessibilityLabel={`Grade flashcard ${opt.label}`}
                        style={styles.chip}
                      >
                        <Text style={styles.chipText}>{opt.label}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              );
            })}

            <Text style={[styles.pickerTitle, { marginTop: 6 }]}>LEARNING NOTES</Text>
            <TextInput
              value={noteTitle}
              onChangeText={setNoteTitle}
              placeholder="Note title..."
              placeholderTextColor={FitForgeColors.textMuted}
              style={styles.searchInput}
            />
            <TextInput
              value={noteBody}
              onChangeText={setNoteBody}
              placeholder="Key takeaway or formula..."
              placeholderTextColor={FitForgeColors.textMuted}
              style={styles.searchInput}
            />
            <Pressable
              onPress={() => {
                addLearningNote(noteTitle, noteBody);
                setNoteTitle('');
                setNoteBody('');
              }}
              style={styles.switchBtn}
            >
              <Text style={styles.switchBtnText}>Save Study Note</Text>
            </Pressable>
            {learningNotes.map((n) => (
              <View key={n.id} style={styles.appRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stageTitle}>{n.title}</Text>
                  <Text style={styles.stageDesc}>{n.content}</Text>
                </View>
              </View>
            ))}
          </View>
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

          {/* Interactive Practice OS Verification Challenges */}
          <View style={styles.pickerCard}>
            <Text style={styles.pickerTitle}>SKILL VERIFICATION CHALLENGES</Text>
            <View style={styles.chipWrap}>
              {practiceChallenges.map((ch) => (
                <Pressable
                  key={ch.id}
                  onPress={() => setSelectedChallengeId(ch.id)}
                  style={[styles.chip, selectedChallengeId === ch.id && styles.chipActive]}
                >
                  <Text style={[styles.chipText, selectedChallengeId === ch.id && styles.chipTextActive]}>
                    {ch.title}
                  </Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              value={practiceAnswer}
              onChangeText={setPracticeAnswer}
              placeholder="Write your approach, complexity analysis, or STAR explanation..."
              placeholderTextColor={FitForgeColors.textMuted}
              multiline
              style={[styles.searchInput, { minHeight: 70 }]}
            />
            <Pressable
              onPress={() => {
                if (!practiceAnswer.trim()) return;
                submitPracticeChallenge(selectedChallengeId, practiceAnswer);
                setPracticeAnswer('');
              }}
              accessibilityRole="button"
              accessibilityLabel="Submit and verify practice challenge"
              style={styles.switchBtn}
            >
              <Text style={styles.switchBtnText}>Submit & Verify Skill</Text>
            </Pressable>

            {practiceSubmissions.map((sub) => (
              <View key={sub.id} style={styles.appRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stageTitle}>{sub.title}</Text>
                  <Text style={styles.stageMeta}>
                    Score: {sub.score}% · {sub.passed ? 'VERIFIED PASS' : 'NEEDS REVISION'} · +{sub.xpAwarded} XP
                  </Text>
                </View>
              </View>
            ))}
          </View>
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
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.md,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: 12,
  },
  flashcardBox: {
    backgroundColor: FitForgeColors.surface,
    borderRadius: FitForgeRadii.md,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: 12,
    gap: 8,
  },
});
