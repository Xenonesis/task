import { Task, AgentResponse, GeneratedCode } from '@/types'
import { generateCode } from '@/lib/ai-providers'
import { generateId } from '@/lib/utils'

export class FrontendAgent {
  async executeTask(task: Task): Promise<AgentResponse> {
    try {
      console.log(`Frontend Agent executing task: ${task.title}`)
      
      // Try AI code generation first
      const aiResponse = await generateCode(task)
      
      if (aiResponse.success && aiResponse.data) {
        const data = aiResponse.data as { files?: Array<{ path: string; content: string; language: string; type: string }> }
        if (data.files) {
          const generatedFiles: GeneratedCode[] = data.files.map((file: { path: string; content: string; language: string; type: string }) => ({
          id: generateId(),
          taskId: task.id,
          filePath: file.path,
          content: file.content,
          language: file.language,
          type: file.type as "component" | "api" | "schema" | "config" | "utility",
          createdAt: new Date()
        }))
        
          return {
            success: true,
            message: `Frontend task completed with AI: ${task.title}`,
            generatedFiles
          }
        }
      }
      
      // Fallback to template-based generation
      console.log('AI generation failed, using fallback templates')
      const generatedFiles: GeneratedCode[] = []
      
      switch (task.title) {
        case 'Setup Project Structure':
          generatedFiles.push(...await this.generateProjectStructure())
          break
        case 'Build Authentication UI':
        case 'Build Login UI':
          generatedFiles.push(...await this.generateAuthComponents())
          break
        case 'Create Core Components':
        case 'Build Core Components':
          generatedFiles.push(...await this.generateCoreComponents())
          break
        case 'Build Dashboard':
          generatedFiles.push(...await this.generateDashboard())
          break
        case 'Add Animations and Polish':
          generatedFiles.push(...await this.generateAnimations())
          break
        default:
          generatedFiles.push(...await this.generateGenericComponent(task))
      }
      
      return {
        success: true,
        message: `Frontend task completed: ${task.title}`,
        generatedFiles
      }
    } catch (error) {
      return {
        success: false,
        message: `Frontend task failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        errors: [error instanceof Error ? error.message : 'Unknown error']
      }
    }
  }

  private async generateProjectStructure(): Promise<GeneratedCode[]> {
    return [
      {
        id: generateId(),
        taskId: 'setup',
        filePath: 'src/components/ui/button.tsx',
        content: this.getButtonComponent(),
        language: 'tsx',
        type: 'component',
        createdAt: new Date()
      },
      {
        id: generateId(),
        taskId: 'setup',
        filePath: 'src/components/ui/input.tsx',
        content: this.getInputComponent(),
        language: 'tsx',
        type: 'component',
        createdAt: new Date()
      },
      {
        id: generateId(),
        taskId: 'setup',
        filePath: 'src/components/ui/card.tsx',
        content: this.getCardComponent(),
        language: 'tsx',
        type: 'component',
        createdAt: new Date()
      }
    ]
  }

  private async generateAuthComponents(): Promise<GeneratedCode[]> {
    return [
      {
        id: generateId(),
        taskId: 'auth',
        filePath: 'src/components/auth/login-form.tsx',
        content: this.getLoginForm(),
        language: 'tsx',
        type: 'component',
        createdAt: new Date()
      },
      {
        id: generateId(),
        taskId: 'auth',
        filePath: 'src/components/auth/signup-form.tsx',
        content: this.getSignupForm(),
        language: 'tsx',
        type: 'component',
        createdAt: new Date()
      },
      {
        id: generateId(),
        taskId: 'auth',
        filePath: 'src/contexts/auth-context.tsx',
        content: this.getAuthContext(),
        language: 'tsx',
        type: 'utility',
        createdAt: new Date()
      }
    ]
  }

  private async generateCoreComponents(): Promise<GeneratedCode[]> {
    return [
      {
        id: generateId(),
        taskId: 'core',
        filePath: 'src/components/data-table.tsx',
        content: this.getDataTable(),
        language: 'tsx',
        type: 'component',
        createdAt: new Date()
      },
      {
        id: generateId(),
        taskId: 'core',
        filePath: 'src/components/forms/task-form.tsx',
        content: this.getTaskForm(),
        language: 'tsx',
        type: 'component',
        createdAt: new Date()
      }
    ]
  }

  private async generateDashboard(): Promise<GeneratedCode[]> {
    return [
      {
        id: generateId(),
        taskId: 'dashboard',
        filePath: 'src/components/dashboard/dashboard-layout.tsx',
        content: this.getDashboardLayout(),
        language: 'tsx',
        type: 'component',
        createdAt: new Date()
      },
      {
        id: generateId(),
        taskId: 'dashboard',
        filePath: 'src/components/dashboard/stats-card.tsx',
        content: this.getStatsCard(),
        language: 'tsx',
        type: 'component',
        createdAt: new Date()
      }
    ]
  }

  private async generateAnimations(): Promise<GeneratedCode[]> {
    return [
      {
        id: generateId(),
        taskId: 'animations',
        filePath: 'src/components/ui/animated-card.tsx',
        content: this.getAnimatedCard(),
        language: 'tsx',
        type: 'component',
        createdAt: new Date()
      }
    ]
  }

  private async generateGenericComponent(task: Task): Promise<GeneratedCode[]> {
    return [
      {
        id: generateId(),
        taskId: task.id,
        filePath: `src/components/${task.title.toLowerCase().replace(/\s+/g, '-')}.tsx`,
        content: this.getGenericComponent(task.title),
        language: 'tsx',
        type: 'component',
        createdAt: new Date()
      }
    ]
  }

  // Component Templates
  private getButtonComponent(): string {
    return `import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }`
  }

  private getInputComponent(): string {
    return `import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }`
  }

  private getCardComponent(): string {
    return `import * as React from "react"
import { cn } from "@/lib/utils"

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-lg border bg-card text-card-foreground shadow-sm",
      className
    )}
    {...props}
  />
))
Card.displayName = "Card"

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
))
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-2xl font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }`
  }

  private getLoginForm(): string {
    return `'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { supabase } from '@/lib/supabase'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    
    if (error) {
      console.error('Error logging in:', error.message)
    }
    
    setLoading(false)
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Login</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}`
  }

  private getSignupForm(): string {
    return `'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { supabase } from '@/lib/supabase'

export function SignupForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
    })
    
    if (error) {
      console.error('Error signing up:', error.message)
    }
    
    setLoading(false)
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Sign Up</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSignup} className="space-y-4">
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}`
  }

  private getAuthContext(): string {
    return `'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

interface AuthContextType {
  user: User | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signOut: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ user, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)`
  }

  private getDataTable(): string {
    return `'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface DataTableProps {
  data: any[]
  columns: { key: string; label: string }[]
  title: string
  onAdd?: () => void
  onEdit?: (item: any) => void
  onDelete?: (item: any) => void
}

export function DataTable({ data, columns, title, onAdd, onEdit, onDelete }: DataTableProps) {
  const [search, setSearch] = useState('')

  const filteredData = data.filter(item =>
    Object.values(item).some(value =>
      String(value).toLowerCase().includes(search.toLowerCase())
    )
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>{title}</CardTitle>
          {onAdd && (
            <Button onClick={onAdd}>Add New</Button>
          )}
        </div>
        <Input
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                {columns.map(column => (
                  <th key={column.key} className="text-left p-2">
                    {column.label}
                  </th>
                ))}
                <th className="text-left p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item, index) => (
                <tr key={index} className="border-b hover:bg-gray-50">
                  {columns.map(column => (
                    <td key={column.key} className="p-2">
                      {String(item[column.key])}
                    </td>
                  ))}
                  <td className="p-2">
                    <div className="flex gap-2">
                      {onEdit && (
                        <Button size="sm" variant="outline" onClick={() => onEdit(item)}>
                          Edit
                        </Button>
                      )}
                      {onDelete && (
                        <Button size="sm" variant="destructive" onClick={() => onDelete(item)}>
                          Delete
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}`
  }

  private getTaskForm(): string {
    return `'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface TaskFormProps {
  onSubmit: (task: any) => void
  initialData?: any
}

export function TaskForm({ onSubmit, initialData }: TaskFormProps) {
  const [title, setTitle] = useState(initialData?.title || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [priority, setPriority] = useState(initialData?.priority || 'medium')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      title,
      description,
      priority,
      status: 'pending'
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{initialData ? 'Edit Task' : 'Create Task'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <textarea
            className="w-full p-2 border rounded-md"
            placeholder="Task description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
          <select
            className="w-full p-2 border rounded-md"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
          <Button type="submit" className="w-full">
            {initialData ? 'Update Task' : 'Create Task'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}`
  }

  private getDashboardLayout(): string {
    return `'use client'
import { ReactNode } from 'react'

interface DashboardLayoutProps {
  children: ReactNode
  sidebar?: ReactNode
  header?: ReactNode
}

export function DashboardLayout({ children, sidebar, header }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {header && (
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {header}
          </div>
        </header>
      )}
      <div className="flex">
        {sidebar && (
          <aside className="w-64 bg-white shadow-sm">
            {sidebar}
          </aside>
        )}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}`
  }

  private getStatsCard(): string {
    return `interface StatsCardProps {
  title: string
  value: string | number
  change?: string
  trend?: 'up' | 'down' | 'neutral'
}

export function StatsCard({ title, value, change, trend }: StatsCardProps) {
  const trendColor = {
    up: 'text-green-600',
    down: 'text-red-600',
    neutral: 'text-gray-600'
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h3 className="text-sm font-medium text-gray-500 mb-2">{title}</h3>
      <div className="flex items-baseline">
        <p className="text-2xl font-semibold text-gray-900">{value}</p>
        {change && trend && (
          <span className={\`ml-2 text-sm \${trendColor[trend]}\`}>
            {change}
          </span>
        )}
      </div>
    </div>
  )
}`
  }

  private getAnimatedCard(): string {
    return `'use client'
import { motion } from 'framer-motion'
import { Card } from '@/components/ui/card'

interface AnimatedCardProps {
  children: React.ReactNode
  delay?: number
  className?: string
}

export function AnimatedCard({ children, delay = 0, className }: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
    >
      <Card className={className}>
        {children}
      </Card>
    </motion.div>
  )
}`
  }

  private getGenericComponent(title: string): string {
    return `'use client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function ${title.replace(/\s+/g, '')}() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>${title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p>This is the ${title} component.</p>
      </CardContent>
    </Card>
  )
}`
  }
}