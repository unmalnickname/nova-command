/**
 * SystemStatus - Live 5D Architecture Visualization
 *
 * Real-time dashboard showing system health across all 5 dimensions:
 * D1: Presentation, D2: State, D3: Orchestration, D4: Execution, D5: Intelligence
 *
 * Updates automatically and clearly shows what's complete vs incomplete.
 */

import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  ArrowLeft, RefreshCw, Activity, Database, Cpu, Brain, Layers,
  CheckCircle2, AlertTriangle, XCircle, Clock, Zap, ChevronRight,
  Monitor, Workflow, Sparkles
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

// Architecture Layers Diagram
function ArchitectureLayers({ dimensions }: { dimensions: DimensionHealth[] }) {
  const getStatus = (d: DimensionHealth) => {
    if (d.percentage === 100) return { char: '✅', color: 'text-accent-success' }
    if (d.percentage > 0) return { char: '⚠️', color: 'text-accent-warning' }
    return { char: '❌', color: 'text-accent-danger' }
  }

  return (
    <div className="bg-nova-bg border border-border-subtle rounded-xl p-6 font-mono text-xs overflow-x-auto">
      <div className="text-text-muted mb-4 text-sm">Architecture Layers (Vertical Stack)</div>
      <pre className="text-text-muted whitespace-pre">
{`
                    ┌─────────────────────────────────────────────────────┐
                    │                   USER INTERFACE                    │
                    │  ┌───────────┐ ┌───────────┐ ┌───────────┐         │
    ${getStatus(dimensions[0]).char} D1 PRESENTATION │  │  Mission  │ │   Agent   │ │  Memory   │  ${dimensions[0].percentage}%    │
                    │  │  Control  │ │   Codex   │ │   Base    │         │
                    │  └───────────┘ └───────────┘ └───────────┘         │
                    └─────────────────────────┬───────────────────────────┘
                                              │ React + Subscriptions
                    ┌─────────────────────────▼───────────────────────────┐
                    │                   CONVEX BACKEND                    │
                    │  ┌───────────┐ ┌───────────┐ ┌───────────┐         │
    ${getStatus(dimensions[1]).char} D2 STATE        │  │  Agents   │ │   Tasks   │ │  Streams  │  ${dimensions[1].percentage}%    │
                    │  │   Table   │ │   Table   │ │   Table   │         │
                    │  └───────────┘ └───────────┘ └───────────┘         │
                    └─────────────────────────┬───────────────────────────┘
                                              │ Actions + Mutations
                    ┌─────────────────────────▼───────────────────────────┐
                    │                  CLAUDE-FLOW MCP                    │
                    │  ┌───────────┐ ┌───────────┐ ┌───────────┐         │
    ${getStatus(dimensions[2]).char} D3 ORCHESTRATION│  │   Swarm   │ │  Memory   │ │  Routing  │ ${dimensions[2].percentage}%    │
                    │  │  Manager  │ │   HNSW    │ │  Semantic │         │
                    │  └───────────┘ └───────────┘ └───────────┘         │
                    └─────────────────────────┬───────────────────────────┘
                                              │ Task Queue
                    ┌─────────────────────────▼───────────────────────────┐
                    │                   TASK WORKER                       │
                    │  ┌───────────┐ ┌───────────┐ ┌───────────┐         │
    ${getStatus(dimensions[3]).char} D4 EXECUTION    │  │   Poll    │ │  Claude   │ │  Stream   │   ${dimensions[3].percentage}%    │
                    │  │  Pending  │ │    API    │ │  Handler  │         │
                    │  └───────────┘ └───────────┘ └───────────┘         │
                    └─────────────────────────┬───────────────────────────┘
                                              │ Learning Data
                    ┌─────────────────────────▼───────────────────────────┐
                    │                 INTELLIGENCE LAYER                  │
                    │  ┌───────────┐ ┌───────────┐ ┌───────────┐         │
    ${getStatus(dimensions[4]).char} D5 INTELLIGENCE │  │   SONA    │ │    MoE    │ │   EWC++   │  ${dimensions[4].percentage}%    │
                    │  │  Learning │ │  Router   │ │  Memory   │         │
                    │  └───────────┘ └───────────┘ └───────────┘         │
                    └─────────────────────────────────────────────────────┘
`}
      </pre>
    </div>
  )
}

// Technology Stack Diagram
function TechStackDiagram({ dimensions }: { dimensions: DimensionHealth[] }) {
  return (
    <div className="bg-nova-bg border border-border-subtle rounded-xl p-6 font-mono text-xs overflow-x-auto">
      <div className="text-text-muted mb-4 text-sm">Technology Stack</div>
      <pre className="text-text-muted whitespace-pre">
{`
┌────────────────────────────────────────────────────────────────────────────────┐
│  DIMENSION          TECHNOLOGIES                           STATUS    HEALTH   │
├────────────────────────────────────────────────────────────────────────────────┤
│                                                                                │
│  D1 PRESENTATION    React 18 + TypeScript + Vite           ACTIVE   ${dimensions[0].percentage.toString().padStart(3)}%     │
│  ├─ Components      Atomic Design (atoms/molecules/organisms)                  │
│  ├─ Styling         Tailwind CSS + CSS Variables                               │
│  ├─ State           React Context + Convex Subscriptions                       │
│  └─ Icons           Lucide React                                               │
│                                                                                │
│  D2 STATE           Convex (Serverless Backend)            ACTIVE   ${dimensions[1].percentage.toString().padStart(3)}%     │
│  ├─ Database        Document Store + Real-time Sync                            │
│  ├─ Functions       Queries + Mutations + Actions                              │
│  ├─ Auth            Convex Auth (planned)                                      │
│  └─ Storage         File Storage + Indexes                                     │
│                                                                                │
│  D3 ORCHESTRATION   Claude-Flow MCP Server                 ACTIVE   ${dimensions[2].percentage.toString().padStart(3)}%     │
│  ├─ Swarm           Hierarchical + Mesh Topologies                             │
│  ├─ Memory          HNSW Vector Index (384-dim)                                │
│  ├─ Routing         Semantic Task Router                                       │
│  └─ Hive-Mind       Byzantine Consensus Protocol                               │
│                                                                                │
│  D4 EXECUTION       Task Worker (NOT BUILT)               MISSING     ${dimensions[3].percentage.toString().padStart(3)}%     │
│  ├─ Polling         Convex Action (pending tasks)         NEEDED               │
│  ├─ Processing      Claude API Integration                NEEDED               │
│  ├─ Streaming       Real-time Progress Updates            NEEDED               │
│  └─ Results         Store completion in Convex            NEEDED               │
│                                                                                │
│  D5 INTELLIGENCE    RuVector + SONA + MoE                 PARTIAL   ${dimensions[4].percentage.toString().padStart(3)}%     │
│  ├─ SONA            Self-Optimizing Neural Adaptor        READY                │
│  ├─ MoE             Mixture of Experts Router             READY                │
│  ├─ EWC++           Elastic Weight Consolidation          READY                │
│  └─ Learning        Blocked (no execution data)           BLOCKED              │
│                                                                                │
└────────────────────────────────────────────────────────────────────────────────┘
`}
      </pre>
    </div>
  )
}

// Connection Matrix Diagram
function ConnectionMatrix({ dimensions }: { dimensions: DimensionHealth[] }) {
  const connected = (from: number, to: number) => {
    // Define which dimensions connect to which
    const connections: Record<string, number[]> = {
      'd1': [1], // D1 -> D2
      'd2': [0, 2, 3], // D2 -> D1, D3, D4
      'd3': [1, 3], // D3 -> D2, D4
      'd4': [1, 2, 4], // D4 -> D2, D3, D5
      'd5': [3], // D5 -> D4
    }
    const fromKey = `d${from + 1}`
    return connections[fromKey]?.includes(to)
  }

  const getCell = (from: number, to: number) => {
    if (from === to) return '  ●  '
    if (!connected(from, to)) return '  ·  '

    const fromDim = dimensions[from]
    const toDim = dimensions[to]

    if (fromDim.percentage === 100 && toDim.percentage === 100) return '  ✓  '
    if (fromDim.percentage === 0 || toDim.percentage === 0) return '  ✗  '
    return '  ~  '
  }

  return (
    <div className="bg-nova-bg border border-border-subtle rounded-xl p-6 font-mono text-xs overflow-x-auto">
      <div className="text-text-muted mb-4 text-sm">Connection Matrix</div>
      <pre className="text-text-muted whitespace-pre">
{`
          ┌─────────────────────────────────────────────────────┐
          │         D1     D2     D3     D4     D5              │
          │        (UI)  (DATA) (ORCH) (EXEC) (INTEL)           │
          ├─────────────────────────────────────────────────────┤
          │                                                     │
          │   D1  ${getCell(0, 0)}${getCell(0, 1)}${getCell(0, 2)}${getCell(0, 3)}${getCell(0, 4)}    Presentation    │
          │                                                     │
          │   D2  ${getCell(1, 0)}${getCell(1, 1)}${getCell(1, 2)}${getCell(1, 3)}${getCell(1, 4)}    State           │
          │                                                     │
          │   D3  ${getCell(2, 0)}${getCell(2, 1)}${getCell(2, 2)}${getCell(2, 3)}${getCell(2, 4)}    Orchestration   │
          │                                                     │
          │   D4  ${getCell(3, 0)}${getCell(3, 1)}${getCell(3, 2)}${getCell(3, 3)}${getCell(3, 4)}    Execution       │
          │                                                     │
          │   D5  ${getCell(4, 0)}${getCell(4, 1)}${getCell(4, 2)}${getCell(4, 3)}${getCell(4, 4)}    Intelligence    │
          │                                                     │
          ├─────────────────────────────────────────────────────┤
          │  Legend:  ● = Self   ✓ = Connected   ✗ = Blocked   │
          │           ~ = Partial   · = No direct connection    │
          └─────────────────────────────────────────────────────┘
`}
      </pre>
    </div>
  )
}

// Data Flow Diagram
function DataFlowDiagram({ dimensions }: { dimensions: DimensionHealth[] }) {
  const d4Blocked = dimensions[3].percentage === 0

  return (
    <div className="bg-nova-bg border border-border-subtle rounded-xl p-6 font-mono text-xs overflow-x-auto">
      <div className="text-text-muted mb-4 text-sm">Data Flow Diagram</div>
      <pre className={cn("whitespace-pre", d4Blocked ? "text-text-muted" : "text-accent-success")}>
{`
    ┌──────────────────────────────────────────────────────────────────────────┐
    │                           DATA FLOW PATHS                                │
    └──────────────────────────────────────────────────────────────────────────┘

    USER INPUT                                              AI RESPONSE
        │                                                        ▲
        ▼                                                        │
    ┌────────┐    Click/Type    ┌────────────┐    Subscribe   ┌────────┐
    │   UI   │ ───────────────► │   CONVEX   │ ◄───────────── │   UI   │
    │  (D1)  │                  │    (D2)    │                │  (D1)  │
    └────────┘                  └────────────┘                └────────┘
                                      │
                              Mutation │ Query
                                      ▼
                               ┌────────────┐
                               │CLAUDE-FLOW │
                               │   (D3)     │
                               │            │
                               │ • Routing  │
                               │ • Memory   │
                               │ • Swarm    │
                               └────────────┘
                                      │
                              ${d4Blocked ? '      ╳ BLOCKED' : ' Task Assignment'}
                                      ${d4Blocked ? '│' : '▼'}
                               ┌────────────┐
                               │   WORKER   │  ${d4Blocked ? '◄── NOT BUILT' : ''}
                               │   (D4)     │
                               │            │
                               │ • Poll     │
                               │ • Process  │
                               │ • Stream   │
                               └────────────┘
                                      │
                              ${d4Blocked ? '      ╳ NO DATA' : 'Learning Events'}
                                      ${d4Blocked ? '│' : '▼'}
                               ┌────────────┐
                               │   INTEL    │
                               │   (D5)     │
                               │            │
                               │ • Learn    │
                               │ • Adapt    │
                               │ • Improve  │
                               └────────────┘

    ${d4Blocked ? '⚠️  CURRENT STATE: Flow stops at D3 → D4 boundary (Worker not built)' : '✅  CURRENT STATE: Full data flow operational'}
`}
      </pre>
    </div>
  )
}

// Component Health Grid
function ComponentHealthGrid() {
  const components = [
    // D1 Components
    { dim: 'D1', name: 'Mission Control', status: 'ok' },
    { dim: 'D1', name: 'Agent Codex', status: 'ok' },
    { dim: 'D1', name: 'Knowledge Base', status: 'ok' },
    { dim: 'D1', name: 'Settings', status: 'ok' },
    { dim: 'D1', name: 'Navigation', status: 'ok' },
    { dim: 'D1', name: 'Theme System', status: 'ok' },
    // D2 Components
    { dim: 'D2', name: 'Convex Client', status: 'ok' },
    { dim: 'D2', name: 'Agents Table', status: 'ok' },
    { dim: 'D2', name: 'Tasks Table', status: 'ok' },
    { dim: 'D2', name: 'Streams Table', status: 'ok' },
    { dim: 'D2', name: 'Subscriptions', status: 'ok' },
    { dim: 'D2', name: 'Mutations', status: 'ok' },
    // D3 Components
    { dim: 'D3', name: 'MCP Server', status: 'ok' },
    { dim: 'D3', name: 'Swarm Manager', status: 'ok' },
    { dim: 'D3', name: 'HNSW Memory', status: 'ok' },
    { dim: 'D3', name: 'Semantic Router', status: 'ok' },
    { dim: 'D3', name: 'Hive-Mind', status: 'ok' },
    { dim: 'D3', name: 'Hooks System', status: 'ok' },
    // D4 Components
    { dim: 'D4', name: 'Task Poller', status: 'missing' },
    { dim: 'D4', name: 'Claude API', status: 'missing' },
    { dim: 'D4', name: 'Stream Handler', status: 'missing' },
    { dim: 'D4', name: 'Result Writer', status: 'missing' },
    { dim: 'D4', name: 'Error Handler', status: 'missing' },
    { dim: 'D4', name: 'Retry Logic', status: 'missing' },
    // D5 Components
    { dim: 'D5', name: 'SONA Engine', status: 'ready' },
    { dim: 'D5', name: 'MoE Router', status: 'ready' },
    { dim: 'D5', name: 'EWC++ Memory', status: 'ready' },
    { dim: 'D5', name: 'Pattern Store', status: 'ready' },
    { dim: 'D5', name: 'Learning Loop', status: 'blocked' },
    { dim: 'D5', name: 'Adaptation', status: 'blocked' },
  ]

  const getStatusSymbol = (status: string) => {
    switch (status) {
      case 'ok': return { char: '✓', color: 'text-accent-success' }
      case 'ready': return { char: '○', color: 'text-accent-warning' }
      case 'blocked': return { char: '◌', color: 'text-accent-warning' }
      case 'missing': return { char: '✗', color: 'text-accent-danger' }
      default: return { char: '?', color: 'text-text-muted' }
    }
  }

  return (
    <div className="bg-nova-bg border border-border-subtle rounded-xl p-6 font-mono text-xs overflow-x-auto">
      <div className="text-text-muted mb-4 text-sm">Component Health Grid (30 Components)</div>
      <pre className="text-text-muted whitespace-pre">
{`┌──────────────────────────────────────────────────────────────────────────────┐
│  DIM   COMPONENT           STATUS │  DIM   COMPONENT           STATUS       │
├──────────────────────────────────────────────────────────────────────────────┤
${Array.from({ length: 15 }).map((_, i) => {
  const left = components[i]
  const right = components[i + 15]
  const leftStatus = getStatusSymbol(left.status)
  const rightStatus = getStatusSymbol(right.status)
  return `│  ${left.dim}   ${left.name.padEnd(18)} ${leftStatus.char}    │  ${right.dim}   ${right.name.padEnd(18)} ${rightStatus.char}        │`
}).join('\n')}
├──────────────────────────────────────────────────────────────────────────────┤
│  Legend:  ✓ = Working    ○ = Ready (no data)    ◌ = Blocked    ✗ = Missing  │
├──────────────────────────────────────────────────────────────────────────────┤
│  Summary:  18 Working  │  4 Ready  │  2 Blocked  │  6 Missing               │
└──────────────────────────────────────────────────────────────────────────────┘`}
      </pre>
    </div>
  )
}

// Roadmap Diagram
function RoadmapDiagram() {
  return (
    <div className="bg-nova-bg border border-border-subtle rounded-xl p-6 font-mono text-xs overflow-x-auto">
      <div className="text-text-muted mb-4 text-sm">Implementation Roadmap</div>
      <pre className="text-text-muted whitespace-pre">
{`
┌──────────────────────────────────────────────────────────────────────────────┐
│                        IMPLEMENTATION ROADMAP                                │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  PHASE 1: FOUNDATION (COMPLETE) ████████████████████████████████████ 100%   │
│  ├─ [✓] D1: Build all UI pages and components                               │
│  ├─ [✓] D2: Set up Convex backend with tables                               │
│  └─ [✓] D3: Configure Claude-Flow MCP server                                │
│                                                                              │
│  PHASE 2: EXECUTION (IN PROGRESS) ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  0%   │
│  ├─ [ ] Create convex/worker.ts action                                      │
│  │      └─ Poll tasks with status='pending'                                 │
│  ├─ [ ] Add Claude API integration                                          │
│  │      └─ Use ANTHROPIC_API_KEY from Doppler                               │
│  ├─ [ ] Implement streaming progress                                        │
│  │      └─ Update task progress in real-time                                │
│  └─ [ ] Connect results back to UI                                          │
│         └─ Mark tasks complete with results                                 │
│                                                                              │
│  PHASE 3: INTELLIGENCE (BLOCKED) ██████████░░░░░░░░░░░░░░░░░░░░░░░░░  40%   │
│  ├─ [✓] SONA learning engine initialized                                    │
│  ├─ [✓] MoE router configured                                               │
│  ├─ [ ] Enable learning from execution data (needs D4)                      │
│  └─ [ ] Implement pattern recognition (needs D4)                            │
│                                                                              │
│  PHASE 4: OPTIMIZATION (FUTURE) ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  0%    │
│  ├─ [ ] OpenSpec integration for validation                                 │
│  ├─ [ ] Advanced routing with learned patterns                              │
│  └─ [ ] Multi-agent collaboration workflows                                 │
│                                                                              │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  CRITICAL PATH:                                                              │
│                                                                              │
│    Phase 1 ──────► Phase 2 ──────► Phase 3 ──────► Phase 4                  │
│    [DONE]          [NEXT]          [BLOCKED]       [FUTURE]                 │
│                       │                                                      │
│                       └──► BUILD TASK WORKER TO UNBLOCK                     │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
`}
      </pre>
    </div>
  )
}

// What Works / What's Missing Diagram
function StatusSummaryDiagram() {
  return (
    <div className="bg-nova-bg border border-border-subtle rounded-xl p-6 font-mono text-xs overflow-x-auto">
      <div className="text-text-muted mb-4 text-sm">What Works vs What's Missing</div>
      <pre className="text-text-muted whitespace-pre">
{`
┌─────────────────────────────────┐  ┌─────────────────────────────────┐
│     ✅ WHAT WORKS (18/30)       │  │     ❌ WHAT'S MISSING (6/30)    │
├─────────────────────────────────┤  ├─────────────────────────────────┤
│                                 │  │                                 │
│  UI & Presentation              │  │  Task Worker                    │
│  ├─ Mission Control dashboard   │  │  ├─ Convex action to poll      │
│  ├─ Agent Codex management      │  │  ├─ Claude API integration     │
│  ├─ Knowledge Base (Memory)     │  │  ├─ Streaming progress         │
│  ├─ Settings & configuration    │  │  ├─ Result handling            │
│  ├─ Real-time subscriptions     │  │  ├─ Error recovery             │
│  └─ Theme switching             │  │  └─ Retry logic                │
│                                 │  │                                 │
│  Backend & State                │  ├─────────────────────────────────┤
│  ├─ Convex database connected   │  │     ⚠️ BLOCKED BY D4 (6/30)    │
│  ├─ Agents table populated      │  ├─────────────────────────────────┤
│  ├─ Tasks table ready           │  │                                 │
│  ├─ Streams table ready         │  │  Intelligence Layer             │
│  └─ Mutations working           │  │  ├─ Learning from executions   │
│                                 │  │  └─ Pattern adaptation         │
│  Orchestration                  │  │                                 │
│  ├─ Claude-Flow MCP running     │  │  (These work but have no data  │
│  ├─ Swarm manager active        │  │   to learn from until D4 is    │
│  ├─ HNSW memory indexed         │  │   built and running)           │
│  ├─ Semantic routing working    │  │                                 │
│  └─ Hive-mind consensus         │  │                                 │
│                                 │  │                                 │
└─────────────────────────────────┘  └─────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                          SOLUTION PATH                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Current State          Action Needed           Result                 │
│   ─────────────          ─────────────           ──────                 │
│                                                                         │
│   D4 = 0%       ──────►  Build Task Worker  ──────►  D4 = 100%         │
│                                                                         │
│   D5 = 40%      ──────►  (auto-enabled)     ──────►  D5 = 80%+         │
│                                                                         │
│   Total = 64%   ──────►  After D4 built     ──────►  Total = 96%       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
`}
      </pre>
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
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Overall Progress */}
          <OverallProgress percentage={health.overall} blocker={health.blocker} />

          {/* Flow Diagram */}
          <FlowDiagram dimensions={health.dimensions} />

          {/* Quick Reference Grid */}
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
            <div className="text-text-muted mb-4">System Status Summary</div>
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

          {/* Architecture Layers Diagram */}
          <ArchitectureLayers dimensions={health.dimensions} />

          {/* Data Flow Diagram */}
          <DataFlowDiagram dimensions={health.dimensions} />

          {/* Connection Matrix */}
          <ConnectionMatrix dimensions={health.dimensions} />

          {/* Technology Stack */}
          <TechStackDiagram dimensions={health.dimensions} />

          {/* Component Health Grid */}
          <ComponentHealthGrid dimensions={health.dimensions} />

          {/* What Works / What's Missing */}
          <StatusSummaryDiagram dimensions={health.dimensions} />

          {/* Roadmap */}
          <RoadmapDiagram />

          {/* Dimension Cards (Expandable Details) */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <Layers className="h-5 w-5 text-accent-primary" />
              Dimension Details (Click to Expand)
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
        </div>
      </main>
    </div>
  )
}
