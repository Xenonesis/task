import { create } from 'zustand'
import { CoordinatorState, ProjectBrief, Task, GeneratedCode } from '@/types'

interface CoordinatorStore extends CoordinatorState {
  setCurrentBrief: (brief: ProjectBrief) => void
  addTask: (task: Task) => void
  updateTask: (taskId: string, updates: Partial<Task>) => void
  addGeneratedCode: (code: GeneratedCode) => void
  setProcessing: (processing: boolean) => void
  addLog: (message: string) => void
  clearLogs: () => void
  reset: () => void
}

const initialState: CoordinatorState = {
  tasks: [],
  generatedCode: [],
  isProcessing: false,
  logs: []
}

export const useCoordinatorStore = create<CoordinatorStore>((set) => ({
  ...initialState,
  
  setCurrentBrief: (brief) => set({ currentBrief: brief }),
  
  addTask: (task) => set((state) => ({
    tasks: [...state.tasks, task]
  })),
  
  updateTask: (taskId, updates) => set((state) => ({
    tasks: state.tasks.map(task => 
      task.id === taskId ? { ...task, ...updates } : task
    )
  })),
  
  addGeneratedCode: (code) => set((state) => ({
    generatedCode: [...state.generatedCode, code]
  })),
  
  setProcessing: (processing) => set({ isProcessing: processing }),
  
  addLog: (message) => set((state) => ({
    logs: [...state.logs, `[${new Date().toISOString()}] ${message}`]
  })),
  
  clearLogs: () => set({ logs: [] }),
  
  reset: () => set(initialState)
}))