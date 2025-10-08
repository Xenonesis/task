import { NextResponse } from 'next/server'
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
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
    }

    // Convert database format to frontend format
    const formattedTasks = tasks?.map(task => ({
      id: task.id,
      projectId: task.project_id,
      title: task.title,
      description: task.description,
      type: task.type,
      status: task.status,
      priority: task.priority,
      assignedAgent: task.assigned_agent,
      dependencies: task.dependencies || [],
      createdAt: new Date(task.created_at),
      updatedAt: new Date(task.updated_at)
    })) || []

    return NextResponse.json({ tasks: formattedTasks })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/tasks
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { projectId, title, description, type, priority, assignedAgent, dependencies } = body

    if (!projectId || !title || !type || !assignedAgent) {
      return NextResponse.json(
        { error: 'Missing required fields: projectId, title, type, assignedAgent' }, 
        { status: 400 }
      )
    }

    const { data: task, error } = await supabase
      .from('tasks')
      .insert([{
        project_id: projectId,
        title,
        description: description || '',
        type,
        priority: priority || 'medium',
        assigned_agent: assignedAgent,
        dependencies: dependencies || []
      }])
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
    }

    // Convert database format to frontend format
    const formattedTask = {
      id: task.id,
      projectId: task.project_id,
      title: task.title,
      description: task.description,
      type: task.type,
      status: task.status,
      priority: task.priority,
      assignedAgent: task.assigned_agent,
      dependencies: task.dependencies || [],
      createdAt: new Date(task.created_at),
      updatedAt: new Date(task.updated_at)
    }

    return NextResponse.json({ task: formattedTask })
  } catch (error) {
    console.error('API error:', error)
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

    const updateData: Record<string, unknown> = {}
    if (body.title) updateData.title = body.title
    if (body.description) updateData.description = body.description
    if (body.status) updateData.status = body.status
    if (body.priority) updateData.priority = body.priority
    if (body.dependencies) updateData.dependencies = body.dependencies

    const { data: task, error } = await supabase
      .from('tasks')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
    }

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    // Convert database format to frontend format
    const formattedTask = {
      id: task.id,
      projectId: task.project_id,
      title: task.title,
      description: task.description,
      type: task.type,
      status: task.status,
      priority: task.priority,
      assignedAgent: task.assigned_agent,
      dependencies: task.dependencies || [],
      createdAt: new Date(task.created_at),
      updatedAt: new Date(task.updated_at)
    }

    return NextResponse.json({ task: formattedTask })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}