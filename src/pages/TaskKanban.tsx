import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  Plus, Search, Bell, Filter, LayoutGrid, List, GripVertical,
  Bot, CheckCircle, ChevronRight, Settings,
  Database, LayoutDashboard, RefreshCw, X, User,
  MessageSquare, Paperclip, Tag, Calendar, Trash2,
  ChevronDown
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { Badge } from '@/components/atoms/Badge'
import {
  useTasks,
  useCreateTask,
  useUpdateTaskStatus,
  useAddTaskComment,
  useDeleteTask,
  useAgentsForAssignment,
  COLUMNS,
  type TaskWithAssignees,
  type ColumnId,
} from '@/hooks/useTaskKanban'
import type { Id } from '../../convex/_generated/dataModel'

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
      onClose()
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
            <button type="button" onClick={onClose} className="p-2 text-text-muted hover:text-white hover:bg-nova-input rounded-lg transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-6 space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter task title..."
                className="w-full bg-nova-input border border-border-subtle rounded-lg px-3 py-2 text-sm text-white placeholder-text-muted focus:ring-1 focus:ring-accent-primary focus:outline-none"
                autoFocus
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter task description..."
                rows={3}
                className="w-full bg-nova-input border border-border-subtle rounded-lg px-3 py-2 text-sm text-white placeholder-text-muted focus:ring-1 focus:ring-accent-primary focus:outline-none resize-none"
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
                {agents.map(agent => (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => toggleAgent(agent.id)}
                    className={cn(
                      'flex items-center gap-2 px-2 py-1 rounded-lg border text-sm transition-colors',
                      selectedAgents.includes(agent.id)
                        ? 'border-accent-primary bg-accent-primary/20 text-white'
                        : 'border-border-subtle bg-nova-input text-text-muted hover:text-white'
                    )}
                  >
                    <Avatar src={agent.avatar} alt={agent.name} size="xs" />
                    <span>{agent.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Tags (comma-separated)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g. backend, urgent, api"
                className="w-full bg-nova-input border border-border-subtle rounded-lg px-3 py-2 text-sm text-white placeholder-text-muted focus:ring-1 focus:ring-accent-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border-subtle">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={!title.trim() || isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Task'}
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
}: {
  task: TaskWithAssignees
  onClose: () => void
  onStatusChange: (taskId: Id<"tasks">, status: string) => void
  onDelete: (taskId: Id<"tasks">) => void
}) => {
  const [newComment, setNewComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showStatusMenu, setShowStatusMenu] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const addComment = useAddTaskComment()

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
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleMarkAsDone = () => {
    onStatusChange(task._id, 'done')
    onClose()
  }

  const handleDelete = () => {
    onDelete(task._id)
    onClose()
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
              <button
                onClick={() => setShowStatusMenu(!showStatusMenu)}
                className="p-2 text-text-muted hover:text-white hover:bg-nova-input rounded-lg transition-colors"
              >
                <ChevronDown className="h-5 w-5" />
              </button>
              {showStatusMenu && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-nova-card border border-border-subtle rounded-lg shadow-xl z-10">
                  {COLUMNS.map(col => (
                    <button
                      key={col.id}
                      onClick={() => {
                        onStatusChange(task._id, col.id)
                        setShowStatusMenu(false)
                      }}
                      className={cn(
                        'w-full text-left px-3 py-2 text-sm hover:bg-nova-input transition-colors first:rounded-t-lg last:rounded-b-lg',
                        task.status === col.id ? 'text-accent-primary' : 'text-white'
                      )}
                    >
                      {col.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 text-text-muted hover:text-red-400 hover:bg-nova-input rounded-lg transition-colors"
            >
              <Trash2 className="h-5 w-5" />
            </button>
            <button onClick={onClose} className="p-2 text-text-muted hover:text-white hover:bg-nova-input rounded-lg transition-colors">
              <X className="h-5 w-5" />
            </button>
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
              <span className="text-sm font-medium text-white">Comments</span>
            </div>

            <p className="text-sm text-text-muted mb-4">Comments load from Convex in real-time.</p>

            {/* Add Comment */}
            <div className="mt-4 flex gap-3">
              <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=shepard" alt="You" size="sm" />
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                  className="flex-1 bg-nova-input border border-border-subtle rounded-lg px-3 py-2 text-sm text-white placeholder-text-muted focus:ring-1 focus:ring-accent-primary focus:outline-none"
                />
                <Button size="sm" disabled={!newComment.trim() || isSubmitting} onClick={handleAddComment}>
                  {isSubmitting ? '...' : 'Send'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-border-subtle bg-nova-bg/50">
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 text-sm text-text-muted hover:text-white transition-colors">
              <Paperclip className="h-4 w-4" />
              Attachments
            </button>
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

export const TaskKanban = () => {
  const columns = useTasks()
  const updateStatus = useUpdateTaskStatus()
  const deleteTask = useDeleteTask()
  const agents = useAgentsForAssignment()

  const [selectedTask, setSelectedTask] = useState<TaskWithAssignees | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [createModalStatus, setCreateModalStatus] = useState<ColumnId>('backlog')

  const handleStatusChange = async (taskId: Id<"tasks">, status: string) => {
    await updateStatus({ id: taskId, status })
  }

  const handleDelete = async (taskId: Id<"tasks">) => {
    await deleteTask({ id: taskId })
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

  const totalTasks = columns.reduce((sum, col) => sum + col.tasks.length, 0)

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
              <a className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-muted hover:bg-white/5 hover:text-white transition-colors" href="#">
                <LayoutDashboard className="h-5 w-5" />
                <span className="text-sm font-medium">Dashboard</span>
              </a>
              <a className="flex items-center gap-3 px-3 py-2 rounded-lg bg-nova-input text-white" href="#">
                <LayoutGrid className="h-5 w-5" />
                <span className="text-sm font-medium">Operations</span>
              </a>
              <a className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-muted hover:bg-white/5 hover:text-white transition-colors" href="#">
                <Bot className="h-5 w-5" />
                <span className="text-sm font-medium">Agents</span>
              </a>
              <a className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-muted hover:bg-white/5 hover:text-white transition-colors" href="#">
                <Database className="h-5 w-5" />
                <span className="text-sm font-medium">Data</span>
              </a>
              <a className="flex items-center gap-3 px-3 py-2 rounded-lg text-text-muted hover:bg-white/5 hover:text-white transition-colors" href="#">
                <Settings className="h-5 w-5" />
                <span className="text-sm font-medium">Settings</span>
              </a>
            </div>
          </div>
          <div className="mt-auto pt-4 border-t border-border-subtle">
            <div className="flex items-center gap-3 px-3 py-2">
              <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=shepard" alt="User" size="sm" />
              <div className="flex flex-col">
                <p className="text-white text-sm font-medium">Cmdr. Shepard</p>
                <p className="text-text-muted text-xs">Admin</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col h-full overflow-hidden relative">
        {/* Header */}
        <header className="flex h-14 items-center justify-between border-b border-border-subtle px-6 bg-nova-bg z-10">
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2">
              <a className="text-text-muted text-sm font-medium hover:text-white" href="#">Nova Command</a>
              <ChevronRight className="h-4 w-4 text-text-muted" />
              <a className="text-text-muted text-sm font-medium hover:text-white" href="#">Operations</a>
              <ChevronRight className="h-4 w-4 text-text-muted" />
              <span className="text-white text-sm font-medium">Project Alpha</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
              <input
                type="text"
                placeholder="Search tasks..."
                className="w-full bg-nova-input border-none rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-text-muted focus:ring-1 focus:ring-accent-primary focus:outline-none"
              />
            </div>
            <button className="relative p-2 text-text-muted hover:text-white hover:bg-nova-input rounded-lg transition-colors">
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 size-2 rounded-full bg-accent-primary border-2 border-nova-bg" />
            </button>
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
                <span className="text-accent-success">{totalTasks} Tasks</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {agents.slice(0, 3).map((agent, i) => (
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
              <select className="bg-transparent border border-nova-input text-text-muted text-sm rounded-lg p-1.5 hover:bg-nova-input cursor-pointer">
                <option>All Agents</option>
                {agents.map(agent => (
                  <option key={agent.id} value={agent.id}>{agent.name}</option>
                ))}
              </select>
              <select className="bg-transparent border border-nova-input text-text-muted text-sm rounded-lg p-1.5 hover:bg-nova-input cursor-pointer">
                <option>Priority: Any</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
              <div className="h-6 w-px bg-nova-input mx-1" />
              <div className="flex bg-nova-input rounded-lg p-0.5">
                <button className="p-1 rounded bg-nova-bg text-white shadow-sm">
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button className="p-1 rounded text-text-muted hover:text-white hover:bg-white/5 transition-colors">
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="text-text-muted text-xs font-mono">Real-time sync enabled</div>
          </div>
        </div>

        {/* Kanban Board Area */}
        <main className="flex-1 overflow-x-auto overflow-y-hidden bg-[#0f1115] p-6">
          <div className="flex h-full gap-6 min-w-[1200px]">
            {columns.map((column) => (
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

                {/* Column Content */}
                <div className={cn(
                  'flex flex-1 flex-col gap-3 overflow-y-auto pr-2 rounded-xl p-2 border',
                  column.isAI
                    ? 'bg-accent-primary/[0.03] border-accent-primary/20 shadow-[inset_0_0_20px_rgba(88,101,242,0.05)]'
                    : 'bg-white/[0.02] border-white/[0.05]'
                )}>
                  {column.tasks.map((task) => {
                    const isDone = task.status === 'done'
                    const isAITask = column.isAI
                    const hasProgress = task.progress !== undefined && task.progress > 0

                    return (
                      <div
                        key={task._id}
                        onClick={() => setSelectedTask(task)}
                        className={cn(
                          'group relative flex cursor-pointer flex-col gap-3 rounded-lg border p-4 transition-all',
                          isAITask
                            ? 'border-accent-primary/30 bg-nova-card shadow-[0_0_10px_rgba(88,101,242,0.1)] hover:border-accent-primary hover:shadow-[0_0_15px_rgba(88,101,242,0.2)]'
                            : 'border-border-subtle bg-nova-card hover:border-accent-primary/50 hover:shadow-[0_4px_20px_-5px_rgba(0,0,0,0.5)]',
                          isDone && 'opacity-60 hover:opacity-100'
                        )}
                      >
                        <div className="flex justify-between items-start">
                          <span className={cn(
                            'text-[10px] font-mono',
                            isAITask ? 'text-accent-primary' : 'text-text-muted',
                            isDone && 'line-through'
                          )}>#{task.id}</span>
                          {isDone ? (
                            <CheckCircle className="h-4 w-4 text-accent-success" />
                          ) : (
                            <GripVertical className="h-4 w-4 text-text-muted/40 cursor-grab" />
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
                  })}

                  {column.id === 'done' && (
                    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-subtle bg-transparent p-4 h-24 opacity-50">
                      <span className="text-xs text-text-muted">Completed tasks appear here</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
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
        />
      )}
    </div>
  )
}
