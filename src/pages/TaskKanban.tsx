import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  Plus, Bell, Filter, LayoutGrid, List, GripVertical,
  Bot, CheckCircle, ChevronRight, Settings,
  Database, LayoutDashboard, RefreshCw, X, User,
  MessageSquare, Paperclip, Tag, Calendar, Trash2,
  ChevronDown
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { Badge } from '@/components/atoms/Badge'
import { Input, Textarea, SearchInput } from '@/components/atoms/Input'
import { EmptyState } from '@/components/atoms/EmptyState'
import { useNavigation } from '@/contexts/NavigationContext'
import { useToast } from '@/contexts/ToastContext'
import {
  useTasks,
  useCreateTask,
  useUpdateTaskStatus,
  useAddTaskComment,
  useDeleteTask,
  useAgentsForAssignment,
  useTaskWithComments,
  COLUMNS,
  type TaskWithAssignees,
  type ColumnId,
} from '@/hooks/useTaskKanban'
import type { Id } from '../../convex/_generated/dataModel'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

// Create Task Modal Component
const CreateTaskModal = ({
  onClose,
  defaultStatus = 'backlog',
}: {
  onClose: () => void
  defaultStatus?: ColumnId
}) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [status, setStatus] = useState<ColumnId>(defaultStatus)
  const [selectedAgents, setSelectedAgents] = useState<Id<"agents">[]>([])
  const [tagsInput, setTagsInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const createTask = useCreateTask()
  const agents = useAgentsForAssignment()
  const toast = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    setIsSubmitting(true)
    try {
      const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean)
      await createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
        assigneeIds: selectedAgents.length > 0 ? selectedAgents : undefined,
        tags: tags.length > 0 ? tags : undefined,
      })
      toast.success('Task created', `"${title.trim()}" has been created`)
      onClose()
    } catch (error) {
      toast.error('Failed to create task', error instanceof Error ? error.message : 'Please try again')
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleAgent = (agentId: Id<"agents">) => {
    setSelectedAgents(prev =>
      prev.includes(agentId)
        ? prev.filter(id => id !== agentId)
        : [...prev, agentId]
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl overflow-hidden">
        <form onSubmit={handleSubmit}>
          {/* Modal Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
            <h2 className="text-lg font-bold text-white">Create New Task</h2>
            <Button variant="ghost" size="icon-sm" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Modal Content */}
          <div className="p-6 space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Title *</label>
              <Input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter task title..."
                autoFocus
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Description</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter task description..."
                rows={3}
              />
            </div>

            {/* Status & Priority Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ColumnId)}
                  className="w-full bg-nova-input border border-border-subtle rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-accent-primary focus:outline-none"
                >
                  {COLUMNS.map(col => (
                    <option key={col.id} value={col.id}>{col.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
                  className="w-full bg-nova-input border border-border-subtle rounded-lg px-3 py-2 text-sm text-white focus:ring-1 focus:ring-accent-primary focus:outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            {/* Assignees */}
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Assign Agents</label>
              <div className="flex flex-wrap gap-2">
                {agents.map((agent: { id: Id<"agents">; name: string; role: string; avatar?: string; color?: string; status: string }) => (
                  <Button
                    key={agent.id}
                    type="button"
                    variant={selectedAgents.includes(agent.id) ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => toggleAgent(agent.id)}
                    className="gap-2"
                  >
                    <Avatar src={agent.avatar} alt={agent.name} size="xs" />
                    <span>{agent.name}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Tags (comma-separated)</label>
              <Input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g. backend, urgent, api"
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border-subtle">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={isSubmitting} disabled={!title.trim() || isSubmitting}>
              Create Task
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

// Task Detail Modal Component
const TaskDetailModal = ({
  task,
  onClose,
  onStatusChange,
  onDelete,
  onFileUpload,
}: {
  task: TaskWithAssignees
  onClose: () => void
  onStatusChange: (taskId: Id<"tasks">, status: string) => void
  onDelete: (taskId: Id<"tasks">) => void
  onFileUpload: (files: FileList) => void
}) => {
  const [newComment, setNewComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showStatusMenu, setShowStatusMenu] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const addComment = useAddTaskComment()
  const taskWithComments = useTaskWithComments(task._id)
  const toast = useToast()

  const handleAddComment = async () => {
    if (!newComment.trim()) return

    setIsSubmitting(true)
    try {
      await addComment({
        taskId: task._id,
        authorName: 'Cmdr. Shepard',
        content: newComment.trim(),
      })
      setNewComment('')
    } catch (error) {
      toast.error('Failed to add comment', error instanceof Error ? error.message : 'Please try again')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleMarkAsDone = async () => {
    try {
      await onStatusChange(task._id, 'done')
      toast.success('Task completed', `"${task.title}" has been marked as done`)
      onClose()
    } catch (error) {
      toast.error('Failed to update task', error instanceof Error ? error.message : 'Please try again')
    }
  }

  const handleDelete = async () => {
    try {
      await onDelete(task._id)
      toast.success('Task deleted', `"${task.title}" has been deleted`)
      onClose()
    } catch (error) {
      toast.error('Failed to delete task', error instanceof Error ? error.message : 'Please try again')
    }
  }

  const priorityVariant = task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'default'
  const isDone = task.status === 'done'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[85vh] bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-accent-primary">#{task.id}</span>
            {task.priority && (
              <Badge variant={priorityVariant}>
                {task.priority}
              </Badge>
            )}
            {isDone && (
              <Badge variant="success">Done</Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowStatusMenu(!showStatusMenu)}
              >
                <ChevronDown className="h-5 w-5" />
              </Button>
              {showStatusMenu && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-nova-card border border-border-subtle rounded-lg shadow-xl z-10">
                  {COLUMNS.map(col => (
                    <Button
                      key={col.id}
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        onStatusChange(task._id, col.id)
                        setShowStatusMenu(false)
                      }}
                      className={cn(
                        'w-full justify-start',
                        task.status === col.id ? 'text-accent-primary' : 'text-white'
                      )}
                    >
                      {col.title}
                    </Button>
                  ))}
                </div>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setShowDeleteConfirm(true)}
              className="hover:text-red-400"
            >
              <Trash2 className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Delete Confirmation */}
        {showDeleteConfirm && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50">
            <div className="bg-nova-card border border-border-subtle rounded-lg p-6 max-w-sm">
              <h3 className="text-lg font-bold text-white mb-2">Delete Task?</h3>
              <p className="text-text-muted text-sm mb-4">This action cannot be undone.</p>
              <div className="flex gap-2 justify-end">
                <Button variant="ghost" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
                <Button variant="danger" onClick={handleDelete}>Delete</Button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <h2 className={cn('text-xl font-bold', isDone ? 'text-text-muted line-through' : 'text-white')}>
            {task.title}
          </h2>

          {task.description && (
            <p className="text-text-muted leading-relaxed">{task.description}</p>
          )}

          {/* Meta Info */}
          <div className="grid grid-cols-2 gap-4">
            {task.assignees.length > 0 && (
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-text-muted" />
                <div className="flex items-center gap-2">
                  {task.assignees.map(assignee => (
                    <div key={assignee.id} className="flex items-center gap-1">
                      <Avatar src={assignee.avatar} alt={assignee.name} size="xs" />
                      <span className="text-sm text-white">{assignee.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {task.createdAt && (
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-text-muted" />
                <span className="text-sm text-text-muted">Created: {task.createdAt}</span>
              </div>
            )}
          </div>

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-text-muted" />
              <div className="flex gap-2 flex-wrap">
                {task.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 bg-accent-primary/20 text-accent-primary text-xs rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Progress */}
          {task.progress !== undefined && task.progress > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-muted">Progress</span>
                <span className="text-accent-primary font-mono">{task.progress}%</span>
              </div>
              <div className="w-full bg-nova-input rounded-full h-2 overflow-hidden">
                <div
                  className="bg-accent-primary h-2 rounded-full shadow-[0_0_10px_rgba(88,101,242,0.8)] transition-all"
                  style={{ width: `${task.progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Comments Section */}
          <div className="border-t border-border-subtle pt-6">
            <div className="flex items-center gap-2 mb-4">
              <MessageSquare className="h-4 w-4 text-text-muted" />
              <span className="text-sm font-medium text-white">
                Comments {taskWithComments?.comments?.length ? `(${taskWithComments.comments.length})` : ''}
              </span>
            </div>

            {/* Comments List */}
            <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
              {taskWithComments?.comments && taskWithComments.comments.length > 0 ? (
                taskWithComments.comments.map((comment: { id: string; author: string; avatar?: string; content: string; time: string }) => (
                  <div key={comment.id} className="flex gap-3">
                    <Avatar
                      src={comment.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author}`}
                      alt={comment.author}
                      size="sm"
                    />
                    <div className="flex-1 bg-nova-input rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-white">{comment.author}</span>
                        <span className="text-xs text-text-muted">{comment.time}</span>
                      </div>
                      <p className="text-sm text-text-muted">{comment.content}</p>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState
                  variant="compact"
                  icon={<MessageSquare className="h-6 w-6" />}
                  title="No comments yet"
                  description="Be the first to comment"
                />
              )}
            </div>

            {/* Add Comment */}
            <div className="flex gap-3">
              <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=shepard" alt="You" size="sm" />
              <div className="flex-1 flex gap-2">
                <Input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                  className="flex-1"
                />
                <Button size="sm" loading={isSubmitting} disabled={!newComment.trim() || isSubmitting} onClick={handleAddComment}>
                  Send
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-border-subtle bg-nova-bg/50">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const input = document.createElement('input')
                input.type = 'file'
                input.multiple = true
                input.accept = 'image/*,.pdf,.doc,.docx,.txt,.md'
                input.onchange = (e) => {
                  const files = (e.target as HTMLInputElement).files
                  if (files && files.length > 0) {
                    onFileUpload(files)
                  }
                }
                input.click()
              }}
              className="gap-2"
            >
              <Paperclip className="h-4 w-4" />
              Attachments
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose}>Close</Button>
            {!isDone && (
              <Button onClick={handleMarkAsDone}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Mark as Done
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const priorityColors = {
  low: 'bg-nova-input text-text-muted',
  medium: 'bg-nova-input text-text-muted',
  high: 'bg-orange-500/10 border-orange-500/20 text-orange-400',
}

// Draggable Task Card Component
const SortableTaskCard = ({
  task,
  onClick,
  isAIColumn,
}: {
  task: TaskWithAssignees
  onClick: () => void
  isAIColumn: boolean
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const isDone = task.status === 'done'
  const hasProgress = task.progress !== undefined && task.progress > 0

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      className={cn(
        'group relative flex cursor-pointer flex-col gap-3 rounded-lg border p-4 transition-all',
        isAIColumn
          ? 'border-accent-primary/30 bg-nova-card shadow-[0_0_10px_rgba(88,101,242,0.1)] hover:border-accent-primary hover:shadow-[0_0_15px_rgba(88,101,242,0.2)]'
          : 'border-border-subtle bg-nova-card hover:border-accent-primary/50 hover:shadow-[0_4px_20px_-5px_rgba(0,0,0,0.5)]',
        isDone && 'opacity-60 hover:opacity-100',
        isDragging && 'shadow-2xl'
      )}
    >
      <div className="flex justify-between items-start">
        <span className={cn(
          'text-[10px] font-mono',
          isAIColumn ? 'text-accent-primary' : 'text-text-muted',
          isDone && 'line-through'
        )}>#{task.id}</span>
        {isDone ? (
          <CheckCircle className="h-4 w-4 text-accent-success" />
        ) : (
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-4 w-4 text-text-muted/40 hover:text-text-muted" />
          </div>
        )}
      </div>

      <p className={cn(
        'font-medium text-sm leading-snug',
        isDone ? 'text-text-muted line-through' : 'text-white'
      )}>{task.title}</p>

      {task.tags && task.tags.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {task.tags.map((tag) => (
            <span key={tag} className="text-[10px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20">
              {tag}
            </span>
          ))}
        </div>
      )}

      {hasProgress && (
        <>
          <div className="w-full bg-nova-input rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-accent-primary h-1.5 rounded-full shadow-[0_0_10px_rgba(88,101,242,0.8)]"
              style={{ width: `${task.progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-1">
            <div className="flex items-center gap-2 text-xs text-text-muted">
              {task.assignees.length > 0 && (
                <>
                  <Bot className="h-4 w-4 text-accent-primary" />
                  <span className="text-[10px] font-mono text-accent-primary">
                    {task.assignees[0].name.toUpperCase()}
                  </span>
                </>
              )}
            </div>
            <div className="text-[10px] text-text-muted">{task.progress}%</div>
          </div>
        </>
      )}

      {!hasProgress && !isDone && (
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center gap-2">
            {task.assignees.length > 0 ? (
              <Avatar src={task.assignees[0].avatar} alt={task.assignees[0].name} size="xs" />
            ) : (
              <div className="size-5 rounded-full bg-nova-input flex items-center justify-center text-[9px] text-text-muted">
                ?
              </div>
            )}
          </div>
          {task.priority && (
            <div className={cn('rounded px-2 py-0.5 text-[10px] font-medium border', priorityColors[task.priority])}>
              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export const TaskKanban = () => {
  const { navigate } = useNavigation()
  const toast = useToast()
  const columns = useTasks()
  const updateStatus = useUpdateTaskStatus()
  const deleteTask = useDeleteTask()
  const agents = useAgentsForAssignment()

  const [selectedTask, setSelectedTask] = useState<TaskWithAssignees | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [createModalStatus, setCreateModalStatus] = useState<ColumnId>('backlog')
  const [searchQuery, setSearchQuery] = useState('')
  const [agentFilter, setAgentFilter] = useState<string>('')
  const [priorityFilter, setPriorityFilter] = useState<string>('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [activeTask, setActiveTask] = useState<TaskWithAssignees | null>(null)

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement before drag starts
      },
    }),
    useSensor(KeyboardSensor)
  )

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const allTasks = columns?.flatMap(col => col.tasks) ?? []
    const task = allTasks.find(t => t._id === active.id)
    if (task) {
      setActiveTask(task)
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    const taskId = active.id as Id<"tasks">
    const overId = over.id as string

    // Find which column the task was dropped on
    // The over.id could be a column id or another task id
    const targetColumn = columns?.find(col => col.id === overId)
    let newStatus: string

    if (targetColumn) {
      // Dropped directly on a column
      newStatus = targetColumn.id
    } else {
      // Dropped on another task - find which column that task is in
      const targetTask = columns?.flatMap(col => col.tasks).find(t => t._id === overId)
      if (targetTask) {
        newStatus = targetTask.status
      } else {
        return
      }
    }

    // Update the task status
    const currentTask = columns?.flatMap(col => col.tasks).find(t => t._id === taskId)
    if (currentTask && currentTask.status !== newStatus) {
      try {
        await updateStatus({ id: taskId, status: newStatus })
      } catch (error) {
        toast.error('Failed to update status', error instanceof Error ? error.message : 'Please try again')
      }
    }
  }

  const handleStatusChange = async (taskId: Id<"tasks">, status: string) => {
    try {
      await updateStatus({ id: taskId, status })
    } catch (error) {
      toast.error('Failed to update status', error instanceof Error ? error.message : 'Please try again')
      throw error
    }
  }

  const handleDelete = async (taskId: Id<"tasks">) => {
    try {
      await deleteTask({ id: taskId })
    } catch (error) {
      toast.error('Failed to delete task', error instanceof Error ? error.message : 'Please try again')
      throw error
    }
  }

  const handleAddToColumn = (columnId: ColumnId) => {
    setCreateModalStatus(columnId)
    setShowCreateModal(true)
  }

  // Loading state
  if (!columns) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-nova-bg">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="h-8 w-8 text-accent-primary animate-spin" />
          <p className="text-text-muted">Loading tasks...</p>
        </div>
      </div>
    )
  }

  // Filter tasks based on search, agent, and priority
  const filteredColumns = columns.map(column => ({
    ...column,
    tasks: column.tasks.filter(task => {
      const matchesSearch = !searchQuery ||
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesAgent = !agentFilter ||
        task.assignees.some(a => a.id === agentFilter)

      const matchesPriority = !priorityFilter ||
        task.priority === priorityFilter.toLowerCase()

      return matchesSearch && matchesAgent && matchesPriority
    })
  }))

  const totalTasks = columns.reduce((sum, col) => sum + col.tasks.length, 0)
  const filteredTotalTasks = filteredColumns.reduce((sum, col) => sum + col.tasks.length, 0)

  return (
    <div className="relative flex h-screen w-full bg-nova-bg overflow-hidden">
      {/* Sidebar */}
      <div className="hidden lg:flex w-72 flex-col border-r border-border-subtle bg-nova-secondary flex-shrink-0">
        <div className="flex h-full flex-col justify-between p-4">
          <div className="flex flex-col gap-4">
            <div className="flex gap-3 items-center mb-4">
              <div className="size-10 rounded-full bg-accent-primary/20 flex items-center justify-center text-accent-primary">
                <Database className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-white text-base font-bold">Nova Command</h1>
                <p className="text-text-muted text-xs">v2.4.0</p>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <Button variant="ghost" onClick={() => navigate('mission')} className="justify-start gap-3">
                <LayoutDashboard className="h-5 w-5" />
                <span className="text-sm font-medium">Dashboard</span>
              </Button>
              <Button variant="secondary" className="justify-start gap-3">
                <LayoutGrid className="h-5 w-5" />
                <span className="text-sm font-medium">Operations</span>
              </Button>
              <Button variant="ghost" onClick={() => navigate('agents')} className="justify-start gap-3">
                <Bot className="h-5 w-5" />
                <span className="text-sm font-medium">Agents</span>
              </Button>
              <Button variant="ghost" onClick={() => navigate('channels')} className="justify-start gap-3">
                <Database className="h-5 w-5" />
                <span className="text-sm font-medium">Data</span>
              </Button>
              <Button variant="ghost" onClick={() => navigate('settings')} className="justify-start gap-3">
                <Settings className="h-5 w-5" />
                <span className="text-sm font-medium">Settings</span>
              </Button>
            </div>
          </div>
          <div className="mt-auto pt-4 border-t border-border-subtle">
            <Button variant="ghost" onClick={() => navigate('settings')} className="w-full justify-start gap-3 h-auto py-2">
              <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=shepard" alt="User" size="sm" />
              <div className="flex flex-col text-left">
                <p className="text-white text-sm font-medium">Cmdr. Shepard</p>
                <p className="text-text-muted text-xs">Admin</p>
              </div>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col h-full overflow-hidden relative">
        {/* Header */}
        <header className="flex h-14 items-center justify-between border-b border-border-subtle px-6 bg-nova-bg z-10">
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2">
              <Button variant="link" size="sm" onClick={() => navigate('mission')} className="text-text-muted hover:text-white">Nova Command</Button>
              <ChevronRight className="h-4 w-4 text-text-muted" />
              <span className="text-text-muted text-sm font-medium">Operations</span>
              <ChevronRight className="h-4 w-4 text-text-muted" />
              <span className="text-white text-sm font-medium">Project Alpha</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex">
              <SearchInput
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClear={() => setSearchQuery('')}
                placeholder="Search tasks..."
                className="w-64"
              />
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => navigate('mission')}
              title="Notifications"
              className="relative"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 size-2 rounded-full bg-accent-primary border-2 border-nova-bg" />
            </Button>
          </div>
        </header>

        {/* Project Header & Filters */}
        <div className="flex flex-col gap-4 p-6 bg-nova-bg border-b border-border-subtle shrink-0">
          <div className="flex flex-wrap justify-between items-end gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-white text-3xl font-bold tracking-tight">Project: Deep Space Analytics</h2>
              <div className="flex items-center gap-2 text-text-muted text-sm">
                <Bot className="h-4 w-4" />
                <span>Orchestrating {agents.length} Agents</span>
                <span className="mx-1">•</span>
                <span className="text-accent-success">{filteredTotalTasks === totalTasks ? totalTasks : `${filteredTotalTasks}/${totalTasks}`} Tasks</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {agents.slice(0, 3).map((agent: { id: Id<"agents">; name: string; avatar?: string }, i: number) => (
                  <Avatar
                    key={agent.id}
                    src={agent.avatar}
                    alt={agent.name}
                    size="sm"
                    className="border-2 border-nova-bg"
                    style={{ zIndex: 30 - i * 10 }}
                  />
                ))}
                {agents.length > 3 && (
                  <div className="size-8 rounded-full border-2 border-nova-bg bg-nova-input flex items-center justify-center text-xs text-text-muted">
                    +{agents.length - 3}
                  </div>
                )}
              </div>
              <Button onClick={() => setShowCreateModal(true)} className="shadow-[0_0_15px_rgba(88,101,242,0.3)]">
                <Plus className="h-4 w-4 mr-2" />
                Add Task
              </Button>
            </div>
          </div>

          {/* Filters Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-2">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-nova-input border border-transparent hover:border-text-muted/30 cursor-pointer transition-colors group">
                <Filter className="h-4 w-4 text-text-muted group-hover:text-white" />
                <span className="text-sm text-text-muted group-hover:text-white font-medium">Filter</span>
              </div>
              <select
                value={agentFilter}
                onChange={(e) => setAgentFilter(e.target.value)}
                className="bg-transparent border border-nova-input text-text-muted text-sm rounded-lg p-1.5 hover:bg-nova-input cursor-pointer"
              >
                <option value="">All Agents</option>
                {agents.map((agent: { id: Id<"agents">; name: string }) => (
                  <option key={agent.id} value={agent.id}>{agent.name}</option>
                ))}
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-transparent border border-nova-input text-text-muted text-sm rounded-lg p-1.5 hover:bg-nova-input cursor-pointer"
              >
                <option value="">Priority: Any</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              {(searchQuery || agentFilter || priorityFilter) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('')
                    setAgentFilter('')
                    setPriorityFilter('')
                  }}
                  className="text-accent-danger hover:text-accent-danger hover:bg-accent-danger/10"
                >
                  Clear filters
                </Button>
              )}
              <div className="h-6 w-px bg-nova-input mx-1" />
              <div className="flex bg-nova-input rounded-lg p-0.5">
                <Button
                  variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                  size="icon-sm"
                  onClick={() => setViewMode('grid')}
                  className="rounded"
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                  size="icon-sm"
                  onClick={() => setViewMode('list')}
                  className="rounded"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="text-text-muted text-xs font-mono">Real-time sync enabled</div>
          </div>
        </div>

        {/* Kanban Board Area */}
        <main className="flex-1 overflow-x-auto overflow-y-hidden bg-[#0f1115] p-6">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="flex h-full gap-6 min-w-[1200px]">
              {filteredColumns.map((column) => (
                <div key={column.id} className="flex w-80 flex-col shrink-0">
                  {/* Column Header */}
                  <div className="mb-3 flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      {column.isAI ? (
                        <div className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-primary opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-primary" />
                        </div>
                      ) : (
                        <div className={cn('size-2 rounded-full', column.color)} />
                      )}
                      <h3 className={cn('font-bold tracking-wide text-sm', column.isAI ? 'text-accent-primary' : 'text-white')}>
                        {column.title}
                      </h3>
                      <span className={cn(
                        'rounded px-1.5 py-0.5 text-xs font-mono',
                        column.isAI ? 'bg-accent-primary/20 text-accent-primary' : 'bg-nova-input text-text-muted'
                      )}>
                        {column.tasks.length}
                      </span>
                    </div>
                    {column.isAI ? (
                      <RefreshCw className="h-4 w-4 text-accent-primary animate-spin" />
                    ) : column.id === 'done' ? (
                      <CheckCircle className="h-4 w-4 text-text-muted hover:text-white cursor-pointer" />
                    ) : (
                      <Plus
                        className="h-4 w-4 text-text-muted hover:text-white cursor-pointer"
                        onClick={() => handleAddToColumn(column.id as ColumnId)}
                      />
                    )}
                  </div>

                  {/* Column Content - Droppable Area */}
                  <SortableContext
                    items={column.tasks.map(t => t._id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div
                      data-column-id={column.id}
                      className={cn(
                        'flex flex-1 flex-col gap-3 overflow-y-auto pr-2 rounded-xl p-2 border min-h-[200px]',
                        column.isAI
                          ? 'bg-accent-primary/[0.03] border-accent-primary/20 shadow-[inset_0_0_20px_rgba(88,101,242,0.05)]'
                          : 'bg-white/[0.02] border-white/[0.05]'
                      )}
                    >
                      {column.tasks.map((task) => (
                        <SortableTaskCard
                          key={task._id}
                          task={task}
                          onClick={() => setSelectedTask(task)}
                          isAIColumn={column.isAI || false}
                        />
                      ))}

                      {column.tasks.length === 0 && (
                        <EmptyState
                          variant="compact"
                          title={column.id === 'done' ? 'No completed tasks' : 'No tasks'}
                          description={column.id === 'done' ? 'Completed tasks will appear here' : 'Drag tasks here or create a new one'}
                        />
                      )}
                    </div>
                  </SortableContext>
                </div>
              ))}
            </div>

            {/* Drag Overlay */}
            <DragOverlay>
              {activeTask ? (
                <div className="w-80 opacity-90">
                  <div className="group relative flex cursor-grabbing flex-col gap-3 rounded-lg border p-4 transition-all border-accent-primary bg-nova-card shadow-2xl">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-mono text-accent-primary">#{activeTask.id}</span>
                      <GripVertical className="h-4 w-4 text-accent-primary" />
                    </div>
                    <p className="font-medium text-sm leading-snug text-white">{activeTask.title}</p>
                  </div>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </main>
      </div>

      {/* Create Task Modal */}
      {showCreateModal && (
        <CreateTaskModal
          onClose={() => setShowCreateModal(false)}
          defaultStatus={createModalStatus}
        />
      )}

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
          onFileUpload={(files) => {
            const fileNames = Array.from(files).map(f => f.name).join(', ')
            toast.info(
              `${files.length} file${files.length > 1 ? 's' : ''} selected`,
              `${fileNames.slice(0, 50)}${fileNames.length > 50 ? '...' : ''} - Upload to Convex storage coming soon`
            )
          }}
        />
      )}
    </div>
  )
}
