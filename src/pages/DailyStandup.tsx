import { useState } from 'react'
import { useQuery, useAction } from 'convex/react'
import { api } from '../../convex/_generated/api'
import type { Doc, Id } from '../../convex/_generated/dataModel'
import { cn } from '@/utils/cn'
import {
  Rocket, Bot, CheckCircle, Circle, AlertTriangle, Clock,
  Play, Pause, Calendar, ArrowRight, Sparkles, History, FileText
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { EmptyState } from '@/components/atoms/EmptyState'
import { useNavigation } from '@/contexts/NavigationContext'
import { useToast } from '@/contexts/ToastContext'

interface StandupEntry {
  id: string
  date: string
  time: string
  title: string
  isActive?: boolean
  isCompleted?: boolean
}

interface AgentStatus {
  id: string
  name: string
  status: 'online' | 'idle' | 'offline'
}

interface StandupItem {
  id: string
  type: 'completed' | 'in-progress' | 'blocked'
  title: string
  agent?: string
  details?: string
}

// Type for agent updates from standups (matches schema)
interface AgentUpdate {
  agentId: Id<'agents'>
  agentName: string
  status: string
  tasksCompleted: number
  tasksInProgress: number
  summary: string
}

export const DailyStandup = () => {
  const { navigate } = useNavigation()
  const toast = useToast()
  const [isPlaying, setIsPlaying] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [, setSpeechUtterance] = useState<SpeechSynthesisUtterance | null>(null)

  // Convex queries
  const todayStandup = useQuery(api.standups.getToday)
  const recentStandups = useQuery(api.standups.listRecent, { limit: 7 })
  const agents = useQuery(api.agents.list)
  const tasks = useQuery(api.tasks.list)
  const generateStandup = useAction(api.standups.generate)

  // Transform recent standups to timeline format
  const timeline: StandupEntry[] = (recentStandups || []).map((standup: Doc<'standups'>, index: number) => {
    const date = new Date(standup.date)
    const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    const formattedTime = standup.generatedAt
      ? new Date(standup.generatedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      : '09:00 AM'
    return {
      id: standup._id,
      date: formattedDate,
      time: formattedTime,
      title: standup.summary.split('.')[0] || 'Daily Standup',
      isActive: index === 0,
      isCompleted: index > 0,
    }
  })

  // Transform agents to status format
  const agentStatuses: AgentStatus[] = (agents || []).map((agent: Doc<'agents'>) => ({
    id: agent._id,
    name: agent.name,
    status: agent.status === 'active' ? 'online' : agent.status as 'online' | 'idle' | 'offline',
  }))

  // Get task counts from standup or calculate from tasks
  const completedTasks = tasks?.filter((t: Doc<'tasks'>) => t.status === 'done') || []
  const inProgressTasks = tasks?.filter((t: Doc<'tasks'>) => t.status === 'in_progress' || t.status === 'assigned') || []
  const blockedTasks = tasks?.filter((t: Doc<'tasks'>) => t.status === 'blocked') || []

  // Build standup items from agent updates or tasks
  const completedItems: StandupItem[] = todayStandup?.agentUpdates
    ?.filter((u: AgentUpdate) => u.tasksCompleted > 0)
    .map((update: AgentUpdate, i: number) => ({
      id: `completed-${i}`,
      type: 'completed' as const,
      title: update.summary,
      agent: update.agentName,
    })) || completedTasks.slice(0, 5).map((task: Doc<'tasks'>) => ({
      id: `task-${task._id}`,
      type: 'completed' as const,
      title: task.title,
      agent: 'Agent',
    }))

  const inProgressItems: StandupItem[] = todayStandup?.agentUpdates
    ?.filter((u: AgentUpdate) => u.tasksInProgress > 0)
    .map((update: AgentUpdate, i: number) => ({
      id: `progress-${i}`,
      type: 'in-progress' as const,
      title: update.summary,
      agent: update.agentName,
      details: `${update.tasksInProgress} task${update.tasksInProgress > 1 ? 's' : ''} in progress`,
    })) || inProgressTasks.slice(0, 5).map((task: Doc<'tasks'>) => ({
      id: `task-${task._id}`,
      type: 'in-progress' as const,
      title: task.title,
      agent: 'Agent',
      details: task.progress ? `${task.progress}% complete` : undefined,
    }))

  const blockedItems: StandupItem[] = blockedTasks.map((task: Doc<'tasks'>) => ({
    id: `blocked-${task._id}`,
    type: 'blocked' as const,
    title: task.title,
    agent: 'Agent',
    details: 'Blocked',
  }))

  // Handle generate standup
  const handleGenerate = async () => {
    setIsGenerating(true)
    try {
      await generateStandup({})
      toast.success('Standup Generated', 'New standup is ready')
    } catch (error) {
      toast.error('Failed to Generate', error instanceof Error ? error.message : 'Please try again')
    } finally {
      setIsGenerating(false)
    }
  }

  // Handle audio narration using Web Speech API
  const handlePlayNarration = () => {
    if (!window.speechSynthesis) {
      console.error('Speech synthesis not supported')
      return
    }

    if (isPlaying) {
      // Stop current playback
      window.speechSynthesis.cancel()
      setIsPlaying(false)
      setSpeechUtterance(null)
      return
    }

    // Build narration text from standup data
    const completedText = completedItems.length > 0
      ? `Completed items: ${completedItems.map(i => i.title).join('. ')}.`
      : 'No completed items.'

    const inProgressText = inProgressItems.length > 0
      ? `In progress: ${inProgressItems.map(i => i.title).join('. ')}.`
      : 'No items in progress.'

    const blockedText = blockedItems.length > 0
      ? `Blockers: ${blockedItems.map(i => i.title).join('. ')}.`
      : ''

    const summaryText = todayStandup?.summary || 'No summary available yet. Generate a standup to get started.'

    const narrationText = `
      Good morning team. This is your daily standup for ${formattedToday}.
      ${completedText}
      ${inProgressText}
      ${blockedText}
      AI Summary: ${summaryText}
    `

    const utterance = new SpeechSynthesisUtterance(narrationText)
    utterance.rate = 0.95
    utterance.pitch = 1.0

    // Try to use a more natural voice if available
    const voices = window.speechSynthesis.getVoices()
    const preferredVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Samantha'))
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    utterance.onend = () => {
      setIsPlaying(false)
      setSpeechUtterance(null)
    }

    utterance.onerror = (event) => {
      setIsPlaying(false)
      setSpeechUtterance(null)
      toast.error('Speech Error', event.error || 'Failed to play narration')
    }

    setSpeechUtterance(utterance)
    setIsPlaying(true)
    window.speechSynthesis.speak(utterance)
  }

  // Format today's date
  const today = new Date()
  const formattedToday = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  return (
    <div className="h-screen flex flex-col bg-nova-bg overflow-hidden">
      {/* Header */}
      <header className="flex h-14 items-center justify-between border-b border-border-subtle px-6 shrink-0">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="size-10 bg-accent-primary rounded-lg flex items-center justify-center text-white shadow-lg shadow-accent-primary/20">
              <Rocket className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Nova Command</h1>
              <p className="text-xs text-text-muted font-medium uppercase tracking-wider">AI Fleet Management</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-2 ml-10">
            <Button variant="ghost" size="sm" onClick={() => navigate('mission')}>Dashboard</Button>
            <Button variant="ghost" size="sm" className="text-accent-primary border-b-2 border-accent-primary rounded-none pb-1">Daily Standup</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('agents')}>AI Agents</Button>
          </nav>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={() => navigate('settings')} className="p-0">
          <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" alt="User" size="sm" />
        </Button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar: Timeline */}
        <aside className="w-72 border-r border-border-subtle flex flex-col p-6 overflow-y-auto shrink-0 bg-nova-secondary">
          <h3 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-8">Standup Pulse</h3>

          <div className="relative space-y-8">
            {/* Vertical Line */}
            <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-accent-primary to-nova-bg opacity-20" />

            {timeline.length === 0 && (
              <EmptyState
                icon={<History className="h-8 w-8" />}
                title="No standups yet"
                description="Generate your first standup to get started"
                actionLabel="Generate First Standup"
                onAction={handleGenerate}
              />
            )}
            {timeline.map((entry) => (
              <div key={entry.id} className={cn('relative pl-8 group cursor-pointer', !entry.isActive && 'opacity-60 hover:opacity-100 transition-opacity')}>
                <div className={cn(
                  'absolute left-0 top-1.5 size-6 rounded-full flex items-center justify-center z-10',
                  entry.isActive ? 'bg-accent-primary ring-4 ring-accent-primary/20' : 'bg-nova-input'
                )}>
                  {entry.isCompleted ? (
                    <CheckCircle className="h-3 w-3 text-white" />
                  ) : (
                    <Circle className="h-3 w-3 text-white" />
                  )}
                </div>
                <div>
                  <p className={cn('text-sm font-bold', entry.isActive ? 'text-accent-primary' : 'text-white')}>{entry.date}: {entry.title}</p>
                  <p className="text-xs text-text-muted">{entry.isActive ? 'Today' : 'Yesterday'} • {entry.time}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Agent Status */}
          <div className="mt-auto pt-8 border-t border-border-subtle">
            <p className="text-xs font-bold uppercase tracking-widest text-text-muted mb-4">Active Agents</p>
            <div className="space-y-3">
              {agentStatuses.map((agent) => (
                <div key={agent.id} className="flex items-center gap-3">
                  <div className={cn(
                    'size-2 rounded-full',
                    agent.status === 'online' && 'bg-accent-success animate-pulse',
                    agent.status === 'idle' && 'bg-accent-warning',
                    agent.status === 'offline' && 'bg-text-muted/40'
                  )} />
                  <span className={cn('text-xs font-medium', agent.status === 'offline' && 'text-text-muted/60')}>{agent.name}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Report */}
        <section className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Report Header */}
            <div className="flex flex-wrap items-center justify-between gap-6 bg-nova-secondary/70 backdrop-blur-md border border-border-subtle p-6 rounded-xl border-l-4 border-l-accent-primary">
              <div className="flex items-center gap-4">
                <div className="size-14 bg-nova-bg rounded-xl flex items-center justify-center border border-border-subtle">
                  <Bot className="h-8 w-8 text-accent-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">Automated Standup: {formattedToday}</h2>
                  <p className="text-text-muted flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Narrated by Lead Agent Delta • Sprint Alpha v2.4
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleGenerate}
                  variant="secondary"
                  loading={isGenerating}
                  disabled={isGenerating}
                >
                  <Sparkles className="h-4 w-4" />
                  Generate
                </Button>
                <Button
                  onClick={handlePlayNarration}
                  className="flex items-center gap-2"
                  disabled={!window.speechSynthesis}
                  title={!window.speechSynthesis ? 'Speech synthesis not supported in this browser' : ''}
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {isPlaying ? 'Stop' : 'Play'} Narration
                </Button>
              </div>
            </div>

            {/* Completed Section */}
            <div className="bg-nova-secondary/50 rounded-xl border border-border-subtle p-6">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="h-5 w-5 text-accent-success" />
                <h3 className="text-lg font-bold text-white">Completed Yesterday</h3>
                <Badge variant="success">{completedItems.length}</Badge>
              </div>
              <div className="space-y-3">
                {completedItems.map((item) => (
                  <div key={item.id} className="flex items-start gap-3 p-3 bg-nova-bg/50 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-accent-success mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-white">{item.title}</p>
                      <p className="text-xs text-text-muted mt-1">by {item.agent}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* In Progress Section */}
            <div className="bg-nova-secondary/50 rounded-xl border border-border-subtle p-6">
              <div className="flex items-center gap-3 mb-4">
                <Clock className="h-5 w-5 text-accent-primary" />
                <h3 className="text-lg font-bold text-white">In Progress Today</h3>
                <Badge variant="primary">{inProgressItems.length}</Badge>
              </div>
              <div className="space-y-3">
                {inProgressItems.map((item) => (
                  <div key={item.id} className="flex items-start gap-3 p-3 bg-nova-bg/50 rounded-lg">
                    <div className="size-4 mt-0.5 shrink-0 rounded-full border-2 border-accent-primary border-t-transparent animate-spin" />
                    <div className="flex-1">
                      <p className="text-sm text-white">{item.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-xs text-text-muted">by {item.agent}</p>
                        {item.details && (
                          <>
                            <span className="text-text-muted/40">•</span>
                            <p className="text-xs text-accent-cyan">{item.details}</p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Blocked Section */}
            {blockedItems.length > 0 && (
              <div className="bg-accent-danger/5 rounded-xl border border-accent-danger/20 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <AlertTriangle className="h-5 w-5 text-accent-danger" />
                  <h3 className="text-lg font-bold text-white">Blockers</h3>
                  <Badge variant="danger">{blockedItems.length}</Badge>
                </div>
                <div className="space-y-3">
                  {blockedItems.map((item) => (
                    <div key={item.id} className="flex items-start gap-3 p-3 bg-nova-bg/50 rounded-lg border border-accent-danger/20">
                      <AlertTriangle className="h-4 w-4 text-accent-danger mt-0.5 shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-white">{item.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-text-muted">by {item.agent}</p>
                          {item.details && (
                            <>
                              <span className="text-text-muted/40">•</span>
                              <p className="text-xs text-accent-warning">{item.details}</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Summary */}
            <div className="bg-gradient-to-r from-accent-primary/10 to-accent-cyan/10 rounded-xl border border-accent-primary/20 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Bot className="h-5 w-5 text-accent-primary" />
                <h3 className="text-lg font-bold text-white">AI Summary</h3>
              </div>
              {todayStandup ? (
                <>
                  <p className="text-text-primary leading-relaxed mb-4">
                    {todayStandup.summary}
                  </p>
                  {todayStandup.highlights.length > 0 && (
                    <ul className="space-y-2">
                      {todayStandup.highlights.map((highlight: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-text-muted">
                          <CheckCircle className="h-4 w-4 text-accent-success mt-0.5 shrink-0" />
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <EmptyState
                  icon={<FileText className="h-8 w-8" />}
                  title="No standup generated"
                  description="Generate today's standup to see updates"
                  actionLabel="Generate AI Standup"
                  onAction={handleGenerate}
                />
              )}
              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border-subtle">
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <ArrowRight className="h-4 w-4 text-accent-primary" />
                  <span>
                    {todayStandup?.generatedAt
                      ? `Generated ${new Date(todayStandup.generatedAt).toLocaleTimeString()}`
                      : 'Next standup available now'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
