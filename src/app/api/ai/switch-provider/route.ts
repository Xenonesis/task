import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { provider } = body

    if (!provider || !['openai', 'gemini', 'openrouter'].includes(provider)) {
      return NextResponse.json(
        { error: 'Invalid AI provider. Must be one of: openai, gemini, openrouter' },
        { status: 400 }
      )
    }

    // In a production environment, you might want to store this in a database
    // For now, we'll rely on client-side storage and environment variables
    
    return NextResponse.json({
      success: true,
      provider,
      message: `Switched to ${provider} provider`
    })
  } catch (error) {
    console.error('Provider switch error:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to switch provider',
        error: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    )
  }
}