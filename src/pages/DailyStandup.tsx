import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  Rocket, Bot, CheckCircle, Circle, AlertTriangle, Clock,
  ChevronRight, Play, Pause, Volume2, Calendar, ArrowRight
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'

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

const mockTimeline: StandupEntry[] = [
  { id: '1', date: 'Feb 24', time: '09:00 AM', title: 'Operational Sync', isActive: true },
  { id: '2', date: 'Feb 23', time: '08:45 AM', title: 'Sprint Alpha', isCompleted: true },
  { id: '3', date: 'Feb 22', time: '09:00 AM', title: 'Weekend Review', isCompleted: true },
]

const mockAgents: AgentStatus[] = [
  { id: '1', name: 'Lead Agent Delta', status: 'online' },
  { id: '2', name: 'Ops-Bot Omega', status: 'online' },
  { id: '3', name: 'Archive-Scan-1', status: 'offline' },
]

const mockCompleted: StandupItem[] = [
  { id: '1', type: 'completed', title: 'Deployed new sentiment analysis model to production', agent: 'ML-Agent' },
  { id: '2', type: 'completed', title: 'Completed data pipeline optimization - 40% faster ingestion', agent: 'Data-Bot' },
  { id: '3', type: 'completed', title: 'Updated security protocols across all fleet nodes', agent: 'Security-Agent' },
]

const mockInProgress: StandupItem[] = [
  { id: '1', type: 'in-progress', title: 'Training new NLP model on customer feedback dataset', agent: 'ML-Agent', details: '67% complete' },
  { id: '2', type: 'in-progress', title: 'Migrating legacy database to cloud infrastructure', agent: 'Ops-Bot', details: 'ETA: 4 hours' },
]

const mockBlocked: StandupItem[] = [
  { id: '1', type: 'blocked', title: 'API rate limiting issue with third-party vendor', agent: 'Integration-Bot', details: 'Awaiting vendor response' },
]

export const DailyStandup = () => {
  const [isPlaying, setIsPlaying] = useState(false)

  return (
    <div className="h-screen flex flex-col bg-nova-bg overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border-subtle px-6 py-3 shrink-0">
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
          <nav className="hidden md:flex items-center gap-6 ml-10">
            <a className="text-sm font-medium text-text-muted hover:text-accent-primary transition-colors" href="#">Dashboard</a>
            <a className="text-sm font-bold text-accent-primary border-b-2 border-accent-primary pb-1" href="#">Daily Standup</a>
            <a className="text-sm font-medium text-text-muted hover:text-accent-primary transition-colors" href="#">AI Agents</a>
          </nav>
        </div>
        <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" alt="User" size="sm" />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar: Timeline */}
        <aside className="w-72 border-r border-border-subtle flex flex-col p-6 overflow-y-auto shrink-0">
          <h3 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-8">Standup Pulse</h3>

          <div className="relative space-y-8">
            {/* Vertical Line */}
            <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-accent-primary to-nova-bg opacity-20" />

            {mockTimeline.map((entry) => (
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
              {mockAgents.map((agent) => (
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
                  <h2 className="text-2xl font-bold text-white tracking-tight">Automated Standup: Feb 24</h2>
                  <p className="text-text-muted flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Narrated by Lead Agent Delta • Sprint Alpha v2.4
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setIsPlaying(!isPlaying)}
                className="flex items-center gap-2"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isPlaying ? 'Pause' : 'Play'} Narration
              </Button>
            </div>

            {/* Completed Section */}
            <div className="bg-nova-secondary/50 rounded-xl border border-border-subtle p-6">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="h-5 w-5 text-accent-success" />
                <h3 className="text-lg font-bold text-white">Completed Yesterday</h3>
                <Badge variant="success">{mockCompleted.length}</Badge>
              </div>
              <div className="space-y-3">
                {mockCompleted.map((item) => (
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
                <Badge variant="primary">{mockInProgress.length}</Badge>
              </div>
              <div className="space-y-3">
                {mockInProgress.map((item) => (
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
            {mockBlocked.length > 0 && (
              <div className="bg-accent-danger/5 rounded-xl border border-accent-danger/20 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <AlertTriangle className="h-5 w-5 text-accent-danger" />
                  <h3 className="text-lg font-bold text-white">Blockers</h3>
                  <Badge variant="danger">{mockBlocked.length}</Badge>
                </div>
                <div className="space-y-3">
                  {mockBlocked.map((item) => (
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
              <p className="text-text-primary leading-relaxed">
                Fleet operations are running at <span className="text-accent-success font-bold">94% efficiency</span>.
                The ML training pipeline is progressing well. One blocker requires attention regarding third-party API limits.
                Recommend escalating vendor communication to unblock integration work.
              </p>
              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border-subtle">
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <ArrowRight className="h-4 w-4 text-accent-primary" />
                  <span>Next standup in 23h 45m</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
