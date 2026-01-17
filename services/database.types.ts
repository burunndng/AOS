// services/database.types.ts
// Generated Supabase Database Types

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      wizard_sessions: {
        Row: {
          id: string
          user_id: string
          session_id: string
          type: string
          content: Json
          insights: Json | null
          created_at: string | null
          completed_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          session_id: string
          type: string
          content: Json
          insights?: Json | null
          created_at?: string | null
          completed_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          session_id?: string
          type?: string
          content?: Json
          insights?: Json | null
          created_at?: string | null
          completed_at?: string | null
          updated_at?: string | null
        }
      }
      integrated_insights: {
        Row: {
          id: string
          user_id: string
          auth_user_id: string | null
          mind_tool_type: string
          mind_tool_session_id: string
          mind_tool_name: string
          mind_tool_report: string
          mind_tool_short_summary: string
          detected_pattern: string
          suggested_shadow_work: Json | null
          suggested_next_steps: Json | null
          date_created: string | null
          status: string | null
          shadow_work_sessions_addressed: Json | null
          related_practice_sessions: Json | null
          practice_outcome: Json | null
          pattern_evolution_notes: string | null
          lineage_id: string | null
          generated_by: string | null
          confidence_score: number | null
          updated_at: string | null
        }
        Insert: {
          id: string
          user_id: string
          auth_user_id?: string | null
          mind_tool_type: string
          mind_tool_session_id: string
          mind_tool_name: string
          mind_tool_report: string
          mind_tool_short_summary: string
          detected_pattern: string
          suggested_shadow_work?: Json | null
          suggested_next_steps?: Json | null
          date_created?: string | null
          status?: string | null
          shadow_work_sessions_addressed?: Json | null
          related_practice_sessions?: Json | null
          practice_outcome?: Json | null
          pattern_evolution_notes?: string | null
          lineage_id?: string | null
          generated_by?: string | null
          confidence_score?: number | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          auth_user_id?: string | null
          mind_tool_type?: string
          mind_tool_session_id?: string
          mind_tool_name?: string
          mind_tool_report?: string
          mind_tool_short_summary?: string
          detected_pattern?: string
          suggested_shadow_work?: Json | null
          suggested_next_steps?: Json | null
          date_created?: string | null
          status?: string | null
          shadow_work_sessions_addressed?: Json | null
          related_practice_sessions?: Json | null
          practice_outcome?: Json | null
          pattern_evolution_notes?: string | null
          lineage_id?: string | null
          generated_by?: string | null
          confidence_score?: number | null
          updated_at?: string | null
        }
      }
      intelligent_guidance: {
        Row: {
          id: string
          user_id: string
          auth_user_id: string | null
          context_hash: string
          guidance: Json
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          auth_user_id?: string | null
          context_hash: string
          guidance: Json
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          auth_user_id?: string | null
          context_hash?: string
          guidance?: Json
          created_at?: string | null
          updated_at?: string | null
        }
      }
      user_preferences: {
        Row: {
          user_id: string
          theme: string
          preferences: Json
          active_stack: Json
          updated_at: string | null
        }
        Insert: {
          user_id: string
          theme?: string
          preferences?: Json
          active_stack?: Json
          updated_at?: string | null
        }
        Update: {
          user_id?: string
          theme?: string
          preferences?: Json
          active_stack?: Json
          updated_at?: string | null
        }
      }
      user_profiles: {
        Row: {
          id: string
          email: string
          display_name: string | null
          avatar_url: string | null
          preferences: Json
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id: string
          email: string
          display_name?: string | null
          avatar_url?: string | null
          preferences?: Json
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          email?: string
          display_name?: string | null
          avatar_url?: string | null
          preferences?: Json
          created_at?: string | null
          updated_at?: string | null
        }
      }
      insight_tracking: {
        Row: {
          id: string
          user_id: string
          insight_id: string
          status: string
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          insight_id: string
          status?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          insight_id?: string
          status?: string
          created_at?: string | null
          updated_at?: string | null
        }
      }
      user_document_embeddings: {
        Row: {
          id: string
          user_id: string
          file_name: string
          file_path: string
          chunk_index: number
          content: string
          embedding: number[] | null
          metadata: Json | null
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          file_name: string
          file_path: string
          chunk_index: number
          content: string
          embedding?: number[] | null
          metadata?: Json | null
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          file_name?: string
          file_path?: string
          chunk_index?: number
          content?: string
          embedding?: number[] | null
          metadata?: Json | null
          created_at?: string | null
        }
      }
      forum_threads: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          category: string
          created_at: string
          updated_at: string
          view_count: number
          reply_count: number
          is_archived: boolean
          is_pinned: boolean
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          category: string
          created_at?: string
          updated_at?: string
          view_count?: number
          reply_count?: number
          is_archived?: boolean
          is_pinned?: boolean
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          category?: string
          created_at?: string
          updated_at?: string
          view_count?: number
          reply_count?: number
          is_archived?: boolean
          is_pinned?: boolean
        }
      }
      forum_posts: {
        Row: {
          id: string
          thread_id: string
          user_id: string
          content: string
          created_at: string
          updated_at: string
          is_edited: boolean
          likes_count: number
          is_deleted: boolean
        }
        Insert: {
          id?: string
          thread_id: string
          user_id: string
          content: string
          created_at?: string
          updated_at?: string
          is_edited?: boolean
          likes_count?: number
          is_deleted?: boolean
        }
        Update: {
          id?: string
          thread_id?: string
          user_id?: string
          content?: string
          created_at?: string
          updated_at?: string
          is_edited?: boolean
          likes_count?: number
          is_deleted?: boolean
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      search_document_chunks: {
        Args: {
          query_embedding: string
          match_threshold?: number
          match_count?: number
          user_id_filter?: string
        }
        Returns: {
          id: string
          user_id: string
          file_name: string
          file_path: string
          chunk_index: number
          content: string
          similarity: number
          created_at: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
  }
}
