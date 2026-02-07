import { useState, useEffect } from 'react'
import '@/styles/globals.css'
import { MissionControl } from '@/pages/MissionControl'
import { AgentCodex } from '@/pages/AgentCodex'
import { TaskKanban } from '@/pages/TaskKanban'
import { VoiceRoom } from '@/pages/VoiceRoom'
import { DailyStandup } from '@/pages/DailyStandup'
import { MemoryBase } from '@/pages/MemoryBase'
import { AgentFactory } from '@/pages/AgentFactory'
import { Settings } from '@/pages/Settings'
import { ChannelView } from '@/pages/ChannelView'
import { CommandPalette } from '@/components/organisms/CommandPalette'
import { cn } from '@/utils/cn'
import { Radio, LayoutDashboard, Bot, LayoutGrid, X, Calendar, Database, Sparkles, Settings as SettingsIcon, MessageSquare } from 'lucide-react'

type Page = 'mission' | 'codex' | 'kanban' | 'voice' | 'standup' | 'memory' | 'factory' | 'settings' | 'channels'

const pages: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: 'mission', label: 'Mission Control', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'channels', label: 'Channels', icon: <MessageSquare className="h-4 w-4" /> },
  { id: 'codex', label: 'Agent Codex', icon: <Bot className="h-4 w-4" /> },
  { id: 'kanban', label: 'Task Kanban', icon: <LayoutGrid className="h-4 w-4" /> },
  { id: 'voice', label: 'Voice Room', icon: <Radio className="h-4 w-4" /> },
  { id: 'standup', label: 'Daily Standup', icon: <Calendar className="h-4 w-4" /> },
  { id: 'memory', label: 'Memory Base', icon: <Database className="h-4 w-4" /> },
  { id: 'factory', label: 'Agent Factory', icon: <Sparkles className="h-4 w-4" /> },
  { id: 'settings', label: 'Settings', icon: <SettingsIcon className="h-4 w-4" /> },
]

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('mission')
  const [showNav, setShowNav] = useState(true)
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)

  // Global keyboard shortcut for command palette (⌘+K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const renderPage = () => {
    switch (currentPage) {
      case 'channels':
        return <ChannelView />
      case 'codex':
        return <AgentCodex />
      case 'kanban':
        return <TaskKanban />
      case 'voice':
        return <VoiceRoom />
      case 'standup':
        return <DailyStandup />
      case 'memory':
        return <MemoryBase />
      case 'factory':
        return <AgentFactory />
      case 'settings':
        return <Settings />
      default:
        return <MissionControl />
    }
  }

  return (
    <div className="relative h-screen">
      {/* Floating Navigation - hover to expand */}
      <div
        className="fixed top-4 left-1/2 -translate-x-1/2 z-50"
        onMouseEnter={() => setShowNav(true)}
        onMouseLeave={() => setShowNav(false)}
      >
        {showNav ? (
          <div className="flex items-center gap-1 p-1 bg-nova-secondary/95 backdrop-blur-md border border-border-subtle rounded-full shadow-2xl transition-all">
            {pages.map((page) => (
              <button
                key={page.id}
                onClick={() => setCurrentPage(page.id)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all',
                  currentPage === page.id
                    ? 'bg-accent-primary text-white shadow-lg shadow-accent-primary/25'
                    : 'text-text-muted hover:text-white hover:bg-white/5'
                )}
              >
                {page.icon}
                <span className="hidden md:inline">{page.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="px-4 py-2 bg-nova-secondary/80 backdrop-blur-md border border-border-subtle rounded-full shadow-lg text-text-muted text-sm cursor-pointer hover:text-white transition-colors">
            {pages.find(p => p.id === currentPage)?.icon}
          </div>
        )}
      </div>

      {/* Page Content */}
      {renderPage()}

      {/* Command Palette */}
      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        items={[
          { id: 'mission', label: 'Go to Mission Control', icon: <LayoutDashboard className="h-4 w-4" />, group: 'Navigation', shortcut: ['⌘', '1'], onSelect: () => setCurrentPage('mission') },
          { id: 'channels', label: 'Go to Channels', icon: <MessageSquare className="h-4 w-4" />, group: 'Navigation', shortcut: ['⌘', '2'], onSelect: () => setCurrentPage('channels') },
          { id: 'codex', label: 'Go to Agent Codex', icon: <Bot className="h-4 w-4" />, group: 'Navigation', shortcut: ['⌘', '3'], onSelect: () => setCurrentPage('codex') },
          { id: 'kanban', label: 'Go to Task Kanban', icon: <LayoutGrid className="h-4 w-4" />, group: 'Navigation', shortcut: ['⌘', '4'], onSelect: () => setCurrentPage('kanban') },
          { id: 'voice', label: 'Go to Voice Room', icon: <Radio className="h-4 w-4" />, group: 'Navigation', onSelect: () => setCurrentPage('voice') },
          { id: 'standup', label: 'Go to Daily Standup', icon: <Calendar className="h-4 w-4" />, group: 'Navigation', onSelect: () => setCurrentPage('standup') },
          { id: 'memory', label: 'Go to Memory Base', icon: <Database className="h-4 w-4" />, group: 'Navigation', onSelect: () => setCurrentPage('memory') },
          { id: 'factory', label: 'Go to Agent Factory', icon: <Sparkles className="h-4 w-4" />, group: 'Navigation', onSelect: () => setCurrentPage('factory') },
          { id: 'settings', label: 'Open Settings', icon: <SettingsIcon className="h-4 w-4" />, group: 'Navigation', shortcut: ['⌘', ','], onSelect: () => setCurrentPage('settings') },
        ]}
      />
    </div>
  )
}

export default App
