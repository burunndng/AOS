/**
 * Core Type Definitions
 * Shared types for Database, API, and Services
 */

// ============================================
// DATABASE DOCUMENT TYPES
// ============================================

export interface PracticeDocument {
  id: string;
  name: string;        // Aligned with Prisma schema and db.ts
  description: string;
  why: string;         // Aligned with Prisma schema and db.ts
  how: string[];       // Aligned with Prisma schema and db.ts
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  roi?: string;

  // Optional fields for UI/Frontend compatibility
  category?: string;
  duration?: number; // minutes
  frameworks?: string[];
  tags?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface FrameworkDocument {
  id: string;
  type: 'Kegan' | 'AQAL' | 'Attachment' | 'Biases' | 'IFS';
  title: string;
  description: string;
  stages?: string[];
  dimensions?: string[];
  content: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserSessionDocument {
  id: string;
  sessionId: string;
  userId: string;
  type: 'bias_detective' | 'ifs_work' | 'practice' | 'framework_assessment';
  content: Record<string, any>;
  insights?: string[];
  createdAt?: Date;
  completedAt?: Date;
}

// Alias for backward compatibility
export type UserSession = UserSessionDocument;

// ============================================
// USER PROFILE & HISTORY
// ============================================

export interface UserPreferences {
  preferredDuration: 'short' | 'medium' | 'long';
  preferredModalities: string[];
  preferredFrameworks: string[];
  focusAreas: string[];
  avoidancePatterns?: string[];
}

export interface UserHistory {
  completedPractices: string[];
  currentStack: string[];
  preferences: UserPreferences;
  biases: string[];
  developmentalStage?: string;
  attachmentStyle?: string;
}

// ============================================
// VECTOR & SEARCH TYPES
// ============================================

export interface VectorMetadata {
  // Practice-specific metadata
  practiceId?: string;
  practiceTitle?: string;
  category?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  duration?: number;
  roi?: string;
  frameworks?: string[];

  // Framework metadata
  frameworkId?: string;
  frameworkType?: 'Kegan' | 'AQAL' | 'Attachment' | 'Biases' | 'IFS';

  // User session metadata
  userId?: string;
  sessionId?: string;
  sessionType?: 'bias_detective' | 'ifs_work' | 'practice' | 'framework_assessment';
  completionDate?: string;

  // General metadata
  type: 'practice' | 'framework' | 'user_session' | 'insight' | 'user_profile';
  source?: string;
  description?: string;
  tags?: string[];
}

export interface Vector {
  id: string;
  values: number[];
  metadata: VectorMetadata;
}

export interface SearchResult {
  id: string;
  score: number;
  metadata: VectorMetadata;
  text?: string;
}

// ============================================
// SERVICE TYPES
// ============================================

export interface EmbeddingResult {
  text: string;
  embedding: number[];
  metadata: Record<string, any>;
}

export interface GenerationResponse {
  type: string;
  content: string;
  sources: SearchResult[];
  confidence: number;
  metadata: Record<string, any>;
}

export interface PersonalizedRecommendation {
  practiceId: string;
  practiceTitle: string;
  reasoning: string;
  relevanceScore: number;
  personalizationNotes: string[];
  customSteps?: string[];
}

export interface RecommendationResponse {
  userId: string;
  recommendations: PersonalizedRecommendation[];
  insights: string[];
  generatedAt: Date;
}

// ============================================
// SYNC TYPES
// ============================================

export interface SyncPayload {
  userId: string;
  sessionData: UserSessionDocument;
  userPreferences: UserPreferences;
  timestamp: Date;
}

export interface SyncResponse {
  success: boolean;
  message: string;
  indexedSessionId?: string;
  updatedUserEmbedding?: number[];
}

// ============================================
// RAG & GENERATION TYPES (Legacy Support)
// ============================================

export interface GenerationRequest {
  userId: string;
  type: 'recommendation' | 'insight' | 'personalization' | 'prompt_generation';
  query?: string;
  filters?: {
    category?: string;
    difficulty?: string;
    frameworkType?: string;
  };
  topK?: number;
}

export interface RAGContext {
  userId: string;
  userHistory: UserHistory;
  retrievedPractices: SearchResult[];
  retrievedFrameworks: SearchResult[];
  userSessions: UserSessionDocument[];
  relevantInsights: string[];
}

// ============================================
// SHADOW WORK TYPES
// ============================================

export interface ImplicitBelief {
  id: string;
  belief: string;
  emotionalCharge: number;
  category?: string;
  affectTone?: string;
  bodyLocation?: string;
  originStory?: string;
  limitingPatterns?: string[];
  depth: 'surface' | 'moderate' | 'deep';
}

export interface ContradictionInsight {
  beliefId: string;
  anchors: string[];
  newTruths: string[];
  regulationCues: string[];
  juxtapositionPrompts: string[];
  dateIdentified?: string;
}

export interface SessionCompletionSummary {
  acknowledgeement?: string;
  closingPrompt?: string;
  encouragement?: string;
}

// ============================================
// MIND - 8 ZONES TYPES
// ============================================

export interface ZoneAnalysis {
  zoneNumber: number;
  zoneFocus: string;
  userInput: string;
  enhancement?: string;
  keyInsights?: string[];
}

// ============================================
// DEPRECATED ALIASES FOR BACKWARD COMPATIBILITY
// ============================================

/** @deprecated Use Vector instead */
export type PineconeVector = Vector;

/** @deprecated Use VectorMetadata instead */
export type PineconeVectorMetadata = VectorMetadata;

/** @deprecated Use SearchResult instead */
export type QueryResult = SearchResult;
