import { cn } from '@/utils/cn'
import { TrendingUp, AlertTriangle } from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { MetricCard } from '@/components/molecules/MetricCard'

export interface Agent {
  id: string
  name: string
  role: string
  avatar?: string
  status: 'online' | 'idle' | 'busy' | 'offline'
  statusText?: string
  activity?: number[] // sparkline data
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
  className?: string
}

const StatusDot = ({ status }: { status: Agent['status'] }) => {
  const colors = {
    online: 'bg-accent-success shadow-[0_0_5px_rgba(34,197,94,0.8)] animate-pulse',
    idle: 'bg-accent-success',
    busy: 'bg-accent-warning',
    offline: 'bg-text-muted/60 border border-text-muted/40',
  }
  return <div className={cn('size-2 rounded-full', colors[status])} />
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
  className,
}: TelemetryPanelProps) => {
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
            suffix={`/ ${totalAgents}`}
            trend={activeAgents > 0 ? `+${activeAgents} Online` : undefined}
            trendDirection="up"
          />
          <MetricCard
            label="Total Cost"
            value={costPerHour}
            suffix="/hr"
            trend={costWarning ? 'Limit nearing' : undefined}
            trendDirection={costWarning ? 'down' : undefined}
            variant={costWarning ? 'warning' : 'default'}
          />
        </div>
      </div>

      {/* Agent Roster */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">
            Swarm Roster
          </h3>
          <Badge variant="secondary" size="sm">Status</Badge>
        </div>

        <div className="space-y-3">
          {agents.map((agent) => (
            <div
              key={agent.id}
              onClick={() => onAgentClick?.(agent)}
              className={cn(
                'flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer group',
                agent.status === 'offline'
                  ? 'bg-transparent opacity-50 hover:opacity-100'
                  : 'bg-white/[0.03] hover:bg-white/[0.06] border border-transparent hover:border-border-subtle'
              )}
            >
              <div className={cn('relative', agent.status === 'offline' && 'grayscale')}>
                <Avatar src={agent.avatar} alt={agent.name} size="md" />
                <div className="absolute -bottom-0.5 -right-0.5 size-3 bg-[#111620] rounded-full flex items-center justify-center">
                  <StatusDot status={agent.status} />
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <h4 className={cn(
                  'text-sm font-medium truncate transition-colors',
                  agent.status === 'offline'
                    ? 'text-text-muted group-hover:text-text-primary'
                    : 'text-white group-hover:text-accent-primary'
                )}>
                  {agent.name}
                </h4>
                <p className={cn(
                  'text-[11px] truncate',
                  agent.status === 'online' && 'text-accent-cyan',
                  agent.status === 'busy' && 'text-accent-warning',
                  agent.status === 'idle' && 'text-text-muted',
                  agent.status === 'offline' && 'text-text-muted/60'
                )}>
                  {agent.statusText || agent.status.charAt(0).toUpperCase() + agent.status.slice(1)}
                </p>
              </div>

              <Sparkline data={agent.activity} status={agent.status} />
            </div>
          ))}
        </div>

        {/* Task Queue Mini Widget */}
        <div className="mt-8 mb-3">
          <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-3">
            Task Queue
          </h3>
          <div className="p-3 bg-nova-secondary rounded-lg border border-border-subtle">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-text-primary">Pending Operations</span>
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
