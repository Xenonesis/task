'use client'

import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCoordinatorStore } from '@/store/coordinator'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { 
  Terminal, 
  Trash2, 
  Download, 
  CheckCircle, 
  AlertTriangle, 
  Info,
  Clock
} from 'lucide-react'

export function ProcessingLogs() {
  const { logs, isProcessing, clearLogs } = useCoordinatorStore()
  const logsEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  const downloadLogs = () => {
    const logContent = logs.join('\n')
    const element = document.createElement('a')
    const file = new Blob([logContent], { type: 'text/plain' })
    element.href = URL.createObjectURL(file)
    element.download = `ai-agent-logs-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const getLogIcon = (log: string) => {
    if (log.includes('Error:') || log.includes('failed')) {
      return <AlertTriangle className="w-4 h-4 text-red-500" />
    }
    if (log.includes('completed') || log.includes('success')) {
      return <CheckCircle className="w-4 h-4 text-green-500" />
    }
    if (log.includes('Processing') || log.includes('executing')) {
      return <Clock className="w-4 h-4 text-blue-500" />
    }
    return <Info className="w-4 h-4 text-gray-500" />
  }

  const getLogType = (log: string) => {
    if (log.includes('Error:') || log.includes('failed')) {
      return 'error'
    }
    if (log.includes('completed') || log.includes('success')) {
      return 'success'
    }
    if (log.includes('Processing') || log.includes('executing')) {
      return 'processing'
    }
    return 'info'
  }

  const getLogColor = (type: string) => {
    switch (type) {
      case 'error':
        return 'border-l-red-500 bg-red-50 dark:bg-red-900/20'
      case 'success':
        return 'border-l-green-500 bg-green-50 dark:bg-green-900/20'
      case 'processing':
        return 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/20'
      default:
        return 'border-l-gray-400 bg-gray-50 dark:bg-gray-800/20'
    }
  }

  const formatTimestamp = (log: string) => {
    const regex = /\[(.*?)\]/
    const match = regex.exec(log)
    if (match) {
      const timestamp = new Date(match[1])
      return timestamp.toLocaleTimeString()
    }
    return new Date().toLocaleTimeString()
  }

  const formatLogMessage = (log: string) => {
    // Remove timestamp from display
    return log.replace(/^\[.*?\]\s*/, '')
  }

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Terminal className="w-5 h-5" />
            Processing Logs
            {isProcessing && (
              <Badge variant="secondary" className="animate-pulse">
                Processing...
              </Badge>
            )}
          </CardTitle>
          <div className="flex gap-2">
            {logs.length > 0 && (
              <>
                <Button size="sm" variant="outline" onClick={downloadLogs}>
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
                <Button size="sm" variant="outline" onClick={clearLogs}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <div className="h-full border rounded-lg bg-gray-950 text-gray-100 font-mono text-sm overflow-hidden">
          {logs.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Terminal className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No logs yet. Create a project brief to start processing.</p>
              </div>
            </div>
          ) : (
            <div className="h-full overflow-y-auto p-4 space-y-2">
              <AnimatePresence>
                {logs.map((log, index) => {
                  const logType = getLogType(log)
                  const timestamp = formatTimestamp(log)
                  const message = formatLogMessage(log)
                  
                  return (
                    <div
                      key={`log-${index}-${timestamp}`}
                      className={`border-l-2 pl-3 py-2 rounded-r ${getLogColor(logType)}`}
                    >
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="flex items-start gap-2">
                          {getLogIcon(log)}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs text-gray-400 font-normal">
                                {timestamp}
                              </span>
                              <Badge 
                                variant="outline" 
                                className="text-xs px-1 py-0"
                              >
                                {logType}
                              </Badge>
                            </div>
                            <p className="text-sm leading-relaxed break-words">
                              {message}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  )
                })}
              </AnimatePresence>
              <div ref={logsEndRef} />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}