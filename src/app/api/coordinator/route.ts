import { NextResponse } from 'next/server'
import { CoordinatorAgent } from '@/agents/coordinator'
import { ProjectBrief } from '@/types'

// POST /api/coordinator - Process project brief
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { brief } = body

    if (!brief) {
      return NextResponse.json({ error: 'Project brief is required' }, { status: 400 })
    }

    const projectBrief: ProjectBrief = {
      id: Math.random().toString(36).substr(2, 9),
      title: brief.title || 'Untitled Project',
      description: brief.description || '',
      requirements: brief.requirements || [],
      createdAt: new Date(),
      updatedAt: new Date()
    }

    // Process the brief using the coordinator
    const coordinator = new CoordinatorAgent();
    const result = await coordinator.processBrief(projectBrief)

    return NextResponse.json({
      success: true,
      data: {
        brief: projectBrief,
        tasks: result.data?.tasks,
        generatedCode: result.generatedFiles
      }
    })
  } catch (error) {
    console.error('Coordinator processing error:', error)
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to process project brief',
        message: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    )
  }
}

// GET /api/coordinator/status - Get processing status
export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: {
        status: 'ready',
        agents: {
          coordinator: 'active',
          frontend: 'active',
          backend: 'active'
        }
      }
    })
  } catch {
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to get coordinator status'
      }, 
      { status: 500 }
    )
  }
}