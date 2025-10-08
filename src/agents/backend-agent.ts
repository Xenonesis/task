import { Task, AgentResponse, GeneratedCode } from '@/types'
import { generateCode } from '@/lib/ai-providers'
import { generateId } from '@/lib/utils'

export class BackendAgent {
  async executeTask(task: Task): Promise<AgentResponse> {
    try {
      console.log(`Backend Agent executing task: ${task.title}`)
      
      // Try AI code generation first
      const aiResponse = await generateCode(task)
      
      if (aiResponse.success && aiResponse.data) {
        const data = aiResponse.data as { files?: Array<{ path: string; content: string; language: string; type: string }> }
        if (data.files) {
          const generatedFiles: GeneratedCode[] = data.files.map((file: { path: string; content: string; language: string; type: string }) => ({
          id: generateId(),
          taskId: task.id,
          filePath: file.path,
          content: file.content,
          language: file.language,
          type: file.type as "component" | "api" | "schema" | "config" | "utility",
          createdAt: new Date()
        }))
        
          return {
            success: true,
            message: `Backend task completed with AI: ${task.title}`,
            generatedFiles
          }
        }
      }
      
      // Fallback to template-based generation
      console.log('AI generation failed, using fallback templates')
      const generatedFiles: GeneratedCode[] = []
      
      switch (task.title) {
        case 'Setup Authentication System':
        case 'Setup Authentication':
          generatedFiles.push(...await this.generateAuthSetup())
          break
        case 'Create Database Schema':
          generatedFiles.push(...await this.generateDatabaseSchema())
          break
        case 'Build API Endpoints':
        case 'Create API Endpoints':
          generatedFiles.push(...await this.generateAPIEndpoints())
          break
        case 'Implement Sharing Features':
          generatedFiles.push(...await this.generateSharingFeatures())
          break
        default:
          generatedFiles.push(...await this.generateGenericBackend(task))
      }
      
      return {
        success: true,
        message: `Backend task completed: ${task.title}`,
        generatedFiles
      }
    } catch (error) {
      return {
        success: false,
        message: `Backend task failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        errors: [error instanceof Error ? error.message : 'Unknown error']
      }
    }
  }

  private async generateAuthSetup(): Promise<GeneratedCode[]> {
    return [
      {
        id: generateId(),
        taskId: 'auth-setup',
        filePath: 'supabase/migrations/001_auth_setup.sql',
        content: this.getAuthSchema(),
        language: 'sql',
        type: 'schema',
        createdAt: new Date()
      },
      {
        id: generateId(),
        taskId: 'auth-setup',
        filePath: 'supabase/functions/auth-utils/index.ts',
        content: this.getAuthUtils(),
        language: 'typescript',
        type: 'api',
        createdAt: new Date()
      },
      {
        id: generateId(),
        taskId: 'auth-setup',
        filePath: '.env.local.example',
        content: this.getEnvExample(),
        language: 'text',
        type: 'config',
        createdAt: new Date()
      }
    ]
  }

  private async generateDatabaseSchema(): Promise<GeneratedCode[]> {
    return [
      {
        id: generateId(),
        taskId: 'db-schema',
        filePath: 'supabase/migrations/002_core_schema.sql',
        content: this.getCoreSchema(),
        language: 'sql',
        type: 'schema',
        createdAt: new Date()
      },
      {
        id: generateId(),
        taskId: 'db-schema',
        filePath: 'supabase/migrations/003_rls_policies.sql',
        content: this.getRLSPolicies(),
        language: 'sql',
        type: 'schema',
        createdAt: new Date()
      }
    ]
  }

  private async generateAPIEndpoints(): Promise<GeneratedCode[]> {
    return [
      {
        id: generateId(),
        taskId: 'api-endpoints',
        filePath: 'src/app/api/tasks/route.ts',
        content: this.getTasksAPI(),
        language: 'typescript',
        type: 'api',
        createdAt: new Date()
      },
      {
        id: generateId(),
        taskId: 'api-endpoints',
        filePath: 'src/app/api/projects/route.ts',
        content: this.getProjectsAPI(),
        language: 'typescript',
        type: 'api',
        createdAt: new Date()
      },
      {
        id: generateId(),
        taskId: 'api-endpoints',
        filePath: 'src/lib/api-client.ts',
        content: this.getAPIClient(),
        language: 'typescript',
        type: 'utility',
        createdAt: new Date()
      }
    ]
  }

  private async generateSharingFeatures(): Promise<GeneratedCode[]> {
    return [
      {
        id: generateId(),
        taskId: 'sharing',
        filePath: 'supabase/migrations/004_sharing_schema.sql',
        content: this.getSharingSchema(),
        language: 'sql',
        type: 'schema',
        createdAt: new Date()
      },
      {
        id: generateId(),
        taskId: 'sharing',
        filePath: 'src/app/api/sharing/route.ts',
        content: this.getSharingAPI(),
        language: 'typescript',
        type: 'api',
        createdAt: new Date()
      }
    ]
  }

  private async generateGenericBackend(task: Task): Promise<GeneratedCode[]> {
    return [
      {
        id: generateId(),
        taskId: task.id,
        filePath: `src/app/api/${task.title.toLowerCase().replace(/\s+/g, '-')}/route.ts`,
        content: this.getGenericAPI(task.title),
        language: 'typescript',
        type: 'api',
        createdAt: new Date()
      }
    ]
  }

  // Database Schema Templates
  private getAuthSchema(): string {
    return `-- Enable the pgcrypto extension to generate UUIDs
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create profiles table to extend auth.users
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  
  PRIMARY KEY (id)
);

-- Set up Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Create function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();`
  }

  private getCoreSchema(): string {
    return `-- Create projects table
CREATE TABLE projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  requirements TEXT[] DEFAULT '{}',
  config JSONB DEFAULT '{}',
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL
);

-- Create tasks table
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT CHECK (type IN ('frontend', 'backend')) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'completed', 'failed')) NOT NULL,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')) NOT NULL,
  assigned_agent TEXT CHECK (assigned_agent IN ('frontend', 'backend')) NOT NULL,
  dependencies TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create generated_code table
CREATE TABLE generated_code (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE NOT NULL,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  file_path TEXT NOT NULL,
  content TEXT NOT NULL,
  language TEXT NOT NULL,
  type TEXT CHECK (type IN ('component', 'api', 'schema', 'config', 'utility')) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes for better performance
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_generated_code_task_id ON generated_code(task_id);
CREATE INDEX idx_generated_code_project_id ON generated_code(project_id);

-- Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_code ENABLE ROW LEVEL SECURITY;`
  }

  private getRLSPolicies(): string {
    return `-- RLS Policies for projects
CREATE POLICY "Users can view own projects" ON projects
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own projects" ON projects
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON projects
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON projects
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for tasks
CREATE POLICY "Users can view tasks for own projects" ON tasks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = tasks.project_id 
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create tasks for own projects" ON tasks
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = tasks.project_id 
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update tasks for own projects" ON tasks
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = tasks.project_id 
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete tasks for own projects" ON tasks
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = tasks.project_id 
      AND projects.user_id = auth.uid()
    )
  );

-- RLS Policies for generated_code
CREATE POLICY "Users can view code for own projects" ON generated_code
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = generated_code.project_id 
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create code for own projects" ON generated_code
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = generated_code.project_id 
      AND projects.user_id = auth.uid()
    )
  );`
  }

  private getSharingSchema(): string {
    return `-- Create project_collaborators table for sharing
CREATE TABLE project_collaborators (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT DEFAULT 'viewer' CHECK (role IN ('owner', 'editor', 'viewer')) NOT NULL,
  invited_by UUID REFERENCES auth.users(id) NOT NULL,
  invited_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  accepted_at TIMESTAMP WITH TIME ZONE,
  
  UNIQUE(project_id, user_id)
);

-- Create sharing_invites table
CREATE TABLE sharing_invites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  role TEXT DEFAULT 'viewer' CHECK (role IN ('editor', 'viewer')) NOT NULL,
  token TEXT UNIQUE NOT NULL,
  invited_by UUID REFERENCES auth.users(id) NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE project_collaborators ENABLE ROW LEVEL SECURITY;
ALTER TABLE sharing_invites ENABLE ROW LEVEL SECURITY;

-- RLS Policies for project_collaborators
CREATE POLICY "Users can view collaborators for accessible projects" ON project_collaborators
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = project_collaborators.project_id 
      AND (projects.user_id = auth.uid() OR project_collaborators.user_id = auth.uid())
    )
  );

-- RLS Policies for sharing_invites
CREATE POLICY "Users can view invites for own projects" ON sharing_invites
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM projects 
      WHERE projects.id = sharing_invites.project_id 
      AND projects.user_id = auth.uid()
    )
  );

-- Update projects policies to include shared access
DROP POLICY "Users can view own projects" ON projects;
CREATE POLICY "Users can view own and shared projects" ON projects
  FOR SELECT USING (
    auth.uid() = user_id OR 
    EXISTS (
      SELECT 1 FROM project_collaborators 
      WHERE project_collaborators.project_id = projects.id 
      AND project_collaborators.user_id = auth.uid()
      AND project_collaborators.accepted_at IS NOT NULL
    )
  );`
  }

  // API Templates
  private getAuthUtils(): string {
    return `import { createClient } from '@supabase/supabase-js'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export async function validateUser(request: Request) {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader) {
    throw new Error('No authorization header')
  }

  const token = authHeader.replace('Bearer ', '')
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)
  
  if (error || !user) {
    throw new Error('Invalid token')
  }
  
  return user
}`
  }

  private getEnvExample(): string {
    return `# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# OpenAI Configuration (for AI agents)
OPENAI_API_KEY=your-openai-api-key

# Application Configuration
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000`
  }

  private getTasksAPI(): string {
    return `import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET /api/tasks
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')
    
    if (!projectId) {
      return NextResponse.json({ error: 'Project ID required' }, { status: 400 })
    }

    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ tasks })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/tasks
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { projectId, title, description, type, priority, assignedAgent } = body

    if (!projectId || !title || !type || !assignedAgent) {
      return NextResponse.json(
        { error: 'Missing required fields' }, 
        { status: 400 }
      )
    }

    const { data: task, error } = await supabase
      .from('tasks')
      .insert({
        project_id: projectId,
        title,
        description,
        type,
        priority: priority || 'medium',
        assigned_agent: assignedAgent,
        status: 'pending'
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ task })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}`
  }

  private getProjectsAPI(): string {
    return `import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET /api/projects
export async function GET() {
  try {
    const { data: projects, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ projects })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/projects
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, description, requirements, config } = body

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        title,
        description,
        requirements: requirements || [],
        config: config || {},
        status: 'active'
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ project })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}`
  }

  private getSharingAPI(): string {
    return `import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// POST /api/sharing
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { projectId, email, role } = body

    if (!projectId || !email || !role) {
      return NextResponse.json(
        { error: 'Missing required fields' }, 
        { status: 400 }
      )
    }

    console.log(\`Sharing project \${projectId} with \${email} as \${role}\`)

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}`
  }

  private getAPIClient(): string {
    return `export class APIClient {
  private baseUrl = '/api'

  private async request(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(\`\${this.baseUrl}\${endpoint}\`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'API request failed')
    }

    return response.json()
  }

  async getProjects() {
    return this.request('/projects')
  }

  async createProject(data: any) {
    return this.request('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async getTasks(projectId: string) {
    return this.request(\`/tasks?projectId=\${projectId}\`)
  }

  async createTask(data: any) {
    return this.request('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }
}

export const apiClient = new APIClient()`
  }

  private getGenericAPI(title: string): string {
    return `import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({ message: '${title} GET endpoint' })
}

export async function POST(request: Request) {
  const body = await request.json()
  return NextResponse.json({ message: '${title} POST endpoint', data: body })
}`
  }
}