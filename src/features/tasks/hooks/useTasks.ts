import { useQuery, useMutation } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import type { Doc, Id } from '../../../../convex/_generated/dataModel'

// Get all tasks
export function useTasks() {
  return useQuery(api.tasks.list)
}

// Get tasks by status
export function useTasksByStatus(status: string) {
  return useQuery(api.tasks.listByStatus, { status })
}

// Get tasks linked to a channel
export function useLinkedChannelTasks(channelId: Id<'channels'> | undefined) {
  const tasks = useQuery(
    api.tasks.listByChannel,
    channelId ? { channelId } : 'skip'
  )
  const agents = useQuery(api.agents.list)

  if (!tasks || tasks.length === 0) return undefined

  try {
    const agentMap = new Map(agents?.map((a: Doc<'agents'>) => [a._id, a.name]) || [])

    return tasks.map((task: Doc<'tasks'>) => {
      const assigneeName = task.assigneeIds?.[0]
        ? agentMap.get(task.assigneeIds[0])
        : undefined

      const normalizedStatus = mapTaskStatus(task.status)

      return {
        id: String(task._id),
        title: task.title,
        status: normalizedStatus,
        assignee: assigneeName,
        priority: task.priority,
      }
    })
  } catch (e) {
    console.error('Error transforming linked tasks:', e)
    return undefined
  }
}

// Get single task with comments
export function useTaskWithComments(id: Id<'tasks'> | undefined) {
  return useQuery(
    api.tasks.getWithComments,
    id ? { id } : 'skip'
  )
}

// Create task mutation
export function useCreateTask() {
  return useMutation(api.tasks.create)
}

// Update task status mutation
export function useUpdateTaskStatus() {
  return useMutation(api.tasks.updateStatus)
}

// Update task mutation
export function useUpdateTask() {
  return useMutation(api.tasks.update)
}

// Add task comment mutation
export function useAddTaskComment() {
  return useMutation(api.tasks.addComment)
}

// Delete task mutation
export function useDeleteTask() {
  return useMutation(api.tasks.remove)
}

// Map various task statuses to the expected format
function mapTaskStatus(status: string): 'backlog' | 'in_progress' | 'done' {
  switch (status) {
    case 'done':
    case 'completed':
      return 'done'
    case 'in_progress':
    case 'ai_processing':
    case 'review':
      return 'in_progress'
    default:
      return 'backlog'
  }
}

// Get task metrics
export function useTaskMetrics() {
  const tasks = useQuery(api.tasks.list)

  if (!tasks) {
    return {
      total: 0,
      completed: 0,
      inProgress: 0,
      backlog: 0,
    }
  }

  return {
    total: tasks.length,
    completed: tasks.filter((t: Doc<'tasks'>) => t.status === 'done' || t.status === 'completed').length,
    inProgress: tasks.filter((t: Doc<'tasks'>) => t.status === 'in_progress').length,
    backlog: tasks.filter((t: Doc<'tasks'>) => t.status === 'backlog').length,
  }
}
