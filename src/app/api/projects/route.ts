import { NextResponse } from 'next/server'

// Mock data for demonstration
const mockProjects = [
  {
    id: '1',
    title: 'Task Management App',
    description: 'A modern task management application',
    requirements: ['User authentication', 'Task CRUD operations', 'Sharing features'],
    config: {},
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    user_id: 'demo-user'
  }
]

// GET /api/projects
export async function GET() {
  try {
    return NextResponse.json({ projects: mockProjects })
  } catch {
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

    const newProject = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      description,
      requirements: requirements || [],
      config: config || {},
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user_id: 'demo-user'
    }

    mockProjects.push(newProject)

    return NextResponse.json({ project: newProject })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}