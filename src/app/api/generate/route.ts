import { NextResponse } from 'next/server'
import { FrontendAgent } from '@/agents/frontend-agent'
import { BackendAgent } from '@/agents/backend-agent'
import { Task } from '@/types'

// POST /api/generate - Generate code for specific task
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { task } = body

    if (!task) {
      return NextResponse.json({ error: 'Task is required' }, { status: 400 })
    }

    const taskData: Task = {
      id: task.id || Math.random().toString(36).substring(2, 11),
      projectId: task.projectId || 'default',
      title: task.title,
      description: task.description,
      type: task.type,
      status: 'in-progress',
      priority: task.priority || 'medium',
      assignedAgent: task.assignedAgent,
      dependencies: task.dependencies || [],
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const frontendAgent = new FrontendAgent();
    const backendAgent = new BackendAgent();
    
    let result
     
    if (taskData.type === 'frontend') {
      result = await frontendAgent.executeTask(taskData)
    } else if (taskData.type === 'backend') {
      result = await backendAgent.executeTask(taskData)
    } else {
      return NextResponse.json(
        { error: 'Invalid task type. Must be "frontend" or "backend"' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: result.success,
      data: {
        task: { ...taskData, status: result.success ? 'completed' : 'failed' },
        generatedCode: result.generatedFiles || []
      },
      message: result.message,
      errors: result.errors
    })
  } catch (error) {
    console.error('Code generation error:', error)
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to generate code',
        message: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    )
  }
}

// GET /api/generate/status - Get generation status
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const taskId = searchParams.get('taskId')

    if (!taskId) {
      return NextResponse.json({ error: 'Task ID required' }, { status: 400 })
    }

    // In a real implementation, you would check the actual task status from database
    return NextResponse.json({
      success: true,
      data: {
        taskId,
        status: 'completed',
        progress: 100
      }
    })
  } catch {
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to get generation status'
      }, 
      { status: 500 }
    )
  }
}