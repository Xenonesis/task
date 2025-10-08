import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'

// AI Provider Types
export type AIProvider = 'openai' | 'gemini' | 'openrouter'

export interface AIResponse {
  success: boolean
  data?: unknown
  message: string
  errors?: string[]
  provider?: AIProvider
}

export interface AIConfig {
  provider: AIProvider
  model: string
  temperature: number
  maxTokens: number
}

// Default configurations for each provider
const DEFAULT_CONFIGS: Record<AIProvider, AIConfig> = {
  openai: {
    provider: 'openai',
    model: 'gpt-4',
    temperature: 0.7,
    maxTokens: 2000
  },
  gemini: {
    provider: 'gemini',
    model: 'gemini-pro',
    temperature: 0.7,
    maxTokens: 2000
  },
  openrouter: {
    provider: 'openrouter',
    model: 'anthropic/claude-3-sonnet',
    temperature: 0.7,
    maxTokens: 2000
  }
}

// Initialize AI clients with fallbacks for build time (server-side only)
function createOpenAIClient() {
  if (typeof window !== 'undefined') {
    throw new Error('OpenAI client should not be used in browser environment')
  }
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'placeholder-key',
  })
}

function createOpenRouterClient() {
  if (typeof window !== 'undefined') {
    throw new Error('OpenRouter client should not be used in browser environment')
  }
  return new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: process.env.OPENROUTER_API_KEY || 'placeholder-key',
    defaultHeaders: {
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'AI Agent System'
    }
  })
}

function createGeminiClient() {
  if (typeof window !== 'undefined') {
    throw new Error('Gemini client should not be used in browser environment')
  }
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'placeholder-key')
}

// Get current AI provider from environment
export function getCurrentProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER as AIProvider
  return provider && ['openai', 'gemini', 'openrouter'].includes(provider) ? provider : 'openai'
}

// Get configuration for current provider
export function getAIConfig(overrides?: Partial<AIConfig>): AIConfig {
  const provider = getCurrentProvider()
  return { ...DEFAULT_CONFIGS[provider], ...overrides }
}

// OpenAI Integration
async function generateWithOpenAI(prompt: string, config: AIConfig): Promise<AIResponse> {
  try {
    // Check if API key is available
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'placeholder-key') {
      throw new Error('OpenAI API key not configured')
    }

    const openai = createOpenAIClient()
    const completion = await openai.chat.completions.create({
      model: config.model,
      messages: [{ role: 'user', content: prompt }],
      temperature: config.temperature,
      max_tokens: config.maxTokens,
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from OpenAI')
    }

    return {
      success: true,
      data: JSON.parse(content),
      message: 'Generated successfully with OpenAI',
      provider: 'openai'
    }
  } catch (error) {
    console.error('OpenAI generation error:', error)
    return {
      success: false,
      message: 'Failed to generate with OpenAI',
      errors: [error instanceof Error ? error.message : 'Unknown error'],
      provider: 'openai'
    }
  }
}

// Gemini Integration
async function generateWithGemini(prompt: string, config: AIConfig): Promise<AIResponse> {
  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'placeholder-key') {
      throw new Error('Gemini API key not configured')
    }

    const gemini = createGeminiClient()
    const model = gemini.getGenerativeModel({ model: config.model })
    const result = await model.generateContent(prompt)
    const response = await result.response
    const content = response.text()

    if (!content) {
      throw new Error('No response from Gemini')
    }

    return {
      success: true,
      data: JSON.parse(content),
      message: 'Generated successfully with Gemini',
      provider: 'gemini'
    }
  } catch (error) {
    console.error('Gemini generation error:', error)
    return {
      success: false,
      message: 'Failed to generate with Gemini',
      errors: [error instanceof Error ? error.message : 'Unknown error'],
      provider: 'gemini'
    }
  }
}

// OpenRouter Integration
async function generateWithOpenRouter(prompt: string, config: AIConfig): Promise<AIResponse> {
  try {
    if (!process.env.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY === 'placeholder-key') {
      throw new Error('OpenRouter API key not configured')
    }

    const openrouterClient = createOpenRouterClient()
    const completion = await openrouterClient.chat.completions.create({
      model: config.model,
      messages: [{ role: 'user', content: prompt }],
      temperature: config.temperature,
      max_tokens: config.maxTokens,
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from OpenRouter')
    }

    return {
      success: true,
      data: JSON.parse(content),
      message: 'Generated successfully with OpenRouter',
      provider: 'openrouter'
    }
  } catch (error) {
    console.error('OpenRouter generation error:', error)
    return {
      success: false,
      message: 'Failed to generate with OpenRouter',
      errors: [error instanceof Error ? error.message : 'Unknown error'],
      provider: 'openrouter'
    }
  }
}

// Universal AI Generation Function
export async function generateWithAI(prompt: string, configOverrides?: Partial<AIConfig>): Promise<AIResponse> {
  const config = getAIConfig(configOverrides)
  
  console.log(`🤖 Generating with ${config.provider.toUpperCase()} (${config.model})`)

  switch (config.provider) {
    case 'openai':
      return generateWithOpenAI(prompt, config)
    case 'gemini':
      return generateWithGemini(prompt, config)
    case 'openrouter':
      return generateWithOpenRouter(prompt, config)
    default:
      return {
        success: false,
        message: `Unsupported AI provider: ${config.provider}`,
        errors: ['Invalid AI provider configuration']
      }
  }
}

// Task Generation with Multi-Provider Support
export async function generateTasksFromBrief(brief: string): Promise<AIResponse> {
  const prompt = `
You are an AI coordinator that decomposes project briefs into specific frontend and backend tasks.

Project Brief: "${brief}"

Generate a JSON response with the following structure:
{
  "frontendTasks": [
    {
      "title": "Task title",
      "description": "Detailed description",
      "priority": "high|medium|low",
      "dependencies": []
    }
  ],
  "backendTasks": [
    {
      "title": "Task title", 
      "description": "Detailed description",
      "priority": "high|medium|low",
      "dependencies": []
    }
  ]
}

Guidelines:
- Create 3-6 tasks total (mix of frontend and backend)
- Frontend tasks: UI components, pages, user interactions, styling
- Backend tasks: APIs, database schema, authentication, business logic
- Be specific and actionable
- Consider dependencies between tasks
- Use Next.js/React for frontend, Supabase for backend

Return only valid JSON, no additional text.
`

  return generateWithAI(prompt, { temperature: 0.7, maxTokens: 1500 })
}

// Code Generation with Multi-Provider Support
export async function generateCode(task: { title: string; description: string; type: string }): Promise<AIResponse> {
  const isBackend = task.type === 'backend'
  
  const prompt = isBackend ? `
Generate Supabase backend code for this task:
Title: ${task.title}
Description: ${task.description}

Generate appropriate code files (SQL schema, Edge Functions, etc.) as needed.
Return as JSON with this structure:
{
  "files": [
    {
      "path": "file/path.ts",
      "content": "file content",
      "language": "typescript",
      "type": "api|schema|config"
    }
  ]
}

Return only valid JSON, no additional text.
` : `
Generate Next.js frontend code for this task:
Title: ${task.title}  
Description: ${task.description}

Generate React component(s) using Shadcn/UI, Tailwind CSS, and Framer Motion.
Return as JSON with this structure:
{
  "files": [
    {
      "path": "src/components/filename.tsx",
      "content": "component code",
      "language": "tsx", 
      "type": "component"
    }
  ]
}

Return only valid JSON, no additional text.
`

  return generateWithAI(prompt, { temperature: 0.3, maxTokens: 2000 })
}

// Provider Health Check
export async function checkProviderHealth(): Promise<Record<AIProvider, boolean>> {
  const providers: AIProvider[] = ['openai', 'gemini', 'openrouter']
  const results: Record<AIProvider, boolean> = {} as Record<AIProvider, boolean>

  for (const provider of providers) {
    try {
      const testPrompt = 'Return JSON: {"test": "success"}'
      const response = await generateWithAI(testPrompt, { 
        provider, 
        temperature: 0.1, 
        maxTokens: 50 
      })
      results[provider] = response.success
    } catch {
      results[provider] = false
    }
  }

  return results
}