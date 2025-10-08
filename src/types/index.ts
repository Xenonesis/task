export interface ProjectBrief {
  id: string
  title: string
  description: string
  requirements: string[]
  createdAt: Date
  updatedAt: Date
}

export interface Task {
  id: string
  projectId: string
  title: string
  description: string
  type: 'frontend' | 'backend'
  status: 'pending' | 'in-progress' | 'completed' | 'failed'
  priority: 'low' | 'medium' | 'high'
  assignedAgent: 'frontend' | 'backend'
  dependencies: string[]
  createdAt: Date
  updatedAt: Date
}

export interface GeneratedCode {
  id: string
  taskId: string
  filePath: string
  content: string
  language: string
  type: 'component' | 'api' | 'schema' | 'config' | 'utility'
  createdAt: Date
}

export interface AgentResponse {
  success: boolean
  message: string
  data?: {
    tasks?: Task[]
    generatedFiles?: GeneratedCode[]
    [key: string]: unknown
  }
  errors?: string[]
  generatedFiles?: GeneratedCode[]
}

export interface CoordinatorState {
  currentBrief?: ProjectBrief
  tasks: Task[]
  generatedCode: GeneratedCode[]
  isProcessing: boolean
  logs: string[]
}

export interface FrontendAgentConfig {
  framework: 'nextjs'
  uiLibrary: 'shadcn'
  animation: 'framer-motion'
  styling: 'tailwindcss'
  stateManagement: 'zustand' | 'context'
}

export interface BackendAgentConfig {
  platform: 'supabase'
  database: 'postgresql'
  auth: 'supabase-auth'
  api: 'rest' | 'graphql'
}

export interface ProjectConfig {
  name: string
  description: string
  frontend: FrontendAgentConfig
  backend: BackendAgentConfig
  deployment: {
    frontend: 'vercel'
    backend: 'supabase'
  }
}

export interface DatabaseSchema {
  tables: Table[]
  relationships: Relationship[]
}

export interface Table {
  name: string
  columns: Column[]
  primaryKey: string
  indexes: Index[]
}

export interface Column {
  name: string
  type: string
  nullable: boolean
  default?: unknown
  constraints?: string[]
}

export interface Relationship {
  fromTable: string
  fromColumn: string
  toTable: string
  toColumn: string
  type: 'one-to-one' | 'one-to-many' | 'many-to-many'
}

export interface Index {
  name: string
  columns: string[]
  unique: boolean
}