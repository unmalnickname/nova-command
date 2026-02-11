import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Loader2, Zap } from 'lucide-react'

const agentBadgeVariants = cva(
  'inline-flex items-center gap-2 rounded-lg transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        card: 'bg-nova-card p-2 border border-border-subtle',
        interactive: 'bg-transparent hover:bg-nova-hover p-2 cursor-pointer',
      },
      size: {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
)

export interface AgentBadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof agentBadgeVariants> {
  /** Agent name */
  name: string
  /** Agent role or description */
  role?: string
  /** Avatar image URL */
  avatarSrc?: string
  /** Status indicator */
  status?: 'online' | 'offline' | 'busy' | 'idle' | 'processing'
  /** Role badge label */
  roleBadge?: string
  /** Show speaking animation */
  speaking?: boolean
  /** Avatar size */
  avatarSize?: 'xs' | 'sm' | 'md' | 'lg'
  /** Claude-flow agent ID (if linked) */
  claudeFlowId?: string | null
  /** Is currently executing a spec */
  isExecuting?: boolean
  /** Current run ID */
  runId?: string | null
  /** Current spec being executed */
  currentSpec?: string
  /** Execution progress */
  executionProgress?: {
    completed: number
    total: number
  }
}

const AgentBadge = React.forwardRef<HTMLDivElement, AgentBadgeProps>(
  (
    {
      className,
      variant,
      size,
      name,
      role,
      avatarSrc,
      status,
      roleBadge,
      speaking,
      avatarSize = 'md',
      claudeFlowId,
      isExecuting,
      // runId is destructured but not used - reserved for future use
      currentSpec,
      executionProgress,
      ...props
    },
    ref
  ) => {
    const effectiveStatus = isExecuting ? 'processing' : status
    const effectiveSpeaking = isExecuting || speaking

    return (
      <div
        ref={ref}
        className={cn(agentBadgeVariants({ variant, size, className }))}
        {...props}
      >
        <Avatar
          src={avatarSrc}
          alt={name}
          fallback={name.slice(0, 2).toUpperCase()}
          status={effectiveStatus}
          speaking={effectiveSpeaking}
          size={avatarSize}
        />
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-text-primary truncate">{name}</span>
            {roleBadge && (
              <Badge variant="primary" size="sm">
                {roleBadge}
              </Badge>
            )}
            {isExecuting && (
              <Badge variant="info" size="sm" className="animate-pulse">
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                Executing
              </Badge>
            )}
            {claudeFlowId && !isExecuting && (
              <Zap className="h-3 w-3 text-accent-cyan" aria-label="Claude-Flow linked" />
            )}
          </div>
          {isExecuting && currentSpec ? (
            <div className="flex items-center gap-2">
              <span className="text-text-muted text-xs truncate">{currentSpec}</span>
              {executionProgress && (
                <span className="text-xs text-accent-cyan">
                  {executionProgress.completed}/{executionProgress.total}
                </span>
              )}
            </div>
          ) : role && (
            <span className="text-text-muted text-xs truncate">{role}</span>
          )}
        </div>
      </div>
    )
  }
)
AgentBadge.displayName = 'AgentBadge'

// Compact version for lists
export type AgentBadgeCompactProps = Omit<AgentBadgeProps, 'variant' | 'role' | 'roleBadge'>

const AgentBadgeCompact = React.forwardRef<HTMLDivElement, AgentBadgeCompactProps>(
  ({ className, name, avatarSrc, status, speaking, avatarSize = 'sm', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('inline-flex items-center gap-2', className)}
        {...props}
      >
        <Avatar
          src={avatarSrc}
          alt={name}
          fallback={name.slice(0, 2).toUpperCase()}
          status={status}
          speaking={speaking}
          size={avatarSize}
        />
        <span className="font-medium text-text-primary text-sm truncate">{name}</span>
      </div>
    )
  }
)
AgentBadgeCompact.displayName = 'AgentBadgeCompact'

export { AgentBadge, AgentBadgeCompact, agentBadgeVariants }
