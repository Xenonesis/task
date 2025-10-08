import { ProjectBrief, Task, AgentResponse, ProjectConfig, GeneratedCode } from '@/types'
import { generateTasksFromBrief } from '@/lib/ai-providers'
import { FrontendAgent } from './frontend-agent'
import { BackendAgent } from './backend-agent'
import { generateId } from '@/lib/utils'

export class CoordinatorAgent {
  private frontendAgent: FrontendAgent
  private backendAgent: BackendAgent

  constructor() {
    this.frontendAgent = new FrontendAgent()
    this.backendAgent = new BackendAgent()
  }

  async processBrief(brief: ProjectBrief): Promise<AgentResponse> {
    try {
      console.log(`Processing brief: ${brief.title}`)
      
      // Step 1: Parse and decompose the brief
      const tasks = await this.decomposeBrief(brief)
      
      // Step 2: Assign tasks to agents
      const frontendTasks = tasks.filter(task => task.type === 'frontend')
      const backendTasks = tasks.filter(task => task.type === 'backend')
      
      // Step 3: Execute tasks in parallel where possible
      const results = await Promise.allSettled([
        ...frontendTasks.map(task => this.frontendAgent.executeTask(task)),
        ...backendTasks.map(task => this.backendAgent.executeTask(task))
      ])
      
      // Step 4: Collect and validate results
      const generatedFiles = results
        .filter(result => result.status === 'fulfilled')
        .flatMap(result => (result as PromiseFulfilledResult<AgentResponse>).value.generatedFiles || [])
      
      // Step 5: Validate integration points
      const integrationValid = await this.validateIntegration(generatedFiles)
      
      if (!integrationValid) {
        throw new Error('Integration validation failed')
      }
      
      return {
        success: true,
        message: `Successfully processed brief: ${brief.title}. Generated ${generatedFiles.length} files.`,
        data: { tasks, generatedFiles },
        generatedFiles
      }
      
    } catch (error) {
      return {
        success: false,
        message: `Failed to process brief: ${error instanceof Error ? error.message : 'Unknown error'}`,
        errors: [error instanceof Error ? error.message : 'Unknown error']
      }
    }
  }

  private async decomposeBrief(brief: ProjectBrief): Promise<Task[]> {
    try {
      // Use AI to generate tasks from the brief
      const briefText = `${brief.title}: ${brief.description}. Requirements: ${brief.requirements.join(', ')}`
      const aiResponse = await generateTasksFromBrief(briefText)
      
      if (!aiResponse.success || !aiResponse.data) {
        console.warn('AI task generation failed, falling back to rule-based approach')
        return this.fallbackTaskGeneration(brief)
      }

      const tasks: Task[] = []
      const data = aiResponse.data as { 
        frontendTasks?: Array<{ title: string; description: string; priority?: string; dependencies?: string[] }>
        backendTasks?: Array<{ title: string; description: string; priority?: string; dependencies?: string[] }>
      }
      
      // Process AI-generated frontend tasks
      if (data.frontendTasks) {
        for (const aiTask of data.frontendTasks) {
          tasks.push(this.createTask(
            brief.id,
            aiTask.title,
            'frontend',
            aiTask.priority as 'low' | 'medium' | 'high' || 'medium',
            aiTask.description,
            aiTask.dependencies || []
          ))
        }
      }
      
      // Process AI-generated backend tasks
      if (data.backendTasks) {
        for (const aiTask of data.backendTasks) {
          tasks.push(this.createTask(
            brief.id,
            aiTask.title,
            'backend',
            aiTask.priority as 'low' | 'medium' | 'high' || 'medium',
            aiTask.description,
            aiTask.dependencies || []
          ))
        }
      }
      
      return tasks
    } catch (error) {
      console.error('Error in decomposeBrief:', error)
      return this.fallbackTaskGeneration(brief)
    }
  }

  private fallbackTaskGeneration(brief: ProjectBrief): Task[] {
    const tasks: Task[] = []
    const requirements = brief.requirements

    // Analyze brief for common patterns and generate tasks
    const hasAuth = requirements.some(req => 
      req.toLowerCase().includes('auth') || 
      req.toLowerCase().includes('login') || 
      req.toLowerCase().includes('user')
    )
    
    const hasCRUD = requirements.some(req => 
      req.toLowerCase().includes('create') || 
      req.toLowerCase().includes('manage') || 
      req.toLowerCase().includes('edit')
    )

    // Generate essential tasks
    tasks.push(this.createTask(brief.id, 'Setup Project Structure', 'frontend', 'high', 'Configure Next.js app with Shadcn/UI and Tailwind'))
    tasks.push(this.createTask(brief.id, 'Create Database Schema', 'backend', 'high', 'Design and implement database tables'))
    
    if (hasAuth) {
      tasks.push(this.createTask(brief.id, 'Setup Authentication', 'backend', 'high', 'Configure Supabase Auth'))
      tasks.push(this.createTask(brief.id, 'Build Login UI', 'frontend', 'high', 'Create authentication forms'))
    }
    
    if (hasCRUD) {
      tasks.push(this.createTask(brief.id, 'Build Core Components', 'frontend', 'medium', 'Create main application components'))
      tasks.push(this.createTask(brief.id, 'Create API Endpoints', 'backend', 'medium', 'Build REST API endpoints'))
    }

    return tasks
  }

  private createTask(projectId: string, title: string, type: 'frontend' | 'backend', priority: 'low' | 'medium' | 'high', description: string, dependencies: string[] = []): Task {
    return {
      id: generateId(),
      projectId,
      title,
      description,
      type,
      status: 'pending',
      priority,
      assignedAgent: type,
      dependencies,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  }

  private async validateIntegration(generatedFiles: GeneratedCode[]): Promise<boolean> {
    // Basic validation - check if we have both frontend and backend files
    const hasFrontend = generatedFiles.some(file => file.type === 'component')
    const hasBackend = generatedFiles.some(file => file.type === 'api' || file.type === 'schema')
    
    return hasFrontend || hasBackend // At least one type should be present
  }

  async generateProjectStructure(brief: ProjectBrief): Promise<AgentResponse> {
    const projectConfig: ProjectConfig = {
      name: brief.title.toLowerCase().replace(/\s+/g, '-'),
      description: brief.description,
      frontend: {
        framework: 'nextjs',
        uiLibrary: 'shadcn',
        animation: 'framer-motion',
        styling: 'tailwindcss',
        stateManagement: 'zustand'
      },
      backend: {
        platform: 'supabase',
        database: 'postgresql',
        auth: 'supabase-auth',
        api: 'rest'
      },
      deployment: {
        frontend: 'vercel',
        backend: 'supabase'
      }
    }

    return {
      success: true,
      message: 'Project structure generated successfully',
      data: {
        projectConfig
      }
    }
  }
}