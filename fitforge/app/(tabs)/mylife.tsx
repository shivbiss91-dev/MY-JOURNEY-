import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ResponsiveShell } from '@/components/fitforge/ResponsiveShell';
import { FitForgeColors, FitForgeRadii, FitForgeSpacing } from '@/constants/theme';
import { useFitForge } from '@/context/FitForgeContext';

type LifeTab = 'timetable' | 'habits' | 'goals' | 'nutrition';

export default function MyLifeScreen() {
  const {
    timetable,
    addTimetableTask,
    toggleTimetableItem,
    habits,
    toggleHabit,
    lifeGoals,
    incrementLifeGoal,
    journalEntries,
    addJournalEntry,
    sleepLogs,
    addSleepLog,
    indianFoods,
    meals,
    addMeal,
    macroTotals,
    waterLiters,
    addWater,
  } = useFitForge();

  const [tab, setTab] = useState<LifeTab>('timetable');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('08:30 PM');
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [sleepHours, setSleepHours] = useState('7.5');
  const [sleepQuality, setSleepQuality] = useState('85');
  const [foodQuery, setFoodQuery] = useState('');
  const [journalTitle, setJournalTitle] = useState('');
  const [journalBody, setJournalBody] = useState('');
  const [mealName, setMealName] = useState('');
  const [mealCalories, setMealCalories] = useState('450');
  const [mealProtein, setMealProtein] = useState('32');

  useEffect(() => {
    if (!focusRunning) return;
    const timer = setInterval(() => {
      setFocusSeconds((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [focusRunning]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const filteredFoods = indianFoods.filter((f) =>
    f.name.toLowerCase().includes(foodQuery.trim().toLowerCase())
  );

  const handleSaveJournal = () => {
    if (!journalTitle.trim() || !journalBody.trim()) return;
    addJournalEntry(journalTitle, journalBody);
    setJournalTitle('');
    setJournalBody('');
  };

  const handleAddQuickMeal = () => {
    const cleanName = mealName.trim();
    if (!cleanName) return;
    addMeal({
      name: cleanName,
      category: 'Snack',
      calories: Math.max(50, Number(mealCalories) || 350),
      proteinGrams: Math.max(0, Number(mealProtein) || 25),
      carbGrams: 40,
      fatGrams: 12,
    });
    setMealName('');
  };

  return (
    <ResponsiveShell activeDestination="mylife">
      <View style={styles.header}>
        <Text style={styles.kicker}>MY LIFE · ROUTINES, HABITS & NUTRITION</Text>
        <Text style={styles.title}>Life & Nutrition Hub</Text>
        <Text style={styles.subtitle}>
          Harmonize daily schedules, personal habits, private reflections, and calorie/macro tracking in one place.
        </Text>
      </View>

      <View style={styles.tabRow}>
        {(
          [
            { key: 'timetable', label: 'Timetable' },
            { key: 'habits', label: 'Habits' },
            { key: 'goals', label: 'Goals & Journal' },
            { key: 'nutrition', label: 'Nutrition & Macros' },
          ] as { key: LifeTab; label: string }[]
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

      {tab === 'timetable' && (
        <View style={styles.list}>
          {/* Focus Timer Widget */}
          <View style={styles.formCard}>
            <View style={styles.goalTop}>
              <Text style={styles.subHeader}>DEEP WORK FOCUS TIMER</Text>
              <Text style={styles.accentText}>{formatTimer(focusSeconds)}</Text>
            </View>
            <View style={styles.inlineInputs}>
              <Pressable
                onPress={() => setFocusRunning((r) => !r)}
                style={styles.smallAccentBtn}
              >
                <Text style={styles.smallAccentBtnText}>{focusRunning ? 'Pause' : 'Start Focus'}</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setFocusRunning(false);
                  setFocusSeconds(25 * 60);
                }}
                style={styles.smallAccentBtn}
              >
                <Text style={styles.smallAccentBtnText}>25m</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setFocusRunning(false);
                  setFocusSeconds(50 * 60);
                }}
                style={styles.smallAccentBtn}
              >
                <Text style={styles.smallAccentBtnText}>50m</Text>
              </Pressable>
            </View>
          </View>

          {/* Add Task */}
          <View style={styles.formCard}>
            <Text style={styles.subHeader}>ADD PLANNER TASK</Text>
            <View style={styles.inlineInputs}>
              <TextInput
                value={newTaskTitle}
                onChangeText={setNewTaskTitle}
                placeholder="Task title..."
                placeholderTextColor={FitForgeColors.textMuted}
                style={[styles.input, { flex: 2 }]}
              />
              <TextInput
                value={newTaskTime}
                onChangeText={setNewTaskTime}
                placeholder="Time"
                placeholderTextColor={FitForgeColors.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <Pressable
                onPress={() => {
                  addTimetableTask(newTaskTitle, newTaskTime, 'Career');
                  setNewTaskTitle('');
                }}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>Add</Text>
              </Pressable>
            </View>
          </View>

          {timetable.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => toggleTimetableItem(item.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: item.isCompleted }}
              style={({ pressed }) => [
                styles.rowCard,
                item.isCompleted && styles.rowCardDone,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.checkBox, item.isCompleted && styles.checkBoxDone]}>
                {item.isCompleted && (
                  <Ionicons name="checkmark" size={14} color={FitForgeColors.textOnAccent} />
                )}
              </View>
              <Text style={styles.timeText}>{item.time}</Text>
              <Text style={[styles.rowTitle, item.isCompleted && styles.rowTitleDone]}>
                {item.title}
              </Text>
              <View style={styles.catBadge}>
                <Text style={styles.catText}>{item.category}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}

      {tab === 'habits' && (
        <View style={styles.list}>
          {habits.map((h) => (
            <Pressable
              key={h.id}
              onPress={() => toggleHabit(h.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: h.isDoneToday }}
              style={({ pressed }) => [
                styles.rowCard,
                h.isDoneToday && styles.rowCardDone,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.iconBox}>
                <Ionicons
                  name={h.iconName}
                  size={18}
                  color={h.isDoneToday ? FitForgeColors.accent : FitForgeColors.textSecondary}
                />
              </View>
              <View style={styles.flexCol}>
                <Text style={styles.rowTitle}>{h.name}</Text>
                <Text style={styles.metaText}>{h.currentStreak}-day streak</Text>
              </View>
              <Ionicons
                name={h.isDoneToday ? 'checkmark-circle' : 'ellipse-outline'}
                size={22}
                color={h.isDoneToday ? FitForgeColors.accent : FitForgeColors.textMuted}
              />
            </Pressable>
          ))}

          <View style={styles.formCard}>
            <Text style={styles.subHeader}>SLEEP & RECOVERY LOG</Text>
            <View style={styles.inlineInputs}>
              <TextInput
                value={sleepHours}
                onChangeText={setSleepHours}
                keyboardType="numeric"
                placeholder="Hours"
                placeholderTextColor={FitForgeColors.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <TextInput
                value={sleepQuality}
                onChangeText={setSleepQuality}
                keyboardType="numeric"
                placeholder="Quality %"
                placeholderTextColor={FitForgeColors.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <Pressable
                onPress={() =>
                  addSleepLog(Math.min(24, Number(sleepHours) || 7.5), Math.min(100, Number(sleepQuality) || 80))
                }
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>Log Sleep</Text>
              </Pressable>
            </View>
            {sleepLogs.slice(0, 4).map((sl) => (
              <Text key={sl.id} style={styles.metaText}>
                {sl.sleepDate}: {sl.durationHours}h · Quality {sl.qualityScore}%
              </Text>
            ))}
          </View>
        </View>
      )}

      {tab === 'goals' && (
        <View style={styles.list}>
          <Text style={styles.subHeader}>PERSONAL LIFE GOALS (TAP TO LOG MILESTONE)</Text>
          {lifeGoals.map((g) => {
            const pct = Math.round((g.completedSubtasks / g.totalSubtasks) * 100);
            return (
              <Pressable
                key={g.id}
                onPress={() => incrementLifeGoal(g.id)}
                style={({ pressed }) => [styles.goalCard, pressed && styles.pressed]}
              >
                <View style={styles.goalTop}>
                  <Text style={styles.rowTitle}>{g.title}</Text>
                  <Text style={styles.accentText}>
                    {g.completedSubtasks}/{g.totalSubtasks} ({pct}%)
                  </Text>
                </View>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${pct}%` }]} />
                </View>
              </Pressable>
            );
          })}

          <Text style={[styles.subHeader, { marginTop: 8 }]}>
            PRIVATE PERSONAL JOURNAL (LOCAL ONLY · NEVER SENT TO AI)
          </Text>
          <View style={styles.formCard}>
            <TextInput
              value={journalTitle}
              onChangeText={setJournalTitle}
              placeholder="Reflection title..."
              placeholderTextColor={FitForgeColors.textMuted}
              style={styles.input}
            />
            <TextInput
              value={journalBody}
              onChangeText={setJournalBody}
              placeholder="Write thoughts, mood, or daily wins..."
              placeholderTextColor={FitForgeColors.textMuted}
              multiline
              style={[styles.input, { minHeight: 74 }]}
            />
            <Pressable
              onPress={handleSaveJournal}
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            >
              <Text style={styles.primaryBtnText}>Save Private Entry</Text>
            </Pressable>
          </View>

          {journalEntries.map((entry) => (
            <View key={entry.id} style={styles.journalCard}>
              <View style={styles.goalTop}>
                <Text style={styles.rowTitle}>{entry.title}</Text>
                <Text style={styles.metaText}>{entry.dateLabel}</Text>
              </View>
              <Text style={styles.journalBody}>{entry.content}</Text>
            </View>
          ))}
        </View>
      )}

      {tab === 'nutrition' && (
        <View style={styles.list}>
          <View style={styles.macroCard}>
            <View style={styles.goalTop}>
              <Text style={styles.cardHeading}>Daily Fuel & Macros</Text>
              <Text style={styles.accentText}>{macroTotals.calories} / 2,400 kcal</Text>
            </View>

            <MacroBar label="Protein" value={macroTotals.protein} target={160} unit="g" />
            <MacroBar label="Carbohydrates" value={macroTotals.carbs} target={260} unit="g" />
            <MacroBar label="Healthy Fats" value={macroTotals.fat} target={65} unit="g" />

            <View style={styles.waterRow}>
              <View style={styles.waterLeft}>
                <Ionicons name="water-outline" size={18} color={FitForgeColors.info} />
                <Text style={styles.rowTitle}>Hydration: {waterLiters.toFixed(2)} L / 3.00 L</Text>
              </View>
              <Pressable
                onPress={() => addWater(0.25)}
                style={({ pressed }) => [styles.smallAccentBtn, pressed && styles.pressed]}
              >
                <Text style={styles.smallAccentBtnText}>+250 ml</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.subHeader}>QUICK LOG MEAL (ESTIMATED MACROS)</Text>
            <TextInput
              value={mealName}
              onChangeText={setMealName}
              placeholder="Meal name (e.g., Paneer & Quinoa Bowl)"
              placeholderTextColor={FitForgeColors.textMuted}
              style={styles.input}
            />
            <View style={styles.inlineInputs}>
              <TextInput
                value={mealCalories}
                onChangeText={setMealCalories}
                keyboardType="numeric"
                placeholder="kcal"
                placeholderTextColor={FitForgeColors.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <TextInput
                value={mealProtein}
                onChangeText={setMealProtein}
                keyboardType="numeric"
                placeholder="Protein (g)"
                placeholderTextColor={FitForgeColors.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <Pressable
                onPress={handleAddQuickMeal}
                style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              >
                <Text style={styles.primaryBtnText}>Add Meal</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.subHeader}>INDIAN FOOD DATABASE (ONE-TAP LOG)</Text>
            <TextInput
              value={foodQuery}
              onChangeText={setFoodQuery}
              placeholder="Search Paneer, Moong Dal, Idli, Besan Chilla, Rajma..."
              placeholderTextColor={FitForgeColors.textMuted}
              style={styles.input}
            />
            {filteredFoods.slice(0, 6).map((f) => (
              <View key={f.id} style={styles.waterRow}>
                <View style={styles.flexCol}>
                  <Text style={styles.rowTitle}>{f.name}</Text>
                  <Text style={styles.metaText}>
                    {f.calories} kcal · P {f.proteinGrams}g / C {f.carbGrams}g / F {f.fatGrams}g
                  </Text>
                </View>
                <Pressable
                  onPress={() =>
                    addMeal({
                      name: f.name,
                      category: 'Lunch',
                      calories: f.calories,
                      proteinGrams: f.proteinGrams,
                      carbGrams: f.carbGrams,
                      fatGrams: f.fatGrams,
                    })
                  }
                  style={styles.smallAccentBtn}
                >
                  <Text style={styles.smallAccentBtnText}>+ Log</Text>
                </Pressable>
              </View>
            ))}
          </View>

          {meals.map((meal) => (
            <View key={meal.id} style={styles.rowCard}>
              <View style={styles.iconBox}>
                <Ionicons name="restaurant-outline" size={17} color={FitForgeColors.accent} />
              </View>
              <View style={styles.flexCol}>
                <Text style={styles.rowTitle}>{meal.name}</Text>
                <Text style={styles.metaText}>
                  {meal.category} · {meal.calories} kcal · P {meal.proteinGrams}g / C {meal.carbGrams}g / F {meal.fatGrams}g
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ResponsiveShell>
  );
}

function MacroBar({
  label,
  value,
  target,
  unit,
}: {
  label: string;
  value: number;
  target: number;
  unit: string;
}) {
  const pct = Math.min(100, Math.round((value / target) * 100));
  return (
    <View style={{ gap: 6 }}>
      <View style={styles.goalTop}>
        <Text style={styles.metaText}>{label}</Text>
        <Text style={styles.metaText}>
          {value} / {target} {unit} ({pct}%)
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>
    </View>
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
  tabRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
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
  list: {
    gap: FitForgeSpacing.md,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
  },
  rowCardDone: {
    borderColor: FitForgeColors.accentBorder,
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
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
  timeText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '700',
    width: 72,
  },
  rowTitle: {
    color: FitForgeColors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  rowTitleDone: {
    color: FitForgeColors.textSecondary,
    textDecorationLine: 'line-through',
  },
  catBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
  },
  catText: {
    color: FitForgeColors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: FitForgeRadii.sm,
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexCol: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  metaText: {
    color: FitForgeColors.textSecondary,
    fontSize: 12,
  },
  subHeader: {
    color: FitForgeColors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  goalCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: 10,
  },
  goalTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  accentText: {
    color: FitForgeColors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  track: {
    height: 7,
    borderRadius: FitForgeRadii.pill,
    backgroundColor: FitForgeColors.surface,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: FitForgeColors.accent,
    borderRadius: FitForgeRadii.pill,
  },
  formCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: 10,
  },
  input: {
    backgroundColor: FitForgeColors.surface,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    borderRadius: FitForgeRadii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: FitForgeColors.textPrimary,
    fontSize: 14,
  },
  inlineInputs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  primaryBtn: {
    backgroundColor: FitForgeColors.accent,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: FitForgeRadii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: FitForgeColors.textOnAccent,
    fontSize: 13,
    fontWeight: '800',
  },
  journalCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.lg,
    borderWidth: 1,
    borderColor: FitForgeColors.border,
    padding: FitForgeSpacing.lg,
    gap: 6,
  },
  journalBody: {
    color: FitForgeColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  macroCard: {
    backgroundColor: FitForgeColors.card,
    borderRadius: FitForgeRadii.xl,
    borderWidth: 1,
    borderColor: FitForgeColors.borderStrong,
    padding: FitForgeSpacing.xl,
    gap: 14,
  },
  cardHeading: {
    color: FitForgeColors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  waterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: FitForgeColors.border,
  },
  waterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  smallAccentBtn: {
    backgroundColor: FitForgeColors.accentMuted,
    borderWidth: 1,
    borderColor: FitForgeColors.accentBorder,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: FitForgeRadii.pill,
  },
  smallAccentBtnText: {
    color: FitForgeColors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
