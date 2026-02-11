import { useState } from 'react'
import { cn } from '@/utils/cn'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Skeleton, SkeletonAgent, SkeletonMetricCard } from '@/components/atoms/Skeleton'
import { MetricCard } from '@/components/molecules/MetricCard'
import { Clock, Zap, AlertCircle, Loader2, Sparkles, CheckCircle2, Activity } from 'lucide-react'

export interface Agent {
  id: string
  name: string
  role: string
  avatar?: string
  status: 'online' | 'idle' | 'busy' | 'offline'
  statusText?: string
  currentTask?: string // current task description for tooltip
  activity?: number[] // sparkline data
  lastSeen?: number // timestamp of last heartbeat
  uptime?: number // uptime in seconds
  isHealthy?: boolean // health status from heartbeat
  hasActiveStream?: boolean // currently processing
  // Claude-flow integration fields
  claudeFlowId?: string | null // linked claude-flow agent ID
  isExecuting?: boolean // currently executing a spec
  currentSpec?: string // spec being executed
  executionProgress?: { // checklist progress
    completed: number
    total: number
  }
  runId?: string | null // current execution run ID
}

export interface ClaudeFlowMetrics {
  connected: boolean
  lastHeartbeat?: number
  activeRuns: number
  completedToday: number
  averageExecutionTime?: number // in seconds
  successRate?: number // percentage
}

export interface TelemetryPanelProps {
  activeAgents?: number
  totalAgents?: number
  costPerHour?: string
  costWarning?: boolean
  agents?: Agent[]
  pendingTasks?: number
  taskProgress?: number
  estimatedCompletion?: string
  highPriorityTasks?: number
  systemIntegrity?: number
  onAgentClick?: (agent: Agent) => void
  onTaskQueueClick?: () => void
  isLoading?: boolean
  error?: Error | null
  onRetry?: () => void
  className?: string
  // Claude-flow integration
  claudeFlowMetrics?: ClaudeFlowMetrics
  specsInProgress?: number
  specsCompletedToday?: number
  onClaudeFlowClick?: () => void
}

const StatusDot = ({ status, hasActiveStream }: { status: Agent['status'], hasActiveStream?: boolean }) => {
  const colors = {
    online: 'bg-accent-success shadow-[0_0_5px_rgba(34,197,94,0.8)] animate-pulse',
    idle: 'bg-accent-success',
    busy: 'bg-accent-warning',
    offline: 'bg-text-muted/60 border border-text-muted/40',
  }
  return (
    <div className="relative">
      <div className={cn('size-2 rounded-full', colors[status])} />
      {hasActiveStream && (
        <div className="absolute -top-1 -right-1 size-2 rounded-full bg-accent-primary animate-ping" />
      )}
    </div>
  )
}

// Format relative time for last seen
function formatLastSeen(timestamp?: number): string {
  if (!timestamp) return 'Never'
  const diff = Date.now() - timestamp
  const seconds = Math.floor(diff / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

// Format uptime duration
function formatUptime(seconds?: number): string {
  if (!seconds) return 'Unknown'
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ${minutes % 60}m`
  const days = Math.floor(hours / 24)
  return `${days}d ${hours % 24}h`
}

// Agent Tooltip Component
const AgentTooltip = ({
  agent,
  visible
}: {
  agent: Agent
  visible: boolean
}) => {
  if (!visible) return null

  return (
    <div className="absolute left-full top-0 ml-2 z-50 pointer-events-none">
      <div className="bg-[#1a1d24] border border-border-subtle rounded-lg p-3 shadow-xl min-w-[200px] animate-in fade-in slide-in-from-left-2 duration-150">
        {/* Agent name + role header */}
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border-subtle">
          <Avatar src={agent.avatar} alt={agent.name} size="sm" />
          <div>
            <p className="text-sm font-semibold text-white">{agent.name}</p>
            <p className="text-[10px] text-text-muted">{agent.role}</p>
          </div>
        </div>

        {/* Current Task */}
        <div className="flex items-start gap-2 mb-2">
          <Zap className="h-3.5 w-3.5 text-accent-primary mt-0.5 shrink-0" />
          <div>
            <p className="text-[10px] text-text-muted uppercase tracking-wider mb-0.5">Current Task</p>
            <p className="text-xs text-white">
              {agent.currentTask || agent.statusText || 'No active task'}
            </p>
          </div>
        </div>

        {/* Uptime */}
        <div className="flex items-start gap-2">
          <Clock className="h-3.5 w-3.5 text-accent-cyan mt-0.5 shrink-0" />
          <div>
            <p className="text-[10px] text-text-muted uppercase tracking-wider mb-0.5">Uptime</p>
            <p className="text-xs text-white font-mono">
              {formatUptime(agent.uptime)}
            </p>
          </div>
        </div>

        {/* Health indicator */}
        {agent.isHealthy !== undefined && (
          <div className="mt-2 pt-2 border-t border-border-subtle flex items-center gap-2">
            <span className={cn(
              'size-2 rounded-full',
              agent.isHealthy ? 'bg-accent-success' : 'bg-accent-danger'
            )} />
            <span className="text-[10px] text-text-muted">
              {agent.isHealthy ? 'Healthy' : 'Unhealthy'}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

const Sparkline = ({ data, status }: { data?: number[]; status: Agent['status'] }) => {
  const defaultData = [20, 20, 20, 20, 20]
  const values = data || defaultData
  const colors = {
    online: 'bg-accent-success',
    idle: 'bg-text-muted/40',
    busy: 'bg-accent-warning',
    offline: 'bg-text-muted/30',
  }

  return (
    <div className={cn('w-12 h-6 flex items-end gap-0.5', status === 'offline' && 'opacity-30 grayscale')}>
      {values.map((value, i) => (
        <div
          key={i}
          className={cn('w-1 rounded-t', colors[status])}
          style={{ height: `${value}%` }}
        />
      ))}
    </div>
  )
}

// Loading skeleton for the entire panel
const TelemetryPanelSkeleton = () => (
  <aside className="w-80 bg-[#111620] border-l border-border-subtle flex flex-col shrink-0 overflow-hidden">
    <div className="p-4 border-b border-border-subtle">
      <Skeleton width={100} height={12} className="mb-4" />
      <div className="grid grid-cols-2 gap-3">
        <SkeletonMetricCard />
        <SkeletonMetricCard />
      </div>
    </div>
    <div className="flex-1 overflow-y-auto p-4">
      <Skeleton width={100} height={12} className="mb-3" />
      <div className="space-y-3">
        <SkeletonAgent />
        <SkeletonAgent />
        <SkeletonAgent />
        <SkeletonAgent />
      </div>
    </div>
  </aside>
)

// Error state for the panel
const TelemetryPanelError = ({ error, onRetry }: { error: Error; onRetry?: () => void }) => (
  <aside className="w-80 bg-[#111620] border-l border-border-subtle flex flex-col shrink-0 overflow-hidden">
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
      <div className="size-12 rounded-full bg-accent-danger/20 flex items-center justify-center mb-3">
        <AlertCircle className="h-6 w-6 text-accent-danger" />
      </div>
      <p className="text-sm font-medium text-white mb-1">Failed to load telemetry</p>
      <p className="text-xs text-text-muted mb-4">{error.message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 text-xs font-medium bg-accent-primary hover:bg-accent-primary/80 text-white rounded-lg transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  </aside>
)

export const TelemetryPanel = ({
  activeAgents = 0,
  totalAgents = 0,
  costPerHour = '$0.00',
  costWarning = false,
  agents = [],
  pendingTasks = 0,
  taskProgress = 0,
  estimatedCompletion = '0m',
  highPriorityTasks = 0,
  systemIntegrity = 100,
  onAgentClick,
  onTaskQueueClick,
  isLoading = false,
  error = null,
  onRetry,
  className,
  claudeFlowMetrics,
  specsInProgress = 0,
  specsCompletedToday = 0,
  onClaudeFlowClick,
}: TelemetryPanelProps) => {
  const [hoveredAgentId, setHoveredAgentId] = useState<string | null>(null)

  // Show loading state
  if (isLoading) {
    return <TelemetryPanelSkeleton />
  }

  // Show error state
  if (error) {
    return <TelemetryPanelError error={error} onRetry={onRetry} />
  }

  return (
    <aside
      className={cn(
        'w-80 bg-[#111620] border-l border-border-subtle flex flex-col shrink-0 overflow-hidden',
        className
      )}
    >
      {/* Top Metrics Header */}
      <div className="p-4 border-b border-border-subtle">
        <h2 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-4">
          Live Telemetry
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <MetricCard
            label="Active Agents"
            value={activeAgents}
            unit={`/ ${totalAgents}`}
            trend={activeAgents > 0 ? 'up' : 'neutral'}
            trendValue={activeAgents > 0 ? `+${activeAgents} Online` : undefined}
          />
          <MetricCard
            label="Total Cost"
            value={costPerHour}
            unit="/hr"
            trend={costWarning ? 'down' : 'neutral'}
            trendValue={costWarning ? 'Limit nearing' : undefined}
            variant={costWarning ? 'glow' : 'default'}
          />
        </div>
      </div>

      {/* Agent Roster */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">
            Swarm Roster
          </h3>
          <Badge variant="ghost" size="sm">Status</Badge>
        </div>

        <div className="space-y-3">
          {agents.map((agent) => (
            <div
              key={agent.id}
              onClick={() => onAgentClick?.(agent)}
              onMouseEnter={() => setHoveredAgentId(agent.id)}
              onMouseLeave={() => setHoveredAgentId(null)}
              className={cn(
                'relative flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer group',
                agent.status === 'offline'
                  ? 'bg-transparent opacity-50 hover:opacity-100'
                  : 'bg-white/[0.03] hover:bg-white/[0.06] border border-transparent hover:border-border-subtle'
              )}
            >
              <div className={cn('relative', agent.status === 'offline' && 'grayscale')}>
                <Avatar src={agent.avatar} alt={agent.name} size="md" />
                <div className="absolute -bottom-0.5 -right-0.5 size-3 bg-[#111620] rounded-full flex items-center justify-center">
                  <StatusDot status={agent.status} hasActiveStream={agent.hasActiveStream} />
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className={cn(
                    'text-sm font-medium truncate transition-colors',
                    agent.status === 'offline'
                      ? 'text-text-muted group-hover:text-text-primary'
                      : 'text-white group-hover:text-accent-primary'
                  )}>
                    {agent.name}
                  </h4>
                  {agent.isHealthy && (
                    <span className="size-1.5 rounded-full bg-accent-success" title="Healthy" />
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <p className={cn(
                    'text-[11px] truncate',
                    agent.status === 'online' && 'text-accent-cyan',
                    agent.status === 'busy' && 'text-accent-warning',
                    agent.status === 'idle' && 'text-text-muted',
                    agent.status === 'offline' && 'text-text-muted/60'
                  )}>
                    {agent.statusText || agent.status.charAt(0).toUpperCase() + agent.status.slice(1)}
                  </p>
                  {agent.lastSeen && (
                    <span className="text-[10px] text-text-muted/50 font-mono">
                      {formatLastSeen(agent.lastSeen)}
                    </span>
                  )}
                </div>
              </div>

              <Sparkline data={agent.activity} status={agent.status} />

              {/* Hover tooltip */}
              <AgentTooltip agent={agent} visible={hoveredAgentId === agent.id} />
            </div>
          ))}
        </div>

        {/* Task Queue Mini Widget */}
        <div className="mt-8 mb-3">
          <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3">
            Task Queue
          </h3>
          <div
            onClick={onTaskQueueClick}
            className="p-3 bg-nova-secondary rounded-lg border border-border-subtle cursor-pointer hover:border-accent-primary/30 hover:bg-nova-secondary/80 transition-all group"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-text-primary group-hover:text-white transition-colors">Pending Operations</span>
              <span className="text-xs font-bold text-white font-mono">{pendingTasks}</span>
            </div>
            <div className="w-full bg-nova-bg rounded-full h-1.5 mb-2 overflow-hidden">
              <div
                className="bg-accent-primary h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${taskProgress}%` }}
              />
            </div>
            <div className="text-[10px] text-text-muted/60 flex justify-between">
              <span>Est. completion: {estimatedCompletion}</span>
              <span>High Priority: {highPriorityTasks}</span>
            </div>
          </div>
        </div>

        {/* Claude-Flow / OpenSpec Integration Widget */}
        {claudeFlowMetrics && (
          <div className="mt-4 mb-3">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3 flex items-center gap-2">
              <Sparkles className="h-3 w-3 text-accent-cyan" />
              OpenSpec Engine
            </h3>
            <div
              onClick={onClaudeFlowClick}
              className={cn(
                'p-3 rounded-lg border cursor-pointer transition-all group',
                claudeFlowMetrics.connected
                  ? 'bg-accent-cyan/5 border-accent-cyan/30 hover:border-accent-cyan/50'
                  : 'bg-nova-secondary border-border-subtle hover:border-accent-primary/30'
              )}
            >
              {/* Connection Status */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {claudeFlowMetrics.connected ? (
                    <>
                      <span className="size-2 rounded-full bg-accent-success animate-pulse" />
                      <span className="text-xs text-accent-success font-medium">Connected</span>
                    </>
                  ) : (
                    <>
                      <span className="size-2 rounded-full bg-text-muted" />
                      <span className="text-xs text-text-muted">Disconnected</span>
                    </>
                  )}
                </div>
                {claudeFlowMetrics.lastHeartbeat && (
                  <span className="text-[10px] text-text-muted/50 font-mono">
                    {formatLastSeen(claudeFlowMetrics.lastHeartbeat)}
                  </span>
                )}
              </div>

              {/* Active Executions */}
              {claudeFlowMetrics.activeRuns > 0 && (
                <div className="flex items-center gap-2 mb-2 p-2 bg-accent-cyan/10 rounded">
                  <Loader2 className="h-3.5 w-3.5 text-accent-cyan animate-spin" />
                  <span className="text-xs text-accent-cyan font-medium">
                    {claudeFlowMetrics.activeRuns} spec{claudeFlowMetrics.activeRuns !== 1 ? 's' : ''} executing
                  </span>
                </div>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-2">
                <div className="text-center p-2 bg-nova-bg/50 rounded">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Activity className="h-3 w-3 text-text-muted" />
                    <span className="text-lg font-bold text-white">{specsInProgress}</span>
                  </div>
                  <span className="text-[10px] text-text-muted">In Progress</span>
                </div>
                <div className="text-center p-2 bg-nova-bg/50 rounded">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <CheckCircle2 className="h-3 w-3 text-accent-success" />
                    <span className="text-lg font-bold text-white">{specsCompletedToday}</span>
                  </div>
                  <span className="text-[10px] text-text-muted">Today</span>
                </div>
              </div>

              {/* Success Rate */}
              {claudeFlowMetrics.successRate !== undefined && (
                <div className="mt-2 pt-2 border-t border-border-subtle/50">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-text-muted">Success Rate</span>
                    <span className={cn(
                      'font-medium',
                      claudeFlowMetrics.successRate >= 90 ? 'text-accent-success' :
                      claudeFlowMetrics.successRate >= 70 ? 'text-accent-warning' : 'text-accent-danger'
                    )}>
                      {claudeFlowMetrics.successRate}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* System Health Footer */}
      <div className="p-4 border-t border-border-subtle bg-[#0b0e14]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-text-muted">System Integrity</span>
          <span className={cn(
            'text-xs font-bold',
            systemIntegrity >= 80 ? 'text-accent-success' :
            systemIntegrity >= 50 ? 'text-accent-warning' : 'text-accent-danger'
          )}>
            {systemIntegrity}%
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1 h-1">
          {[100, 80, 60, 40].map((threshold, i) => (
            <div
              key={i}
              className={cn(
                'rounded-sm',
                systemIntegrity >= threshold ? 'bg-accent-success' : 'bg-text-muted/20'
              )}
              style={{ opacity: systemIntegrity >= threshold ? 1 - i * 0.2 : 0.2 }}
            />
          ))}
        </div>
      </div>
    </aside>
  )
}
