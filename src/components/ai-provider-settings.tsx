'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'

type AIProvider = 'openai' | 'gemini' | 'openrouter'

interface ProviderHealth {
  [key: string]: boolean
}

const PROVIDER_INFO = {
  openai: {
    name: 'OpenAI GPT-4',
    description: 'Most reliable and creative AI model',
    models: ['gpt-4', 'gpt-3.5-turbo'],
    color: 'bg-green-500'
  },
  gemini: {
    name: 'Google Gemini',
    description: 'Fast and efficient Google AI model',
    models: ['gemini-pro', 'gemini-pro-vision'],
    color: 'bg-blue-500'
  },
  openrouter: {
    name: 'OpenRouter',
    description: 'Access to multiple AI models through one API',
    models: ['anthropic/claude-3-sonnet', 'meta-llama/llama-2-70b-chat', 'mistralai/mixtral-8x7b-instruct'],
    color: 'bg-purple-500'
  }
}

export function AIProviderSettings() {
  const [currentProvider, setCurrentProvider] = useState<AIProvider>('openai')
  const [providerHealth, setProviderHealth] = useState<ProviderHealth>({})
  const [isChecking, setIsChecking] = useState(false)

  // Get current provider from local storage or default
  useEffect(() => {
    const saved = localStorage.getItem('ai-provider') as AIProvider
    if (saved && ['openai', 'gemini', 'openrouter'].includes(saved)) {
      setCurrentProvider(saved)
    }
  }, [])

  const checkProviderHealth = async () => {
    setIsChecking(true)
    try {
      const response = await fetch('/api/ai/health-check')
      const data = await response.json()
      setProviderHealth(data.health || {})
    } catch (error) {
      console.error('Failed to check provider health:', error)
    } finally {
      setIsChecking(false)
    }
  }

  const switchProvider = async (provider: AIProvider) => {
    try {
      const response = await fetch('/api/ai/switch-provider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider })
      })
      
      if (response.ok) {
        setCurrentProvider(provider)
        localStorage.setItem('ai-provider', provider)
      }
    } catch (error) {
      console.error('Failed to switch provider:', error)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🤖 AI Provider Settings
          <Button 
            variant="outline" 
            size="sm" 
            onClick={checkProviderHealth}
            disabled={isChecking}
          >
            {isChecking ? 'Checking...' : 'Check Health'}
          </Button>
        </CardTitle>
        <CardDescription>
          Choose your preferred AI provider for code generation
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
          {Object.entries(PROVIDER_INFO).map(([key, info]) => {
            const provider = key as AIProvider
            const isActive = currentProvider === provider
            const isHealthy = providerHealth[provider]
            
            return (
              <div
                key={provider}
                className={`border rounded-lg p-4 cursor-pointer transition-all ${
                  isActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                }`}
                onClick={() => switchProvider(provider)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${info.color}`} />
                    <div>
                      <Label className="font-medium">{info.name}</Label>
                      <p className="text-sm text-muted-foreground">
                        {info.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isActive && (
                      <Badge variant="default">Active</Badge>
                    )}
                    {providerHealth[provider] !== undefined && (
                      <Badge 
                        variant={isHealthy ? "default" : "destructive"}
                        className={isHealthy ? "bg-green-500" : "bg-red-500"}
                      >
                        {isHealthy ? 'Online' : 'Offline'}
                      </Badge>
                    )}
                  </div>
                </div>
                
                <div className="mt-2">
                  <p className="text-xs text-muted-foreground">
                    Models: {info.models.join(', ')}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-6 p-4 bg-muted rounded-lg">
          <h4 className="font-medium mb-2">💡 Provider Recommendations</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li><strong>OpenAI:</strong> Best for creative and complex code generation</li>
            <li><strong>Gemini:</strong> Fast responses and good for simple tasks</li>
            <li><strong>OpenRouter:</strong> Access to Claude, Llama, and other models</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}