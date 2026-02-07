import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  Plus, Search, Bell, Filter, LayoutGrid, List, GripVertical,
  Bot, CheckCircle, AlertTriangle, ChevronRight, Settings,
  Database, LayoutDashboard, RefreshCw, X, Clock, User,
  MessageSquare, Paperclip, Tag, Calendar, MoreHorizontal
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { Badge } from '@/components/atoms/Badge'

interface Task {
  id: string
  title: string
  description?: string
  priority: 'low' | 'medium' | 'high'
  assignee?: { name: string; avatar?: string }
  agent?: { name: string; color: string }
  progress?: number
  tags?: string[]
  needsApproval?: boolean
  done?: boolean
  createdAt?: string
  dueDate?: string
  comments?: { id: string; author: string; avatar?: string; content: string; time: string }[]
}

interface Column {
  id: string
  title: string
  color: string
  tasks: Task[]
  isAI?: boolean
}

const mockColumns: Column[] = [
  {
    id: 'backlog',
    title: 'BACKLOG',
    color: 'bg-slate-500',
    tasks: [
      {
        id: 'TSK-109',
        title: 'Define data schema for sector 7 logs',
        description: 'Create a comprehensive data schema that supports the new logging format for sector 7 operations. Must be compatible with existing ETL pipelines.',
        priority: 'low',
        createdAt: 'Feb 5, 2026',
        tags: ['Schema', 'Data'],
        comments: [
          { id: 'c1', author: 'Friday', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday', content: 'I can help with the schema design once requirements are finalized.', time: '2h ago' }
        ]
      },
      {
        id: 'TSK-112',
        title: 'Update security protocols for Agent-09',
        description: 'Agent-09 requires updated security protocols following the latest compliance audit. Includes authentication and encryption updates.',
        priority: 'medium',
        createdAt: 'Feb 6, 2026',
        dueDate: 'Feb 10, 2026',
      },
    ],
  },
  {
    id: 'in-progress',
    title: 'IN PROGRESS',
    color: 'bg-blue-400',
    tasks: [
      {
        id: 'TSK-105',
        title: 'Manual review of anomaly detection patterns',
        description: 'Review the anomaly detection patterns identified by the ML pipeline. Validate findings and mark false positives for model retraining.',
        priority: 'high',
        tags: ['Audit', 'ML'],
        assignee: { name: 'Cmdr. Shepard', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard' },
        createdAt: 'Feb 4, 2026',
        dueDate: 'Feb 8, 2026',
        comments: [
          { id: 'c2', author: 'Nova', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova', content: 'Found 3 potential false positives in batch 47. Marking for review.', time: '1h ago' },
          { id: 'c3', author: 'Cmdr. Shepard', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard', content: 'Good catch. Will verify manually.', time: '45m ago' }
        ]
      },
    ],
  },
  {
    id: 'ai-processing',
    title: 'AI PROCESSING',
    color: 'bg-accent-primary',
    isAI: true,
    tasks: [
      { id: 'TSK-102', title: 'Analyze Q3 Server Logs for intrusion attempts', description: 'Deep analysis of Q3 server logs to identify potential security breaches and intrusion patterns.', priority: 'high', agent: { name: 'AGENT OMNI', color: 'text-accent-primary' }, progress: 70, createdAt: 'Feb 7, 2026' },
      { id: 'TSK-108', title: 'Generate predictive models for sector growth', description: 'Create ML models to predict sector growth based on historical data and market trends.', priority: 'medium', agent: { name: 'DATA MINER', color: 'text-purple-400' }, progress: 45, createdAt: 'Feb 6, 2026' },
      { id: 'TSK-115', title: 'Cross-reference biometric data', description: 'Cross-reference biometric data across all nodes for identity verification audit.', priority: 'medium', agent: { name: 'AGENT OMNI', color: 'text-accent-primary' }, progress: 12, createdAt: 'Feb 7, 2026' },
    ],
  },
  {
    id: 'review',
    title: 'REVIEW',
    color: 'bg-purple-400',
    tasks: [
      {
        id: 'TSK-098',
        title: 'Initial report on fleet efficiency',
        description: 'Comprehensive report on fleet operational efficiency for Q1. Includes recommendations for optimization.',
        priority: 'high',
        needsApproval: true,
        assignee: { name: 'Review Bot' },
        createdAt: 'Feb 3, 2026',
      },
    ],
  },
  {
    id: 'done',
    title: 'DONE',
    color: 'bg-accent-success',
    tasks: [
      { id: 'TSK-085', title: 'Update database schema v2.3', priority: 'low', done: true, createdAt: 'Feb 1, 2026' },
      { id: 'TSK-084', title: 'Deploy agents to cluster 4', priority: 'medium', done: true, createdAt: 'Feb 2, 2026' },
    ],
  },
]

// Task Detail Modal Component
const TaskDetailModal = ({ task, onClose }: { task: Task | null; onClose: () => void }) => {
  const [newComment, setNewComment] = useState('')

  if (!task) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[85vh] bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-accent-primary">#{task.id}</span>
            <Badge variant={task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'secondary'}>
              {task.priority}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-text-muted hover:text-white hover:bg-nova-input rounded-lg transition-colors">
              <MoreHorizontal className="h-5 w-5" />
            </button>
            <button onClick={onClose} className="p-2 text-text-muted hover:text-white hover:bg-nova-input rounded-lg transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <h2 className="text-xl font-bold text-white">{task.title}</h2>

          {task.description && (
            <p className="text-text-muted leading-relaxed">{task.description}</p>
          )}

          {/* Meta Info */}
          <div className="grid grid-cols-2 gap-4">
            {task.assignee && (
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-text-muted" />
                <div className="flex items-center gap-2">
                  {task.assignee.avatar && <Avatar src={task.assignee.avatar} alt={task.assignee.name} size="xs" />}
                  <span className="text-sm text-white">{task.assignee.name}</span>
                </div>
              </div>
            )}
            {task.agent && (
              <div className="flex items-center gap-3">
                <Bot className={cn('h-4 w-4', task.agent.color)} />
                <span className={cn('text-sm font-mono', task.agent.color)}>{task.agent.name}</span>
              </div>
            )}
            {task.createdAt && (
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-text-muted" />
                <span className="text-sm text-text-muted">Created: {task.createdAt}</span>
              </div>
            )}
            {task.dueDate && (
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-accent-warning" />
                <span className="text-sm text-accent-warning">Due: {task.dueDate}</span>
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
          {task.progress !== undefined && (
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
              {task.comments && <span className="text-xs text-text-muted">({task.comments.length})</span>}
            </div>

            {task.comments && task.comments.length > 0 ? (
              <div className="space-y-4">
                {task.comments.map(comment => (
                  <div key={comment.id} className="flex gap-3">
                    <Avatar src={comment.avatar} alt={comment.author} size="sm" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-white">{comment.author}</span>
                        <span className="text-xs text-text-muted">{comment.time}</span>
                      </div>
                      <p className="text-sm text-text-muted">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-muted">No comments yet.</p>
            )}

            {/* Add Comment */}
            <div className="mt-4 flex gap-3">
              <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=shepard" alt="You" size="sm" />
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 bg-nova-input border border-border-subtle rounded-lg px-3 py-2 text-sm text-white placeholder-text-muted focus:ring-1 focus:ring-accent-primary focus:outline-none"
                />
                <Button size="sm" disabled={!newComment.trim()}>Send</Button>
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
            <Button>
              <CheckCircle className="h-4 w-4 mr-2" />
              Mark as Done
            </Button>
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
  const [columns] = useState(mockColumns)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  return (
    <div className="relative flex h-screen w-full bg-nova-bg overflow-hidden">
      {/* Sidebar */}
      <div className="hidden lg:flex w-64 flex-col border-r border-border-subtle bg-nova-bg flex-shrink-0">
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
        <header className="flex items-center justify-between border-b border-border-subtle px-6 py-3 bg-nova-bg z-10">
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
                <span>Orchestrating 4 Agents</span>
                <span className="mx-1">•</span>
                <span className="text-accent-success">System Nominal</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {['AO', 'DM', 'RB'].map((initials, i) => (
                  <div key={i} className="size-8 rounded-full border-2 border-nova-bg bg-nova-input flex items-center justify-center text-xs text-white" style={{ zIndex: 30 - i * 10 }}>
                    {initials}
                  </div>
                ))}
                <div className="size-8 rounded-full border-2 border-nova-bg bg-nova-input flex items-center justify-center text-xs text-text-muted">+1</div>
              </div>
              <Button className="shadow-[0_0_15px_rgba(88,101,242,0.3)]">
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
                <option>Agent Omni</option>
                <option>Data Miner</option>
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
            <div className="text-text-muted text-xs font-mono">Last sync: 2m ago</div>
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
                    <Plus className="h-4 w-4 text-text-muted hover:text-white cursor-pointer" />
                  )}
                </div>

                {/* Column Content */}
                <div className={cn(
                  'flex flex-1 flex-col gap-3 overflow-y-auto pr-2 rounded-xl p-2 border',
                  column.isAI
                    ? 'bg-accent-primary/[0.03] border-accent-primary/20 shadow-[inset_0_0_20px_rgba(88,101,242,0.05)]'
                    : 'bg-white/[0.02] border-white/[0.05]'
                )}>
                  {column.tasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => setSelectedTask(task)}
                      className={cn(
                        'group relative flex cursor-pointer flex-col gap-3 rounded-lg border p-4 transition-all',
                        column.isAI
                          ? 'border-accent-primary/30 bg-nova-card shadow-[0_0_10px_rgba(88,101,242,0.1)] hover:border-accent-primary hover:shadow-[0_0_15px_rgba(88,101,242,0.2)]'
                          : 'border-border-subtle bg-nova-card hover:border-accent-primary/50 hover:shadow-[0_4px_20px_-5px_rgba(0,0,0,0.5)]',
                        task.done && 'opacity-60 hover:opacity-100'
                      )}
                    >
                      <div className="flex justify-between items-start">
                        <span className={cn(
                          'text-[10px] font-mono',
                          column.isAI ? 'text-accent-primary' : 'text-text-muted',
                          task.done && 'line-through'
                        )}>#{task.id}</span>
                        {task.done ? (
                          <CheckCircle className="h-4 w-4 text-accent-success" />
                        ) : (
                          <GripVertical className="h-4 w-4 text-text-muted/40 cursor-grab" />
                        )}
                      </div>

                      <p className={cn(
                        'font-medium text-sm leading-snug',
                        task.done ? 'text-text-muted line-through' : 'text-white'
                      )}>{task.title}</p>

                      {task.tags && (
                        <div className="flex gap-2 flex-wrap">
                          {task.tags.map((tag) => (
                            <span key={tag} className="text-[10px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {task.progress !== undefined && (
                        <>
                          <div className="w-full bg-nova-input rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-accent-primary h-1.5 rounded-full shadow-[0_0_10px_rgba(88,101,242,0.8)]"
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between mt-1">
                            <div className="flex items-center gap-2 text-xs text-text-muted">
                              <Bot className={cn('h-4 w-4', task.agent?.color)} />
                              <span className={cn('text-[10px] font-mono', task.agent?.color)}>{task.agent?.name}</span>
                            </div>
                            <div className="text-[10px] text-text-muted">{task.progress}%</div>
                          </div>
                        </>
                      )}

                      {task.needsApproval && (
                        <div className="flex items-center gap-2 p-2 bg-accent-warning/10 rounded border border-accent-warning/20">
                          <AlertTriangle className="h-3 w-3 text-accent-warning" />
                          <span className="text-[10px] text-accent-warning">Requires Human Approval</span>
                        </div>
                      )}

                      {!task.progress && !task.done && (
                        <div className="flex items-center justify-between mt-1">
                          <div className="flex items-center gap-2">
                            {task.assignee?.avatar ? (
                              <Avatar src={task.assignee.avatar} alt={task.assignee.name} size="xs" />
                            ) : (
                              <div className="size-5 rounded-full bg-nova-input flex items-center justify-center text-[9px] text-text-muted">
                                {task.assignee?.name?.slice(0, 2) || '?'}
                              </div>
                            )}
                          </div>
                          <div className={cn('rounded px-2 py-0.5 text-[10px] font-medium border', priorityColors[task.priority])}>
                            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}

                  {column.id === 'done' && (
                    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-subtle bg-transparent p-4 h-24 opacity-50">
                      <span className="text-xs text-text-muted">Drop items here to archive</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}
    </div>
  )
}
