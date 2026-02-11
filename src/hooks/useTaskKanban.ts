import { useQuery, useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import type { Id, Doc } from '../../convex/_generated/dataModel'

// Column configuration
export const COLUMNS = [
  { id: 'backlog', title: 'BACKLOG', color: 'bg-slate-500', isAI: false },
  { id: 'in_progress', title: 'IN PROGRESS', color: 'bg-blue-400', isAI: false },
  { id: 'ai_processing', title: 'AI PROCESSING', color: 'bg-accent-primary', isAI: true },
  { id: 'review', title: 'REVIEW', color: 'bg-purple-400', isAI: false },
  { id: 'done', title: 'DONE', color: 'bg-accent-success', isAI: false },
] as const

export type ColumnId = typeof COLUMNS[number]['id']

// Task with resolved assignee info
export interface TaskWithAssignees {
  _id: Id<"tasks">
  id: string // Formatted display ID
  title: string
  description?: string
  status: string
  priority?: 'low' | 'medium' | 'high'
  progress?: number
  tags?: string[]
  assignees: Array<{
    id: Id<"agents">
    name: string
    avatar?: string
    color?: string
  }>
  createdAt: string
  _creationTime: number
}

// Column with tasks
export interface Column {
  id: string
  title: string
  color: string
  isAI: boolean
  tasks: TaskWithAssignees[]
}

// Get all tasks grouped by status into columns
export function useTasks() {
  const tasks = useQuery(api.tasks.list)
  const agents = useQuery(api.agents.list)

  if (!tasks || !agents) return undefined

  // Create agent lookup map
  const agentMap = new Map(agents.map((a: Doc<"agents">) => [a._id, a]))

  // Transform and group tasks
  const tasksByStatus = new Map<string, TaskWithAssignees[]>()

  for (const task of tasks) {
    // Resolve assignees
    const assignees = (task.assigneeIds || [])
      .map((id: Id<"agents">) => agentMap.get(id))
      .filter((agent): agent is Doc<"agents"> => agent !== undefined)
      .map((agent: Doc<"agents">) => ({
        id: agent._id,
        name: agent.name,
        avatar: agent.avatar,
        color: agent.color,
      }))

    const transformedTask: TaskWithAssignees = {
      _id: task._id,
      id: `TSK-${task._id.slice(-3).toUpperCase()}`,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      progress: task.progress,
      tags: task.tags,
      assignees,
      createdAt: formatDate(task._creationTime),
      _creationTime: task._creationTime,
    }

    const statusTasks = tasksByStatus.get(task.status) || []
    statusTasks.push(transformedTask)
    tasksByStatus.set(task.status, statusTasks)
  }

  // Build columns with tasks
  const columns: Column[] = COLUMNS.map(col => ({
    ...col,
    tasks: tasksByStatus.get(col.id) || [],
  }))

  return columns
}

// Get a single task with comments
export function useTaskWithComments(taskId: Id<"tasks"> | undefined) {
  const task = useQuery(
    api.tasks.getWithComments,
    taskId ? { id: taskId } : "skip"
  )

  if (!task) return undefined

  return {
    ...task,
    id: `TSK-${task._id.slice(-3).toUpperCase()}`,
    createdAt: formatDate(task._creationTime),
    comments: task.comments.map((c: Doc<"taskComments">) => ({
      id: c._id,
      author: c.authorName,
      avatar: c.authorId ? undefined : undefined, // Would need agent lookup
      content: c.content,
      time: formatRelativeTime(c._creationTime),
    })),
  }
}

// Get agents for assignment dropdown
export function useAgentsForAssignment() {
  const agents = useQuery(api.agents.list)

  if (!agents) return []

  return agents.map((agent: Doc<"agents">) => ({
    id: agent._id,
    name: agent.name,
    role: agent.role,
    avatar: agent.avatar,
    color: agent.color,
    status: agent.status,
  }))
}

// Mutation hooks
export function useCreateTask() {
  return useMutation(api.tasks.create)
}

export function useUpdateTaskStatus() {
  return useMutation(api.tasks.updateStatus)
}

export function useUpdateTask() {
  return useMutation(api.tasks.update)
}

export function useAddTaskComment() {
  return useMutation(api.tasks.addComment)
}

export function useDeleteTask() {
  return useMutation(api.tasks.remove)
}

// Helper functions
function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatRelativeTime(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return formatDate(timestamp)
}
