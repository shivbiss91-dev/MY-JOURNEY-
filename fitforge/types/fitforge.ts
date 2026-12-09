export type NavDestinationKey =
  | 'home'
  | 'train'
  | 'progress'
  | 'community'
  | 'career'
  | 'mylife'
  | 'ai-coach'
  | 'profile';

export type MuscleGroupName =
  | 'Chest'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Back'
  | 'Abs'
  | 'Legs';

export interface ExerciseItem {
  id: string;
  name: string;
  muscleGroup: MuscleGroupName;
  sets: number;
  reps: string;
  weightKg: number;
  restSeconds: number;
  cue: string;
  mistakes?: string;
  alternative?: string;
  kinematicType: 'press' | 'overhead' | 'lateral' | 'dip' | 'triceps' | 'pull' | 'curl' | 'squat' | 'hinge' | 'core';
}

export interface WorkoutPlan {
  id: string;
  title: string;
  muscleFocus: string;
  exerciseCount: number;
  estimatedMinutes: number;
  caloriesEstimate: number;
  exercises: ExerciseItem[];
}

export interface WeeklyScheduleDay {
  id: string;
  shortLabel: string;
  fullLabel: string;
  dateNumber: string;
  title: string;
  focus: string;
  studyBlock: string;
  durationMinutes: number;
  status: 'completed' | 'today' | 'upcoming' | 'rest';
}

export interface FitnessGoal {
  id: string;
  title: string;
  category: string;
  currentLabel: string;
  targetLabel: string;
  progress: number;
}

export interface RecentWorkout {
  id: string;
  title: string;
  focus: string;
  musclesTargeted: MuscleGroupName[];
  dateLabel: string;
  durationMinutes: number;
  caloriesBurned: number;
  volumeKg: number;
  exercisesCompleted: number;
  status: 'Completed' | 'Personal Best';
}

export interface BodyMeasurementEntry {
  id: string;
  dateLabel: string;
  weightKg: number;
  bodyFatPercent: number;
  waistCm: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  icon: 'flame' | 'barbell' | 'trophy' | 'water' | 'sparkles';
  unlocked: boolean;
  progressLabel: string;
}

export interface CommunityChallenge {
  id: string;
  title: string;
  subtitle: string;
  participantsCount: number;
  daysLeft: number;
  targetLabel: string;
  progress: number;
  joined: boolean;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorInitials: string;
  authorRole: string;
  timeAgo: string;
  content: string;
  milestoneTag: string;
  likes: number;
  likedByMe: boolean;
}

export interface LeaderboardMember {
  id: string;
  name: string;
  initials: string;
  xp: number;
  streakDays: number;
  isCurrentUser?: boolean;
}

export interface CareerStage {
  number: number;
  title: string;
  description: string;
  status: 'completed' | 'in_progress' | 'pending';
  estimatedWeeks: number;
}

export interface FreeResource {
  id: string;
  title: string;
  provider: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'All Levels';
  duration: string;
  isFree: boolean;
  hasCertificate: boolean;
  url: string;
  description: string;
}

export interface DailyPracticeTask {
  id: string;
  title: string;
  category: string;
  estimatedMinutes: number;
  xpReward: number;
  isCompleted: boolean;
}

export interface TimetableItem {
  id: string;
  time: string;
  title: string;
  category: 'Health' | 'Nutrition' | 'Fitness' | 'Career' | 'Growth';
  isCompleted: boolean;
}

export interface HabitItem {
  id: string;
  name: string;
  iconName: 'water-outline' | 'barbell-outline' | 'book-outline' | 'leaf-outline' | 'moon-outline';
  currentStreak: number;
  isDoneToday: boolean;
}

export interface LifeGoalItem {
  id: string;
  title: string;
  totalSubtasks: number;
  completedSubtasks: number;
}

export interface JournalEntry {
  id: string;
  dateLabel: string;
  title: string;
  content: string;
}

export interface MealItem {
  id: string;
  name: string;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  calories: number;
  proteinGrams: number;
  carbGrams: number;
  fatGrams: number;
}

export interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestampLabel: string;
  agentType: string;
  providerName: string;
  modelName: string;
  latencyMs: number;
  fallbackUsed: boolean;
  suggestions: string[];
}

export interface ProviderStatusInfo {
  name: string;
  is_configured: boolean;
  is_enabled: boolean;
  is_available: boolean;
  model: string;
  failure_count: number;
  last_error?: string | null;
  last_latency_ms?: number | null;
  is_primary: boolean;
}

export interface BudgetSummaryInfo {
  monthly_budget_inr: number;
  allow_paid_providers: boolean;
  total_spend_inr: number;
  requests_by_provider: Record<string, number>;
}

export interface UserProfilePreview {
  name: string;
  initials: string;
  level: number;
  levelLabel: string;
  xpPoints: number;
  primaryCareer: string;
  primaryGoal: string;
  streakDays: number;
}

export interface AuthSessionUser {
  id: string;
  email: string;
  full_name: string;
  role?: string;
}

export interface MemoryControls {
  allow_career_memory: boolean;
  allow_fitness_memory: boolean;
  allow_nutrition_memory: boolean;
  allow_life_memory: boolean;
  allow_journal_memory: boolean;
  allow_auto_low_risk_actions: boolean;
}

export interface CareerApplicationItem {
  id: string;
  company: string;
  roleTitle: string;
  opportunityType: string;
  status: 'saved' | 'applied' | 'interview' | 'offer';
  notes: string;
}

export interface FlashcardItem {
  id: string;
  topic: string;
  frontPrompt: string;
  backAnswer: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lastQuality?: number;
  nextReviewAt: string;
}

export interface LearningNoteItem {
  id: string;
  title: string;
  content: string;
  tags: string[];
  updatedAt: string;
}

export interface PracticeSubmissionItem {
  id: string;
  challengeId: string;
  title: string;
  category: string;
  score: number;
  passed: boolean;
  xpAwarded: number;
  createdAt: string;
}

export interface IndianFoodItem {
  id: string;
  name: string;
  cuisine: string;
  servingLabel: string;
  calories: number;
  proteinGrams: number;
  carbGrams: number;
  fatGrams: number;
}

export interface SleepLogItem {
  id: string;
  durationHours: number;
  qualityScore: number;
  sleepDate: string;
}

export interface PendingAiAction {
  id: string;
  agentName: string;
  actionType: string;
  riskLevel: 'low' | 'medium' | 'high';
  title: string;
  status: 'pending_approval' | 'executed' | 'rejected' | 'failed';
  resultSummary?: string | null;
  payload: Record<string, unknown>;
}

export interface SyncQueueItem {
  operation_id: string;
  device_id: string;
  entity_type: string;
  entity_id: string;
  operation: 'upsert' | 'delete';
  payload: Record<string, unknown>;
  client_updated_at: string;
}

