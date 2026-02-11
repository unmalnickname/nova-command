import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'
import { Avatar, AvatarGroup } from '@/components/atoms/Avatar'
import { Badge, PriorityBadge, StatusBadge } from '@/components/atoms/Badge'
import { MessageSquare, Paperclip, Calendar, Bot, Sparkles, FileText } from 'lucide-react'

const taskCardVariants = cva(
  'rounded-lg border p-3 transition-all duration-200 cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-nova-card border-border-subtle hover:border-border-hover',
        selected: 'bg-nova-card border-accent-primary shadow-glow',
        dragging: 'bg-nova-card border-accent-primary shadow-glow-lg opacity-90',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface TaskCardAssignee {
  id: string
  name: string
  avatarSrc?: string
  isAI?: boolean
}

export type SpecStatus = 'draft' | 'approved' | 'in_progress' | 'completed' | 'rejected' | 'archived'

export interface TaskCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof taskCardVariants> {
  /** Task ID (e.g., NOVA-123) */
  taskId?: string
  /** Task title */
  title: string
  /** Task description (optional preview) */
  description?: string
  /** Task status */
  status?: 'backlog' | 'in-progress' | 'ai-processing' | 'review' | 'completed' | 'blocked'
  /** Priority level */
  priority?: 'low' | 'medium' | 'high' | 'critical'
  /** Assignees */
  assignees?: TaskCardAssignee[]
  /** Tags/labels */
  tags?: string[]
  /** Comment count */
  commentCount?: number
  /** Attachment count */
  attachmentCount?: number
  /** Due date */
  dueDate?: string
  /** Progress percentage (0-100) for AI tasks */
  progress?: number
  /** Is this an AI task */
  isAITask?: boolean
  /** Has associated spec */
  hasSpec?: boolean
  /** Spec status (if hasSpec) */
  specStatus?: SpecStatus
  /** Spec checklist progress */
  specProgress?: {
    completed: number
    total: number
  }
  /** Click handler for spec preview */
  onSpecClick?: () => void
}

const specStatusLabels: Record<SpecStatus, string> = {
  draft: 'Spec Draft',
  approved: 'Spec Approved',
  in_progress: 'Executing',
  completed: 'Done',
  rejected: 'Changes Requested',
  archived: 'Archived',
}

const specStatusColors: Record<SpecStatus, string> = {
  draft: 'text-yellow-500',
  approved: 'text-green-500',
  in_progress: 'text-cyan-500',
  completed: 'text-emerald-500',
  rejected: 'text-red-500',
  archived: 'text-gray-500',
}

const TaskCard = React.forwardRef<HTMLDivElement, TaskCardProps>(
  (
    {
      className,
      variant,
      taskId,
      title,
      description,
      priority,
      assignees,
      tags,
      commentCount,
      attachmentCount,
      dueDate,
      progress,
      isAITask,
      hasSpec,
      specStatus,
      specProgress,
      onSpecClick,
      ...props
    },
    ref
  ) => {
    // Use spec progress if available, otherwise fall back to progress prop
    const displayProgress = specProgress
      ? Math.round((specProgress.completed / specProgress.total) * 100)
      : progress
    return (
      <div
        ref={ref}
        className={cn(taskCardVariants({ variant, className }))}
        {...props}
      >
        {/* Header: ID and badges */}
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          {taskId && (
            <span className="text-xs text-text-muted font-mono">{taskId}</span>
          )}
          {isAITask && (
            <Badge variant="info" size="sm" icon={<Bot className="h-3 w-3" />}>
              AI
            </Badge>
          )}
          {hasSpec && specStatus && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onSpecClick?.()
              }}
              className={cn(
                'flex items-center gap-1 text-xs px-1.5 py-0.5 rounded hover:bg-nova-hover transition-colors',
                specStatusColors[specStatus]
              )}
            >
              <Sparkles className="h-3 w-3" />
              {specStatusLabels[specStatus]}
            </button>
          )}
          {priority && <PriorityBadge priority={priority} size="sm" />}
        </div>

        {/* Title */}
        <h4 className="font-medium text-text-primary mb-1 line-clamp-2">{title}</h4>

        {/* Description preview */}
        {description && (
          <p className="text-xs text-text-muted mb-2 line-clamp-2">{description}</p>
        )}

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {tags.map((tag) => (
              <Badge key={tag} variant="default" size="sm">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Progress bar for AI tasks or spec execution */}
        {(displayProgress !== undefined || specProgress) && (
          <div className="mb-2">
            <div className="flex justify-between text-xs text-text-muted mb-1">
              <span className="flex items-center gap-1">
                {specProgress ? (
                  <>
                    <FileText className="h-3 w-3" />
                    Checklist
                  </>
                ) : (
                  'Progress'
                )}
              </span>
              <span>
                {specProgress
                  ? `${specProgress.completed}/${specProgress.total}`
                  : `${displayProgress}%`}
              </span>
            </div>
            <div className="h-1.5 bg-nova-bg rounded-full overflow-hidden">
              <div
                className={cn(
                  'h-full transition-all duration-300',
                  displayProgress === 100 ? 'bg-accent-green' : 'bg-accent-cyan'
                )}
                style={{ width: `${displayProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer: assignees, metadata */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-border-subtle">
          {/* Assignees */}
          <div className="flex items-center">
            {assignees && assignees.length > 0 ? (
              <AvatarGroup max={3} size="xs">
                {assignees.map((assignee) => (
                  <Avatar
                    key={assignee.id}
                    src={assignee.avatarSrc}
                    alt={assignee.name}
                    fallback={assignee.name.slice(0, 2)}
                  />
                ))}
              </AvatarGroup>
            ) : (
              <span className="text-xs text-text-subtle">Unassigned</span>
            )}
          </div>

          {/* Metadata */}
          <div className="flex items-center gap-3 text-text-muted">
            {dueDate && (
              <span className="flex items-center gap-1 text-xs">
                <Calendar className="h-3 w-3" />
                {dueDate}
              </span>
            )}
            {commentCount !== undefined && commentCount > 0 && (
              <span className="flex items-center gap-1 text-xs">
                <MessageSquare className="h-3 w-3" />
                {commentCount}
              </span>
            )}
            {attachmentCount !== undefined && attachmentCount > 0 && (
              <span className="flex items-center gap-1 text-xs">
                <Paperclip className="h-3 w-3" />
                {attachmentCount}
              </span>
            )}
          </div>
        </div>
      </div>
    )
  }
)
TaskCard.displayName = 'TaskCard'

// Compact task card for lists
export type TaskCardCompactProps = Omit<TaskCardProps, 'description' | 'tags' | 'progress'>

const TaskCardCompact = React.forwardRef<HTMLDivElement, TaskCardCompactProps>(
  (
    {
      className,
      title,
      status,
      priority,
      assignees,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center gap-3 p-2 rounded border border-border-subtle bg-nova-card hover:border-border-hover transition-colors cursor-pointer',
          className
        )}
        {...props}
      >
        {status && <StatusBadge status={status} size="sm" />}
        <span className="flex-1 text-sm text-text-primary truncate">{title}</span>
        {priority && <PriorityBadge priority={priority} size="sm" />}
        {assignees && assignees.length > 0 && (
          <AvatarGroup max={2} size="xs">
            {assignees.map((a) => (
              <Avatar key={a.id} src={a.avatarSrc} alt={a.name} fallback={a.name.slice(0, 2)} />
            ))}
          </AvatarGroup>
        )}
      </div>
    )
  }
)
TaskCardCompact.displayName = 'TaskCardCompact'

export { TaskCard, TaskCardCompact, taskCardVariants }
