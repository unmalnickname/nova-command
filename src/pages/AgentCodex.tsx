import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  Bot, Code, FileText, Search, Bell, Plus, Pause, ArrowDown,
  Download, Settings, StopCircle, Cpu, Clock, DollarSign, Link,
  ChevronRight
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { Badge } from '@/components/atoms/Badge'
import { MetricCard } from '@/components/molecules/MetricCard'

interface Agent {
  id: string
  name: string
  icon: 'bot' | 'code' | 'edit' | 'chart'
  status: 'active' | 'idle' | 'offline'
  statusText: string
}

interface StreamLine {
  id: string
  timestamp: string
  type: 'system' | 'thought' | 'action' | 'success' | 'memory' | 'loading'
  content: string
}

const mockAgents: Agent[] = [
  { id: '1', name: 'Research-Bot', icon: 'bot', status: 'active', statusText: 'Processing query...' },
  { id: '2', name: 'Dev-Agent', icon: 'code', status: 'idle', statusText: 'Idle - Awaiting task' },
  { id: '3', name: 'Writer-Core', icon: 'edit', status: 'offline', statusText: 'Offline' },
  { id: '4', name: 'Analyst-Pro', icon: 'chart', status: 'active', statusText: 'Monitoring trends' },
]

const mockStream: StreamLine[] = [
  { id: '1', timestamp: '10:41:58', type: 'system', content: 'Initialized search module. Loaded 14 knowledge graphs.' },
  { id: '2', timestamp: '10:42:01', type: 'thought', content: 'Analyzing user request: "Find latest developments in quantum computing error correction." Identifying key entities...' },
  { id: '3', timestamp: '10:42:02', type: 'thought', content: 'Entities identified: "Quantum Error Correction", "Surface Codes", "Qubits". Formulating search strategy.' },
  { id: '4', timestamp: '10:42:02', type: 'action', content: '_exec_search_query(q="quantum error correction breakthrough 2024", limit=10)' },
  { id: '5', timestamp: '10:42:04', type: 'success', content: 'Received 10 results from ArXiv, Nature, and TechCrunch. Parsing abstracts...' },
  { id: '6', timestamp: '10:42:05', type: 'thought', content: 'Result #3 looks promising: "Fault-tolerant qubits with new surface code architecture". Analyzing content for relevance to prompt.' },
  { id: '7', timestamp: '10:42:06', type: 'action', content: '_fetch_page_content(url="https://arxiv.org/abs/2405.xxxxx")' },
  { id: '8', timestamp: '10:42:08', type: 'memory', content: 'Writing to long-term storage: Context ID #8821. "Quantum Error Correction" node updated.' },
  { id: '9', timestamp: '10:42:09', type: 'thought', content: 'Synthesizing summary. Checking cross-references with "Google Sycamore" data.' },
  { id: '10', timestamp: '10:42:09', type: 'loading', content: '...' },
]

const typeColors: Record<string, string> = {
  system: 'text-purple-400',
  thought: 'text-yellow-400',
  action: 'text-blue-400',
  success: 'text-green-400',
  memory: 'text-purple-400',
  loading: 'text-accent-cyan',
}

export const AgentCodex = () => {
  const [selectedAgent, setSelectedAgent] = useState('1')
  const [isPaused, setIsPaused] = useState(false)

  return (
    <div className="h-screen flex flex-col bg-nova-bg">
      {/* Top Navigation */}
      <header className="flex-none flex items-center justify-between border-b border-border-subtle px-6 py-3 bg-nova-bg z-20">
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
            <span className="text-white font-medium">Research-Bot</span>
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
                className="w-full bg-nova-input border-none rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-text-muted focus:ring-1 focus:ring-accent-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            <div className="px-3 py-2 text-xs font-semibold text-text-muted uppercase tracking-wider">Active Operations</div>
            {mockAgents.map((agent) => (
              <button
                key={agent.id}
                onClick={() => setSelectedAgent(agent.id)}
                className={cn(
                  'w-full flex items-center gap-3 p-3 rounded-lg text-left group transition-all',
                  selectedAgent === agent.id
                    ? 'bg-accent-primary/10 border border-accent-primary/20'
                    : 'hover:bg-white/5'
                )}
              >
                <div className="relative">
                  <div className={cn(
                    'size-10 rounded-lg flex items-center justify-center transition-colors',
                    selectedAgent === agent.id
                      ? 'bg-accent-primary/20 text-accent-primary'
                      : 'bg-nova-input text-text-muted group-hover:text-white'
                  )}>
                    <Bot className="h-5 w-5" />
                  </div>
                  <span className={cn(
                    'absolute -bottom-1 -right-1 size-3 rounded-full border-2 border-nova-secondary',
                    agent.status === 'active' && 'bg-accent-success',
                    agent.status === 'idle' && 'bg-accent-warning',
                    agent.status === 'offline' && 'bg-text-muted'
                  )} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className={cn(
                    'text-sm font-medium truncate',
                    selectedAgent === agent.id ? 'text-white' : 'text-text-muted'
                  )}>{agent.name}</div>
                  <div className={cn(
                    'text-xs truncate',
                    agent.status === 'active' ? 'text-accent-primary' : 'text-text-muted/60'
                  )}>{agent.statusText}</div>
                </div>
              </button>
            ))}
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
                <span className="size-2 rounded-full bg-accent-success animate-pulse" />
                CONNECTED
              </div>
              <Settings className="h-5 w-5 text-text-muted hover:text-white cursor-pointer" />
              <Download className="h-5 w-5 text-text-muted hover:text-white cursor-pointer" />
            </div>
          </div>

          {/* Terminal Content */}
          <div className="flex-1 overflow-y-auto p-6 font-mono text-sm leading-relaxed relative">
            {/* Watermark */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
              <Bot className="h-96 w-96" />
            </div>

            <div className="relative z-10 space-y-1">
              <div className="text-text-muted/60 select-none border-b border-border-subtle pb-2 mb-4">
                // Session ID: NV-992-ALPHA <br />
                // Connected to Agent: Research-Bot v4.2 <br />
                // Protocol: Secure WebSocket <br />
                // ----------------------------------------
              </div>

              {mockStream.map((line) => (
                <div key={line.id} className="flex gap-4 group hover:bg-white/5 p-1 -mx-1 rounded">
                  <span className="text-text-muted/60 w-24 shrink-0 select-none">[{line.timestamp}]</span>
                  <span className={cn('font-bold w-20 shrink-0 uppercase', typeColors[line.type])}>
                    {line.type === 'loading' ? '...' : line.type}
                  </span>
                  <span className={cn(
                    line.type === 'thought' ? 'text-accent-cyan' : 'text-text-primary/80',
                    line.type === 'memory' && 'italic text-text-muted',
                    line.type === 'loading' && 'animate-pulse'
                  )}>
                    {line.content}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Sticky Bottom Controls */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-nova-secondary/90 backdrop-blur border border-border-subtle rounded-full shadow-2xl z-20">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="flex items-center gap-2 text-xs font-medium text-white hover:text-accent-primary transition-colors"
            >
              <Pause className="h-4 w-4" />
              {isPaused ? 'Resume Stream' : 'Pause Stream'}
            </button>
            <div className="w-px h-4 bg-border-subtle" />
            <button className="flex items-center gap-2 text-xs font-medium text-accent-primary">
              <ArrowDown className="h-4 w-4" />
              Auto-scroll On
            </button>
          </div>
        </main>

        {/* Right Sidebar: Metadata & Actions */}
        <aside className="w-80 flex flex-col border-l border-border-subtle bg-nova-secondary overflow-y-auto">
          <div className="p-6 pb-2">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Agent Status</h3>
              <Badge variant="success">ONLINE</Badge>
            </div>
            <div className="bg-nova-bg rounded-xl p-4 border border-border-subtle mb-6">
              <p className="text-xs font-medium text-text-muted uppercase tracking-wide mb-2">Current Task</p>
              <p className="text-sm font-medium text-white leading-relaxed">
                Synthesizing findings on quantum error correction and preparing a briefing document.
              </p>
              <div className="mt-3 w-full bg-nova-input h-1.5 rounded-full overflow-hidden">
                <div className="bg-accent-primary h-full w-[65%] rounded-full animate-pulse" />
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-[10px] text-text-muted">Progress</span>
                <span className="text-[10px] text-text-muted">65%</span>
              </div>
            </div>
          </div>

          <div className="flex-1 px-6 space-y-6">
            {/* Metrics Grid */}
            <div>
              <h4 className="text-xs font-bold text-text-muted uppercase tracking-wide mb-3">Live Metrics</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-nova-input p-3 rounded-lg border border-border-subtle">
                  <Cpu className="h-5 w-5 text-text-muted mb-1" />
                  <div className="text-xl font-bold text-white">4.2k</div>
                  <div className="text-[10px] text-text-muted">Tokens Used</div>
                </div>
                <div className="bg-nova-input p-3 rounded-lg border border-border-subtle">
                  <Clock className="h-5 w-5 text-text-muted mb-1" />
                  <div className="text-xl font-bold text-white">42m</div>
                  <div className="text-[10px] text-text-muted">Session Time</div>
                </div>
                <div className="bg-nova-input p-3 rounded-lg border border-border-subtle">
                  <Bot className="h-5 w-5 text-text-muted mb-1" />
                  <div className="text-xl font-bold text-white">GPT-4</div>
                  <div className="text-[10px] text-text-muted">Active Model</div>
                </div>
                <div className="bg-nova-input p-3 rounded-lg border border-border-subtle">
                  <DollarSign className="h-5 w-5 text-text-muted mb-1" />
                  <div className="text-xl font-bold text-white">$0.14</div>
                  <div className="text-[10px] text-text-muted">Est. Cost</div>
                </div>
              </div>
            </div>

            {/* Recent Artifacts */}
            <div>
              <h4 className="text-xs font-bold text-text-muted uppercase tracking-wide mb-3">Generated Artifacts</h4>
              <div className="space-y-2">
                <a href="#" className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors group">
                  <div className="size-8 rounded bg-blue-500/10 text-blue-500 flex items-center justify-center">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-text-primary truncate group-hover:text-accent-primary">quantum_summary.md</div>
                    <div className="text-[10px] text-text-muted">2 mins ago</div>
                  </div>
                </a>
                <a href="#" className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors group">
                  <div className="size-8 rounded bg-purple-500/10 text-purple-500 flex items-center justify-center">
                    <Link className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-text-primary truncate group-hover:text-accent-primary">ArXiv References</div>
                    <div className="text-[10px] text-text-muted">5 mins ago</div>
                  </div>
                </a>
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
              <Button variant="ghost" className="w-full border border-accent-danger/20 text-accent-danger hover:bg-accent-danger/10 hover:border-accent-danger/50">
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
