/**
 * SystemStatus - Live 5D Architecture Visualization
 *
 * Real-time dashboard showing system health across all 5 dimensions:
 * D1: Presentation, D2: State, D3: Orchestration, D4: Execution, D5: Intelligence
 *
 * Updates automatically and clearly shows what's complete vs incomplete.
 */

import { useState, useEffect } from 'react'
import { cn } from '@/utils/cn'
import {
  ArrowLeft, RefreshCw, Activity, Database, Cpu, Brain, Layers,
  CheckCircle2, AlertTriangle, XCircle, Clock, Zap, ChevronRight,
  Monitor, Server, Bot, Workflow, Sparkles
} from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { Badge } from '@/components/atoms/Badge'
import { useNavigation } from '@/contexts/NavigationContext'
import { useSystemHealth, type DimensionHealth, type DimensionStatus } from '@/hooks/useSystemHealth'

// Progress bar component with animation
function ProgressBar({ percentage, status }: { percentage: number; status: DimensionStatus }) {
  const blocks = 20
  const filled = Math.round((percentage / 100) * blocks)

  return (
    <div className="font-mono text-sm flex items-center gap-2">
      <span className="text-text-muted w-20">{percentage.toString().padStart(3, ' ')}%</span>
      <div className="flex">
        {Array.from({ length: blocks }).map((_, i) => (
          <span
            key={i}
            className={cn(
              'transition-all duration-300',
              i < filled
                ? status === 'healthy'
                  ? 'text-accent-success'
                  : status === 'degraded'
                  ? 'text-accent-warning'
                  : 'text-accent-danger'
                : 'text-text-muted/30'
            )}
          >
            {i < filled ? '█' : '░'}
          </span>
        ))}
      </div>
      <StatusIcon status={status} />
    </div>
  )
}

// Status icon component
function StatusIcon({ status, size = 'sm' }: { status: DimensionStatus; size?: 'sm' | 'lg' }) {
  const iconSize = size === 'lg' ? 'h-6 w-6' : 'h-4 w-4'

  switch (status) {
    case 'healthy':
      return <CheckCircle2 className={cn(iconSize, 'text-accent-success')} />
    case 'degraded':
      return <AlertTriangle className={cn(iconSize, 'text-accent-warning')} />
    case 'offline':
      return <XCircle className={cn(iconSize, 'text-accent-danger')} />
    default:
      return <Clock className={cn(iconSize, 'text-text-muted')} />
  }
}

// Dimension icon component
function DimensionIcon({ id }: { id: string }) {
  const iconClass = 'h-5 w-5'
  switch (id) {
    case 'd1':
      return <Monitor className={iconClass} />
    case 'd2':
      return <Database className={iconClass} />
    case 'd3':
      return <Workflow className={iconClass} />
    case 'd4':
      return <Cpu className={iconClass} />
    case 'd5':
      return <Brain className={iconClass} />
    default:
      return <Layers className={iconClass} />
  }
}

// Dimension card component
function DimensionCard({
  dimension,
  isExpanded,
  onToggle,
  isBlocker,
}: {
  dimension: DimensionHealth
  isExpanded: boolean
  onToggle: () => void
  isBlocker: boolean
}) {
  return (
    <div
      className={cn(
        'bg-nova-secondary border rounded-xl transition-all duration-300',
        isBlocker
          ? 'border-accent-danger/50 shadow-lg shadow-accent-danger/10'
          : dimension.status === 'healthy'
          ? 'border-accent-success/30'
          : dimension.status === 'degraded'
          ? 'border-accent-warning/30'
          : 'border-border-subtle'
      )}
    >
      <button
        className="w-full p-4 flex items-center justify-between hover:bg-nova-input/30 transition-colors rounded-xl"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          <div
            className={cn(
              'size-12 rounded-lg flex items-center justify-center',
              dimension.status === 'healthy'
                ? 'bg-accent-success/20 text-accent-success'
                : dimension.status === 'degraded'
                ? 'bg-accent-warning/20 text-accent-warning'
                : 'bg-accent-danger/20 text-accent-danger'
            )}
          >
            <DimensionIcon id={dimension.id} />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-text-muted">{dimension.id.toUpperCase()}</span>
              <span className="font-bold text-text-primary">{dimension.name}</span>
              {isBlocker && (
                <Badge variant="danger" className="animate-pulse">
                  BLOCKER
                </Badge>
              )}
            </div>
            <p className="text-sm text-text-muted">{dimension.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <ProgressBar percentage={dimension.percentage} status={dimension.status} />
          <ChevronRight
            className={cn(
              'h-5 w-5 text-text-muted transition-transform',
              isExpanded && 'rotate-90'
            )}
          />
        </div>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 border-t border-border-subtle/50 pt-4 animate-in slide-in-from-top-2">
          <div className="bg-nova-bg rounded-lg p-4 font-mono text-sm">
            {dimension.details.map((detail, i) => {
              const isOk = detail.includes('Active') || detail.includes('Connected') || detail.includes('Working') || detail.includes('Available')
              const isError = detail.includes('Not') || detail.includes('Disconnected') || detail.includes('Inactive') || detail.includes('Blocked')
              return (
                <div
                  key={i}
                  className={cn(
                    'py-1 flex items-center gap-2',
                    isOk ? 'text-accent-success' : isError ? 'text-accent-danger' : 'text-text-muted'
                  )}
                >
                  <span className="w-4">{isOk ? '✓' : isError ? '✗' : '○'}</span>
                  <span>{detail}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ASCII flow diagram component
function FlowDiagram({ dimensions }: { dimensions: DimensionHealth[] }) {
  const getSymbol = (d: DimensionHealth) => {
    if (d.percentage === 100) return '✅'
    if (d.percentage > 0) return '⚠️'
    return '❌'
  }

  const getArrow = (from: DimensionHealth, to: DimensionHealth) => {
    if (from.percentage === 100 && to.percentage > 0) return '→'
    if (from.percentage === 100 && to.percentage === 0) return '⊗'
    return '⇢'
  }

  return (
    <div className="bg-nova-secondary border border-border-subtle rounded-xl p-6 font-mono text-sm overflow-x-auto">
      <div className="text-text-muted mb-4">Data Flow (Critical Path)</div>
      <div className="flex items-center justify-center gap-2 text-center whitespace-nowrap">
        {dimensions.map((d, i) => (
          <div key={d.id} className="flex items-center gap-2">
            <div className="flex flex-col items-center">
              <span className="text-lg">{getSymbol(d)}</span>
              <span
                className={cn(
                  'text-xs mt-1',
                  d.percentage === 100
                    ? 'text-accent-success'
                    : d.percentage > 0
                    ? 'text-accent-warning'
                    : 'text-accent-danger'
                )}
              >
                {d.shortName}
              </span>
            </div>
            {i < dimensions.length - 1 && (
              <span
                className={cn(
                  'text-lg',
                  dimensions[i + 1].percentage === 0 ? 'text-accent-danger' : 'text-text-muted'
                )}
              >
                {getArrow(d, dimensions[i + 1])}
              </span>
            )}
          </div>
        ))}
      </div>
      {dimensions.some(d => d.percentage === 0) && (
        <div className="mt-4 pt-4 border-t border-border-subtle text-accent-danger text-center">
          <span className="inline-flex items-center gap-2">
            <XCircle className="h-4 w-4" />
            Flow blocked at {dimensions.find(d => d.percentage === 0)?.name}
          </span>
        </div>
      )}
    </div>
  )
}

// Overall progress component
function OverallProgress({ percentage, blocker }: { percentage: number; blocker: string | null }) {
  const blocks = 40
  const filled = Math.round((percentage / 100) * blocks)

  return (
    <div className="bg-nova-secondary border border-border-subtle rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="size-12 bg-accent-primary/20 rounded-lg flex items-center justify-center">
            <Activity className="h-6 w-6 text-accent-primary" />
          </div>
          <div>
            <h3 className="font-bold text-text-primary">System Completion</h3>
            <p className="text-sm text-text-muted">Overall architecture health</p>
          </div>
        </div>
        <div className="text-4xl font-bold text-accent-primary font-mono">{percentage}%</div>
      </div>

      <div className="font-mono text-lg mb-2 tracking-wider">
        {Array.from({ length: blocks }).map((_, i) => (
          <span
            key={i}
            className={cn(
              'transition-all duration-100',
              i < filled ? 'text-accent-primary' : 'text-text-muted/20'
            )}
            style={{ animationDelay: `${i * 20}ms` }}
          >
            {i < filled ? '█' : '░'}
          </span>
        ))}
      </div>

      {blocker && (
        <div className="mt-4 p-3 bg-accent-danger/10 border border-accent-danger/20 rounded-lg flex items-center gap-3">
          <XCircle className="h-5 w-5 text-accent-danger shrink-0" />
          <div>
            <span className="text-sm font-medium text-white">Blocked by: </span>
            <span className="text-sm text-accent-danger">{blocker} (Dimension 4)</span>
          </div>
        </div>
      )}
    </div>
  )
}

// Main component
export default function SystemStatus() {
  const { navigate } = useNavigation()
  const health = useSystemHealth(10000) // Poll every 10 seconds
  const [expandedDimension, setExpandedDimension] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = () => {
    setIsRefreshing(true)
    setTimeout(() => setIsRefreshing(false), 1000)
  }

  const toggleDimension = (id: string) => {
    setExpandedDimension(expandedDimension === id ? null : id)
  }

  return (
    <div className="h-screen flex flex-col bg-nova-bg overflow-hidden">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle px-6 bg-nova-secondary">
        <div className="flex items-center gap-4">
          <Button
            variant="secondary"
            size="icon"
            onClick={() => navigate('mission')}
            title="Back to Dashboard"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent-primary" />
              System Architecture
            </h1>
            <p className="text-xs text-text-muted">5-Dimensional Health Monitor</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-text-muted">
            Last update: {health.lastUpdate.toLocaleTimeString()}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Overall Progress */}
          <OverallProgress percentage={health.overall} blocker={health.blocker} />

          {/* Flow Diagram */}
          <FlowDiagram dimensions={health.dimensions} />

          {/* Dimension Cards */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Layers className="h-5 w-5 text-accent-primary" />
              Dimensions
            </h2>
            {health.dimensions.map((dimension) => (
              <DimensionCard
                key={dimension.id}
                dimension={dimension}
                isExpanded={expandedDimension === dimension.id}
                onToggle={() => toggleDimension(dimension.id)}
                isBlocker={health.blocker === dimension.name}
              />
            ))}
          </div>

          {/* Quick Reference */}
          <div className="bg-nova-secondary border border-border-subtle rounded-xl p-6">
            <h3 className="font-bold text-text-primary mb-4 flex items-center gap-2">
              <Zap className="h-5 w-5 text-accent-primary" />
              Quick Reference
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {health.dimensions.map((d) => (
                <div
                  key={d.id}
                  className={cn(
                    'p-3 rounded-lg text-center border',
                    d.status === 'healthy'
                      ? 'bg-accent-success/10 border-accent-success/30'
                      : d.status === 'degraded'
                      ? 'bg-accent-warning/10 border-accent-warning/30'
                      : 'bg-accent-danger/10 border-accent-danger/30'
                  )}
                >
                  <div className="font-mono text-xs text-text-muted">{d.id.toUpperCase()}</div>
                  <div className="font-bold text-text-primary text-sm">{d.shortName}</div>
                  <div
                    className={cn(
                      'text-2xl font-mono',
                      d.status === 'healthy'
                        ? 'text-accent-success'
                        : d.status === 'degraded'
                        ? 'text-accent-warning'
                        : 'text-accent-danger'
                    )}
                  >
                    {d.percentage}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ASCII Summary */}
          <div className="bg-nova-bg border border-border-subtle rounded-xl p-6 font-mono text-sm">
            <pre className="text-text-muted whitespace-pre overflow-x-auto">
{`┌──────────────────────────────────────────────────────────┐
│  NOVA COMMAND - SYSTEM ARCHITECTURE STATUS               │
├──────────────────────────────────────────────────────────┤
${health.dimensions.map(d => {
  const bar = '█'.repeat(Math.round(d.percentage / 5)) + '░'.repeat(20 - Math.round(d.percentage / 5))
  const status = d.percentage === 100 ? '✅' : d.percentage > 0 ? '⚠️' : '❌'
  return `│  ${d.id.toUpperCase()}  ${d.shortName.padEnd(12)} ${bar}  ${d.percentage.toString().padStart(3)}%  ${status} │`
}).join('\n')}
├──────────────────────────────────────────────────────────┤
│  TOTAL            ${'█'.repeat(Math.round(health.overall / 5))}${'░'.repeat(20 - Math.round(health.overall / 5))}  ${health.overall.toString().padStart(3)}%     │
└──────────────────────────────────────────────────────────┘`}
            </pre>
          </div>
        </div>
      </main>
    </div>
  )
}
