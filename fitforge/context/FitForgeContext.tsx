import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
  CAREER_CATEGORIES,
  DEFAULT_MEMORY_CONTROLS,
  INDIAN_FOOD_CATALOG,
  INITIAL_ACHIEVEMENTS,
  INITIAL_APPLICATIONS,
  INITIAL_BODY_MEASUREMENTS,
  INITIAL_CAREER_STAGES,
  INITIAL_CHALLENGES,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_FITNESS_GOALS,
  INITIAL_FLASHCARDS,
  INITIAL_HABITS,
  INITIAL_JOURNAL,
  INITIAL_LEADERBOARD,
  INITIAL_LIFE_GOALS,
  INITIAL_MEALS,
  INITIAL_NOTES,
  INITIAL_PRACTICE_TASKS,
  INITIAL_RECENT_WORKOUTS,
  INITIAL_SLEEP_LOGS,
  INITIAL_TIMETABLE,
  INITIAL_WEEKLY_SCHEDULE,
  PRACTICE_CHALLENGES,
  SAMPLE_USER,
  TODAY_PUSH_DAY_WORKOUT,
  VERIFIED_FREE_RESOURCES,
} from '@/data/sampleData';
import {
  decideAiActionApi,
  loginUserApi,
  logoutUserApi,
  pushSyncOperationsApi,
  registerUserApi,
  sendOrchestratedChatApi,
} from '@/services/apiClient';
import {
  fetchBudgetSummary,
  fetchProviderStatuses,
  sendAiGatewayChat,
} from '@/services/aiGateway';
import {
  clearOfflineStorage,
  loadAuthSession,
  loadPersistedState,
  loadSyncQueue,
  loadSyncSeq,
  savePersistedState,
  saveSyncQueue,
  saveSyncSeq,
} from '@/services/offlineStore';
import type {
  AchievementItem,
  AuthSessionUser,
  BodyMeasurementEntry,
  BudgetSummaryInfo,
  CareerApplicationItem,
  CareerStage,
  ChatMessage,
  CommunityChallenge,
  CommunityPost,
  DailyPracticeTask,
  ExerciseItem,
  FitnessGoal,
  FlashcardItem,
  FreeResource,
  HabitItem,
  IndianFoodItem,
  JournalEntry,
  LeaderboardMember,
  LearningNoteItem,
  LifeGoalItem,
  MealItem,
  MemoryControls,
  MuscleGroupName,
  PendingAiAction,
  PracticeSubmissionItem,
  ProviderStatusInfo,
  RecentWorkout,
  SleepLogItem,
  SyncQueueItem,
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

export interface PersistedEcosystemSnapshot {
  xpPoints: number;
  activeCareer: string;
  selectedDayId: string;
  todayWorkout: WorkoutPlan;
  workoutCompletedToday: boolean;
  completedExerciseIds: string[];
  workoutDurationMinutes: number;
  waterLiters: number;
  weeklySchedule: WeeklyScheduleDay[];
  fitnessGoals: FitnessGoal[];
  recentWorkouts: RecentWorkout[];
  bodyMeasurements: BodyMeasurementEntry[];
  achievements: AchievementItem[];
  challenges: CommunityChallenge[];
  communityPosts: CommunityPost[];
  careerStages: CareerStage[];
  practiceTasks: DailyPracticeTask[];
  timetable: TimetableItem[];
  habits: HabitItem[];
  lifeGoals: LifeGoalItem[];
  journalEntries: JournalEntry[];
  meals: MealItem[];
  flashcards: FlashcardItem[];
  learningNotes: LearningNoteItem[];
  applications: CareerApplicationItem[];
  practiceSubmissions: PracticeSubmissionItem[];
  sleepLogs: SleepLogItem[];
  memoryControls: MemoryControls;
  aiActions: PendingAiAction[];
  interests: string[];
}

interface FitForgeContextValue {
  user: UserProfilePreview;
  authUser: AuthSessionUser | null;
  authError: string | null;
  registerAccount: (params: { email: string; password: string; fullName: string; primaryCareer: string }) => Promise<boolean>;
  loginAccount: (params: { email: string; password: string }) => Promise<boolean>;
  logoutAccount: () => Promise<void>;
  lowPower3D: boolean;
  setLowPower3D: (value: boolean) => void;
  interests: string[];
  toggleInterest: (interest: string) => void;
  memoryControls: MemoryControls;
  updateMemoryControls: (patch: Partial<MemoryControls>) => void;

  // Offline & Sync telemetry
  pendingSyncCount: number;
  lastSyncedSeq: number;
  syncStatusLabel: string;
  syncNow: () => Promise<void>;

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

  // Progress, Measurements, Sleep & Achievements
  bodyMeasurements: BodyMeasurementEntry[];
  addBodyMeasurement: (entry: Omit<BodyMeasurementEntry, 'id' | 'dateLabel'>) => void;
  sleepLogs: SleepLogItem[];
  addSleepLog: (durationHours: number, qualityScore: number) => void;
  achievements: AchievementItem[];

  // Community & Gamification
  challenges: CommunityChallenge[];
  toggleJoinChallenge: (id: string) => void;
  communityPosts: CommunityPost[];
  toggleLikePost: (id: string) => void;
  shareProgressToCommunity: (note: string) => void;
  leaderboard: LeaderboardMember[];

  // Career OS, Learn OS & Practice OS
  activeCareer: string;
  setActiveCareer: (career: string) => void;
  careerCategories: typeof CAREER_CATEGORIES;
  careerStages: CareerStage[];
  toggleStageCompleted: (stageNumber: number) => void;
  careerReadinessScore: number;
  applications: CareerApplicationItem[];
  addCareerApplication: (company: string, roleTitle: string) => void;
  cycleApplicationStatus: (id: string) => void;
  freeResources: FreeResource[];
  flashcards: FlashcardItem[];
  addFlashcard: (topic: string, frontPrompt: string, backAnswer: string) => void;
  reviewFlashcardSm2: (id: string, quality: number) => void;
  learningNotes: LearningNoteItem[];
  addLearningNote: (title: string, content: string) => void;
  practiceTasks: DailyPracticeTask[];
  togglePracticeTask: (taskId: string) => void;
  practiceChallenges: typeof PRACTICE_CHALLENGES;
  practiceSubmissions: PracticeSubmissionItem[];
  submitPracticeChallenge: (challengeId: string, answerText: string) => PracticeSubmissionItem;

  // My Life & Indian Food DB Nutrition
  timetable: TimetableItem[];
  addTimetableTask: (title: string, time: string, category: TimetableItem['category']) => void;
  toggleTimetableItem: (id: string) => void;
  habits: HabitItem[];
  toggleHabit: (id: string) => void;
  lifeGoals: LifeGoalItem[];
  incrementLifeGoal: (id: string) => void;
  journalEntries: JournalEntry[];
  addJournalEntry: (title: string, content: string) => void;
  indianFoods: IndianFoodItem[];
  meals: MealItem[];
  addMeal: (meal: Omit<MealItem, 'id'>) => void;
  macroTotals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };

  // Advanced Intelligence (Computed strictly from persisted state)
  growthDna: {
    overallIndex: number;
    technicalExecution: number;
    physicalVitality: number;
    habitDiscipline: number;
    learningCuriosity: number;
  };
  lifeSyncReport: {
    alignmentScore: number;
    warnings: string[];
  };
  futureSelf90d: {
    projectedXp: number;
    projectedLevel: number;
    dailyXpVelocity: number;
  };

  // Autonomous AI Coordinator, Provider Router & Permissioned Action Engine
  availableAgents: string[];
  activeAgent: string;
  setActiveAgent: (agent: string) => void;
  preferredProvider: string | null;
  setPreferredProvider: (provider: string | null) => void;
  chatMessages: ChatMessage[];
  isAiTyping: boolean;
  sendChatMessage: (text: string) => Promise<void>;
  clearChatHistory: () => void;
  aiActions: PendingAiAction[];
  approveAiAction: (actionId: string) => Promise<void>;
  rejectAiAction: (actionId: string) => Promise<void>;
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
  'Analytics Agent',
];

const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'ai-welcome-0',
    text:
      'Welcome to MY JOURNEY × FitForge OS! Ask the 8-Agent Coordinator about workouts, Indian protein meals, SM-2 flashcards, or type "Schedule a study block" / "Log 500 ml hydration" to trigger permissioned AI actions.',
    isUser: false,
    timestampLabel: 'Now',
    agentType: 'Coordinator',
    providerName: 'coordinator',
    modelName: 'multi_agent_v2',
    latencyMs: 0,
    fallbackUsed: false,
    suggestions: [
      'Schedule a deep study task for tomorrow',
      'I drank 500 ml water, log hydration',
      'Calculate my daily protein and calorie totals',
    ],
  },
];

const ALL_MUSCLES: MuscleGroupName[] = ['Chest', 'Shoulders', 'Biceps', 'Triceps', 'Back', 'Abs', 'Legs'];

const FitForgeContext = createContext<FitForgeContextValue | undefined>(undefined);

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'MJ';
}

export function FitForgeProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [authUser, setAuthUser] = useState<AuthSessionUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [lowPower3D, setLowPower3D] = useState<boolean>(false);

  const [xpPoints, setXpPoints] = useState<number>(SAMPLE_USER.xpPoints);
  const [activeCareer, setActiveCareer] = useState<string>(SAMPLE_USER.primaryCareer);
  const [interests, setInterests] = useState<string[]>(['AI Systems', 'Full-Stack Web', 'Hypertrophy']);
  const [memoryControls, setMemoryControls] = useState<MemoryControls>(DEFAULT_MEMORY_CONTROLS);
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
  const [bodyMeasurements, setBodyMeasurements] = useState<BodyMeasurementEntry[]>(INITIAL_BODY_MEASUREMENTS);
  const [sleepLogs, setSleepLogs] = useState<SleepLogItem[]>(INITIAL_SLEEP_LOGS);
  const [achievements, setAchievements] = useState<AchievementItem[]>(INITIAL_ACHIEVEMENTS);
  const [challenges, setChallenges] = useState<CommunityChallenge[]>(INITIAL_CHALLENGES);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(INITIAL_COMMUNITY_POSTS);
  const [workoutModalVisible, setWorkoutModalVisible] = useState<boolean>(false);
  const [activeDemoExercise, setActiveDemoExercise] = useState<ExerciseItem | null>(
    TODAY_PUSH_DAY_WORKOUT.exercises[0]
  );
  const [isLoadingDashboard, setIsLoadingDashboard] = useState<boolean>(false);

  const [careerStages, setCareerStages] = useState<CareerStage[]>(INITIAL_CAREER_STAGES);
  const [applications, setApplications] = useState<CareerApplicationItem[]>(INITIAL_APPLICATIONS);
  const [flashcards, setFlashcards] = useState<FlashcardItem[]>(INITIAL_FLASHCARDS);
  const [learningNotes, setLearningNotes] = useState<LearningNoteItem[]>(INITIAL_NOTES);
  const [practiceTasks, setPracticeTasks] = useState<DailyPracticeTask[]>(INITIAL_PRACTICE_TASKS);
  const [practiceSubmissions, setPracticeSubmissions] = useState<PracticeSubmissionItem[]>([]);

  const [timetable, setTimetable] = useState<TimetableItem[]>(INITIAL_TIMETABLE);
  const [habits, setHabits] = useState<HabitItem[]>(INITIAL_HABITS);
  const [lifeGoals, setLifeGoals] = useState<LifeGoalItem[]>(INITIAL_LIFE_GOALS);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(INITIAL_JOURNAL);
  const [meals, setMeals] = useState<MealItem[]>(INITIAL_MEALS);

  const [activeAgent, setActiveAgent] = useState<string>('Coordinator');
  const [preferredProvider, setPreferredProvider] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [aiActions, setAiActions] = useState<PendingAiAction[]>([]);
  const [isAiTyping, setIsAiTyping] = useState<boolean>(false);
  const [providerStatuses, setProviderStatuses] = useState<ProviderStatusInfo[]>([]);
  const [gatewayOnline, setGatewayOnline] = useState<boolean>(false);
  const [budgetSummary, setBudgetSummary] = useState<BudgetSummaryInfo>({
    monthly_budget_inr: 0,
    allow_paid_providers: false,
    total_spend_inr: 0,
    requests_by_provider: {},
  });

  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);
  const [lastSyncedSeq, setLastSyncedSeq] = useState<number>(0);
  const syncQueueRef = useRef<SyncQueueItem[]>([]);

  const refreshGatewayStatus = useCallback(async () => {
    const [statusRes, budgetRes] = await Promise.all([fetchProviderStatuses(), fetchBudgetSummary()]);
    setProviderStatuses(statusRes.providers);
    setGatewayOnline(statusRes.online);
    setBudgetSummary(budgetRes);
  }, []);

  // Hydrate persisted AsyncStorage snapshot + auth + offline queue on startup
  useEffect(() => {
    let active = true;
    (async () => {
      const [saved, session, queue, seq] = await Promise.all([
        loadPersistedState<PersistedEcosystemSnapshot>(),
        loadAuthSession(),
        loadSyncQueue(),
        loadSyncSeq(),
      ]);
      if (!active) return;
      if (session) setAuthUser(session.user);
      if (queue.length) {
        setSyncQueue(queue);
        syncQueueRef.current = queue;
      }
      setLastSyncedSeq(seq);
      if (saved) {
        if (typeof saved.xpPoints === 'number') setXpPoints(saved.xpPoints);
        if (saved.activeCareer) setActiveCareer(saved.activeCareer);
        if (saved.selectedDayId) setSelectedDayId(saved.selectedDayId);
        if (saved.todayWorkout) setTodayWorkout(saved.todayWorkout);
        if (typeof saved.workoutCompletedToday === 'boolean') setWorkoutCompletedToday(saved.workoutCompletedToday);
        if (saved.completedExerciseIds) setCompletedExerciseIds(saved.completedExerciseIds);
        if (typeof saved.workoutDurationMinutes === 'number') setWorkoutDurationMinutes(saved.workoutDurationMinutes);
        if (typeof saved.waterLiters === 'number') setWaterLiters(saved.waterLiters);
        if (saved.weeklySchedule) setWeeklySchedule(saved.weeklySchedule);
        if (saved.fitnessGoals) setFitnessGoals(saved.fitnessGoals);
        if (saved.recentWorkouts) setRecentWorkouts(saved.recentWorkouts);
        if (saved.bodyMeasurements) setBodyMeasurements(saved.bodyMeasurements);
        if (saved.achievements) setAchievements(saved.achievements);
        if (saved.challenges) setChallenges(saved.challenges);
        if (saved.communityPosts) setCommunityPosts(saved.communityPosts);
        if (saved.careerStages) setCareerStages(saved.careerStages);
        if (saved.practiceTasks) setPracticeTasks(saved.practiceTasks);
        if (saved.timetable) setTimetable(saved.timetable);
        if (saved.habits) setHabits(saved.habits);
        if (saved.lifeGoals) setLifeGoals(saved.lifeGoals);
        if (saved.journalEntries) setJournalEntries(saved.journalEntries);
        if (saved.meals) setMeals(saved.meals);
        if (saved.flashcards) setFlashcards(saved.flashcards);
        if (saved.learningNotes) setLearningNotes(saved.learningNotes);
        if (saved.applications) setApplications(saved.applications);
        if (saved.practiceSubmissions) setPracticeSubmissions(saved.practiceSubmissions);
        if (saved.sleepLogs) setSleepLogs(saved.sleepLogs);
        if (saved.memoryControls) setMemoryControls(saved.memoryControls);
        if (saved.aiActions) setAiActions(saved.aiActions);
        if (saved.interests) setInterests(saved.interests);
      }
      setHydrated(true);
      await refreshGatewayStatus();
    })();
    return () => {
      active = false;
    };
  }, [refreshGatewayStatus]);

  // Auto-persist unified state whenever mutated
  useEffect(() => {
    if (!hydrated) return;
    savePersistedState<PersistedEcosystemSnapshot>({
      xpPoints,
      activeCareer,
      selectedDayId,
      todayWorkout,
      workoutCompletedToday,
      completedExerciseIds,
      workoutDurationMinutes,
      waterLiters,
      weeklySchedule,
      fitnessGoals,
      recentWorkouts,
      bodyMeasurements,
      achievements,
      challenges,
      communityPosts,
      careerStages,
      practiceTasks,
      timetable,
      habits,
      lifeGoals,
      journalEntries,
      meals,
      flashcards,
      learningNotes,
      applications,
      practiceSubmissions,
      sleepLogs,
      memoryControls,
      aiActions,
      interests,
    });
  }, [
    hydrated,
    xpPoints,
    activeCareer,
    selectedDayId,
    todayWorkout,
    workoutCompletedToday,
    completedExerciseIds,
    workoutDurationMinutes,
    waterLiters,
    weeklySchedule,
    fitnessGoals,
    recentWorkouts,
    bodyMeasurements,
    achievements,
    challenges,
    communityPosts,
    careerStages,
    practiceTasks,
    timetable,
    habits,
    lifeGoals,
    journalEntries,
    meals,
    flashcards,
    learningNotes,
    applications,
    practiceSubmissions,
    sleepLogs,
    memoryControls,
    aiActions,
    interests,
  ]);

  const enqueueSync = useCallback(
    (entityType: string, entityId: string, operation: 'upsert' | 'delete', payload: Record<string, unknown>) => {
      const item: SyncQueueItem = {
        operation_id: `op-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        device_id: `${Platform.OS}-client`,
        entity_type: entityType,
        entity_id: entityId,
        operation,
        payload,
        client_updated_at: new Date().toISOString(),
      };
      const next = [...syncQueueRef.current, item];
      syncQueueRef.current = next;
      setSyncQueue(next);
      saveSyncQueue(next);
    },
    []
  );

  const syncNow = useCallback(async () => {
    if (!authUser || syncQueueRef.current.length === 0) return;
    const res = await pushSyncOperationsApi(syncQueueRef.current);
    if (!res) return;
    const acked = new Set([...res.applied, ...res.skipped]);
    const remaining = syncQueueRef.current.filter((op) => !acked.has(op.operation_id));
    syncQueueRef.current = remaining;
    setSyncQueue(remaining);
    saveSyncQueue(remaining);
    if (res.latest_seq > lastSyncedSeq) {
      setLastSyncedSeq(res.latest_seq);
      saveSyncSeq(res.latest_seq);
    }
  }, [authUser, lastSyncedSeq]);

  const registerAccount = async (params: {
    email: string;
    password: string;
    fullName: string;
    primaryCareer: string;
  }) => {
    setAuthError(null);
    const res = await registerUserApi({
      email: params.email,
      password: params.password,
      full_name: params.fullName,
      primary_career: params.primaryCareer,
    });
    if (!res.ok || !res.session) {
      setAuthError(res.error ?? 'Registration failed');
      return false;
    }
    setAuthUser(res.session.user);
    setActiveCareer(params.primaryCareer);
    return true;
  };

  const loginAccount = async (params: { email: string; password: string }) => {
    setAuthError(null);
    const res = await loginUserApi(params);
    if (!res.ok || !res.session) {
      setAuthError(res.error ?? 'Sign in failed');
      return false;
    }
    setAuthUser(res.session.user);
    return true;
  };

  const logoutAccount = async () => {
    await logoutUserApi();
    setAuthUser(null);
  };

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

  const macroTotals = useMemo(
    () =>
      meals.reduce(
        (acc, m) => ({
          calories: acc.calories + m.calories,
          protein: Math.round((acc.protein + m.proteinGrams) * 10) / 10,
          carbs: Math.round((acc.carbs + m.carbGrams) * 10) / 10,
          fat: Math.round((acc.fat + m.fatGrams) * 10) / 10,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      ),
    [meals]
  );

  const muscleRecovery = useMemo(() => {
    const map = {} as Record<MuscleGroupName, MuscleRecoveryInfo>;
    for (const muscle of ALL_MUSCLES) {
      const matchingWorkouts = recentWorkouts.filter((w) => w.musclesTargeted.includes(muscle));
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
        }
      }
      map[muscle] = {
        muscle,
        recoveryPercent,
        statusLabel,
        sessionsThisWeek: matchingWorkouts.length,
        lastTrainedLabel: latest ? latest.dateLabel : 'Ready to train',
      };
    }
    return map;
  }, [recentWorkouts]);

  const activeUserName = authUser?.full_name || SAMPLE_USER.name;
  const leaderboard = useMemo(
    () =>
      INITIAL_LEADERBOARD.map((m) =>
        m.isCurrentUser
          ? {
              ...m,
              name: activeUserName,
              initials: getInitials(activeUserName),
              xp: xpPoints,
              streakDays: workoutCompletedToday ? SAMPLE_USER.streakDays + 1 : SAMPLE_USER.streakDays,
            }
          : m
      ).sort((a, b) => b.xp - a.xp),
    [activeUserName, xpPoints, workoutCompletedToday]
  );

  const careerReadinessScore = useMemo(() => {
    const stagePct =
      (careerStages.filter((s) => s.status === 'completed').length / Math.max(careerStages.length, 1)) * 100;
    const practicePct = Math.min(100, (practiceSubmissions.filter((s) => s.passed).length / 3) * 100);
    const appPct = Math.min(100, applications.length * 25);
    return Math.round((0.45 * stagePct + 0.35 * practicePct + 0.2 * appPct) * 10) / 10;
  }, [careerStages, practiceSubmissions, applications]);

  const growthDna = useMemo(() => {
    const stageCount = careerStages.filter((s) => s.status === 'completed').length;
    const technicalExecution = Math.min(100, Math.round(practiceSubmissions.length * 18 + stageCount * 9));
    const physicalVitality = Math.min(100, Math.round(recentWorkouts.length * 16 + (workoutCompletedToday ? 14 : 0)));
    const habitsDone = habits.filter((h) => h.isDoneToday).length;
    const habitDiscipline = Math.min(100, Math.round(habitsDone * 14 + SAMPLE_USER.streakDays * 2));
    const reviewedCards = flashcards.filter((c) => typeof c.lastQuality === 'number');
    const retained = reviewedCards.filter((c) => (c.lastQuality ?? 0) >= 3).length;
    const learningCuriosity = Math.min(
      100,
      Math.round((reviewedCards.length ? (retained / reviewedCards.length) * 50 : 25) + learningNotes.length * 15)
    );
    const overallIndex = Math.round(
      ((technicalExecution + physicalVitality + habitDiscipline + learningCuriosity) / 4) * 10
    ) / 10;
    return { overallIndex, technicalExecution, physicalVitality, habitDiscipline, learningCuriosity };
  }, [careerStages, practiceSubmissions, recentWorkouts, workoutCompletedToday, habits, flashcards, learningNotes]);

  const lifeSyncReport = useMemo(() => {
    const warnings: string[] = [];
    const lastSleep = sleepLogs[0]?.durationHours ?? 7.2;
    if (lastSleep < 6.5) {
      warnings.push(`Latest sleep (${lastSleep}h) is below 6.5h recovery threshold.`);
    }
    const recovering = Object.values(muscleRecovery)
      .filter((m) => m.statusLabel === 'Recovering')
      .map((m) => m.muscle);
    if (recovering.length) {
      warnings.push(`Fatigued muscles (${recovering.join(', ')}) — schedule fresh muscle groups today.`);
    }
    const openTasks = timetable.filter((t) => !t.isCompleted).length;
    const alignmentScore = Math.max(40, Math.round(100 - warnings.length * 12 - Math.min(20, openTasks * 2)));
    return { alignmentScore, warnings };
  }, [sleepLogs, muscleRecovery, timetable]);

  const futureSelf90d = useMemo(() => {
    const weeklyVelocity = recentWorkouts.length * 150 + practiceSubmissions.length * 80 + habits.filter((h) => h.isDoneToday).length * 25;
    const dailyXpVelocity = Math.round((weeklyVelocity / 7) * 10) / 10;
    const projectedXp = Math.round(xpPoints + dailyXpVelocity * 90);
    return {
      projectedXp,
      projectedLevel: Math.max(1, Math.floor(projectedXp / 250) + 1),
      dailyXpVelocity,
    };
  }, [recentWorkouts, practiceSubmissions, habits, xpPoints]);

  const unlockAchievement = (id: string) => {
    setAchievements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, unlocked: true, progressLabel: 'Unlocked' } : a))
    );
  };

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const updateMemoryControls = (patch: Partial<MemoryControls>) => {
    setMemoryControls((prev) => ({ ...prev, ...patch }));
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
        const updated = { ...ex, name: ex.alternative, alternative: ex.name };
        if (activeDemoExercise?.id === exerciseId) setActiveDemoExercise(updated);
        return updated;
      }),
    }));
  };

  const addWater = (amountLiters: number) => {
    setWaterLiters((prev) => {
      const next = Math.min(5.0, Number((prev + amountLiters).toFixed(2)));
      setFitnessGoals((goals) =>
        goals.map((g) =>
          g.id === 'goal-3'
            ? { ...g, currentLabel: `${next.toFixed(2)} L`, progress: Math.min(1, Number((next / 3.0).toFixed(2))) }
            : g
        )
      );
      if (next >= 3.0) {
        setHabits((ph) => ph.map((h) => (h.id === 'hb-1' ? { ...h, isDoneToday: true } : h)));
        unlockAchievement('ach-3');
        setCelebrationMessage('Achievement Unlocked: Hydration Discipline (3.00 L reached)!');
      } else {
        setAchievements((pa) =>
          pa.map((a) => (a.id === 'ach-3' && !a.unlocked ? { ...a, progressLabel: `${next.toFixed(2)} / 3.00 L` } : a))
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
    const allIds = todayWorkout.exercises.map((e) => e.id);
    const sessionVolume = todayWorkout.exercises.reduce(
      (sum, ex) => sum + Math.round(ex.sets * 9 * Math.max(ex.weightKg, 20)),
      0
    );
    setCompletedExerciseIds(allIds);
    setWorkoutCompletedToday(true);
    setWorkoutDurationMinutes(todayWorkout.estimatedMinutes);
    const nextXp = xpPoints + 150;
    setXpPoints(nextXp);
    if (nextXp >= 1350) unlockAchievement('ach-4');
    unlockAchievement('ach-2');
    setWeeklySchedule((prev) => prev.map((d) => (d.id === 'wed' ? { ...d, status: 'completed' } : d)));
    setTimetable((prev) => prev.map((t) => (t.id === 'tt-4' ? { ...t, isCompleted: true } : t)));
    setHabits((prev) =>
      prev.map((h) => (h.id === 'hb-2' && !h.isDoneToday ? { ...h, isDoneToday: true, currentStreak: h.currentStreak + 1 } : h))
    );
    setFitnessGoals((prev) =>
      prev.map((g) => {
        if (g.id === 'goal-1') return { ...g, currentLabel: '3 sessions', progress: 0.6 };
        if (g.id === 'goal-2') {
          const totalVol = 8450 + sessionVolume;
          return { ...g, currentLabel: `${totalVol.toLocaleString()} kg`, progress: Math.min(1, Number((totalVol / 12500).toFixed(2))) };
        }
        return g;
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
    setCelebrationMessage(`Push Day Complete! +150 XP earned · ${sessionVolume.toLocaleString()} kg total volume logged.`);
  };

  const addBodyMeasurement = (entry: Omit<BodyMeasurementEntry, 'id' | 'dateLabel'>) => {
    setBodyMeasurements((prev) => [{ ...entry, id: `bm-${Date.now()}`, dateLabel: 'Logged now' }, ...prev]);
  };

  const addSleepLog = (durationHours: number, qualityScore: number) => {
    setSleepLogs((prev) => [{ id: `sl-${Date.now()}`, durationHours, qualityScore, sleepDate: 'Today' }, ...prev]);
  };

  const toggleJoinChallenge = (id: string) => {
    setChallenges((prev) =>
      prev.map((ch) =>
        ch.id === id ? { ...ch, joined: !ch.joined, participantsCount: ch.joined ? ch.participantsCount - 1 : ch.participantsCount + 1 } : ch
      )
    );
  };

  const toggleLikePost = (id: string) => {
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, likedByMe: !p.likedByMe, likes: p.likedByMe ? p.likes - 1 : p.likes + 1 } : p))
    );
  };

  const shareProgressToCommunity = (note: string) => {
    const clean = note.trim();
    if (!clean) return;
    setCommunityPosts((prev) => [
      {
        id: `post-${Date.now()}`,
        authorName: activeUserName,
        authorInitials: getInitials(activeUserName),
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
      prev.map((s) => {
        if (s.number !== stageNumber) return s;
        const nextStatus = s.status === 'completed' ? 'in_progress' : 'completed';
        if (nextStatus === 'completed') setXpPoints((x) => x + 120);
        return { ...s, status: nextStatus };
      })
    );
  };

  const addCareerApplication = (company: string, roleTitle: string) => {
    const c = company.trim();
    const r = roleTitle.trim();
    if (!c || !r) return;
    setApplications((prev) => [
      { id: `app-${Date.now()}`, company: c, roleTitle: r, opportunityType: 'Internship', status: 'applied', notes: 'Tracked in Career OS' },
      ...prev,
    ]);
  };

  const cycleApplicationStatus = (id: string) => {
    const order: CareerApplicationItem['status'][] = ['saved', 'applied', 'interview', 'offer'];
    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: order[(order.indexOf(a.status) + 1) % order.length] } : a))
    );
  };

  const addFlashcard = (topic: string, frontPrompt: string, backAnswer: string) => {
    if (!frontPrompt.trim() || !backAnswer.trim()) return;
    setFlashcards((prev) => [
      {
        id: `fc-${Date.now()}`,
        topic: topic.trim() || 'General',
        frontPrompt: frontPrompt.trim(),
        backAnswer: backAnswer.trim(),
        easeFactor: 2.5,
        intervalDays: 1,
        repetitions: 0,
        nextReviewAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const reviewFlashcardSm2 = (id: string, quality: number) => {
    setFlashcards((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        let reps = c.repetitions;
        let interval = c.intervalDays;
        if (quality < 3) {
          reps = 0;
          interval = 1;
        } else {
          if (reps === 0) interval = 1;
          else if (reps === 1) interval = 6;
          else interval = Math.max(1, Math.round(interval * c.easeFactor));
          reps += 1;
        }
        const ef = Math.max(1.3, c.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
        const nextDate = new Date(Date.now() + interval * 86400_000).toISOString();
        return { ...c, easeFactor: Number(ef.toFixed(2)), intervalDays: interval, repetitions: reps, lastQuality: quality, nextReviewAt: nextDate };
      })
    );
    setXpPoints((x) => x + 20);
  };

  const addLearningNote = (title: string, content: string) => {
    if (!title.trim() || !content.trim()) return;
    setLearningNotes((prev) => [
      { id: `note-${Date.now()}`, title: title.trim(), content: content.trim(), tags: [activeCareer], updatedAt: 'Just now' },
      ...prev,
    ]);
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

  const submitPracticeChallenge = (challengeId: string, answerText: string): PracticeSubmissionItem => {
    const ch = PRACTICE_CHALLENGES.find((c) => c.id === challengeId) ?? PRACTICE_CHALLENGES[0];
    const lower = answerText.toLowerCase();
    const hits = ch.keywords.filter((k) => lower.includes(k)).length;
    const score = Math.min(100, Math.round((hits / ch.keywords.length) * 60 + Math.min(40, answerText.trim().length / 3)));
    const passed = score >= 55;
    const xpAwarded = passed ? ch.xpReward : Math.round(ch.xpReward * 0.25);
    const sub: PracticeSubmissionItem = {
      id: `ps-${Date.now()}`,
      challengeId: ch.id,
      title: ch.title,
      category: ch.category,
      score,
      passed,
      xpAwarded,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setPracticeSubmissions((prev) => [sub, ...prev]);
    setXpPoints((x) => x + xpAwarded);
    return sub;
  };

  const addTimetableTask = (title: string, time: string, category: TimetableItem['category']) => {
    const clean = title.trim();
    if (!clean) return;
    const id = `tt-${Date.now()}`;
    const item: TimetableItem = { id, title: clean, time: time.trim() || '09:00 PM', category, isCompleted: false };
    setTimetable((prev) => [...prev, item]);
    enqueueSync('task', id, 'upsert', { title: clean, category, completed: false });
  };

  const toggleTimetableItem = (id: string) => {
    setTimetable((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = !item.isCompleted;
        enqueueSync('task', id, 'upsert', { title: item.title, category: item.category, completed: next });
        return { ...item, isCompleted: next };
      })
    );
  };

  const toggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const nextDone = !h.isDoneToday;
        enqueueSync('habit', id, 'upsert', { name: h.name, category: h.name });
        return { ...h, isDoneToday: nextDone, currentStreak: nextDone ? h.currentStreak + 1 : Math.max(0, h.currentStreak - 1) };
      })
    );
  };

  const incrementLifeGoal = (id: string) => {
    setLifeGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const nextCompleted = g.completedSubtasks >= g.totalSubtasks ? 0 : g.completedSubtasks + 1;
        enqueueSync('goal', id, 'upsert', { title: g.title, target_value: g.totalSubtasks, current_value: nextCompleted });
        return { ...g, completedSubtasks: nextCompleted };
      })
    );
  };

  const addJournalEntry = (title: string, content: string) => {
    const t = title.trim();
    const c = content.trim();
    if (!t || !c) return;
    const id = `jn-${Date.now()}`;
    setJournalEntries((prev) => [{ id, dateLabel: 'Today', title: t, content: c }, ...prev]);
    enqueueSync('journal', id, 'upsert', { title: t, content: c, ai_shared: memoryControls.allow_journal_memory });
  };

  const addMeal = (meal: Omit<MealItem, 'id'>) => {
    const id = `ml-${Date.now()}`;
    setMeals((prev) => [{ ...meal, id }, ...prev]);
    enqueueSync('meal', id, 'upsert', {
      name: meal.name,
      category: meal.category,
      calories: meal.calories,
      protein_grams: meal.proteinGrams,
      carb_grams: meal.carbGrams,
      fat_grams: meal.fatGrams,
    });
  };

  const applyLocalActionEffect = (action: PendingAiAction): string => {
    if (action.actionType === 'create_task') {
      const title = String(action.payload.title || action.title);
      addTimetableTask(title, '08:00 PM', 'Career');
      return `Added "${title}" to My Life planner.`;
    }
    if (action.actionType === 'log_hydration') {
      const liters = Number(action.payload.liters || 0.25);
      addWater(liters);
      return `Logged +${liters} L hydration.`;
    }
    return 'Action executed.';
  };

  const approveAiAction = async (actionId: string) => {
    const target = aiActions.find((a) => a.id === actionId);
    if (!target || target.status !== 'pending_approval') return;
    if (authUser) {
      await decideAiActionApi(actionId, 'approve');
    }
    const resultMsg = applyLocalActionEffect(target);
    setAiActions((prev) =>
      prev.map((a) => (a.id === actionId ? { ...a, status: 'executed', resultSummary: resultMsg } : a))
    );
  };

  const rejectAiAction = async (actionId: string) => {
    if (authUser) {
      await decideAiActionApi(actionId, 'reject');
    }
    setAiActions((prev) =>
      prev.map((a) => (a.id === actionId ? { ...a, status: 'rejected', resultSummary: 'Rejected by user' } : a))
    );
  };

  const sendChatMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages((prev) => [
      ...prev,
      {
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
      },
    ]);
    setIsAiTyping(true);

    // Prefer authenticated v1 coordinator when signed in; fall back cleanly to gateway/offline rules
    const v1Res = authUser
      ? await sendOrchestratedChatApi({
          message: clean,
          agent_type: activeAgent,
          preferred_provider: preferredProvider,
        })
      : null;

    if (v1Res) {
      const mappedActions: PendingAiAction[] = (v1Res.actions ?? []).map((a: Record<string, unknown>) => ({
        id: String(a.id),
        agentName: String(a.agent_name),
        actionType: String(a.action_type),
        riskLevel: (a.risk_level as 'low' | 'medium' | 'high') ?? 'medium',
        title: String(a.title),
        status: a.status as PendingAiAction['status'],
        resultSummary: (a.result_summary as string | null) ?? null,
        payload: (a.payload as Record<string, unknown>) ?? {},
      }));
      if (mappedActions.length) {
        for (const a of mappedActions) {
          if (a.status === 'executed' && a.actionType === 'log_hydration') {
            addWater(Number(a.payload.liters || 0.25));
          }
        }
        setAiActions((prev) => [...mappedActions, ...prev]);
      }

      setChatMessages((prev) => [
        ...prev,
        {
          id: String(v1Res.run_id || `ai-${Date.now()}`),
          text: String(v1Res.response_text),
          isUser: false,
          timestampLabel: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          agentType: String(v1Res.primary_agent || activeAgent),
          providerName: String(v1Res.provider_name || 'coordinator'),
          modelName: String(v1Res.model_name || ''),
          latencyMs: Number(v1Res.latency_ms || 0),
          fallbackUsed: Boolean(v1Res.fallback_used),
          suggestions: Array.isArray(v1Res.suggestions) ? v1Res.suggestions : [],
        },
      ]);
      setIsAiTyping(false);
      refreshGatewayStatus();
      return;
    }

    // Local / Unauthenticated Gateway + local action proposal parity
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

    const lower = clean.toLowerCase();
    if (lower.includes('hydration') || lower.includes('water')) {
      const autoAct: PendingAiAction = {
        id: `act-${Date.now()}`,
        agentName: 'Nutrition Agent',
        actionType: 'log_hydration',
        riskLevel: 'low',
        title: 'Log +0.25 L hydration',
        status: memoryControls.allow_auto_low_risk_actions ? 'executed' : 'pending_approval',
        payload: { liters: 0.25 },
      };
      if (autoAct.status === 'executed') {
        autoAct.resultSummary = applyLocalActionEffect(autoAct);
      }
      setAiActions((prev) => [autoAct, ...prev]);
    } else if (lower.includes('schedule') || lower.includes('task') || lower.includes('plan')) {
      const pendingAct: PendingAiAction = {
        id: `act-${Date.now()}`,
        agentName: 'Planning Agent',
        actionType: 'create_task',
        riskLevel: 'medium',
        title: `Add task: ${clean.slice(0, 60)}`,
        status: 'pending_approval',
        payload: { title: clean.slice(0, 80) },
      };
      setAiActions((prev) => [pendingAct, ...prev]);
    }

    setChatMessages((prev) => [
      ...prev,
      {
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
      },
    ]);
    setIsAiTyping(false);
    refreshGatewayStatus();
  };

  const clearChatHistory = () => setChatMessages(INITIAL_CHAT_MESSAGES);

  const refreshPrototypeData = () => {
    setIsLoadingDashboard(true);
    refreshGatewayStatus();
    setTimeout(() => setIsLoadingDashboard(false), 400);
  };

  const resetPrototypeState = () => {
    clearOfflineStorage();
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
    setSleepLogs(INITIAL_SLEEP_LOGS);
    setAchievements(INITIAL_ACHIEVEMENTS);
    setChallenges(INITIAL_CHALLENGES);
    setCommunityPosts(INITIAL_COMMUNITY_POSTS);
    setCareerStages(INITIAL_CAREER_STAGES);
    setApplications(INITIAL_APPLICATIONS);
    setFlashcards(INITIAL_FLASHCARDS);
    setLearningNotes(INITIAL_NOTES);
    setPracticeTasks(INITIAL_PRACTICE_TASKS);
    setPracticeSubmissions([]);
    setTimetable(INITIAL_TIMETABLE);
    setHabits(INITIAL_HABITS);
    setLifeGoals(INITIAL_LIFE_GOALS);
    setJournalEntries(INITIAL_JOURNAL);
    setMeals(INITIAL_MEALS);
    setAiActions([]);
    setChatMessages(INITIAL_CHAT_MESSAGES);
    setSyncQueue([]);
    syncQueueRef.current = [];
  };

  const computedLevel = Math.max(1, Math.floor(xpPoints / 250) + 1);
  const syncStatusLabel = authUser
    ? syncQueue.length > 0
      ? `${syncQueue.length} queued · Tap to sync`
      : `Cloud Synced (seq #${lastSyncedSeq})`
    : `Local Persisted (${syncQueue.length} pending)`;

  const value: FitForgeContextValue = {
    user: {
      ...SAMPLE_USER,
      name: activeUserName,
      initials: getInitials(activeUserName),
      xpPoints,
      level: computedLevel,
      primaryCareer: activeCareer,
      streakDays: workoutCompletedToday ? SAMPLE_USER.streakDays + 1 : SAMPLE_USER.streakDays,
    },
    authUser,
    authError,
    registerAccount,
    loginAccount,
    logoutAccount,
    lowPower3D,
    setLowPower3D,
    interests,
    toggleInterest,
    memoryControls,
    updateMemoryControls,
    pendingSyncCount: syncQueue.length,
    lastSyncedSeq,
    syncStatusLabel,
    syncNow,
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
    sleepLogs,
    addSleepLog,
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
    careerReadinessScore,
    applications,
    addCareerApplication,
    cycleApplicationStatus,
    freeResources: VERIFIED_FREE_RESOURCES,
    flashcards,
    addFlashcard,
    reviewFlashcardSm2,
    learningNotes,
    addLearningNote,
    practiceTasks,
    togglePracticeTask,
    practiceChallenges: PRACTICE_CHALLENGES,
    practiceSubmissions,
    submitPracticeChallenge,
    timetable,
    addTimetableTask,
    toggleTimetableItem,
    habits,
    toggleHabit,
    lifeGoals,
    incrementLifeGoal,
    journalEntries,
    addJournalEntry,
    indianFoods: INDIAN_FOOD_CATALOG,
    meals,
    addMeal,
    macroTotals,
    growthDna,
    lifeSyncReport,
    futureSelf90d,
    availableAgents: AVAILABLE_AGENTS,
    activeAgent,
    setActiveAgent,
    preferredProvider,
    setPreferredProvider,
    chatMessages,
    isAiTyping,
    sendChatMessage,
    clearChatHistory,
    aiActions,
    approveAiAction,
    rejectAiAction,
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
