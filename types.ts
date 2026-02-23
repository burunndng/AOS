import type React from 'react';

// ============================================================================
// Database & Supabase Integration Types
// ============================================================================

export type ModuleKey = 'body' | 'mind' | 'spirit' | 'shadow';

export interface Practice {
  id: string;
  name: string;
  description: string;
  why: string;
  evidence: string;
  timePerWeek: number;
  roi: 'EXTREME' | 'VERY HIGH' | 'HIGH' | 'MEDIUM' | 'LOW';
  difficulty: 'Trivial' | 'Very Low' | 'Low' | 'Low-Medium' | 'Medium' | 'Medium-High' | 'High';
  affectsSystem: string[];
  how: string[];
  imageUrl?: string;
  customizationQuestion?: string;
  hidden?: boolean;
  aiEnabled?: boolean;           // NEW: Enable AI voice guidance
  aiPrompt?: string;             // NEW: Prompt for Gemini voice generation
  wizardKey?: string;
  interactiveMode?: 'breath-pacer' | 'countdown' | 'guided-steps';
  interactiveConfig?: {
    phases?: Array<{ label: string; duration: number }>;
    steps?: Array<{ text: string; duration?: number }>;
    minDuration?: number;
    maxDuration?: number;
    defaultDuration?: number;
    cues?: Array<{ pct: number; text: string }>;
  };
}

export interface CustomPractice extends Omit<Practice, 'how'> {
  isCustom: true;
  module: ModuleKey;
  how: string[]; // Overriding to be just strings
}

export type AllPractice = Practice | CustomPractice;

export interface PracticesData {
  body: Practice[];
  mind: Practice[];
  spirit: Practice[];
  shadow: Practice[];
}

export interface ModuleInfo {
  name: string;
  color: string;
  textColor: string;
  borderColor: string;
  lightBg: string;
}

export interface StarterStack {
  name: string;
  description: string;
  practices: string[];
  difficulty: string;
  aggressiveness: 'Relaxed' | 'Moderate' | 'Focused' | 'Intensive' | 'Transformative';
  why: string;
}

/**
 * Enhanced AI Recommendation (Option B)
 * Structured recommendation with sequencing, guidance, and confidence
 */
export interface EnhancedRecommendation {
  id: string;
  practice: AllPractice;
  rationale: string;
  sequenceWeek: number;
  sequenceGuidance: string;
  expectedBenefits: string;
  integrationTips: string;
  timeCommitment: string;
  confidence: number; // 0.0 - 1.0
}

export interface EnhancedRecommendationSet {
  recommendations: EnhancedRecommendation[];
  overallGuidance: string;
  practiceSequence: string[];
  estimatedTimeToNoticeBenefit: string;
  confidence: number;
  generatedAt: Date;
}

export interface StarterStacksData {
  [key: string]: StarterStack;
}

export type ActiveTab =
  | 'dashboard'
  | 'practice-hub'
  | 'stack'
  | 'browse'
  | 'tracker'
  | 'streaks'
  | 'tools'
  | 'tool-guide'
  | 'insights-hub'
  | 'my-insights'
  | 'recommendations'
  | 'aqal'
  | 'aqal-learning'
  | 'learn-hub'
  | 'integral-theory'
  | 'integral-history'
  | 'metamodern-bridge'
  | 'practice-ecology'
  | 'framework-encyclopedia'
  | 'mind-tools'
  | 'shadow-tools'
  | 'body-tools'
  | 'spirit-tools'
  | 'library'
  | 'outro'
  | 'quiz'
  | 'journey'
  | 'print-report'
  | 'sensemaking-lab'
  | 'forum'
  | 'profile';

// ============================================================================
// AXIS Types
// ============================================================================

export type AXISActivityType =
  | 'ai-conversation'
  | 'journal'
  | 'therapy'
  | 'difficult-conversation'
  | 'meditation'
  | 'other';

export interface AXISAnchor {
  content: string;
  updatedAt: string;  // ISO timestamp
}

export interface AXISSession {
  id: string;
  activityType: AXISActivityType;
  title: string;
  intention: string;
  successCriteria?: string;
  refinedIntention?: string;
  status: 'active' | 'reflecting' | 'closed';
  createdAt: string;
  closedAt?: string;
  insightId?: string;  // Links to IntegratedInsight after reflection saved
  mode?: 'native' | 'bridge';
  contextData?: Record<string, unknown>;
  preparationHistory?: AXISConversationMessage[];
  conversationHistory?: AXISConversationMessage[];
  synthesisBrief?: AXISSynthesisBrief;
}

export interface AXISReflection {
  salience: string;      // What stood out
  delta?: string;         // What changed
  residue?: string;       // What remains open
}

export interface AXISConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AXISSynthesisBrief {
  userPatterns: {
    coreDynamic: string;
    typicalDefenses: string;
    blindSpots: string;
    triggers: string;
  };
  sessionFindings: {
    presentingToRoot: string;
    keyInsight: string;
    shift: string;
    successCriteriaMet: string;
  };
  analystNotes: {
    effective: string;
    avoid: string;
  };
  openThreads: string[];
  nextSession: {
    entryPoint: string;
    hypothesisToTest: string;
  };
  cumulativeContext: string;
  generatedAt: string;
}

/**
 * Navigation stack entry for tracking user navigation history (Phase 3)
 * Enables back button functionality and context preservation across tabs and wizards
 */
export interface NavigationEntry {
  tab: ActiveTab;
  activeWizard?: string | null;
  linkedInsightId?: string | null;
  timestamp: number;
}

export interface JourneyCard {
  id: string;
  title: string;
  // Microlearning Fields
  keyIdea: string;        // The one-sentence takeaway
  explain: string[];      // 3-4 bullet points of clear explanation
  example: string;        // Concrete, grounded example
  tryIt: string;          // <60 second micro-practice
  check: {                // Quick comprehension check
    question: string;
    answers: string[];
    correctIndex: number;
  };
}

export interface JourneyRegion {
  id: string;
  name: string;
  emoji: string;
  description: string;
  cards: JourneyCard[];
  unlocksAt?: number; // card index that unlocks this region
  unlockedPractices?: string[]; // practice IDs unlocked upon completion
}

export interface JourneyProgress {
  visitedRegions: string[];
  completedCards: string[];
  earnedBadges: string[];
  currentRegion?: string;
  currentCard?: string;
}

export interface CoachMessage {
  role: 'user' | 'coach';
  text: string;
}

export interface FaceItAnalysis {
  objectiveDescription: string; // What does the trigger do/act like?
  specificActions: string[]; // Specific behaviors or actions
  triggeredEmotions: string[]; // Emotions triggered by this quality
  intensityRating?: number; // 1-10 how strongly this triggers you
  patternRecurrence?: string; // Where else does this pattern show up?
}

export interface DialogueEntry {
  role: 'user' | 'bot';
  text: string;
}

export interface EmbodimentAnalysis {
  embodimentStatement: string; // "I am..." statement from the quality's perspective
  somaticLocation: string; // Where is this felt in the body?
  coreMessage: string; // What is the core message of this quality?
  intensityRating?: number; // 1-10 how it feels to BE this quality
  shiftNoticed?: string; // What do you notice shifting after embodiment?
}

export interface IntegrationPlan {
  reowningStatement: string; // How can you re-own this quality?
  actionableStep: string; // Specific action to integrate this insight
  relatedPracticeId?: string; // Link to practice for integration
}

export type CrisisLevel = 'none' | 'concern' | 'high';

export type ShadowExerciseId =
  | 'projection-inventory'
  | 'golden-shadow-inventory'
  | 'trigger-tracking'
  | 'shame-archaeology'
  | 'letter-to-shadow'
  | 'integration-statement';

export type ShadowExercisePhase = 'discovery' | 'excavation' | 'dialogue' | 'integration';

export type ShadowExerciseFieldType = 'text' | 'textarea' | 'scale' | 'list';

export interface ShadowExerciseDefinition {
  id: ShadowExerciseId;
  title: string;
  description: string;
  phases: {
    phase: ShadowExercisePhase;
    title: string;
    instruction: string;
    fields: {
      fieldId: string;
      label: string;
      type: ShadowExerciseFieldType;
      placeholder?: string;
      min?: number;
      max?: number;
      options?: string[];
    }[];
  }[];
}

export type CrisisDetectionInput = {
  wizardType: string;
  sessionData: Record<string, any>;
  userContext?: {
    emotionalState?: string;
    recentTrauma?: boolean;
    supportSystem?: string;
  };
};

export type CrisisDetectionResult = {
  level: CrisisLevel;
  indicators: string[];
  recommendations: string[];
  emergencyResources?: string[];
};

// ============================================================================
// PolarityMap Types
// ============================================================================

export type PolarityMapperStep =
  | 'select-polarity'
  | 'define-poles'
  | 'assess-position'
  | 'explore-tension'
  | 'find-synthesis'
  | 'integrate';

export interface PolarityDefinition {
  leftPole: string;
  rightPole: string;
  tension: string; // Description of the polarity
}

export interface PolarityMap {
  id: string;
  userId: string;
  polarity: string;
  leftPole: string;
  rightPole: string;
  currentPosition: number; // 0-100 position on the axis
  tension: string;
  synthesis?: string; // Integrative insight
  createdAt: Date;
  updatedAt: Date;
}

// FIX: Added PolarityMapDraft interface to include currentStep for wizard state.
export interface PolarityMapDraft extends Partial<PolarityMap> {
  currentStep: PolarityMapperStep;
  linkedInsightId?: string; // Intelligence Hub integration
}

export interface IntegratedInsight {
  id: string;
  mindToolType:
  | '3-2-1 Reflection'
  | 'IFS Session'
  | 'Bias Detective'
  | 'Bias Finder'
  | 'Subject-Object Explorer'
  | 'Perspective-Shifter'
  | 'Polarity Mapper'
  | 'Kegan Assessment'
  | 'Relational Pattern'
  | 'Role Alignment'
  | 'Big Mind Process'
  | 'Memory Reconsolidation'
  | 'Eight Zones'
  | 'Adaptive Cycle Mapper'
  | 'Adaptive Cycle Lens'
  | 'Somatic Practice'
  | 'Jhana Guide'
  | 'Meditation Finder'
  | 'Consciousness Graph'
  | 'Attachment Assessment'
  | 'Integral Body Plan'
  | 'Workout Program'
  | 'Shadow Journaling'
  | 'Cross-Modal'
  | 'Schema Detective'
  | 'Bioenergetics'
  | 'Context AI Root Cause'
  | 'Immunity to Change'
  | 'Schema Reflection'
  | 'AXIS'
  | 'Psychedelic Journey'
  | 'Advaita Master Coach'
  | 'treeOfLife-kether'
  | 'treeOfLife-chokmah'
  | 'treeOfLife-binah'
  | 'treeOfLife-chesed'
  | 'treeOfLife-gevurah'
  | 'treeOfLife-tiferet'
  | 'treeOfLife-netzach'
  | 'treeOfLife-hod'
  | 'treeOfLife-yesod'
  | 'treeOfLife-malkuth'
  | 'treeOfLife-daat'
  | 'DBT Coach'
  | 'Golden Shadow'
  | 'States Training'
  | 'Attachment Practice'
  | 'Contemplative Inquiry'
  | 'Moral Reasoning'
  | 'Interoception'
  | 'Ultimate Concern'
  | 'Practice Designer'
  | 'Coherence Audit'
  | string; // Added string for flexibility
  mindToolSessionId: string;
  mindToolName: string;
  mindToolReport: string;
  mindToolShortSummary: string;
  detectedPattern: string;
  suggestedShadowWork: {
    practiceId: string;
    practiceName: string;
    rationale: string;
    microHabit?: string;
  }[];
  suggestedNextSteps: {
    practiceId: string;
    practiceName: string;
    rationale: string;
    microHabit?: string;
  }[];
  dateCreated: string;
  status: 'pending' | 'addressed';
  shadowWorkSessionsAddressed?: {
    shadowToolType: string;
    shadowSessionId: string;
    dateCompleted: string;
  }[];

  // Outcome tracking
  relatedPracticeSessions?: {
    practiceId: string;
    completionDates: string[];
    frequency?: number;
  }[];
  practiceOutcome?: {
    practiceId: string;
    practiceFrequency: number;
    patternImprovement: 'improved' | 'stable' | 'worsened' | 'unknown';
    notes?: string;
  }[];
  patternEvolutionNotes?: string;

  // Transparency & Lineage Tracking
  lineageId?: string; // Reference to synthesisLineageService lineage record
  generatedBy?: 'grok' | 'gemini' | 'qwen' | 'user'; // Which AI model generated this insight, or user for AXIS
  confidenceScore?: number; // 0-1 confidence in the insight
}

/**
 * Tree of Life coaching session data
 */
export interface TreeOfLifeSession {
  id: string;
  sephiraId: string;
  sephiraName: string;
  userId: string;
  explorationNotes: string;
  kabbalisticInsight?: string;
  practicalApplication?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Developmental phase classification based on session history
 */
export type DevelopmentalPhase =
  | 'early_stabilization' // Just starting, building basic practices
  | 'integration_deepening' // Comfortable with basics, ready for complexity
  | 'advanced_synthesis' // Integrating multiple frameworks, cross-modal work
  | 'mastery_exploration'; // Exploring subtle patterns, advanced practices

/**
 * User development profile
 */
export interface DevelopmentProfile {
  userId: string;
  currentPhase: DevelopmentalPhase;
  sessionsCompleted: number;
  practicesEngaged: number;
  readinessForAdvance: number; // 0-1 confidence in moving to next phase
  areasOfStrength: string[];
  areasForGrowth: string[];
  recommendedNextFocus: string[];
  lastAssessmentDate: Date;
}

/**
 * Intelligence Hub cached analysis
 */
export interface IntelligentGuidance {
  id: string;
  userId: string;
  analysisDate: Date;
  expiresAt: Date;
  overallPattern: string;
  developmentalInsight: string;
  nextStepsRecommended: string[];
  practiceSequence: string[];
  confidenceScore: number;
  keyThemes: string[];
  shadowOpportunities: string[];
  spiritualContext?: string;
}

// ============================================================================
// Somatic Practice Types
// ============================================================================

export type SomaticPracticeType =
  | 'Breath-Centered'
  | 'Progressive Relaxation'
  | 'Gentle Movement'
  | 'Mindful Flow'
  | 'Grounding & Stability'
  | 'Dynamic Activation';

export interface PracticeTypeInfo {
  name: SomaticPracticeType;
  description: string;
  primaryMechanism: string;
  bestFor: string[];
  evidenceBase: string;
  contraindications: string[];
  exampleTechniques: string[];
}

export type GroundingOption = 'feet' | 'hands' | 'full-body' | 'sensory-focus';

export interface SomaticPreset {
  name: string;
  intention: string;
  practiceType: SomaticPracticeType;
  duration: number; // minutes
  focusArea: string;
  pacing: 'slow' | 'moderate' | 'dynamic';
  description: string;
  evidenceLevel: 'strong' | 'moderate' | 'emerging';
  contraindications: string[];
  safetyNotes: string[];
  citations?: string[];
}

export interface ZoneDefinition {
  name: string;
  description: string;
  archetype?: string;
  practices: string[];
  relatedEmotions?: string[];
  developmentalFocus?: string;
}

export interface EightZoneMap {
  zones: Record<string, ZoneDefinition>;
  integrationPath?: string;
}

// ============================================================================
// Practice Session & Completion Types
// ============================================================================

export interface PracticeSession {
  id: string;
  userId: string;
  practiceId: string;
  practiceName: string;
  startedAt: Date;
  completedAt?: Date;
  duration: number; // minutes
  notes?: string;
  outcome?: 'completed' | 'incomplete' | 'skipped';
  qualityRating?: 1 | 2 | 3 | 4 | 5;
}

export interface PracticeCompletion {
  userId: string;
  practiceId: string;
  completionCount: number;
  lastCompletedAt: Date;
  streak: number;
  totalTimeSpent: number; // minutes
  averageQualityRating?: number;
}

export type StreakStatus = 'active' | 'broken' | 'paused';

export interface PracticeStreak {
  userId: string;
  practiceId: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: Date;
  status: StreakStatus;
}

// ============================================================================
// Assessment & Quiz Types
// ============================================================================

export interface AttachmentStyleResult {
  userId: string;
  primaryStyle: 'secure' | 'anxious' | 'avoidant' | 'fearful-avoidant';
  scoreSecure: number;
  scoreAnxious: number;
  scoreAvoidant: number;
  scoreFearful: number;
  generatedAt: Date;
  recommendations: {
    practice: string;
    rationale: string;
    resources?: string[];
  }[];
}

export interface JhanaProgressionStep {
  jhanaLevel: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  jhaneName: string;
  characteristics: string[];
  prerequisites: string[];
  practiceGuidance: string;
  commonChallenges: string[];
  nextStep?: string;
}

// ============================================================================
// Body Architect & Workout Types
// ============================================================================

export type YinPracticeGoal = 'reduce-stress' | 'increase-focus' | 'wind-down' | 'increase-energy' | 'balance';

export interface TimeWindow {
  dayOfWeek: string;
  startHour: number;
  endHour: number;
}

export interface InjuryRestriction {
  bodyPart: string;
  severity: 'mild' | 'moderate' | 'severe';
  restrictions: string[]; // e.g., "no overhead pressing", "avoid running"
  affectedMovements?: string[]; // e.g., ['squatting', 'overhead pressing', 'running']
  painLevel?: number; // 1-10 scale
  medicalClearance?: boolean; // Has doctor cleared for exercise?
  notes?: string;
}

export interface YangConstraints {
  // Core Biometrics (PHASE 1 - Essential)
  bodyweight?: number; // in kg
  height?: number; // in cm
  age?: number; // years
  sex?: 'male' | 'female' | 'other';
  activityLevel?: 'sedentary' | 'lightly-active' | 'moderately-active' | 'very-active' | 'athlete';

  // Training Background (PHASE 1)
  strengthTrainingExperience?: 'never' | 'beginner' | 'intermediate' | 'advanced';
  primaryGoal?: 'lose-fat' | 'gain-muscle' | 'recomp' | 'maintain' | 'performance' | 'general-health';

  // Session Constraints (PHASE 1)
  maxWorkoutDuration?: number; // minutes per session
  sleepHours?: number; // target hours per night
  equipment: string[];
  unavailableDays: string[];
  preferredWorkoutTimes?: ('morning' | 'afternoon' | 'evening')[];

  // Advanced Constraints (Existing)
  availableTimeWindows?: TimeWindow[]; // Optional: specific availability windows
  injuryRestrictions?: InjuryRestriction[]; // Optional: injury/pain restrictions
  nutritionFocus?: string;
  additionalConstraints?: string;

  // Body Composition (Optional)
  targetBodyComposition?: {
    currentBodyFat?: number; // percentage
    targetBodyFat?: number; // percentage
    targetWeight?: number; // kg
  };

  // Enhanced Nutrition (PHASE 2)
  nutritionDetails?: {
    targetCalories?: number; // kcal/day (if known by user)
    proteinGramsPerKg?: number; // e.g., 1.6-2.2 for muscle gain
    dietaryRestrictions?: string[]; // ['gluten-free', 'dairy-free', 'vegetarian', 'vegan']
    mealsPerDay?: number; // 2, 3, 4, 5+
    cookingSkill?: 'minimal' | 'basic' | 'intermediate' | 'advanced';
  };
}

export interface YinPreferences {
  goal: YinPracticeGoal;
  experienceLevel: 'Beginner' | 'Intermediate';
  intentions?: string[];
  additionalNotes?: string;
}

export interface WorkoutRoutine {
  name: string;
  exercises: {
    name: string;
    sets: number;
    reps: string;
    notes?: string;
  }[];
  duration: number; // minutes
  notes?: string;
}

export interface MealPlan {
  breakfast: { description: string; protein: number; };
  lunch: { description: string; protein: number; };
  dinner: { description: string; protein: number; };
  snacks?: { description: string; protein: number; };
  totalProtein: number;
  totalCalories?: number;
  notes?: string;
}

export interface SynergyNote {
  type: 'pairing-benefit' | 'conflict-warning' | 'timing-optimization' | 'constraint-note';
  message: string;
  relatedItems?: string[]; // Names of practices or activities this relates to
}

export interface YinPracticeDetail {
  name: string;
  practiceType: string; // e.g., "Coherent Breathing", "Qigong"
  duration: number; // minutes
  timeOfDay: string; // e.g., "Morning", "30min before bedtime"
  intention: string;
  instructions: string[];
  synergyNotes?: SynergyNote[]; // Why this practice works well in this plan
  schedulingConfidence?: number; // 0-100: How confident LLM is about this placement
}

export interface DayPlan {
  dayName: string; // e.g., "Monday"
  summary: string; // e.g., "Workout A | Morning Qigong | Meal Plan"
  workout?: WorkoutRoutine;
  yinPractices: YinPracticeDetail[];
  nutrition: MealPlan;
  sleepHygiene: string[];
  notes?: string;
  synergyMetadata?: {
    yangYinBalance: string; // e.g., "High intensity workout balanced with calming evening practice"
    restSpacingNotes?: string; // Notes about rest/recovery spacing
    constraintResolution?: string; // How conflicts were resolved
  };
}

export interface HistoricalComplianceSummary {
  totalPlansAnalyzed: number;
  averageWorkoutCompliance: number;
  averageYinCompliance: number;
  commonBlockers: string[];
  bestPerformingDayPatterns: string[];
  recommendedAdjustments: string[];
}

export interface PlanSynthesisMetadata {
  llmConfidenceScore: number; // 0-100: Overall confidence in the plan
  constraintConflicts: {
    type: string; // e.g., "injury-restriction", "unavailable-window", "rest-spacing"
    description: string;
    resolution: string; // How it was resolved
  }[];
  synergyScoring: {
    yangYinPairingScore: number; // 0-100: How well Yang/Yin are balanced
    restSpacingScore: number; // 0-100: How well rest is spaced
    overallIntegrationScore: number; // 0-100: Overall integration quality
  };
  fallbackOptions?: string[]; // Alternative scheduling if conflicts arise
}

export interface IntegralBodyPlan {
  id: string;
  date: string;
  weekStartDate: string; // ISO date string for the Monday of the plan
  goalStatement: string;
  yangConstraints: YangConstraints;
  yinPreferences: YinPreferences;
  weekSummary: string;
  dailyTargets: {
    proteinGrams: number;
    sleepHours: number;
    workoutDays: number;
    yinPracticeMinutes: number;
  };
  days: DayPlan[];
  shoppingList?: string[];
  synthesisMetadata?: PlanSynthesisMetadata;
  historicalContext?: HistoricalComplianceSummary;
}

export interface PersonalizationSummary {
  userId: string;
  bodyweight?: number;
  goals?: string[];
  equipment?: string[];
  availableDays?: string[];
  injuryRestrictions?: InjuryRestriction[];
}

export interface IntegralBodyArchitectSession {
  id: string;
  date: string;
  goalStatement?: string;
  yangConstraints?: YangConstraints;
  yinPreferences?: YinPreferences;
  generatedPlan?: IntegralBodyPlan;
}

// ============================================================================
// Recommendation Types
// ============================================================================

export interface PersonalizedRecommendation {
  id: string;
  userId: string;
  practiceId: string;
  practiceName: string;
  rationale: string;
  sequenceWeek: number;
  confidence: number;
  generatedAt: Date;
  status: 'pending' | 'started' | 'completed';
}

// ============================================================================
// Misc Types
// ============================================================================

export interface SummaryStatistics {
  totalSessions: number;
  totalTimeSpent: number;
  averageSessionDuration: number;
  practicesEngaged: number;
  currentStreak: number;
  longestStreak: number;
}

export interface AuraAqalMap {
  quadrants: {
    'upper-left': string;
    'upper-right': string;
    'lower-left': string;
    'lower-right': string;
  };
  levels: string[];
  lines: string[];
  states: string[];
  typeIndex?: number;
}

export interface CustomPracticeRequest {
  userId: string;
  goal: string;
  module: ModuleKey;
  difficulty: string;
  timeCommitment: number; // minutes per week
  constraints?: string;
}

// ============================================================================
// Forum Types
// ============================================================================

export interface ForumThread {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  category: string;
  created_at: string;
  updated_at?: string;
  reply_count: number;
  view_count: number;
  is_pinned?: boolean;
  author?: ForumAuthor;
}

export interface ForumPost {
  id: string;
  thread_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at?: string;
  is_edited?: boolean;
  author?: ForumAuthor;
}

export interface ForumThreadWithPosts extends ForumThread {
  posts?: ForumPost[];
}

export interface UserProfile {
  userId: string;
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ForumAuthor {
  id: string;
  email?: string;
  display_name?: string | null;
  avatar_url?: string | null;
  created_at?: string;
}

export type AuthModalMode = 'signin' | 'signup' | 'reset-password';

export interface NavItem {
  id: string;
  label: string;
  icon: React.FC<{ size?: number; className?: string }>;
  group?: string;
}

// ============================================================================
// Wizard Session Types
// ============================================================================

export interface AttachmentAssessmentSession {
  id: string;
  date: string;
  answers: Record<string, number>;
  scores: {
    anxiety: number;
    avoidance: number;
  };
  style: 'secure' | 'anxious' | 'avoidant' | 'fearful';
  assessedStyle?: 'secure' | 'anxious' | 'avoidant' | 'fearful';
  description: string;
  notes?: string;
  linkedInsightId?: string;
}

export interface BiasFinderParameters {
  stakes: 'Low' | 'Medium' | 'High';
  timePressure: 'Ample' | 'Moderate' | 'Rushed';
  emotionalState: string;
  decisionType?: 'hiring' | 'financial' | 'strategic' | 'interpersonal' | 'evaluation' | 'technical' | 'belief' | 'other';
  context?: string;
}

export interface BiasHypothesis {
  biasId: string;
  biasName: string;
  confidence?: number;
  evidence?: string[];
  userConcurrence?: boolean;
}

export type BiasFinderPhase =
  | 'ONBOARDING'
  | 'PARAMETERS'
  | 'HYPOTHESIS'
  | 'INTERROGATION'
  | 'DIAGNOSTIC'
  | 'REPORT';

export interface BiasFinderMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  phase: BiasFinderPhase;
  timestamp: string;
}

export interface BiasFinderDiagnosticReport {
  decisionAnalyzed: string;
  parameters: BiasFinderParameters;
  biasesInvestigated: {
    biasId: string;
    biasName: string;
    confidence: number;
    keyFindings: string[];
    userConcurrence: boolean;
  }[];
  recommendations: string[];
  nextTimeChecklist: string[];
  generatedAt: string;
}

export interface BiasFinderSession {
  id: string;
  date: string;
  currentPhase: BiasFinderPhase;
  targetDecision: string;
  parameters?: BiasFinderParameters;
  hypotheses: BiasHypothesis[];
  currentHypothesisIndex: number;
  messages: BiasFinderMessage[];
  diagnosticReport?: BiasFinderDiagnosticReport;
  completedAt?: string;
  linkedInsightId?: string;
}

export interface BaseWizardSession {
  id: string;
  wizardType: string;
  userId: string;
  sessionData: Record<string, any>;
  startedAt: Date;
  completedAt?: Date;
  status: 'in-progress' | 'completed' | 'abandoned';
}

export interface ThreeTwoOneSession extends BaseWizardSession {
  wizardType: '3-2-1 Reflection';
  trigger: string;
  thirdPersonDescription: string;
  secondPersonDialogue: string;
  firstPersonStatement: string;
  integrationInsight?: string;
}

export interface IFSSession extends BaseWizardSession {
  wizardType: 'IFS Session';
  parts: {
    name: string;
    role: string;
    positiveIntent: string;
    fearIfNoRole: string;
    burdenBelief?: string;
  }[];
  systemDynamics?: string;
  selfLeadershipInsight?: string;
}

export interface BiasDetectiveSession extends BaseWizardSession {
  wizardType: 'Bias Detective';
  situation: string;
  identifiedBiases: string[];
  impact: string;
  alternativePerspectives: string[];
}

export interface KeganAssessmentSession extends BaseWizardSession {
  wizardType: 'Kegan Assessment';
  responses: Record<string, string>;
  developmentalStage: string;
  characteristics: string[];
  nextDevelopmentalThreshold?: string;
}

export interface SchemaDetectiveSession extends BaseWizardSession {
  wizardType: 'Schema Detective';
  scenarios: string[];
  discoveredSchemas: {
    schemaName: string;
    triggers: string[];
    patterns: string[];
  }[];
  strategiesForEach?: Record<string, string>;
}

export interface BioenergeneticsSession extends BaseWizardSession {
  wizardType: 'Bioenergetics';
  bodyExpression: string;
  charges: {
    location: string;
    sensation: string;
    blocks: string[];
  }[];
  release?: string;
  grounding?: string;
}

export interface ImmunityToChangeSession extends BaseWizardSession {
  wizardType: 'Immunity to Change';
  desiredChange: string;
  currentBehavior: string;
  hiddenCommitments: string[];
  bigAssumptions?: string[];
  testingIdeas?: string[];
}

export interface SchemaReflectionSession extends BaseWizardSession {
  wizardType: 'Schema Reflection';
  selectedSchemas: string[];
  characteristics: Record<string, string[]>;
  triggers: Record<string, string[]>;
  practiceRecommendations?: Record<string, string>;
}

export interface ContextAIRootCauseSession extends BaseWizardSession {
  wizardType: 'Context AI Root Cause';
  problem: string;
  layersExplored: {
    layer: string;
    cause: string;
    context: string;
  }[];
  deepestCause?: string;
}

export interface DBTCoachSession extends BaseWizardSession {
  wizardType: 'DBT Coach';
  skillFocus: string;
  scenario: string;
  skillApplication?: string;
  committedAction?: string;
}

export interface CoherenceAuditMessage {
  role: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export interface CoherenceAuditSession extends BaseWizardSession {
  wizardType: 'Coherence Audit';
  id: string;
  date: string;
  conversation: CoherenceAuditMessage[];
  espousedValues: string[];
  behavioralFindings: string[];
  loyaltyObjects: string[];
  coherenceAnalysis?: {
    espousedVsOperativeGaps: { value: string; evidence: string; gap: string }[];
    loyaltyReframe: string;
    shadowWork: string;
    recommendations: string[];
  };
  linkedInsightId?: string;
}

// ============================================================================
// Pattern Recognition & Intelligence Hub Types
// ============================================================================

export interface BehavioralPattern {
  id: string;
  name: string;
  description: string;
  frequency: number; // Times observed
  severity: 'low' | 'medium' | 'high';
  relatedSchemas?: string[];
  relatedAttachmentStyle?: string;
  suggestedInterventions: string[];
}

export interface PatternFamily {
  id: string;
  name: string;
  basePattern: string;
  variants: BehavioralPattern[];
  underlyingNeed?: string;
  shadowWork?: string;
}

export interface CrossModalPattern {
  id: string;
  patternName: string;
  description: string;
  shadowManifestations: {
    location: string; // e.g., 'Inner Critic', 'Body Tension', 'Relationship Avoidance'
    characteristic: string;
  }[];
  bodyManifestations: {
    location: string; // Physical location or system
    characteristic: string;
  }[];
  mindManifestations: {
    cognition: string;
    belief: string;
  }[];
  spiritManifestations: {
    meaningFelt: string;
    purpose: string;
  }[];
  firstDetected: string; // ISO timestamp
  lastObserved: string; // ISO timestamp
}

/**
 * Specialized IntegratedInsight for cross-modal patterns
 * Extends IntegratedInsight with cross-modal metadata
 */
export interface CrossModalInsight extends IntegratedInsight {
  mindToolType: 'Cross-Modal';
  crossModalPattern: CrossModalPattern;
  modalitiesInvolved: Array<'shadow' | 'body' | 'mind' | 'spirit'>;
  synthesisNarrative: string; // How the pattern manifests across modalities
}

// ============================================================================
// Language Lab Types
// ============================================================================

export type LanguageKey = 'neo-latin' | 'living-sanskrit' |
  'quenya' | 'evolved-esperanto';

export interface LanguageLabResult {
  languageKey: LanguageKey;
  inputPhrase: string;
  romanization: string;
  nativeScript?: string;
  grammaticalNotes: string;
  exampleSentences: Array<{ original: string; gloss: string; translation: string }>;
  revivalPhilosophy: string;
  generatedAt: string;
}

// ============================================================================
// Ultimate Concern Types
// ============================================================================

export type ConcernDomain = 'survival' | 'belonging' | 'meaning' | 'legacy' | 'truth' | 'love' | 'freedom';

export interface UltimateConcernDraft {
  concern: string;
  domain: ConcernDomain | null;
  probingQuestions: string[];
  probeAnswers: string[];
  holdingDescription: string;
  meaningMakingStructure: string;
  actionValueGap: string;
  stretchExercise: string;
  stretchResponse: string;
  completedAt?: string;
  linkedInsightId?: string;
}

// ============================================================================
// Big Mind Process Types
// ============================================================================

export type BigMindStage = 'VOICE_ID' | 'VOICE_DIALOGUE' | 'WITNESS' | 'INTEGRATION' | 'SUMMARY';

export interface BigMindVoice {
  id: string;
  name: string;
  isDefault: boolean;
  description?: string;
}

export interface BigMindMessage {
  id: string;
  role: 'user' | 'witness';
  text: string;
  voiceName?: string;
  timestamp: string;
  stage: BigMindStage;
  isStreaming?: boolean;
}

export interface BigMindInsightSummary {
  primaryVoices: string[];
  witnessPerspective: string;
  integrationCommitments: string[];
  recommendedPractices: {
    practiceId: string;
    practiceName: string;
    rationale: string;
    alreadyInStack: boolean;
  }[];
}

export interface BigMindSession {
  id: string;
  date: string;
  currentStage: BigMindStage;
  voices: BigMindVoice[];
  messages: BigMindMessage[];
  summary?: BigMindInsightSummary;
  linkedInsightId?: string;
  completedAt?: string;
}

