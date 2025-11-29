/**
 * API Type Definitions
 * Re-exports common types from /lib/types.ts and adds API-specific types
 */

import type {
  UserSessionDocument,
} from '../../lib/types';

// ============================================
// RE-EXPORTS FROM LIB/TYPES
// ============================================

export type {
  ZoneAnalysis,
  ImplicitBelief,
  ContradictionInsight,
  SessionCompletionSummary,
  UserSessionDocument,
  UserSession,
  SyncPayload,
  GenerationRequest,
  GenerationResponse,
  PersonalizedRecommendation,
  RecommendationResponse,
  EmbeddingMetadata,
  EmbeddingResult,
  SyncResponse,
} from '../../lib/types';

// ============================================
// API-SPECIFIC TYPES
// ============================================

export interface PracticeDocument {
  id: string;
  name: string;
  description: string;
  why: string;
  how: string[];
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  roi?: string;
  category?: string;
  duration?: number;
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

export interface VectorMetadata {
  practiceId?: string;
  practiceTitle?: string;
  category?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  duration?: number;
  roi?: string;
  frameworks?: string[];
  frameworkId?: string;
  frameworkType?: 'Kegan' | 'AQAL' | 'Attachment' | 'Biases' | 'IFS';
  userId?: string;
  sessionId?: string;
  sessionType?: 'bias_detective' | 'ifs_work' | 'practice' | 'framework_assessment';
  completionDate?: string;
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

export interface RAGContext {
  userId: string;
  userHistory: UserHistory;
  retrievedPractices: SearchResult[];
  retrievedFrameworks: SearchResult[];
  userSessions: UserSessionDocument;
  relevantInsights: string[];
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
