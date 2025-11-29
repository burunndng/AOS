/**
 * Central type definitions for the AOS application
 * Includes types for sessions, insights, recommendations, and integrations
 */

// ============================================
// MINDFULNESS & 8 ZONES TYPES
// ============================================

export interface ZoneAnalysis {
  zoneNumber: number;
  zoneFocus: string;
  userInput: string;
  analysis?: string;
  createdAt?: Date;
}

// ============================================
// SHADOW WORK & MEMORY RECONSOLIDATION TYPES
// ============================================

export interface ImplicitBelief {
  id: string;
  belief: string;
  emotionalCharge: number;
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
}

export interface SessionCompletionSummary {
  acknowledgement: string;
  closingPrompt: string;
  integrationReminder: string;
}

// ============================================
// USER SESSION TYPES
// ============================================

export interface UserSessionDocument {
  userId: string;
  sessionId: string;
  type: string;
  content: Record<string, any>;
  insights?: string[];
  completedAt: Date;
  createdAt: Date;
}

export interface UserSession extends UserSessionDocument {
  id: string;
}

export interface SyncPayload {
  userId: string;
  sessionData: {
    id?: string;
    sessionId?: string;
    type: string;
    content: Record<string, any>;
    insights?: string[];
    completedAt: Date;
  };
  userPreferences?: Record<string, any>;
  timestamp: Date;
}

// ============================================
// INSIGHTS & GENERATION TYPES
// ============================================

export interface GenerationRequest {
  userId: string;
  type: 'insight' | 'recommendation';
  query: string;
  filters?: Record<string, any>;
  topK?: number;
}

export interface GenerationResponse {
  type: string;
  content: string;
  sources: Array<{
    id: string;
    score: number;
    metadata?: Record<string, any>;
  }>;
  confidence: number;
  metadata?: Record<string, any>;
}

// ============================================
// RECOMMENDATIONS TYPES
// ============================================

export interface PersonalizedRecommendation {
  practiceId: string;
  practiceTitle: string;
  reasoning: string;
  relevanceScore: number;
  personalizationNotes?: string[];
}

export interface RecommendationResponse {
  userId: string;
  recommendations: PersonalizedRecommendation[];
  insights?: string[];
  generatedAt: Date;
}

// ============================================
// EMBEDDING & VECTOR STORAGE TYPES
// ============================================
// Supports any storage backend: local database, Prisma, etc.

export interface EmbeddingMetadata {
  type: string;
  userId: string;
  sessionId?: string;
  sessionType?: string;
  completionDate?: string;
  [key: string]: any; // Allow additional metadata fields
}

export interface EmbeddingResult {
  embedding: number[];
  metadata?: EmbeddingMetadata;
  id?: string; // Optional ID from storage backend
}

export interface SyncResponse {
  success: boolean;
  message: string;
  indexedSessionId?: string;
  updatedUserEmbedding?: number[];
}
