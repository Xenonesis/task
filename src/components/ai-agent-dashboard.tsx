'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ProjectBriefForm } from './project-brief-form'
import { TaskVisualization } from './task-visualization'
import { CodePreview } from './code-preview'
import { ProcessingLogs } from './processing-logs'
import { AIProviderSettings } from './ai-provider-settings'
import { useCoordinatorStore } from '@/store/coordinator'
import { Card, CardContent } from './ui/card'
import { Button } from './ui/button'
import { Sparkles, Code, Database, Layers } from 'lucide-react'

export function AIAgentDashboard() {
  const [activeTab, setActiveTab] = useState<'brief' | 'tasks' | 'code' | 'logs' | 'settings'>('brief')
  const { 
    currentBrief, 
    tasks, 
    generatedCode, 
    isProcessing
  } = useCoordinatorStore()

  const tabs = [
    { id: 'brief', label: 'Project Brief', icon: Sparkles },
    { id: 'tasks', label: 'Tasks', icon: Layers },
    { id: 'code', label: 'Generated Code', icon: Code },
    { id: 'logs', label: 'Processing Logs', icon: Database },
    { id: 'settings', label: 'AI Settings', icon: Sparkles },
  ] as const

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              AI Agent System
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Transform project briefs into production-ready code
            </p>
          </motion.div>
        </div>

        {/* Status Bar */}
        {currentBrief && (
          <div className="mb-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-semibold text-lg">{currentBrief.title}</h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {currentBrief.description}
                      </p>
                    </div>
                    <div className="flex gap-4 text-sm">
                      <div className="text-center">
                        <div className="font-semibold text-blue-600">{tasks.length}</div>
                        <div className="text-gray-500">Tasks</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-green-600">{generatedCode.length}</div>
                        <div className="text-gray-500">Files</div>
                      </div>
                      <div className="text-center">
                        <div className={`font-semibold ${isProcessing ? 'text-orange-600' : 'text-gray-600'}`}>
                          {isProcessing ? 'Processing' : 'Ready'}
                        </div>
                        <div className="text-gray-500">Status</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'default' : 'outline'}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-2"
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </Button>
            )
          })}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'brief' && <ProjectBriefForm />}
          {activeTab === 'tasks' && <TaskVisualization />}
          {activeTab === 'code' && <CodePreview />}
          {activeTab === 'logs' && <ProcessingLogs />}
          {activeTab === 'settings' && <AIProviderSettings />}
        </motion.div>
      </div>
    </div>
  )
}