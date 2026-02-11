import * as React from 'react'
import { cn } from '@/utils/cn'
import { Badge } from '@/components/atoms/Badge'
import { Avatar } from '@/components/atoms/Avatar'
import { CheckCircle2, Circle, Clock, Loader2, AlertCircle } from 'lucide-react'

export interface ChecklistItem {
  id: string
  task: string
  completed: boolean
  completedAt?: number
  agentId?: string
  agentName?: string
  agentAvatar?: string
  status?: 'pending' | 'in_progress' | 'completed' | 'blocked'
}

export interface SpecChecklistProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Checklist items */
  items: ChecklistItem[]
  /** Show agent attribution */
  showAgent?: boolean
  /** Show timestamps */
  showTimestamp?: boolean
  /** Current item being worked on (index) */
  currentIndex?: number
  /** Max items to show (for preview mode) */
  maxItems?: number
  /** On item click callback */
  onItemClick?: (item: ChecklistItem) => void
}

const SpecChecklist = React.forwardRef<HTMLDivElement, SpecChecklistProps>(
  (
    {
      className,
      items,
      showAgent = false,
      showTimestamp = false,
      currentIndex,
      maxItems,
      onItemClick,
      ...props
    },
    ref
  ) => {
    const completedCount = items.filter((i) => i.completed).length
    const totalCount = items.length
    const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

    const displayItems = maxItems ? items.slice(0, maxItems) : items
    const hasMore = maxItems && items.length > maxItems

    const getItemIcon = (item: ChecklistItem, index: number) => {
      if (item.completed) {
        return <CheckCircle2 className="h-5 w-5 text-accent-green" />
      }
      if (item.status === 'blocked') {
        return <AlertCircle className="h-5 w-5 text-status-error" />
      }
      if (item.status === 'in_progress' || index === currentIndex) {
        return <Loader2 className="h-5 w-5 text-accent-cyan animate-spin" />
      }
      return <Circle className="h-5 w-5 text-text-muted" />
    }

    const formatTime = (timestamp: number) => {
      const date = new Date(timestamp)
      const now = new Date()
      const diff = now.getTime() - date.getTime()

      if (diff < 60000) return 'Just now'
      if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
      if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
      return date.toLocaleDateString()
    }

    return (
      <div ref={ref} className={cn('', className)} {...props}>
        {/* Progress Header */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-text-primary">
              Progress: {completedCount}/{totalCount}
            </span>
            <Badge variant={progress === 100 ? 'success' : 'info'} size="sm">
              {progress}%
            </Badge>
          </div>
          <div className="h-2 bg-nova-bg rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full transition-all duration-500',
                progress === 100 ? 'bg-accent-green' : 'bg-accent-cyan'
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Checklist Items */}
        <div className="space-y-1">
          {displayItems.map((item, index) => {
            const isCurrent = index === currentIndex || item.status === 'in_progress'

            return (
              <div
                key={item.id}
                onClick={() => onItemClick?.(item)}
                className={cn(
                  'flex items-start gap-3 p-2 rounded-lg transition-colors',
                  isCurrent && 'bg-accent-cyan/10 border border-accent-cyan/30',
                  !isCurrent && 'hover:bg-nova-hover',
                  onItemClick && 'cursor-pointer'
                )}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {getItemIcon(item, index)}
                </div>

                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      'text-sm',
                      item.completed
                        ? 'text-text-muted line-through'
                        : isCurrent
                        ? 'text-text-primary font-medium'
                        : 'text-text-secondary'
                    )}
                  >
                    {item.task}
                  </p>

                  {/* Agent & Timestamp */}
                  {(showAgent || showTimestamp) && item.completed && (
                    <div className="flex items-center gap-2 mt-1">
                      {showAgent && item.agentName && (
                        <div className="flex items-center gap-1">
                          <Avatar
                            src={item.agentAvatar}
                            alt={item.agentName}
                            fallback={item.agentName.slice(0, 2)}
                            size="xs"
                          />
                          <span className="text-xs text-text-muted">{item.agentName}</span>
                        </div>
                      )}
                      {showTimestamp && item.completedAt && (
                        <span className="flex items-center gap-1 text-xs text-text-muted">
                          <Clock className="h-3 w-3" />
                          {formatTime(item.completedAt)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          })}

          {hasMore && (
            <p className="text-xs text-text-muted text-center py-2">
              +{items.length - maxItems!} more items
            </p>
          )}
        </div>
      </div>
    )
  }
)
SpecChecklist.displayName = 'SpecChecklist'

// Mini progress indicator
export interface SpecChecklistMiniProps {
  completed: number
  total: number
  className?: string
}

const SpecChecklistMini: React.FC<SpecChecklistMiniProps> = ({
  completed,
  total,
  className,
}) => {
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="w-16 h-1.5 bg-nova-bg rounded-full overflow-hidden">
        <div
          className={cn(
            'h-full transition-all',
            progress === 100 ? 'bg-accent-green' : 'bg-accent-cyan'
          )}
          style={{ width: `${progress}%` }}
        />
      </div>
      <span className="text-xs text-text-muted">
        {completed}/{total}
      </span>
    </div>
  )
}

export { SpecChecklist, SpecChecklistMini }
