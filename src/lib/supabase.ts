import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Only validate environment variables at runtime, not during build
if (typeof window !== 'undefined' || process.env.NODE_ENV === 'development') {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Missing Supabase environment variables. Please check your .env.local file.')
  }
}

// Use fallback values during build to prevent build failures
const fallbackUrl = supabaseUrl || 'https://placeholder.supabase.co'
const fallbackKey = supabaseAnonKey || 'placeholder-key'

export const supabase = createClient(fallbackUrl, fallbackKey)

export type Database = {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string
          title: string
          description: string
          requirements: string[]
          config: Record<string, unknown>
          created_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          requirements: string[]
          config?: Record<string, unknown>
          created_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          requirements?: string[]
          config?: Record<string, unknown>
          updated_at?: string
          user_id?: string
        }
      }
      tasks: {
        Row: {
          id: string
          project_id: string
          title: string
          description: string
          type: 'frontend' | 'backend'
          status: 'pending' | 'in-progress' | 'completed' | 'failed'
          priority: 'low' | 'medium' | 'high'
          assigned_agent: 'frontend' | 'backend'
          dependencies: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          title: string
          description: string
          type: 'frontend' | 'backend'
          status?: 'pending' | 'in-progress' | 'completed' | 'failed'
          priority?: 'low' | 'medium' | 'high'
          assigned_agent: 'frontend' | 'backend'
          dependencies?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          title?: string
          description?: string
          type?: 'frontend' | 'backend'
          status?: 'pending' | 'in-progress' | 'completed' | 'failed'
          priority?: 'low' | 'medium' | 'high'
          assigned_agent?: 'frontend' | 'backend'
          dependencies?: string[]
          updated_at?: string
        }
      }
      generated_code: {
        Row: {
          id: string
          task_id: string
          project_id: string
          file_path: string
          content: string
          language: string
          type: 'component' | 'api' | 'schema' | 'config' | 'utility'
          created_at: string
        }
        Insert: {
          id?: string
          task_id: string
          project_id: string
          file_path: string
          content: string
          language: string
          type: 'component' | 'api' | 'schema' | 'config' | 'utility'
          created_at?: string
        }
        Update: {
          id?: string
          task_id?: string
          project_id?: string
          file_path?: string
          content?: string
          language?: string
          type?: 'component' | 'api' | 'schema' | 'config' | 'utility'
        }
      }
    }
  }
}