import { useState, useEffect, useRef, useMemo } from 'react'
import { cn } from '@/utils/cn'
import {
  Bot, FileText, Bell, Plus, Pause, ArrowDown,
  Download, Settings, StopCircle, Cpu, Clock, DollarSign,
  ChevronRight, Play, RefreshCw, Zap, CheckCircle, X, Send, Mail
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { Badge } from '@/components/atoms/Badge'
import { SearchInput, Textarea } from '@/components/atoms/Input'
import { EmptyState } from '@/components/atoms/EmptyState'
import { useNavigation } from '@/contexts/NavigationContext'
import { useToast } from '@/contexts/ToastContext'
import {
  useCodexAgents,
  useAgentActiveStream,
  useAgentStreamHistory,
} from '@/hooks/useMissionControl'
import {
  useDelegateTask,
  useStopTask,
} from '@/hooks/useClaudeFlow'
import { useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'

interface StreamHistoryRun {
  runId: string
  prompt?: string
  status: string
  progress?: number
  startedAt?: number
  completedAt?: number
  duration?: number
}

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
  const { navigate, navigateToDM } = useNavigation()
  const toast = useToast()
  const agents = useCodexAgents()
  const { delegate } = useDelegateTask()
  const { stop } = useStopTask()
  const createAgent = useMutation(api.agents.create)
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null)
  const [isDelegating, setIsDelegating] = useState(false)
  const [isStopping, setIsStopping] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [autoScroll, setAutoScroll] = useState(true)
  const [filter, setFilter] = useState('')
  const [activeTab, setActiveTab] = useState<'live' | 'errors' | 'history'>('live')
  const [showDelegateModal, setShowDelegateModal] = useState(false)
  const [delegateTaskPrompt, setDelegateTaskPrompt] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const [showStopConfirm, setShowStopConfirm] = useState(false)
  const [showDeployModal, setShowDeployModal] = useState(false)
  const [newAgentName, setNewAgentName] = useState('')
  const [newAgentType, setNewAgentType] = useState('coder')
  const [newAgentTask, setNewAgentTask] = useState('')
  const [isDeploying, setIsDeploying] = useState(false)
  const terminalRef = useRef<HTMLDivElement>(null)

  // Use first agent as default if none selected
  const effectiveSelectedId = selectedAgentId || (agents && agents.length > 0 ? agents[0].id : null)
  const selectedAgent = agents?.find(a => a.id === effectiveSelectedId)

  // Get active stream for selected agent
  const activeStream = useAgentActiveStream(
    effectiveSelectedId ? effectiveSelectedId as Id<"agents"> : undefined
  )

  // Get stream history for selected agent
  const streamHistory = useAgentStreamHistory(
    effectiveSelectedId ? effectiveSelectedId as Id<"agents"> : undefined,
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
  const [currentTime, setCurrentTime] = useState(() => Date.now())

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 60000)
    return () => clearInterval(interval)
  }, [])

  const metrics = useMemo(() => ({
    tokensUsed: activeStream ? activeStream.lines.length * 150 : 0,
    sessionTime: activeStream?.startedAt
      ? Math.floor((currentTime - activeStream.startedAt) / 60000)
      : 0,
    estimatedCost: activeStream ? (activeStream.lines.length * 0.003).toFixed(3) : '0.00',
  }), [activeStream, currentTime])

  // Export stream to file
  const handleExportStream = async () => {
    if (!activeStream && !streamHistory?.length) return

    setIsExporting(true)
    try {
      const data = {
        agent: selectedAgent?.name,
        exportedAt: new Date().toISOString(),
        activeStream: activeStream ? {
          runId: activeStream.runId,
          prompt: activeStream.prompt,
          lines: activeStream.lines,
        } : null,
        history: streamHistory,
      }

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${selectedAgent?.name || 'agent'}-stream-${Date.now()}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      toast.success('Stream exported', `Downloaded ${selectedAgent?.name || 'agent'}-stream.json`)
    } catch (error) {
      toast.error(
        'Export failed',
        error instanceof Error ? error.message : 'Failed to export stream'
      )
    } finally {
      setIsExporting(false)
    }
  }

  // Delegate new task to agent via claude-flow
  const handleDelegateTask = async () => {
    if (!delegateTaskPrompt.trim() || !selectedAgent || !effectiveSelectedId) return

    setIsDelegating(true)
    try {
      const result = await delegate({
        agentId: effectiveSelectedId as Id<'agents'>,
        prompt: delegateTaskPrompt,
      })

      toast.success(
        `Task delegated to ${selectedAgent.name}`,
        `Run ID: ${result.runId}`
      )
      setDelegateTaskPrompt('')
      setShowDelegateModal(false)
    } catch (error) {
      toast.error(
        'Delegation failed',
        error instanceof Error ? error.message : 'Unknown error occurred'
      )
    } finally {
      setIsDelegating(false)
    }
  }

  // Deploy new agent via Convex
  const handleDeployAgent = async () => {
    if (!newAgentName.trim()) return

    setIsDeploying(true)
    try {
      // Create agent in Convex database
      const agentId = await createAgent({
        name: newAgentName,
        role: newAgentType,
        status: 'online',
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${newAgentName.toLowerCase().replace(/\s+/g, '-')}`,
        color: getAgentColor(newAgentType),
      })

      // Auto-select the new agent
      setSelectedAgentId(agentId)

      // If a task was provided, delegate it immediately
      if (newAgentTask.trim()) {
        try {
          const result = await delegate({
            agentId: agentId as Id<'agents'>,
            prompt: newAgentTask,
          })
          toast.success(
            `Agent ${newAgentName} deployed & task assigned`,
            `Run ID: ${result.runId}`
          )
        } catch (delegateError) {
          // Agent created but task failed - still show success for agent
          toast.warning(
            `Agent ${newAgentName} deployed`,
            'Task delegation failed - you can try again from the sidebar'
          )
        }
      } else {
        toast.success(
          `Agent ${newAgentName} deployed`,
          `Type: ${newAgentType} • Ready to receive tasks`
        )
      }

      // Reset form
      setNewAgentName('')
      setNewAgentType('coder')
      setNewAgentTask('')
      setShowDeployModal(false)
    } catch (error) {
      toast.error(
        'Deployment failed',
        error instanceof Error ? error.message : 'Unknown error occurred'
      )
    } finally {
      setIsDeploying(false)
    }
  }

  // Get color based on agent type
  const getAgentColor = (type: string): string => {
    const colors: Record<string, string> = {
      coder: '#3B82F6',      // Blue
      researcher: '#8B5CF6', // Purple
      tester: '#10B981',     // Green
      reviewer: '#F59E0B',   // Amber
      planner: '#EC4899',    // Pink
      analyst: '#06B6D4',    // Cyan
    }
    return colors[type] || '#6B7280'
  }

  // Force stop agent stream via claude-flow
  const handleForceStop = async () => {
    if (!activeStream || !selectedAgent) return

    setIsStopping(true)
    try {
      await stop({
        runId: activeStream.runId,
        reason: 'User requested force stop',
      })

      toast.warning(
        `Force stopping ${selectedAgent.name}`,
        'The agent stream is being terminated'
      )
      setShowStopConfirm(false)
    } catch (error) {
      toast.error(
        'Stop failed',
        error instanceof Error ? error.message : 'Failed to stop agent'
      )
    } finally {
      setIsStopping(false)
    }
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
          <nav className="hidden md:flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('mission')}>Dashboard</Button>
            <Button variant="ghost" size="sm" className="text-accent-primary">Agents</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('channels')}>Knowledge Base</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('settings')}>Settings</Button>
          </nav>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center gap-2 text-sm text-text-muted">
            <span>Agents</span>
            <ChevronRight className="h-4 w-4" />
            <span className="text-white font-medium">{selectedAgent?.name || 'Select Agent'}</span>
          </div>
          <div className="h-6 w-px bg-border-subtle" />
          <Button variant="ghost" size="icon-sm" onClick={() => navigate('mission')}>
            <Bell className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => navigate('settings')} className="p-0">
            <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=nova" alt="User" size="sm" />
          </Button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Agent Roster */}
        <aside className="w-72 flex flex-col border-r border-border-subtle bg-nova-secondary hidden md:flex">
          <div className="p-4 border-b border-border-subtle">
            <SearchInput
              placeholder="Filter agents..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              onClear={() => setFilter('')}
            />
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
              <div key={agent.id} className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  onClick={() => setSelectedAgentId(agent.id)}
                  className={cn(
                    'flex-1 h-auto justify-start p-3',
                    selectedAgentId === agent.id
                      ? 'bg-accent-primary/10 border border-accent-primary/20'
                      : ''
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
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    navigateToDM(agent.id)
                  }}
                  className="shrink-0 text-text-muted hover:text-accent-primary"
                  title={`Message ${agent.name}`}
                >
                  <Mail className="h-4 w-4" />
                </Button>
              </div>
            ))}

            {filteredAgents?.length === 0 && agents && (
              <EmptyState
                variant="compact"
                title="No agents found"
                description="Try adjusting your search or deploy a new agent"
              />
            )}
          </div>

          <div className="p-4 border-t border-border-subtle">
            <Button
              variant="ghost"
              onClick={() => setShowDeployModal(true)}
              className="w-full justify-center border border-dashed border-text-muted/30 hover:border-accent-primary/50 hover:text-accent-primary"
            >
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
              <Button
                variant={activeTab === 'live' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('live')}
                className={cn(
                  "text-xs",
                  activeTab === 'live' && "shadow-lg shadow-accent-primary/20"
                )}
              >
                Live Feed
              </Button>
              <Button
                variant={activeTab === 'errors' ? 'danger' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('errors')}
                className={cn(
                  "text-xs",
                  activeTab === 'errors' && "shadow-lg shadow-accent-danger/20"
                )}
              >
                Errors
              </Button>
              <Button
                variant={activeTab === 'history' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('history')}
                className={cn(
                  "text-xs",
                  activeTab === 'history' && "shadow-lg shadow-accent-primary/20"
                )}
              >
                History
              </Button>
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
              <Button variant="ghost" size="icon-sm" onClick={() => navigate('settings')}>
                <Settings className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleExportStream}
                disabled={isExporting || (!activeStream && !streamHistory?.length)}
                title="Export stream data"
              >
                <Download className={cn(isExporting && "animate-pulse")} />
              </Button>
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
                // Protocol: Secure WebSocket | Tab: {activeTab.toUpperCase()}<br />
                // ----------------------------------------
              </div>

              {/* No agent selected */}
              {!selectedAgent && (
                <div className="text-text-muted text-center py-12">
                  <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Select an agent to view its stream</p>
                </div>
              )}

              {/* HISTORY TAB */}
              {selectedAgent && activeTab === 'history' && (
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-text-muted uppercase mb-3">Stream History for {selectedAgent.name}</p>
                  {streamHistory && streamHistory.length > 0 ? (
                    <div className="space-y-2">
                      {streamHistory.map((run: StreamHistoryRun) => (
                        <div
                          key={run.runId}
                          className="flex items-center gap-3 p-3 rounded bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"
                        >
                          <span className={cn(
                            'size-3 rounded-full',
                            run.status === 'completed' ? 'bg-accent-success' : 'bg-accent-danger'
                          )} />
                          <div className="flex-1">
                            <p className="text-sm text-text-primary truncate">
                              {run.prompt || 'Unknown task'}
                            </p>
                            <p className="text-xs text-text-muted">
                              Status: {run.status} | Duration: {run.duration ? `${Math.floor(run.duration / 1000)}s` : '-'}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      variant="compact"
                      icon={<Clock className="h-8 w-8" />}
                      title="No stream history"
                      description="Previous runs will appear here"
                    />
                  )}
                </div>
              )}

              {/* ERRORS TAB */}
              {selectedAgent && activeTab === 'errors' && (
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-text-muted uppercase mb-3">Errors for {selectedAgent.name}</p>
                  {activeStream?.lines.filter(line => line.type === 'error').length ? (
                    activeStream.lines
                      .filter(line => line.type === 'error')
                      .map((line) => (
                        <div key={line.id} className="flex gap-4 p-2 bg-accent-danger/10 border border-accent-danger/20 rounded">
                          <span className="text-text-muted/40 text-xs font-mono shrink-0 pt-0.5 select-none">
                            {line.timestamp}
                          </span>
                          <span className="text-accent-danger">{line.content}</span>
                        </div>
                      ))
                  ) : (
                    <div className="text-text-muted text-center py-8">
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 text-accent-success opacity-50" />
                      <p>No errors detected</p>
                    </div>
                  )}
                </div>
              )}

              {/* LIVE FEED TAB - Agent selected but no active stream */}
              {selectedAgent && activeTab === 'live' && !activeStream && (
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
                        {streamHistory.map((run: StreamHistoryRun) => (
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

              {/* Active stream output - LIVE TAB only */}
              {activeTab === 'live' && activeStream?.lines.map((line) => (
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

              {/* Loading indicator when stream is active - LIVE TAB only */}
              {activeTab === 'live' && activeStream && (
                <div className="flex gap-4 p-1 -mx-1">
                  <span className="text-text-muted/60 w-24 shrink-0 select-none font-mono">...</span>
                  <span className="text-accent-cyan animate-pulse">...</span>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Bottom Controls */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-nova-secondary/90 backdrop-blur border border-border-subtle rounded-full shadow-2xl z-20">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsPaused(!isPaused)}
              className="text-xs gap-2"
            >
              {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              {isPaused ? 'Resume Stream' : 'Pause Stream'}
            </Button>
            <div className="w-px h-4 bg-border-subtle" />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setAutoScroll(!autoScroll)}
              className={cn(
                "text-xs gap-2",
                autoScroll ? "text-accent-primary" : "text-text-muted"
              )}
            >
              <ArrowDown className="h-4 w-4" />
              Auto-scroll {autoScroll ? 'On' : 'Off'}
            </Button>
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

            {/* Recent Artifacts */}
            <div>
              <h4 className="text-xs font-bold text-text-muted uppercase tracking-wide mb-3">Generated Artifacts</h4>
              <div className="space-y-2">
                {activeStream?.lines.filter(l => l.type === 'output').slice(-2).map((line, i) => (
                  <Button
                    key={i}
                    variant="ghost"
                    onClick={() => {
                      // Copy artifact content to clipboard
                      navigator.clipboard.writeText(line.content)
                      toast.success('Copied to clipboard', 'Artifact content copied')
                    }}
                    className="w-full h-auto justify-start p-2"
                  >
                    <div className="size-8 rounded bg-green-500/10 text-green-500 flex items-center justify-center shrink-0">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <div className="text-sm text-text-primary truncate group-hover:text-accent-primary">
                        {line.content.slice(0, 25)}...
                      </div>
                      <div className="text-[10px] text-text-muted">Click to copy</div>
                    </div>
                  </Button>
                ))}
                {(!activeStream || activeStream.lines.filter(l => l.type === 'output').length === 0) && (
                  <EmptyState
                    variant="compact"
                    title="No artifacts"
                    description="Generated files will appear here"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Actions Footer */}
          <div className="p-6 border-t border-border-subtle bg-nova-bg mt-auto">
            <div className="flex flex-col gap-3">
              <Button
                className="w-full shadow-lg shadow-accent-primary/25"
                onClick={() => setShowDelegateModal(true)}
                disabled={!selectedAgent}
              >
                <Bot className="h-4 w-4 mr-2" />
                Delegate New Task
              </Button>
              <Button
                variant="ghost"
                className="w-full border border-accent-danger/20 text-accent-danger hover:bg-accent-danger/10 hover:border-accent-danger/50"
                disabled={!activeStream}
                onClick={() => setShowStopConfirm(true)}
              >
                <StopCircle className="h-4 w-4 mr-2" />
                Force Stop
              </Button>
            </div>
          </div>
        </aside>
      </div>

      {/* Delegate Task Modal */}
      {showDelegateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowDelegateModal(false)} />
          <div className="relative w-full max-w-lg bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Delegate Task to {selectedAgent?.name}</h3>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowDelegateModal(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="mb-4">
              <label className="text-xs font-bold uppercase text-text-muted mb-2 block">Task Description</label>
              <Textarea
                value={delegateTaskPrompt}
                onChange={(e) => setDelegateTaskPrompt(e.target.value)}
                placeholder="Describe the task you want this agent to perform..."
                rows={4}
                autoFocus
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setShowDelegateModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleDelegateTask}
                loading={isDelegating}
                disabled={!delegateTaskPrompt.trim() || isDelegating}
                className="flex-1"
              >
                <Send className="h-4 w-4" />
                Delegate Task
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Force Stop Confirmation Modal */}
      {showStopConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowStopConfirm(false)} />
          <div className="relative w-full max-w-md bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="size-10 rounded-full bg-accent-danger/20 flex items-center justify-center">
                <StopCircle className="h-5 w-5 text-accent-danger" />
              </div>
              <h3 className="text-lg font-bold text-white">Force Stop Agent?</h3>
            </div>

            <p className="text-text-muted text-sm mb-6">
              This will immediately terminate {selectedAgent?.name}'s current task. Any unsaved progress will be lost.
            </p>

            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setShowStopConfirm(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleForceStop}
                loading={isStopping}
                disabled={isStopping}
                className="flex-1"
              >
                <StopCircle className="h-4 w-4" />
                Force Stop
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Deploy New Agent Modal */}
      {showDeployModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowDeployModal(false)} />
          <div className="relative w-full max-w-lg bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Deploy New Agent</h3>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowDeployModal(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="text-xs font-bold uppercase text-text-muted mb-2 block">Agent Name</label>
                <input
                  type="text"
                  value={newAgentName}
                  onChange={(e) => setNewAgentName(e.target.value)}
                  placeholder="e.g., Research-Bot-Alpha"
                  className="w-full px-3 py-2 bg-nova-input border border-border-subtle rounded-lg text-white placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-text-muted mb-2 block">Agent Type</label>
                <select
                  value={newAgentType}
                  onChange={(e) => setNewAgentType(e.target.value)}
                  className="w-full px-3 py-2 bg-nova-input border border-border-subtle rounded-lg text-white focus:outline-none focus:border-accent-primary"
                >
                  <option value="coder">Coder - Write & edit code</option>
                  <option value="researcher">Researcher - Gather information</option>
                  <option value="tester">Tester - Run tests & QA</option>
                  <option value="reviewer">Reviewer - Code review</option>
                  <option value="planner">Planner - Task planning</option>
                  <option value="analyst">Analyst - Code analysis</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-text-muted mb-2 block">
                  Initial Task <span className="text-text-muted/50">(Optional)</span>
                </label>
                <Textarea
                  value={newAgentTask}
                  onChange={(e) => setNewAgentTask(e.target.value)}
                  placeholder="e.g., Build a React todo app with add, delete, and mark complete features..."
                  rows={3}
                />
                <p className="text-xs text-text-muted/60 mt-1">
                  Leave empty to deploy agent without a task
                </p>
              </div>

              <div className="bg-nova-bg rounded-lg p-3 border border-border-subtle">
                <p className="text-xs text-text-muted">
                  <Bot className="h-4 w-4 inline mr-1" />
                  The agent will be created and {newAgentTask.trim() ? 'immediately start working on your task' : 'ready to receive tasks'}.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setShowDeployModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleDeployAgent}
                loading={isDeploying}
                disabled={!newAgentName.trim() || isDeploying}
                className="flex-1"
              >
                <Bot className="h-4 w-4" />
                Deploy Agent
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
