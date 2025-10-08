'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useCoordinatorStore } from '@/store/coordinator'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { GeneratedCode } from '@/types'
import { 
  Code, 
  Download, 
  Copy, 
  FileText, 
  Database, 
  Settings, 
  Layers,
  ChevronDown,
  ChevronRight
} from 'lucide-react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism'

export function CodePreview() {
  const { generatedCode, currentBrief } = useCoordinatorStore()
  const [selectedFile, setSelectedFile] = useState<GeneratedCode | null>(null)
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['components', 'api']))

  if (!currentBrief) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-gray-500">Create a project brief first to see generated code</p>
        </CardContent>
      </Card>
    )
  }

  if (generatedCode.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Code className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No code generated yet</p>
        </CardContent>
      </Card>
    )
  }

  const getFileIcon = (type: GeneratedCode['type']) => {
    switch (type) {
      case 'component':
        return <Layers className="w-4 h-4" />
      case 'api':
        return <Code className="w-4 h-4" />
      case 'schema':
        return <Database className="w-4 h-4" />
      case 'config':
        return <Settings className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const getTypeColor = (type: GeneratedCode['type']) => {
    switch (type) {
      case 'component':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'api':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'schema':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      case 'config':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  // Group files by directory
  const filesByDirectory = generatedCode.reduce((acc, file) => {
    const parts = file.filePath.split('/')
    const directory = parts.slice(0, -1).join('/')
    if (!acc[directory]) {
      acc[directory] = []
    }
    acc[directory].push(file)
    return acc
  }, {} as Record<string, GeneratedCode[]>)

  const toggleFolder = (folder: string) => {
    const newExpanded = new Set(expandedFolders)
    if (newExpanded.has(folder)) {
      newExpanded.delete(folder)
    } else {
      newExpanded.add(folder)
    }
    setExpandedFolders(newExpanded)
  }

  const copyToClipboard = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy to clipboard:', err)
    }
  }

  const downloadFile = (file: GeneratedCode) => {
    const element = document.createElement('a')
    const fileContent = new Blob([file.content], { type: 'text/plain' })
    element.href = URL.createObjectURL(fileContent)
    element.download = file.filePath.split('/').pop() || 'file.txt'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const downloadAll = () => {
    generatedCode.forEach(file => {
      setTimeout(() => downloadFile(file), 100)
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* File Explorer */}
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Generated Files
              </CardTitle>
              <Button size="sm" onClick={downloadAll}>
                <Download className="w-4 h-4 mr-2" />
                Download All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-1">
              {Object.entries(filesByDirectory).map(([directory, files]) => (
                <div key={directory}>
                  <button
                    onClick={() => toggleFolder(directory)}
                    className="flex items-center gap-2 w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    {expandedFolders.has(directory) ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                    <span className="text-sm font-medium">
                      {directory || 'root'}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {files.length}
                    </Badge>
                  </button>
                  {expandedFolders.has(directory) && (
                    <div className="ml-6">
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                      >
                        {files.map((file, index) => (
                          <div key={file.id}>
                            <motion.div
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05 }}
                            >
                              <button
                                onClick={() => setSelectedFile(file)}
                                className={`flex items-center gap-2 w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-800 ${
                                  selectedFile?.id === file.id ? 'bg-blue-50 dark:bg-blue-900' : ''
                                }`}
                              >
                                {getFileIcon(file.type)}
                                <span className="text-sm truncate">
                                  {file.filePath.split('/').pop()}
                                </span>
                                <Badge className={getTypeColor(file.type)}>
                                  {file.type}
                                </Badge>
                              </button>
                            </motion.div>
                          </div>
                      ))}
                      </motion.div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Code Viewer */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                {selectedFile ? (
                  <>
                    {getFileIcon(selectedFile.type)}
                    {selectedFile.filePath}
                  </>
                ) : (
                  'Select a file to view'
                )}
              </CardTitle>
              {selectedFile && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(selectedFile.content)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => downloadFile(selectedFile)}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {selectedFile ? (
              <div className="rounded-lg overflow-hidden">
                <SyntaxHighlighter
                  language={selectedFile.language}
                  style={tomorrow}
                  customStyle={{
                    margin: 0,
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem'
                  }}
                >
                  {selectedFile.content}
                </SyntaxHighlighter>
              </div>
            ) : (
              <div className="text-center py-12">
                <Code className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Select a file from the explorer to view its content</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}