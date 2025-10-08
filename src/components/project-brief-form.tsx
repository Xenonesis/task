'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { useCoordinatorStore } from '@/store/coordinator'
import { CoordinatorAgent } from '@/agents/coordinator'
import { generateId } from '@/lib/utils'
import { ProjectBrief, Task, GeneratedCode } from '@/types'
import { Loader2, Plus, X } from 'lucide-react'

export function ProjectBriefForm() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [requirements, setRequirements] = useState<string[]>([''])
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const { 
    setCurrentBrief, 
    setProcessing, 
    addLog, 
    clearLogs,
    addTask,
    addGeneratedCode
  } = useCoordinatorStore()

  const coordinator = new CoordinatorAgent()

  const addRequirement = () => {
    setRequirements([...requirements, ''])
  }

  const removeRequirement = (index: number) => {
    setRequirements(requirements.filter((_, i) => i !== index))
  }

  const updateRequirement = (index: number, value: string) => {
    const updated = [...requirements]
    updated[index] = value
    setRequirements(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim()) return

    setIsSubmitting(true)
    setProcessing(true)
    clearLogs()

    try {
      addLog('Creating project brief...')
      
      const brief: ProjectBrief = {
        id: generateId(),
        title: title.trim(),
        description: description.trim(),
        requirements: requirements.filter(req => req.trim()),
        createdAt: new Date(),
        updatedAt: new Date()
      }

      setCurrentBrief(brief)
      addLog(`Project brief created: ${brief.title}`)

      addLog('Processing brief with AI coordinator...')
      const result = await coordinator.processBrief(brief)

      if (result.success && result.data) {
        addLog('Brief processing completed successfully!')
        
        // Add tasks to store
        result.data.tasks?.forEach((task: Task) => {
          addTask(task)
          addLog(`Task created: ${task.title} (${task.type})`)
        })

        // Add generated files to store
        result.data.generatedFiles?.forEach((file: GeneratedCode) => {
          addGeneratedCode(file)
          addLog(`Generated file: ${file.filePath})`)
        })

        addLog(`Generated ${result.data.generatedFiles?.length || 0} files across ${result.data.tasks?.length || 0} tasks`)
      } else {
        addLog(`Error: ${result.message}`)
        if (result.errors) {
          result.errors.forEach(error => addLog(`Error: ${error}`))
        }
      }
    } catch (error) {
      addLog(`Error processing brief: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsSubmitting(false)
      setProcessing(false)
    }
  }

  const exampleBriefs = [
    {
      title: "Task Management App",
      description: "A modern task management application with collaboration features",
      requirements: [
        "User authentication and profiles",
        "Create, edit, and delete tasks",
        "Task sharing and collaboration",
        "Dashboard with analytics",
        "Mobile-responsive design"
      ]
    },
    {
      title: "E-commerce Platform",
      description: "A full-featured online store with payment integration",
      requirements: [
        "Product catalog and search",
        "Shopping cart and checkout",
        "Payment processing",
        "Order management",
        "Admin dashboard"
      ]
    },
    {
      title: "Blog Platform",
      description: "A content management system for bloggers",
      requirements: [
        "Article creation and editing",
        "User authentication",
        "Comments system",
        "Categories and tags",
        "SEO optimization"
      ]
    }
  ]

  const loadExample = (example: typeof exampleBriefs[0]) => {
    setTitle(example.title)
    setDescription(example.description)
    setRequirements([...example.requirements, ''])
  }

  return (
    <div className="space-y-6">
      {/* Example Projects */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Start Examples</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {exampleBriefs.map((example, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card 
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => loadExample(example)}
                >
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-sm mb-2">{example.title}</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {example.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Form */}
      <Card>
        <CardHeader>
          <CardTitle>Create Project Brief</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Project Title</label>
              <Input
                placeholder="e.g., Task Management App"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea
                className="w-full p-3 border rounded-md resize-none"
                placeholder="Describe your project in detail..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Requirements</label>
              <div className="space-y-2">
                {requirements.map((req, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder={`Requirement ${index + 1}`}
                      value={req}
                      onChange={(e) => updateRequirement(index, e.target.value)}
                    />
                    {requirements.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => removeRequirement(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addRequirement}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Requirement
                </Button>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isSubmitting || !title.trim()}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing Brief...
                </>
              ) : (
                'Generate Project'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}