import { useState, useEffect, useRef } from 'react'
import { cn } from '@/utils/cn'
import {
  Bot, FileText, Search, Bell, Plus, Pause, ArrowDown,
  Download, Settings, StopCircle, Cpu, Clock, DollarSign,
  ChevronRight, Play, RefreshCw, Zap
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { Badge } from '@/components/atoms/Badge'
import {
  useCodexAgents,
  useAgentActiveStream,
  useAgentStreamHistory,
} from '@/hooks/useMissionControl'
import type { Id } from '../../convex/_generated/dataModel'

const typeColors: Record<string, string> = {
  thinking: 'text-yellow-400',
  tool_call: 'text-blue-400',
  output: 'text-green-400',
  error: 'text-red-400',
  system: 'text-purple-400',
}

const typeLabels: Record<string, string> = {
  thinking: 'THOUGHT',
  tool_call: 'ACTION',
  output: 'OUTPUT',
  error: 'ERROR',
  system: 'SYSTEM',
}

// Format relative time for last seen
function formatLastSeen(timestamp?: number): string {
  if (!timestamp) return 'Never'
  const diff = Date.now() - timestamp
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export const AgentCodex = () => {
  const agents = useCodexAgents()
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [autoScroll, setAutoScroll] = useState(true)
  const [filter, setFilter] = useState('')
  const terminalRef = useRef<HTMLDivElement>(null)

  // Set first agent as selected when agents load
  useEffect(() => {
    if (agents && agents.length > 0 && !selectedAgentId) {
      setSelectedAgentId(agents[0].id)
    }
  }, [agents, selectedAgentId])

  const selectedAgent = agents?.find(a => a.id === selectedAgentId)

  // Get active stream for selected agent
  const activeStream = useAgentActiveStream(
    selectedAgentId ? selectedAgentId as Id<"agents"> : undefined
  )

  // Get stream history for selected agent
  const streamHistory = useAgentStreamHistory(
    selectedAgentId ? selectedAgentId as Id<"agents"> : undefined,
    5
  )

  // Auto-scroll effect
  useEffect(() => {
    if (autoScroll && terminalRef.current && activeStream?.lines.length) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [activeStream?.lines, autoScroll])

  // Filter agents
  const filteredAgents = agents?.filter(agent =>
    agent.name.toLowerCase().includes(filter.toLowerCase()) ||
    agent.role.toLowerCase().includes(filter.toLowerCase())
  )

  // Metrics (would come from real data in production)
  const metrics = {
    tokensUsed: activeStream ? activeStream.lines.length * 150 : 0,
    sessionTime: activeStream?.startedAt
      ? Math.floor((Date.now() - activeStream.startedAt) / 60000)
      : 0,
    estimatedCost: activeStream ? (activeStream.lines.length * 0.003).toFixed(3) : '0.00',
  }

  return (
    <div className="h-screen flex flex-col bg-nova-bg">
      {/* Top Navigation */}
      <header className="flex-none h-14 flex items-center justify-between border-b border-border-subtle px-6 bg-nova-bg z-20">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="size-8 text-accent-primary">
              <Bot className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">Nova Command</h2>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a className="text-text-muted hover:text-accent-primary text-sm font-medium transition-colors" href="#">Dashboard</a>
            <a className="text-accent-primary text-sm font-medium" href="#">Agents</a>
            <a className="text-text-muted hover:text-accent-primary text-sm font-medium transition-colors" href="#">Knowledge Base</a>
            <a className="text-text-muted hover:text-accent-primary text-sm font-medium transition-colors" href="#">Settings</a>
          </nav>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center gap-2 text-sm text-text-muted">
            <span>Agents</span>
            <ChevronRight className="h-4 w-4" />
            <span className="text-white font-medium">{selectedAgent?.name || 'Select Agent'}</span>
          </div>
          <div className="h-6 w-px bg-border-subtle" />
          <Bell className="h-5 w-5 text-text-muted hover:text-accent-primary cursor-pointer" />
          <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=nova" alt="User" size="sm" />
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Agent Roster */}
        <aside className="w-72 flex flex-col border-r border-border-subtle bg-nova-secondary hidden md:flex">
          <div className="p-4 border-b border-border-subtle">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
              <input
                type="text"
                placeholder="Filter agents..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full bg-nova-input border-none rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-text-muted focus:ring-1 focus:ring-accent-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            <div className="px-3 py-2 text-xs font-semibold text-text-muted uppercase tracking-wider">
              Active Operations ({filteredAgents?.filter(a => a.status === 'active').length || 0})
            </div>

            {!agents && (
              <div className="px-3 py-4 text-sm text-text-muted text-center">
                <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2" />
                Loading agents...
              </div>
            )}

            {filteredAgents?.map((agent) => (
              <button
                key={agent.id}
                onClick={() => setSelectedAgentId(agent.id)}
                className={cn(
                  'w-full flex items-center gap-3 p-3 rounded-lg text-left group transition-all',
                  selectedAgentId === agent.id
                    ? 'bg-accent-primary/10 border border-accent-primary/20'
                    : 'hover:bg-white/5'
                )}
              >
                <div className="relative">
                  <div className={cn(
                    'size-10 rounded-lg flex items-center justify-center transition-colors',
                    selectedAgentId === agent.id
                      ? 'bg-accent-primary/20 text-accent-primary'
                      : 'bg-nova-input text-text-muted group-hover:text-white'
                  )}>
                    {agent.avatar ? (
                      <Avatar src={agent.avatar} alt={agent.name} size="sm" />
                    ) : (
                      <Bot className="h-5 w-5" />
                    )}
                  </div>
                  <span className={cn(
                    'absolute -bottom-1 -right-1 size-3 rounded-full border-2 border-nova-secondary',
                    agent.status === 'active' && 'bg-accent-success',
                    agent.status === 'idle' && 'bg-accent-warning',
                    agent.status === 'offline' && 'bg-text-muted'
                  )} />
                  {agent.hasActiveStream && (
                    <span className="absolute -top-1 -right-1 size-3 rounded-full bg-accent-primary animate-pulse" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      'text-sm font-medium truncate',
                      selectedAgentId === agent.id ? 'text-white' : 'text-text-muted'
                    )}>{agent.name}</div>
                    {agent.hasActiveStream && (
                      <Zap className="h-3 w-3 text-accent-primary" />
                    )}
                  </div>
                  <div className={cn(
                    'text-xs truncate',
                    agent.status === 'active' ? 'text-accent-primary' : 'text-text-muted/60'
                  )}>{agent.statusText}</div>
                </div>
                {agent.currentStreamProgress !== undefined && (
                  <div className="text-xs font-mono text-accent-primary">
                    {agent.currentStreamProgress}%
                  </div>
                )}
              </button>
            ))}

            {filteredAgents?.length === 0 && agents && (
              <div className="px-3 py-4 text-sm text-text-muted text-center">
                No agents found
              </div>
            )}
          </div>

          <div className="p-4 border-t border-border-subtle">
            <Button variant="ghost" className="w-full justify-center border border-dashed border-text-muted/30 hover:border-accent-primary/50 hover:text-accent-primary">
              <Plus className="h-4 w-4 mr-2" />
              Deploy New Agent
            </Button>
          </div>
        </aside>

        {/* Center: The Codex (Terminal) */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#090b10] relative">
          {/* Terminal Toolbar */}
          <div className="flex items-center justify-between px-6 py-3 border-b border-border-subtle bg-white/5 backdrop-blur-sm">
            <div className="flex items-center gap-1 bg-black/20 p-1 rounded-lg">
              <button className="px-3 py-1.5 rounded-md text-xs font-medium bg-accent-primary text-white shadow-lg shadow-accent-primary/20">Live Feed</button>
              <button className="px-3 py-1.5 rounded-md text-xs font-medium text-text-muted hover:text-white hover:bg-white/5 transition-colors">Errors</button>
              <button className="px-3 py-1.5 rounded-md text-xs font-medium text-text-muted hover:text-white hover:bg-white/5 transition-colors">History</button>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs text-text-muted font-mono">
                {activeStream ? (
                  <>
                    <span className="size-2 rounded-full bg-accent-success animate-pulse" />
                    STREAMING
                  </>
                ) : selectedAgent?.isHealthy ? (
                  <>
                    <span className="size-2 rounded-full bg-accent-success" />
                    CONNECTED
                  </>
                ) : (
                  <>
                    <span className="size-2 rounded-full bg-text-muted" />
                    WAITING
                  </>
                )}
              </div>
              <Settings className="h-5 w-5 text-text-muted hover:text-white cursor-pointer" />
              <Download className="h-5 w-5 text-text-muted hover:text-white cursor-pointer" />
            </div>
          </div>

          {/* Terminal Content */}
          <div
            ref={terminalRef}
            className="flex-1 overflow-y-auto p-6 font-mono text-sm leading-relaxed relative"
          >
            {/* Watermark */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
              <Bot className="h-96 w-96" />
            </div>

            <div className="relative z-10 space-y-1">
              {/* Session Header */}
              <div className="text-text-muted/60 select-none border-b border-border-subtle pb-2 mb-4">
                // Session ID: {activeStream?.runId || 'NV-WAITING'}<br />
                // Connected to Agent: {selectedAgent?.name || 'None'} v4.2<br />
                // Protocol: Secure WebSocket<br />
                // ----------------------------------------
              </div>

              {/* No agent selected */}
              {!selectedAgent && (
                <div className="text-text-muted text-center py-12">
                  <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Select an agent to view its stream</p>
                </div>
              )}

              {/* Agent selected but no active stream */}
              {selectedAgent && !activeStream && (
                <div className="text-text-muted text-center py-12">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="mb-2">No active stream for {selectedAgent.name}</p>
                  <p className="text-xs text-text-muted/60">
                    Last seen: {formatLastSeen(selectedAgent.lastSeen)}
                  </p>

                  {/* Show recent history */}
                  {streamHistory && streamHistory.length > 0 && (
                    <div className="mt-8 text-left max-w-md mx-auto">
                      <p className="text-xs font-semibold text-text-muted uppercase mb-3">Recent Runs</p>
                      <div className="space-y-2">
                        {streamHistory.map((run) => (
                          <div
                            key={run.runId}
                            className="flex items-center gap-3 p-2 rounded bg-white/5 text-xs"
                          >
                            <span className={cn(
                              'size-2 rounded-full',
                              run.status === 'completed' ? 'bg-accent-success' : 'bg-accent-danger'
                            )} />
                            <span className="flex-1 truncate text-text-primary">
                              {run.prompt?.slice(0, 40) || 'Unknown task'}...
                            </span>
                            <span className="text-text-muted">
                              {run.duration ? `${Math.floor(run.duration / 1000)}s` : '-'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Active stream output */}
              {activeStream?.lines.map((line) => (
                <div key={line.id} className="flex gap-4 group hover:bg-white/5 p-1 -mx-1 rounded">
                  <span className="text-text-muted/60 w-24 shrink-0 select-none font-mono">[{line.timestamp}]</span>
                  <span className={cn('font-bold w-20 shrink-0 uppercase', typeColors[line.type])}>
                    {typeLabels[line.type] || line.type}
                  </span>
                  <span className={cn(
                    'flex-1',
                    line.type === 'thinking' ? 'text-accent-cyan' : 'text-text-primary/80',
                    line.type === 'error' && 'text-accent-danger',
                  )}>
                    {line.type === 'tool_call' && line.toolName ? (
                      <>
                        <span className="text-blue-400">_exec_{line.toolName}</span>
                        {line.toolArgs && (
                          <span className="text-text-muted">({line.toolArgs})</span>
                        )}
                      </>
                    ) : (
                      line.content
                    )}
                  </span>
                </div>
              ))}

              {/* Loading indicator when stream is active */}
              {activeStream && (
                <div className="flex gap-4 p-1 -mx-1">
                  <span className="text-text-muted/60 w-24 shrink-0 select-none font-mono">...</span>
                  <span className="text-accent-cyan animate-pulse">...</span>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Bottom Controls */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-nova-secondary/90 backdrop-blur border border-border-subtle rounded-full shadow-2xl z-20">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="flex items-center gap-2 text-xs font-medium text-white hover:text-accent-primary transition-colors"
            >
              {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              {isPaused ? 'Resume Stream' : 'Pause Stream'}
            </button>
            <div className="w-px h-4 bg-border-subtle" />
            <button
              onClick={() => setAutoScroll(!autoScroll)}
              className={cn(
                "flex items-center gap-2 text-xs font-medium transition-colors",
                autoScroll ? "text-accent-primary" : "text-text-muted"
              )}
            >
              <ArrowDown className="h-4 w-4" />
              Auto-scroll {autoScroll ? 'On' : 'Off'}
            </button>
          </div>
        </main>

        {/* Right Sidebar: Metadata & Actions */}
        <aside className="w-80 flex flex-col border-l border-border-subtle bg-nova-secondary overflow-y-auto">
          <div className="p-6 pb-2">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Agent Status</h3>
              <Badge variant={selectedAgent?.status === 'active' ? 'success' : selectedAgent?.status === 'idle' ? 'warning' : 'default'}>
                {selectedAgent?.status?.toUpperCase() || 'NONE'}
              </Badge>
            </div>
            <div className="bg-nova-bg rounded-xl p-4 border border-border-subtle mb-6">
              <p className="text-xs font-medium text-text-muted uppercase tracking-wide mb-2">Current Task</p>
              <p className="text-sm font-medium text-white leading-relaxed">
                {activeStream?.prompt || selectedAgent?.currentStreamPrompt || 'No active task'}
              </p>
              {(activeStream?.progress !== undefined || selectedAgent?.currentStreamProgress !== undefined) && (
                <>
                  <div className="mt-3 w-full bg-nova-input h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-accent-primary h-full rounded-full transition-all duration-300"
                      style={{ width: `${activeStream?.progress ?? selectedAgent?.currentStreamProgress ?? 0}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-[10px] text-text-muted">Progress</span>
                    <span className="text-[10px] text-text-muted font-mono">
                      {activeStream?.progress ?? selectedAgent?.currentStreamProgress ?? 0}%
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex-1 px-6 space-y-6">
            {/* Metrics Grid */}
            <div>
              <h4 className="text-xs font-bold text-text-muted uppercase tracking-wide mb-3">Live Metrics</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-nova-input p-3 rounded-lg border border-border-subtle">
                  <Cpu className="h-5 w-5 text-text-muted mb-1" />
                  <div className="text-xl font-bold text-white font-mono">
                    {metrics.tokensUsed > 1000
                      ? `${(metrics.tokensUsed / 1000).toFixed(1)}k`
                      : metrics.tokensUsed}
                  </div>
                  <div className="text-[10px] text-text-muted">Tokens Used</div>
                </div>
                <div className="bg-nova-input p-3 rounded-lg border border-border-subtle">
                  <Clock className="h-5 w-5 text-text-muted mb-1" />
                  <div className="text-xl font-bold text-white font-mono">{metrics.sessionTime}m</div>
                  <div className="text-[10px] text-text-muted">Session Time</div>
                </div>
                <div className="bg-nova-input p-3 rounded-lg border border-border-subtle">
                  <Bot className="h-5 w-5 text-text-muted mb-1" />
                  <div className="text-xl font-bold text-white">{selectedAgent?.role || '-'}</div>
                  <div className="text-[10px] text-text-muted">Agent Role</div>
                </div>
                <div className="bg-nova-input p-3 rounded-lg border border-border-subtle">
                  <DollarSign className="h-5 w-5 text-text-muted mb-1" />
                  <div className="text-xl font-bold text-white font-mono">${metrics.estimatedCost}</div>
                  <div className="text-[10px] text-text-muted">Est. Cost</div>
                </div>
              </div>
            </div>

            {/* Connection Info */}
            <div>
              <h4 className="text-xs font-bold text-text-muted uppercase tracking-wide mb-3">Connection</h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-text-muted">Last Heartbeat</span>
                  <span className="text-text-primary font-mono">
                    {formatLastSeen(selectedAgent?.lastSeen)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Health Status</span>
                  <span className={cn(
                    'font-mono',
                    selectedAgent?.isHealthy ? 'text-accent-success' : 'text-text-muted'
                  )}>
                    {selectedAgent?.isHealthy ? 'Healthy' : 'Unknown'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Stream Chunks</span>
                  <span className="text-text-primary font-mono">
                    {activeStream?.lines.length || 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Artifacts - placeholder for now */}
            <div>
              <h4 className="text-xs font-bold text-text-muted uppercase tracking-wide mb-3">Generated Artifacts</h4>
              <div className="space-y-2">
                {activeStream?.lines.filter(l => l.type === 'output').slice(-2).map((line, i) => (
                  <a key={i} href="#" className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors group">
                    <div className="size-8 rounded bg-green-500/10 text-green-500 flex items-center justify-center">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-text-primary truncate group-hover:text-accent-primary">
                        {line.content.slice(0, 25)}...
                      </div>
                      <div className="text-[10px] text-text-muted">Just now</div>
                    </div>
                  </a>
                ))}
                {(!activeStream || activeStream.lines.filter(l => l.type === 'output').length === 0) && (
                  <p className="text-xs text-text-muted text-center py-4">No artifacts yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Actions Footer */}
          <div className="p-6 border-t border-border-subtle bg-nova-bg mt-auto">
            <div className="flex flex-col gap-3">
              <Button className="w-full shadow-lg shadow-accent-primary/25">
                <Bot className="h-4 w-4 mr-2" />
                Delegate New Task
              </Button>
              <Button
                variant="ghost"
                className="w-full border border-accent-danger/20 text-accent-danger hover:bg-accent-danger/10 hover:border-accent-danger/50"
                disabled={!activeStream}
              >
                <StopCircle className="h-4 w-4 mr-2" />
                Force Stop
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
