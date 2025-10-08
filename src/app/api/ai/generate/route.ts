import { NextResponse } from 'next/server'
import { generateWithAI } from '@/lib/ai-providers'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { prompt, provider, model, temperature, maxTokens } = body

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    const response = await generateWithAI(prompt, {
      provider,
      model,
      temperature: temperature || 0.7,
      maxTokens: maxTokens || 2000
    })

    return NextResponse.json(response)
  } catch (error) {
    console.error('AI generation error:', error)
    return NextResponse.json(
      { 
        success: false,
        message: 'Failed to generate AI response',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}