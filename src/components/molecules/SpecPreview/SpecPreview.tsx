import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import {
  FileText,
  CheckSquare,
  Clock,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Sparkles,
} from 'lucide-react'

const specPreviewVariants = cva(
  'rounded-lg border transition-all duration-200',
  {
    variants: {
      variant: {
        default: 'bg-nova-card border-border-subtle',
        expanded: 'bg-nova-card border-accent-primary shadow-glow',
        compact: 'bg-nova-card border-border-subtle',
      },
      status: {
        draft: 'border-l-4 border-l-yellow-500',
        approved: 'border-l-4 border-l-green-500',
        in_progress: 'border-l-4 border-l-cyan-500',
        completed: 'border-l-4 border-l-emerald-500',
        rejected: 'border-l-4 border-l-red-500',
        archived: 'border-l-4 border-l-gray-500',
      },
    },
    defaultVariants: {
      variant: 'default',
      status: 'draft',
    },
  }
)

export type SpecStatus = 'draft' | 'approved' | 'in_progress' | 'completed' | 'rejected' | 'archived'

export interface SpecRequirement {
  id: string
  description: string
  priority: 'must' | 'should' | 'could'
  status: 'pending' | 'implemented' | 'verified'
}

export interface SpecChecklistItem {
  id: string
  task: string
  completed: boolean
  completedAt?: number
  agentId?: string
}

export interface SpecPreviewProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof specPreviewVariants> {
  /** Spec change ID */
  changeId: string
  /** Spec title (from proposal) */
  title: string
  /** Spec status */
  status: SpecStatus
  /** Brief summary of the proposal */
  summary?: string
  /** Requirements list */
  requirements?: SpecRequirement[]
  /** Implementation checklist */
  checklist?: SpecChecklistItem[]
  /** Creation timestamp */
  createdAt?: number
  /** Show expanded view */
  expanded?: boolean
  /** Toggle expanded callback */
  onToggleExpand?: () => void
  /** Approve callback (for draft status) */
  onApprove?: () => void
  /** Reject callback (for draft status) */
  onReject?: () => void
  /** View full spec callback */
  onViewFull?: () => void
}

const statusLabels: Record<SpecStatus, string> = {
  draft: 'Draft',
  approved: 'Approved',
  in_progress: 'In Progress',
  completed: 'Completed',
  rejected: 'Rejected',
  archived: 'Archived',
}

const statusVariants: Record<SpecStatus, 'warning' | 'success' | 'info' | 'danger' | 'default'> = {
  draft: 'warning',
  approved: 'success',
  in_progress: 'info',
  completed: 'success',
  rejected: 'danger',
  archived: 'default',
}

const SpecPreview = React.forwardRef<HTMLDivElement, SpecPreviewProps>(
  (
    {
      className,
      variant,
      changeId,
      title,
      status,
      summary,
      requirements = [],
      checklist = [],
      createdAt,
      expanded = false,
      onToggleExpand,
      onApprove,
      onReject,
      onViewFull,
      ...props
    },
    ref
  ) => {
    const completedItems = checklist.filter((item) => item.completed).length
    const totalItems = checklist.length
    const progress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0

    const mustRequirements = requirements.filter((r) => r.priority === 'must').length
    const implementedMust = requirements.filter(
      (r) => r.priority === 'must' && r.status !== 'pending'
    ).length

    return (
      <div
        ref={ref}
        className={cn(specPreviewVariants({ variant: expanded ? 'expanded' : variant, status, className }))}
        {...props}
      >
        {/* Header */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="p-2 rounded-lg bg-nova-bg">
                <Sparkles className="h-5 w-5 text-accent-cyan" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-text-muted font-mono">{changeId}</span>
                  <Badge variant={statusVariants[status]} size="sm">
                    {statusLabels[status]}
                  </Badge>
                </div>
                <h4 className="font-medium text-text-primary truncate">{title}</h4>
                {summary && !expanded && (
                  <p className="text-xs text-text-muted mt-1 line-clamp-2">{summary}</p>
                )}
              </div>
            </div>

            {onToggleExpand && (
              <button
                onClick={onToggleExpand}
                className="p-1 rounded hover:bg-nova-hover transition-colors text-text-muted"
              >
                {expanded ? (
                  <ChevronUp className="h-5 w-5" />
                ) : (
                  <ChevronDown className="h-5 w-5" />
                )}
              </button>
            )}
          </div>

          {/* Quick Stats */}
          <div className="flex items-center gap-4 mt-3 text-xs text-text-muted">
            {checklist.length > 0 && (
              <span className="flex items-center gap-1">
                <CheckSquare className="h-3.5 w-3.5" />
                {completedItems}/{totalItems} tasks
              </span>
            )}
            {requirements.length > 0 && (
              <span className="flex items-center gap-1">
                <FileText className="h-3.5 w-3.5" />
                {implementedMust}/{mustRequirements} must-have
              </span>
            )}
            {createdAt && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {new Date(createdAt).toLocaleDateString()}
              </span>
            )}
          </div>

          {/* Progress bar for in_progress specs */}
          {status === 'in_progress' && totalItems > 0 && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-text-muted mb-1">
                <span>Execution Progress</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 bg-nova-bg rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent-cyan transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Expanded Content */}
        {expanded && (
          <div className="border-t border-border-subtle">
            {/* Summary */}
            {summary && (
              <div className="p-4 border-b border-border-subtle">
                <h5 className="text-xs font-medium text-text-muted uppercase mb-2">Summary</h5>
                <p className="text-sm text-text-secondary">{summary}</p>
              </div>
            )}

            {/* Requirements */}
            {requirements.length > 0 && (
              <div className="p-4 border-b border-border-subtle">
                <h5 className="text-xs font-medium text-text-muted uppercase mb-2">
                  Requirements ({requirements.length})
                </h5>
                <div className="space-y-2">
                  {requirements.slice(0, 5).map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center gap-2 text-sm"
                    >
                      <Badge
                        variant={
                          req.priority === 'must'
                            ? 'danger'
                            : req.priority === 'should'
                            ? 'warning'
                            : 'default'
                        }
                        size="sm"
                      >
                        {req.priority}
                      </Badge>
                      <span
                        className={cn(
                          'flex-1',
                          req.status !== 'pending' && 'text-text-muted line-through'
                        )}
                      >
                        {req.description}
                      </span>
                      {req.status !== 'pending' && (
                        <CheckSquare className="h-4 w-4 text-accent-green" />
                      )}
                    </div>
                  ))}
                  {requirements.length > 5 && (
                    <p className="text-xs text-text-muted">
                      +{requirements.length - 5} more requirements
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Checklist Preview */}
            {checklist.length > 0 && (
              <div className="p-4 border-b border-border-subtle">
                <h5 className="text-xs font-medium text-text-muted uppercase mb-2">
                  Implementation Checklist ({completedItems}/{totalItems})
                </h5>
                <div className="space-y-1.5">
                  {checklist.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 text-sm"
                    >
                      <div
                        className={cn(
                          'w-4 h-4 rounded border flex items-center justify-center',
                          item.completed
                            ? 'bg-accent-green border-accent-green'
                            : 'border-border-subtle'
                        )}
                      >
                        {item.completed && (
                          <svg
                            className="w-3 h-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <span
                        className={cn(
                          'flex-1',
                          item.completed && 'text-text-muted line-through'
                        )}
                      >
                        {item.task}
                      </span>
                    </div>
                  ))}
                  {checklist.length > 5 && (
                    <p className="text-xs text-text-muted">
                      +{checklist.length - 5} more items
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="p-4 flex items-center gap-2">
              {status === 'draft' && (
                <>
                  {onApprove && (
                    <Button variant="primary" size="sm" onClick={onApprove}>
                      Approve & Delegate
                    </Button>
                  )}
                  {onReject && (
                    <Button variant="secondary" size="sm" onClick={onReject}>
                      Request Changes
                    </Button>
                  )}
                </>
              )}
              {onViewFull && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onViewFull}
                  className="ml-auto"
                >
                  <ExternalLink className="h-4 w-4 mr-1" />
                  View Full Spec
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }
)
SpecPreview.displayName = 'SpecPreview'

// Compact version for lists
export interface SpecPreviewCompactProps {
  changeId: string
  title: string
  status: SpecStatus
  progress?: number
  onClick?: () => void
  className?: string
}

const SpecPreviewCompact = React.forwardRef<HTMLDivElement, SpecPreviewCompactProps>(
  ({ className, changeId, title, status, progress, onClick, ...props }, ref) => {
    return (
      <div
        ref={ref}
        onClick={onClick}
        className={cn(
          'flex items-center gap-3 p-2 rounded border border-border-subtle bg-nova-card hover:border-border-hover transition-colors cursor-pointer',
          className
        )}
        {...props}
      >
        <Sparkles className="h-4 w-4 text-accent-cyan flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-muted font-mono">{changeId}</span>
            <Badge variant={statusVariants[status]} size="sm">
              {statusLabels[status]}
            </Badge>
          </div>
          <p className="text-sm text-text-primary truncate">{title}</p>
        </div>
        {progress !== undefined && status === 'in_progress' && (
          <div className="w-16 h-1.5 bg-nova-bg rounded-full overflow-hidden">
            <div
              className="h-full bg-accent-cyan"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    )
  }
)
SpecPreviewCompact.displayName = 'SpecPreviewCompact'

export { SpecPreview, SpecPreviewCompact, specPreviewVariants }
