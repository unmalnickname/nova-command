import * as React from 'react'
import { cn } from '@/utils/cn'
import { Badge } from '@/components/atoms/Badge'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { SpecChecklistMini } from '@/components/molecules/SpecChecklist'
import {
  Terminal,
  Play,
  Pause,
  Square,
  ChevronDown,
  ChevronUp,
  Clock,
  Zap,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ExternalLink,
} from 'lucide-react'

export type StreamStatus = 'idle' | 'running' | 'paused' | 'completed' | 'error'

export interface StreamEvent {
  id: string
  timestamp: number
  type: 'info' | 'action' | 'result' | 'error' | 'progress'
  content: string
  metadata?: {
    file?: string
    line?: number
    checklistItemId?: string
  }
}

export interface AgentStreamProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Agent information */
  agent: {
    id: string
    name: string
    avatar: string
    status: 'online' | 'busy' | 'processing'
  }
  /** Claude-flow run ID */
  runId: string
  /** Spec being executed */
  spec?: {
    changeId: string
    title: string
    checklistCompleted: number
    checklistTotal: number
  }
  /** Stream status */
  status: StreamStatus
  /** Stream events */
  events: StreamEvent[]
  /** Started at timestamp */
  startedAt?: number
  /** Auto-scroll to bottom */
  autoScroll?: boolean
  /** Collapsed state */
  collapsed?: boolean
  /** On toggle collapse */
  onToggleCollapse?: () => void
  /** On pause/resume */
  onPauseResume?: () => void
  /** On stop */
  onStop?: () => void
  /** On view full stream */
  onViewFull?: () => void
}

const AgentStream = React.forwardRef<HTMLDivElement, AgentStreamProps>(
  (
    {
      className,
      agent,
      runId,
      spec,
      status,
      events,
      startedAt,
      autoScroll = true,
      collapsed = false,
      onToggleCollapse,
      onPauseResume,
      onStop,
      onViewFull,
      ...props
    },
    ref
  ) => {
    const streamRef = React.useRef<HTMLDivElement>(null)

    // Auto-scroll to bottom when new events arrive
    React.useEffect(() => {
      if (autoScroll && streamRef.current && !collapsed) {
        streamRef.current.scrollTop = streamRef.current.scrollHeight
      }
    }, [events, autoScroll, collapsed])

    const formatTime = (timestamp: number) => {
      const date = new Date(timestamp)
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    }

    const [now, setNow] = React.useState(() => Date.now())
    
    React.useEffect(() => {
      const interval = setInterval(() => setNow(Date.now()), 1000)
      return () => clearInterval(interval)
    }, [])

    const formatDuration = (start: number) => {
      const diff = now - start
      const seconds = Math.floor(diff / 1000)
      const minutes = Math.floor(seconds / 60)
      const hours = Math.floor(minutes / 60)

      if (hours > 0) return `${hours}h ${minutes % 60}m`
      if (minutes > 0) return `${minutes}m ${seconds % 60}s`
      return `${seconds}s`
    }

    const getStatusBadge = () => {
      switch (status) {
        case 'running':
          return (
            <Badge variant="info" size="sm" className="animate-pulse">
              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
              Running
            </Badge>
          )
        case 'paused':
          return (
            <Badge variant="warning" size="sm">
              <Pause className="h-3 w-3 mr-1" />
              Paused
            </Badge>
          )
        case 'completed':
          return (
            <Badge variant="success" size="sm">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Completed
            </Badge>
          )
        case 'error':
          return (
            <Badge variant="danger" size="sm">
              <AlertCircle className="h-3 w-3 mr-1" />
              Error
            </Badge>
          )
        default:
          return (
            <Badge variant="default" size="sm">
              Idle
            </Badge>
          )
      }
    }

    const getEventIcon = (type: StreamEvent['type']) => {
      switch (type) {
        case 'action':
          return <Zap className="h-3.5 w-3.5 text-accent-cyan" />
        case 'result':
          return <CheckCircle2 className="h-3.5 w-3.5 text-accent-green" />
        case 'error':
          return <AlertCircle className="h-3.5 w-3.5 text-status-error" />
        case 'progress':
          return <Loader2 className="h-3.5 w-3.5 text-accent-cyan animate-spin" />
        default:
          return <Terminal className="h-3.5 w-3.5 text-text-muted" />
      }
    }

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-lg border border-border-subtle bg-nova-card overflow-hidden',
          status === 'running' && 'border-accent-cyan/50',
          status === 'error' && 'border-status-error/50',
          className
        )}
        {...props}
      >
        {/* Header */}
        <div
          className={cn(
            'flex items-center justify-between p-3 border-b border-border-subtle',
            onToggleCollapse && 'cursor-pointer hover:bg-nova-hover'
          )}
          onClick={onToggleCollapse}
        >
          <div className="flex items-center gap-3">
            <Avatar
              src={agent.avatar}
              alt={agent.name}
              fallback={agent.name.slice(0, 2)}
              status={agent.status === 'processing' ? 'busy' : agent.status}
              size="sm"
              speaking={status === 'running'}
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-text-primary text-sm">{agent.name}</span>
                {getStatusBadge()}
              </div>
              {spec && (
                <p className="text-xs text-text-muted truncate max-w-[200px]">
                  {spec.title}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Progress */}
            {spec && status === 'running' && (
              <SpecChecklistMini
                completed={spec.checklistCompleted}
                total={spec.checklistTotal}
              />
            )}

            {/* Duration */}
            {startedAt && status !== 'idle' && (
              <span className="flex items-center gap-1 text-xs text-text-muted">
                <Clock className="h-3 w-3" />
                {formatDuration(startedAt)}
              </span>
            )}

            {/* Toggle collapse */}
            {onToggleCollapse && (
              collapsed ? (
                <ChevronDown className="h-4 w-4 text-text-muted" />
              ) : (
                <ChevronUp className="h-4 w-4 text-text-muted" />
              )
            )}
          </div>
        </div>

        {/* Stream Content */}
        {!collapsed && (
          <>
            <div
              ref={streamRef}
              className="h-64 overflow-y-auto p-3 font-mono text-xs bg-nova-bg"
            >
              {events.length === 0 && status === 'idle' && (
                <div className="flex flex-col items-center justify-center h-full text-text-muted">
                  <Terminal className="h-8 w-8 mb-2" />
                  <p>Waiting for agent to start...</p>
                </div>
              )}

              {events.map((event) => (
                <div
                  key={event.id}
                  className={cn(
                    'flex items-start gap-2 py-1',
                    event.type === 'error' && 'text-status-error'
                  )}
                >
                  <span className="text-text-muted w-16 flex-shrink-0">
                    {formatTime(event.timestamp)}
                  </span>
                  <span className="flex-shrink-0 mt-0.5">
                    {getEventIcon(event.type)}
                  </span>
                  <span
                    className={cn(
                      'flex-1',
                      event.type === 'error'
                        ? 'text-status-error'
                        : event.type === 'result'
                        ? 'text-accent-green'
                        : 'text-text-secondary'
                    )}
                  >
                    {event.content}
                    {event.metadata?.file && (
                      <span className="text-text-muted ml-2">
                        ({event.metadata.file}
                        {event.metadata.line && `:${event.metadata.line}`})
                      </span>
                    )}
                  </span>
                </div>
              ))}

              {status === 'running' && (
                <div className="flex items-center gap-2 py-1 text-accent-cyan">
                  <span className="text-text-muted w-16">
                    {formatTime(now)}
                  </span>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span className="animate-pulse">Processing...</span>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between p-2 border-t border-border-subtle bg-nova-card">
              <span className="text-xs text-text-muted font-mono">
                run:{runId.slice(0, 8)}
              </span>

              <div className="flex items-center gap-2">
                {onViewFull && (
                  <Button variant="ghost" size="sm" onClick={onViewFull}>
                    <ExternalLink className="h-3.5 w-3.5 mr-1" />
                    Full View
                  </Button>
                )}

                {status === 'running' && onPauseResume && (
                  <Button variant="secondary" size="sm" onClick={onPauseResume}>
                    <Pause className="h-3.5 w-3.5 mr-1" />
                    Pause
                  </Button>
                )}

                {status === 'paused' && onPauseResume && (
                  <Button variant="secondary" size="sm" onClick={onPauseResume}>
                    <Play className="h-3.5 w-3.5 mr-1" />
                    Resume
                  </Button>
                )}

                {(status === 'running' || status === 'paused') && onStop && (
                  <Button variant="danger" size="sm" onClick={onStop}>
                    <Square className="h-3.5 w-3.5 mr-1" />
                    Stop
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    )
  }
)
AgentStream.displayName = 'AgentStream'

// Compact stream indicator for lists
export interface AgentStreamCompactProps {
  agentName: string
  agentAvatar: string
  status: StreamStatus
  progress?: { completed: number; total: number }
  onClick?: () => void
  className?: string
}

const AgentStreamCompact: React.FC<AgentStreamCompactProps> = ({
  agentName,
  agentAvatar,
  status,
  progress,
  onClick,
  className,
}) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 p-2 rounded-lg border border-border-subtle bg-nova-card hover:border-border-hover transition-colors cursor-pointer',
        status === 'running' && 'border-accent-cyan/50',
        className
      )}
    >
      <Avatar
        src={agentAvatar}
        alt={agentName}
        fallback={agentName.slice(0, 2)}
        status={status === 'running' ? 'busy' : 'online'}
        size="sm"
        speaking={status === 'running'}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-text-primary truncate">
            {agentName}
          </span>
          {status === 'running' && (
            <Loader2 className="h-3 w-3 text-accent-cyan animate-spin" />
          )}
        </div>
        {progress && (
          <div className="flex items-center gap-2 mt-0.5">
            <div className="w-16 h-1 bg-nova-bg rounded-full overflow-hidden">
              <div
                className="h-full bg-accent-cyan"
                style={{
                  width: `${(progress.completed / progress.total) * 100}%`,
                }}
              />
            </div>
            <span className="text-xs text-text-muted">
              {progress.completed}/{progress.total}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

export { AgentStream, AgentStreamCompact }
