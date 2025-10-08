import { NextResponse } from 'next/server'
import { checkProviderHealth } from '@/lib/ai-providers'

export async function GET() {
  try {
    const health = await checkProviderHealth()
    
    return NextResponse.json({
      success: true,
      health,
      message: 'Provider health check completed'
    })
  } catch (error) {
    console.error('Health check error:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: 'Health check failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    )
  }
}