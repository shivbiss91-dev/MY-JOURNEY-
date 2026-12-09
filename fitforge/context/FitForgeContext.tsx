import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CAREER_CATEGORIES,
  INITIAL_ACHIEVEMENTS,
  INITIAL_BODY_MEASUREMENTS,
  INITIAL_CAREER_STAGES,
  INITIAL_CHALLENGES,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_FITNESS_GOALS,
  INITIAL_HABITS,
  INITIAL_JOURNAL,
  INITIAL_LEADERBOARD,
  INITIAL_LIFE_GOALS,
  INITIAL_MEALS,
  INITIAL_PRACTICE_TASKS,
  INITIAL_RECENT_WORKOUTS,
  INITIAL_TIMETABLE,
  INITIAL_WEEKLY_SCHEDULE,
  SAMPLE_USER,
  TODAY_PUSH_DAY_WORKOUT,
  VERIFIED_FREE_RESOURCES,
} from '@/data/sampleData';
import {
  fetchBudgetSummary,
  fetchProviderStatuses,
  sendAiGatewayChat,
} from '@/services/aiGateway';
import type {
  AchievementItem,
  BodyMeasurementEntry,
  BudgetSummaryInfo,
  CareerStage,
  ChatMessage,
  CommunityChallenge,
  CommunityPost,
  DailyPracticeTask,
  ExerciseItem,
  FitnessGoal,
  FreeResource,
  HabitItem,
  JournalEntry,
  LeaderboardMember,
  LifeGoalItem,
  MealItem,
  MuscleGroupName,
  ProviderStatusInfo,
  RecentWorkout,
  TimetableItem,
  UserProfilePreview,
  WeeklyScheduleDay,
  WorkoutPlan,
} from '@/types/fitforge';

export interface MuscleRecoveryInfo {
  muscle: MuscleGroupName;
  recoveryPercent: number;
  statusLabel: 'Fresh' | 'Optimal' | 'Recovering';
  sessionsThisWeek: number;
  lastTrainedLabel: string;
}

interface FitForgeContextValue {
  user: UserProfilePreview;
  lowPower3D: boolean;
  setLowPower3D: (value: boolean) => void;
  // Fitness & FitForge Dashboard
  todayWorkout: WorkoutPlan;
  weeklySchedule: WeeklyScheduleDay[];
  selectedDayId: string;
  setSelectedDayId: (id: string) => void;
  selectedDay: WeeklyScheduleDay;
  workoutCompletedToday: boolean;
  completedExerciseIds: string[];
  toggleExerciseCompleted: (exerciseId: string) => void;
  updateExerciseWeight: (exerciseId: string, deltaKg: number) => void;
  substituteExercise: (exerciseId: string) => void;
  completeTodaysWorkout: () => void;
  celebrationMessage: string | null;
  dismissCelebration: () => void;
  workoutDurationMinutes: number;
  caloriesLogged: number;
  waterLiters: number;
  addWater: (amountLiters: number) => void;
  weeklyConsistencyPercent: number;
  completedSessionsThisWeek: number;
  totalPlannedSessionsThisWeek: number;
  fitnessGoals: FitnessGoal[];
  recentWorkouts: RecentWorkout[];
  muscleRecovery: Record<MuscleGroupName, MuscleRecoveryInfo>;
  workoutModalVisible: boolean;
  activeDemoExercise: ExerciseItem | null;
  openWorkoutModal: (exercise?: ExerciseItem) => void;
  closeWorkoutModal: () => void;
  setActiveDemoExercise: (exercise: ExerciseItem | null) => void;
  isLoadingDashboard: boolean;
  refreshPrototypeData: () => void;
  resetPrototypeState: () => void;

  // Progress, Measurements & Achievements
  bodyMeasurements: BodyMeasurementEntry[];
  addBodyMeasurement: (entry: Omit<BodyMeasurementEntry, 'id' | 'dateLabel'>) => void;
  achievements: AchievementItem[];

  // Community & Gamification
  challenges: CommunityChallenge[];
  toggleJoinChallenge: (id: string) => void;
  communityPosts: CommunityPost[];
  toggleLikePost: (id: string) => void;
  shareProgressToCommunity: (note: string) => void;
  leaderboard: LeaderboardMember[];

  // MY JOURNEY: Career, Learning & Daily Practice
  activeCareer: string;
  setActiveCareer: (career: string) => void;
  careerCategories: typeof CAREER_CATEGORIES;
  careerStages: CareerStage[];
  toggleStageCompleted: (stageNumber: number) => void;
  freeResources: FreeResource[];
  practiceTasks: DailyPracticeTask[];
  togglePracticeTask: (taskId: string) => void;

  // MY JOURNEY: My Life, Habits, Goals, Journal & Nutrition
  timetable: TimetableItem[];
  toggleTimetableItem: (id: string) => void;
  habits: HabitItem[];
  toggleHabit: (id: string) => void;
  lifeGoals: LifeGoalItem[];
  incrementLifeGoal: (id: string) => void;
  journalEntries: JournalEntry[];
  addJournalEntry: (title: string, content: string) => void;
  meals: MealItem[];
  addMeal: (meal: Omit<MealItem, 'id'>) => void;
  macroTotals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };

  // MY JOURNEY: Live Multi-Provider AI Companion & Control Center
  availableAgents: string[];
  activeAgent: string;
  setActiveAgent: (agent: string) => void;
  preferredProvider: string | null;
  setPreferredProvider: (provider: string | null) => void;
  chatMessages: ChatMessage[];
  isAiTyping: boolean;
  sendChatMessage: (text: string) => Promise<void>;
  clearChatHistory: () => void;
  providerStatuses: ProviderStatusInfo[];
  gatewayOnline: boolean;
  budgetSummary: BudgetSummaryInfo;
  refreshGatewayStatus: () => Promise<void>;
}

const AVAILABLE_AGENTS = [
  'Coordinator',
  'Fitness Agent',
  'Career Agent',
  'Learning Agent',
  'Practice Agent',
  'Nutrition Agent',
  'Emotional Support Agent',
  'Planning Agent',
  'Progress Analysis Agent',
];

const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'ai-welcome-0',
    text:
      'Welcome to FitForge × MY JOURNEY! I am your AI Coordinator connected to the FastAPI Multi-Provider Router (Gemini Primary + NVIDIA / OpenAI / Claude fallback at ₹0 budget). Ask me about your Push Day workout, anatomy recovery, or Software Development roadmap.',
    isUser: false,
    timestampLabel: 'Now',
    agentType: 'Coordinator',
    providerName: 'gemini',
    modelName: 'gemini-3.5-flash-lite',
    latencyMs: 0,
    fallbackUsed: false,
    suggestions: [
      'How should I balance coding and Push Day?',
      'Calculate my daily protein and calorie totals',
      'What should I train based on my recovery?',
    ],
  },
];

const ALL_MUSCLES: MuscleGroupName[] = [
  'Chest',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Back',
  'Abs',
  'Legs',
];

const FitForgeContext = createContext<FitForgeContextValue | undefined>(undefined);

export function FitForgeProvider({ children }: { children: React.ReactNode }) {
  const [lowPower3D, setLowPower3D] = useState<boolean>(false);
  const [xpPoints, setXpPoints] = useState<number>(SAMPLE_USER.xpPoints);
  const [activeCareer, setActiveCareer] = useState<string>(SAMPLE_USER.primaryCareer);
  const [selectedDayId, setSelectedDayId] = useState<string>('wed');
  const [todayWorkout, setTodayWorkout] = useState<WorkoutPlan>(TODAY_PUSH_DAY_WORKOUT);
  const [workoutCompletedToday, setWorkoutCompletedToday] = useState<boolean>(false);
  const [completedExerciseIds, setCompletedExerciseIds] = useState<string[]>([]);
  const [celebrationMessage, setCelebrationMessage] = useState<string | null>(null);
  const [workoutDurationMinutes, setWorkoutDurationMinutes] = useState<number>(0);
  const [waterLiters, setWaterLiters] = useState<number>(2.25);
  const [weeklySchedule, setWeeklySchedule] = useState<WeeklyScheduleDay[]>(INITIAL_WEEKLY_SCHEDULE);
  const [fitnessGoals, setFitnessGoals] = useState<FitnessGoal[]>(INITIAL_FITNESS_GOALS);
  const [recentWorkouts, setRecentWorkouts] = useState<RecentWorkout[]>(INITIAL_RECENT_WORKOUTS);
  const [bodyMeasurements, setBodyMeasurements] = useState<BodyMeasurementEntry[]>(
    INITIAL_BODY_MEASUREMENTS
  );
  const [achievements, setAchievements] = useState<AchievementItem[]>(INITIAL_ACHIEVEMENTS);
  const [challenges, setChallenges] = useState<CommunityChallenge[]>(INITIAL_CHALLENGES);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(INITIAL_COMMUNITY_POSTS);
  const [workoutModalVisible, setWorkoutModalVisible] = useState<boolean>(false);
  const [activeDemoExercise, setActiveDemoExercise] = useState<ExerciseItem | null>(
    TODAY_PUSH_DAY_WORKOUT.exercises[0]
  );
  const [isLoadingDashboard, setIsLoadingDashboard] = useState<boolean>(false);

  const [careerStages, setCareerStages] = useState<CareerStage[]>(INITIAL_CAREER_STAGES);
  const [practiceTasks, setPracticeTasks] = useState<DailyPracticeTask[]>(INITIAL_PRACTICE_TASKS);

  const [timetable, setTimetable] = useState<TimetableItem[]>(INITIAL_TIMETABLE);
  const [habits, setHabits] = useState<HabitItem[]>(INITIAL_HABITS);
  const [lifeGoals, setLifeGoals] = useState<LifeGoalItem[]>(INITIAL_LIFE_GOALS);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(INITIAL_JOURNAL);
  const [meals, setMeals] = useState<MealItem[]>(INITIAL_MEALS);

  const [activeAgent, setActiveAgent] = useState<string>('Coordinator');
  const [preferredProvider, setPreferredProvider] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [isAiTyping, setIsAiTyping] = useState<boolean>(false);
  const [providerStatuses, setProviderStatuses] = useState<ProviderStatusInfo[]>([]);
  const [gatewayOnline, setGatewayOnline] = useState<boolean>(false);
  const [budgetSummary, setBudgetSummary] = useState<BudgetSummaryInfo>({
    monthly_budget_inr: 0,
    allow_paid_providers: false,
    total_spend_inr: 0,
    requests_by_provider: {},
  });

  const refreshGatewayStatus = async () => {
    const [statusRes, budgetRes] = await Promise.all([
      fetchProviderStatuses(),
      fetchBudgetSummary(),
    ]);
    setProviderStatuses(statusRes.providers);
    setGatewayOnline(statusRes.online);
    setBudgetSummary(budgetRes);
  };

  useEffect(() => {
    refreshGatewayStatus();
  }, []);

  const selectedDay = useMemo(
    () => weeklySchedule.find((d) => d.id === selectedDayId) ?? weeklySchedule[2],
    [weeklySchedule, selectedDayId]
  );

  const completedSessionsThisWeek = useMemo(
    () => weeklySchedule.filter((d) => d.status === 'completed').length,
    [weeklySchedule]
  );

  const totalPlannedSessionsThisWeek = 6;
  const weeklyConsistencyPercent = Math.min(
    100,
    Math.round((completedSessionsThisWeek / totalPlannedSessionsThisWeek) * 100)
  );

  const macroTotals = useMemo(() => {
    return meals.reduce(
      (acc, m) => ({
        calories: acc.calories + m.calories,
        protein: acc.protein + m.proteinGrams,
        carbs: acc.carbs + m.carbGrams,
        fat: acc.fat + m.fatGrams,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [meals]);

  // Real muscle recovery computed directly from recentWorkouts
  const muscleRecovery = useMemo(() => {
    const map = {} as Record<MuscleGroupName, MuscleRecoveryInfo>;
    for (const muscle of ALL_MUSCLES) {
      const matchingWorkouts = recentWorkouts.filter((w) =>
        w.musclesTargeted.includes(muscle)
      );
      const count = matchingWorkouts.length;
      const latest = matchingWorkouts[0];
      let recoveryPercent = 96;
      let statusLabel: 'Fresh' | 'Optimal' | 'Recovering' = 'Fresh';

      if (latest) {
        if (latest.dateLabel.startsWith('Just now')) {
          recoveryPercent = 34;
          statusLabel = 'Recovering';
        } else if (latest.dateLabel.startsWith('Yesterday')) {
          recoveryPercent = 58;
          statusLabel = 'Recovering';
        } else if (latest.dateLabel.startsWith('2 days')) {
          recoveryPercent = 82;
          statusLabel = 'Optimal';
        } else {
          recoveryPercent = 95;
          statusLabel = 'Fresh';
        }
      }

      map[muscle] = {
        muscle,
        recoveryPercent,
        statusLabel,
        sessionsThisWeek: count,
        lastTrainedLabel: latest ? latest.dateLabel : 'Ready to train',
      };
    }
    return map;
  }, [recentWorkouts]);

  const leaderboard = useMemo(() => {
    return INITIAL_LEADERBOARD.map((m) =>
      m.isCurrentUser
        ? {
            ...m,
            xp: xpPoints,
            streakDays: workoutCompletedToday
              ? SAMPLE_USER.streakDays + 1
              : SAMPLE_USER.streakDays,
          }
        : m
    ).sort((a, b) => b.xp - a.xp);
  }, [xpPoints, workoutCompletedToday]);

  const unlockAchievement = (id: string) => {
    setAchievements((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, unlocked: true, progressLabel: 'Unlocked' } : a
      )
    );
  };

  const toggleExerciseCompleted = (exerciseId: string) => {
    setCompletedExerciseIds((prev) =>
      prev.includes(exerciseId) ? prev.filter((id) => id !== exerciseId) : [...prev, exerciseId]
    );
  };

  const updateExerciseWeight = (exerciseId: string, deltaKg: number) => {
    setTodayWorkout((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) =>
        ex.id === exerciseId
          ? { ...ex, weightKg: Math.max(0, Number((ex.weightKg + deltaKg).toFixed(1))) }
          : ex
      ),
    }));
  };

  const substituteExercise = (exerciseId: string) => {
    setTodayWorkout((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => {
        if (ex.id !== exerciseId || !ex.alternative) return ex;
        const swappedName = ex.alternative;
        const previousName = ex.name;
        const updated = { ...ex, name: swappedName, alternative: previousName };
        if (activeDemoExercise?.id === exerciseId) {
          setActiveDemoExercise(updated);
        }
        return updated;
      }),
    }));
  };

  const addWater = (amountLiters: number) => {
    setWaterLiters((prev) => {
      const next = Math.min(4.5, Number((prev + amountLiters).toFixed(2)));
      setFitnessGoals((goals) =>
        goals.map((g) =>
          g.id === 'goal-3'
            ? {
                ...g,
                currentLabel: `${next.toFixed(2)} L`,
                progress: Math.min(1, Number((next / 3.0).toFixed(2))),
              }
            : g
        )
      );
      if (next >= 3.0) {
        setHabits((prevHabits) =>
          prevHabits.map((h) => (h.id === 'hb-1' ? { ...h, isDoneToday: true } : h))
        );
        unlockAchievement('ach-3');
        setCelebrationMessage('Achievement Unlocked: Hydration Discipline (3.00 L reached)!');
      } else {
        setAchievements((prevAch) =>
          prevAch.map((a) =>
            a.id === 'ach-3' && !a.unlocked
              ? { ...a, progressLabel: `${next.toFixed(2)} / 3.00 L` }
              : a
          )
        );
      }
      return next;
    });
  };

  const completeTodaysWorkout = () => {
    if (workoutCompletedToday) {
      setWorkoutModalVisible(false);
      return;
    }

    const allExerciseIds = todayWorkout.exercises.map((e) => e.id);
    const sessionVolume = todayWorkout.exercises.reduce(
      (sum, ex) => sum + Math.round(ex.sets * 9 * Math.max(ex.weightKg, 20)),
      0
    );

    setCompletedExerciseIds(allExerciseIds);
    setWorkoutCompletedToday(true);
    setWorkoutDurationMinutes(todayWorkout.estimatedMinutes);

    const nextXp = xpPoints + 150;
    setXpPoints(nextXp);
    if (nextXp >= 1350) {
      unlockAchievement('ach-4');
    }
    unlockAchievement('ach-2');

    setWeeklySchedule((prev) =>
      prev.map((day) => (day.id === 'wed' ? { ...day, status: 'completed' } : day))
    );

    setTimetable((prev) =>
      prev.map((item) => (item.id === 'tt-4' ? { ...item, isCompleted: true } : item))
    );

    setHabits((prev) =>
      prev.map((h) =>
        h.id === 'hb-2' && !h.isDoneToday
          ? { ...h, isDoneToday: true, currentStreak: h.currentStreak + 1 }
          : h
      )
    );

    setFitnessGoals((prev) =>
      prev.map((goal) => {
        if (goal.id === 'goal-1') {
          return { ...goal, currentLabel: '3 sessions', progress: 0.6 };
        }
        if (goal.id === 'goal-2') {
          const totalVol = 8450 + sessionVolume;
          return {
            ...goal,
            currentLabel: `${totalVol.toLocaleString()} kg`,
            progress: Math.min(1, Number((totalVol / 12500).toFixed(2))),
          };
        }
        return goal;
      })
    );

    const newRecent: RecentWorkout = {
      id: `rec-today-${Date.now()}`,
      title: todayWorkout.title,
      focus: todayWorkout.muscleFocus,
      musclesTargeted: ['Chest', 'Shoulders', 'Triceps'],
      dateLabel: 'Just now · Completed session',
      durationMinutes: todayWorkout.estimatedMinutes,
      caloriesBurned: todayWorkout.caloriesEstimate,
      volumeKg: sessionVolume,
      exercisesCompleted: todayWorkout.exerciseCount,
      status: 'Completed',
    };

    setRecentWorkouts((prev) => [newRecent, ...prev]);
    setWorkoutModalVisible(false);
    setCelebrationMessage(
      `Push Day Complete! +150 XP earned · ${sessionVolume.toLocaleString()} kg total volume logged.`
    );
  };

  const addBodyMeasurement = (entry: Omit<BodyMeasurementEntry, 'id' | 'dateLabel'>) => {
    setBodyMeasurements((prev) => [
      {
        ...entry,
        id: `bm-${Date.now()}`,
        dateLabel: 'Logged now',
      },
      ...prev,
    ]);
  };

  const toggleJoinChallenge = (id: string) => {
    setChallenges((prev) =>
      prev.map((ch) =>
        ch.id === id
          ? {
              ...ch,
              joined: !ch.joined,
              participantsCount: ch.joined ? ch.participantsCount - 1 : ch.participantsCount + 1,
            }
          : ch
      )
    );
  };

  const toggleLikePost = (id: string) => {
    setCommunityPosts((prev) =>
      prev.map((post) =>
        post.id === id
          ? {
              ...post,
              likedByMe: !post.likedByMe,
              likes: post.likedByMe ? post.likes - 1 : post.likes + 1,
            }
          : post
      )
    );
  };

  const shareProgressToCommunity = (note: string) => {
    const clean = note.trim();
    if (!clean) return;
    setCommunityPosts((prev) => [
      {
        id: `post-${Date.now()}`,
        authorName: SAMPLE_USER.name,
        authorInitials: SAMPLE_USER.initials,
        authorRole: `Lv.${Math.max(1, Math.floor(xpPoints / 250) + 1)} · ${activeCareer}`,
        timeAgo: 'Just now',
        content: clean,
        milestoneTag: workoutCompletedToday ? 'Push Day Complete' : 'Daily Momentum',
        likes: 1,
        likedByMe: true,
      },
      ...prev,
    ]);
  };

  const toggleStageCompleted = (stageNumber: number) => {
    setCareerStages((prev) =>
      prev.map((stage) => {
        if (stage.number !== stageNumber) return stage;
        const nextStatus = stage.status === 'completed' ? 'in_progress' : 'completed';
        if (nextStatus === 'completed') {
          setXpPoints((x) => x + 120);
        }
        return { ...stage, status: nextStatus };
      })
    );
  };

  const togglePracticeTask = (taskId: string) => {
    setPracticeTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        const nextDone = !task.isCompleted;
        setXpPoints((x) => (nextDone ? x + task.xpReward : Math.max(0, x - task.xpReward)));
        return { ...task, isCompleted: nextDone };
      })
    );
  };

  const toggleTimetableItem = (id: string) => {
    setTimetable((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isCompleted: !item.isCompleted } : item))
    );
  };

  const toggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const nextDone = !h.isDoneToday;
        return {
          ...h,
          isDoneToday: nextDone,
          currentStreak: nextDone ? h.currentStreak + 1 : Math.max(0, h.currentStreak - 1),
        };
      })
    );
  };

  const incrementLifeGoal = (id: string) => {
    setLifeGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const nextCompleted =
          g.completedSubtasks >= g.totalSubtasks ? 0 : g.completedSubtasks + 1;
        return { ...g, completedSubtasks: nextCompleted };
      })
    );
  };

  const addJournalEntry = (title: string, content: string) => {
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    if (!trimmedTitle || !trimmedContent) return;
    setJournalEntries((prev) => [
      {
        id: `jn-${Date.now()}`,
        dateLabel: 'Today',
        title: trimmedTitle,
        content: trimmedContent,
      },
      ...prev,
    ]);
  };

  const addMeal = (meal: Omit<MealItem, 'id'>) => {
    setMeals((prev) => [{ ...meal, id: `ml-${Date.now()}` }, ...prev]);
  };

  const sendChatMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      text: clean,
      isUser: true,
      timestampLabel: nowLabel,
      agentType: activeAgent,
      providerName: 'user',
      modelName: '',
      latencyMs: 0,
      fallbackUsed: false,
      suggestions: [],
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setIsAiTyping(true);

    const res = await sendAiGatewayChat({
      message: clean,
      agentType: activeAgent,
      preferredProvider,
      userContext: {
        primary_career: activeCareer,
        fitness_goal: SAMPLE_USER.primaryGoal,
        weight_kg: bodyMeasurements[0]?.weightKg ?? 75,
        workout_completed_today: workoutCompletedToday,
        calories_logged: macroTotals.calories,
        protein_grams: macroTotals.protein,
        water_liters: waterLiters,
        streak_days: SAMPLE_USER.streakDays,
      },
    });

    const aiMsg: ChatMessage = {
      id: res.request_id || `ai-${Date.now()}`,
      text: res.response_text,
      isUser: false,
      timestampLabel: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      agentType: activeAgent,
      providerName: res.provider_name,
      modelName: res.model_name,
      latencyMs: res.usage_information?.latency_ms ?? 0,
      fallbackUsed: res.fallback_used,
      suggestions: res.suggestions ?? [],
    };

    setChatMessages((prev) => [...prev, aiMsg]);
    setIsAiTyping(false);
    refreshGatewayStatus();
  };

  const clearChatHistory = () => {
    setChatMessages(INITIAL_CHAT_MESSAGES);
  };

  const refreshPrototypeData = () => {
    setIsLoadingDashboard(true);
    refreshGatewayStatus();
    setTimeout(() => {
      setIsLoadingDashboard(false);
    }, 450);
  };

  const resetPrototypeState = () => {
    setXpPoints(SAMPLE_USER.xpPoints);
    setActiveCareer(SAMPLE_USER.primaryCareer);
    setSelectedDayId('wed');
    setTodayWorkout(TODAY_PUSH_DAY_WORKOUT);
    setActiveDemoExercise(TODAY_PUSH_DAY_WORKOUT.exercises[0]);
    setWorkoutCompletedToday(false);
    setCompletedExerciseIds([]);
    setCelebrationMessage(null);
    setWorkoutDurationMinutes(0);
    setWaterLiters(2.25);
    setWeeklySchedule(INITIAL_WEEKLY_SCHEDULE);
    setFitnessGoals(INITIAL_FITNESS_GOALS);
    setRecentWorkouts(INITIAL_RECENT_WORKOUTS);
    setBodyMeasurements(INITIAL_BODY_MEASUREMENTS);
    setAchievements(INITIAL_ACHIEVEMENTS);
    setChallenges(INITIAL_CHALLENGES);
    setCommunityPosts(INITIAL_COMMUNITY_POSTS);
    setCareerStages(INITIAL_CAREER_STAGES);
    setPracticeTasks(INITIAL_PRACTICE_TASKS);
    setTimetable(INITIAL_TIMETABLE);
    setHabits(INITIAL_HABITS);
    setLifeGoals(INITIAL_LIFE_GOALS);
    setJournalEntries(INITIAL_JOURNAL);
    setMeals(INITIAL_MEALS);
    setChatMessages(INITIAL_CHAT_MESSAGES);
  };

  const computedLevel = Math.max(1, Math.floor(xpPoints / 250) + 1);

  const value: FitForgeContextValue = {
    user: {
      ...SAMPLE_USER,
      xpPoints,
      level: computedLevel,
      primaryCareer: activeCareer,
      streakDays: workoutCompletedToday ? SAMPLE_USER.streakDays + 1 : SAMPLE_USER.streakDays,
    },
    lowPower3D,
    setLowPower3D,
    todayWorkout,
    weeklySchedule,
    selectedDayId,
    setSelectedDayId,
    selectedDay,
    workoutCompletedToday,
    completedExerciseIds,
    toggleExerciseCompleted,
    updateExerciseWeight,
    substituteExercise,
    completeTodaysWorkout,
    celebrationMessage,
    dismissCelebration: () => setCelebrationMessage(null),
    workoutDurationMinutes,
    caloriesLogged: macroTotals.calories,
    waterLiters,
    addWater,
    weeklyConsistencyPercent,
    completedSessionsThisWeek,
    totalPlannedSessionsThisWeek,
    fitnessGoals,
    recentWorkouts,
    muscleRecovery,
    workoutModalVisible,
    activeDemoExercise,
    openWorkoutModal: (exercise) => {
      setActiveDemoExercise(exercise ?? todayWorkout.exercises[0]);
      setWorkoutModalVisible(true);
    },
    closeWorkoutModal: () => setWorkoutModalVisible(false),
    setActiveDemoExercise,
    isLoadingDashboard,
    refreshPrototypeData,
    resetPrototypeState,
    bodyMeasurements,
    addBodyMeasurement,
    achievements,
    challenges,
    toggleJoinChallenge,
    communityPosts,
    toggleLikePost,
    shareProgressToCommunity,
    leaderboard,
    activeCareer,
    setActiveCareer,
    careerCategories: CAREER_CATEGORIES,
    careerStages,
    toggleStageCompleted,
    freeResources: VERIFIED_FREE_RESOURCES,
    practiceTasks,
    togglePracticeTask,
    timetable,
    toggleTimetableItem,
    habits,
    toggleHabit,
    lifeGoals,
    incrementLifeGoal,
    journalEntries,
    addJournalEntry,
    meals,
    addMeal,
    macroTotals,
    availableAgents: AVAILABLE_AGENTS,
    activeAgent,
    setActiveAgent,
    preferredProvider,
    setPreferredProvider,
    chatMessages,
    isAiTyping,
    sendChatMessage,
    clearChatHistory,
    providerStatuses,
    gatewayOnline,
    budgetSummary,
    refreshGatewayStatus,
  };

  return <FitForgeContext.Provider value={value}>{children}</FitForgeContext.Provider>;
}

export function useFitForge(): FitForgeContextValue {
  const ctx = useContext(FitForgeContext);
  if (!ctx) {
    throw new Error('useFitForge must be used within FitForgeProvider');
  }
  return ctx;
}
