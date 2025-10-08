'use client'

import { motion } from 'framer-motion'
import { useCoordinatorStore } from '@/store/coordinator'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Task } from '@/types'
import { CheckCircle, Clock, AlertTriangle, Zap, Monitor, Server } from 'lucide-react'

export function TaskVisualization() {
  const { tasks, currentBrief } = useCoordinatorStore()

  if (!currentBrief) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-gray-500">Create a project brief first to see tasks</p>
        </CardContent>
      </Card>
    )
  }

  const frontendTasks = tasks.filter(task => task.type === 'frontend')
  const backendTasks = tasks.filter(task => task.type === 'backend')

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'in-progress':
        return <Clock className="w-4 h-4 text-blue-500" />
      case 'failed':
        return <AlertTriangle className="w-4 h-4 text-red-500" />
      default:
        return <Clock className="w-4 h-4 text-gray-400" />
    }
  }

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    }
  }

  const TaskCard = ({ task, index }: { task: Task; index: number }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold text-sm">{task.title}</h3>
            {getStatusIcon(task.status)}
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
            {task.description}
          </p>
          <div className="flex items-center justify-between">
            <Badge className={getPriorityColor(task.priority)}>
              {task.priority}
            </Badge>
            <div className="flex items-center gap-1">
              {task.type === 'frontend' ? (
                <Monitor className="w-3 h-3" />
              ) : (
                <Server className="w-3 h-3" />
              )}
              <span className="text-xs text-gray-500">{task.type}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{tasks.length}</div>
            <div className="text-sm text-gray-500">Total Tasks</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{frontendTasks.length}</div>
            <div className="text-sm text-gray-500">Frontend</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{backendTasks.length}</div>
            <div className="text-sm text-gray-500">Backend</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">
              {tasks.filter(t => t.status === 'completed').length}
            </div>
            <div className="text-sm text-gray-500">Completed</div>
          </CardContent>
        </Card>
      </div>

      {/* Task Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Frontend Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="w-5 h-5" />
              Frontend Tasks
              <Badge variant="outline">{frontendTasks.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {frontendTasks.length > 0 ? (
              frontendTasks.map((task, index) => (
                <TaskCard key={task.id} task={task} index={index} />
              ))
            ) : (
              <p className="text-center text-gray-500 py-4">No frontend tasks generated</p>
            )}
          </CardContent>
        </Card>

        {/* Backend Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="w-5 h-5" />
              Backend Tasks
              <Badge variant="outline">{backendTasks.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {backendTasks.length > 0 ? (
              backendTasks.map((task, index) => (
                <TaskCard key={task.id} task={task} index={index} />
              ))
            ) : (
              <p className="text-center text-gray-500 py-4">No backend tasks generated</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Task Flow Visualization */}
      {tasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Task Flow
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {tasks.map((task, index) => (
                <div
                  key={task.id}
                  className={`px-3 py-1 rounded-full text-xs border ${
                    task.type === 'frontend' 
                      ? 'bg-blue-50 border-blue-200 text-blue-700' 
                      : 'bg-purple-50 border-purple-200 text-purple-700'
                  }`}
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    {task.title}
                  </motion.div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}