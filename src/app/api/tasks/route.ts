import { NextResponse } from 'next/server'
import { Task } from '@/types'

// Mock data for demonstration
const mockTasks: Task[] = []

// GET /api/tasks
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')
    
    if (!projectId) {
      return NextResponse.json({ error: 'Project ID required' }, { status: 400 })
    }

    const tasks = mockTasks.filter(task => task.projectId === projectId)

    return NextResponse.json({ tasks })
  } catch {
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

    const newTask: Task = {
      id: Math.random().toString(36).substring(2, 11),
      projectId,
      title,
      description,
      type,
      priority: priority || 'medium',
      assignedAgent,
      status: 'pending' as const,
      dependencies: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }

    mockTasks.push(newTask)

    return NextResponse.json({ task: newTask })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/tasks
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const body = await request.json()

    if (!id) {
      return NextResponse.json({ error: 'Task ID required' }, { status: 400 })
    }

    const taskIndex = mockTasks.findIndex(task => task.id === id)
    if (taskIndex === -1) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    mockTasks[taskIndex] = {
      ...mockTasks[taskIndex],
      ...body,
      updatedAt: new Date()
    }

    return NextResponse.json({ task: mockTasks[taskIndex] })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}