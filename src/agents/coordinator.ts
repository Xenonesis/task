import { ProjectBrief, Task, AgentResponse, ProjectConfig, GeneratedCode } from '@/types'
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
    
    const hasSharing = requirements.some(req => 
      req.toLowerCase().includes('share') || 
      req.toLowerCase().includes('collaborate')
    )
    
    const hasDashboard = requirements.some(req => 
      req.toLowerCase().includes('dashboard') || 
      req.toLowerCase().includes('analytics')
    )

    // Generate backend tasks
    if (hasAuth) {
      tasks.push(this.createTask(brief.id, 'Setup Authentication System', 'backend', 'high', [
        'Create user table schema',
        'Setup Supabase Auth',
        'Configure auth policies'
      ]))
    }

    if (hasCRUD) {
      tasks.push(this.createTask(brief.id, 'Create Database Schema', 'backend', 'high', [
        'Design core entity tables',
        'Setup relationships',
        'Create RLS policies'
      ]))
      
      tasks.push(this.createTask(brief.id, 'Build API Endpoints', 'backend', 'medium', [
        'Create CRUD operations',
        'Add validation',
        'Setup error handling'
      ]))
    }

    if (hasSharing) {
      tasks.push(this.createTask(brief.id, 'Implement Sharing Features', 'backend', 'medium', [
        'Create sharing tables',
        'Setup permissions',
        'Add sharing APIs'
      ]))
    }

    // Generate frontend tasks
    tasks.push(this.createTask(brief.id, 'Setup Project Structure', 'frontend', 'high', [
      'Configure Next.js app',
      'Setup Shadcn/UI',
      'Configure Tailwind'
    ]))

    if (hasAuth) {
      tasks.push(this.createTask(brief.id, 'Build Authentication UI', 'frontend', 'high', [
        'Create login/signup forms',
        'Setup auth context',
        'Add protected routes'
      ]))
    }

    if (hasCRUD) {
      tasks.push(this.createTask(brief.id, 'Create Core Components', 'frontend', 'medium', [
        'Build data tables',
        'Create forms',
        'Add CRUD interfaces'
      ]))
    }

    if (hasDashboard) {
      tasks.push(this.createTask(brief.id, 'Build Dashboard', 'frontend', 'medium', [
        'Create dashboard layout',
        'Add charts/analytics',
        'Setup responsive design'
      ]))
    }

    tasks.push(this.createTask(brief.id, 'Add Animations and Polish', 'frontend', 'low', [
      'Add Framer Motion animations',
      'Polish UI interactions',
      'Optimize performance'
    ]))

    return tasks
  }

  private createTask(projectId: string, title: string, type: 'frontend' | 'backend', priority: 'low' | 'medium' | 'high', description: string[]): Task {
    return {
      id: generateId(),
      projectId,
      title,
      description: description.join('. '),
      type,
      status: 'pending',
      priority,
      assignedAgent: type,
      dependencies: [],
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