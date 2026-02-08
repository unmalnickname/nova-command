import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  Code, FileText, FolderOpen, Calendar, Archive, Search,
  RefreshCw, Bell, Save, Eye, Edit3, ChevronDown, Clock
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'

interface MemoryFile {
  id: string
  name: string
  type: 'file' | 'folder'
  icon?: 'file' | 'settings' | 'edit' | 'calendar' | 'archive'
  isActive?: boolean
  children?: MemoryFile[]
}

const mockFiles: MemoryFile[] = [
  { id: '1', name: 'CORE_DIRECTIVES.md', type: 'file', icon: 'file' },
  { id: '2', name: 'PROJECT_OS.md', type: 'file', icon: 'settings' },
  { id: '3', name: 'WORKING.md', type: 'file', icon: 'edit', isActive: true },
  {
    id: '4',
    name: 'Daily_Notes',
    type: 'folder',
    children: [
      { id: '4-1', name: '2026-02-07.md', type: 'file', icon: 'calendar' },
      { id: '4-2', name: '2026-02-06.md', type: 'file', icon: 'calendar' },
      { id: '4-3', name: '2026-02-05.md', type: 'file', icon: 'calendar' },
    ],
  },
  { id: '5', name: 'Archived Context', type: 'file', icon: 'archive' },
]

const mockContent = `# WORKING.md - Current Task State

## Active Sprint: Alpha v2.4

### Current Focus
- [ ] Complete ML model training pipeline
- [ ] Optimize data ingestion performance
- [x] Deploy sentiment analysis to production

### Context
Working on the Nova Command AI Fleet Management platform.
Primary objective is to establish real-time agent monitoring
and orchestration capabilities.

### Notes
- API rate limits may affect integration testing
- Consider caching layer for frequent queries
- Memory sync scheduled for end of sprint

### Dependencies
- OpenClaw v2026.1.30
- Convex DB (rare-bloodhound-226)
- LiveKit (pending setup)

---
*Last updated: Feb 7, 2026 at 14:32*
*Auto-synced by Lead Agent Delta*
`

export const MemoryBase = () => {
  const [expandedFolders, setExpandedFolders] = useState<string[]>(['4'])
  const [isEditing, setIsEditing] = useState(false)
  const [content, setContent] = useState(mockContent)

  const toggleFolder = (id: string) => {
    setExpandedFolders((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    )
  }

  const FileIcon = ({ icon }: { icon?: string }) => {
    switch (icon) {
      case 'settings':
        return <Code className="h-5 w-5 text-accent-primary" />
      case 'edit':
        return <Edit3 className="h-5 w-5 text-accent-primary" />
      case 'calendar':
        return <Calendar className="h-4 w-4 text-text-muted" />
      case 'archive':
        return <Archive className="h-5 w-5 text-text-muted" />
      default:
        return <FileText className="h-5 w-5 text-accent-primary" />
    }
  }

  return (
    <div className="h-screen flex flex-col bg-nova-bg overflow-hidden">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle px-6 bg-nova-secondary">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="size-8 bg-accent-primary rounded flex items-center justify-center text-white">
              <Code className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">Nova Command</h1>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a className="text-sm font-medium text-text-muted hover:text-accent-primary transition-colors" href="#">Dashboard</a>
            <a className="text-sm font-medium text-text-muted hover:text-accent-primary transition-colors" href="#">Agents</a>
            <a className="text-sm font-medium text-accent-primary underline underline-offset-8" href="#">Memory</a>
            <a className="text-sm font-medium text-text-muted hover:text-accent-primary transition-colors" href="#">Logs</a>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative hidden lg:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search knowledge base..."
              className="h-9 w-64 rounded-lg border-none bg-nova-bg pl-10 text-sm text-white placeholder-text-muted focus:ring-1 focus:ring-accent-primary focus:outline-none"
            />
          </div>
          <Button className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Sync Memory
          </Button>
          <div className="h-8 w-px bg-border-subtle" />
          <button className="size-9 flex items-center justify-center rounded-lg border border-border-subtle hover:bg-nova-input">
            <Bell className="h-5 w-5 text-text-muted" />
          </button>
          <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" alt="User" size="sm" />
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        {/* Sidebar: File Tree */}
        <aside className="flex w-72 shrink-0 flex-col border-r border-border-subtle bg-nova-secondary">
          <div className="p-4 flex-1 overflow-y-auto">
            <div className="flex items-center justify-between px-2 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Memory Files</span>
              <FolderOpen className="h-4 w-4 text-text-muted hover:text-accent-primary cursor-pointer" />
            </div>

            <div className="space-y-1">
              {mockFiles.map((file) => (
                <div key={file.id}>
                  {file.type === 'folder' ? (
                    <>
                      <div
                        onClick={() => toggleFolder(file.id)}
                        className="flex items-center gap-2 px-2 py-1.5 text-text-muted cursor-pointer hover:bg-nova-input rounded-lg"
                      >
                        <ChevronDown className={cn('h-4 w-4 transition-transform', !expandedFolders.includes(file.id) && '-rotate-90')} />
                        <FolderOpen className="h-5 w-5" />
                        <span className="text-sm font-medium">{file.name}</span>
                      </div>
                      {expandedFolders.includes(file.id) && file.children && (
                        <div className="ml-6 space-y-1 border-l-2 border-border-subtle">
                          {file.children.map((child) => (
                            <div
                              key={child.id}
                              className="flex items-center gap-2 px-4 py-1.5 hover:bg-accent-primary/10 cursor-pointer rounded-lg transition-colors"
                            >
                              <FileIcon icon={child.icon} />
                              <span className="text-xs font-medium text-text-muted">{child.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div
                      className={cn(
                        'flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-colors',
                        file.isActive ? 'bg-accent-primary/20' : 'hover:bg-nova-input'
                      )}
                    >
                      <FileIcon icon={file.icon} />
                      <span className={cn('text-sm font-medium', file.isActive ? 'text-accent-primary font-bold' : 'text-white')}>{file.name}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Storage Info */}
          <div className="border-t border-border-subtle p-4">
            <div className="flex items-center justify-between bg-nova-bg/50 p-3 rounded-xl">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Storage Used</span>
                <span className="text-sm font-bold text-white">4.2 GB / 10 GB</span>
              </div>
              <div className="size-10 relative">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="text-nova-input" />
                  <circle
                    cx="18"
                    cy="18"
                    r="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeDasharray="42 100"
                    strokeLinecap="round"
                    className="text-accent-primary"
                  />
                </svg>
              </div>
            </div>
          </div>
        </aside>

        {/* Editor */}
        <section className="flex flex-1 flex-col bg-nova-bg">
          {/* Editor Header */}
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-border-subtle px-6">
            <div className="flex items-center gap-3 text-sm text-text-muted">
              <FileText className="h-4 w-4 text-accent-primary" />
              <span className="text-white font-medium">WORKING.md</span>
              <span className="text-text-muted/60">•</span>
              <span className="text-xs">Last edited 2 hours ago</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
                className="flex items-center gap-2"
              >
                {isEditing ? <Eye className="h-4 w-4" /> : <Edit3 className="h-4 w-4" />}
                {isEditing ? 'Preview' : 'Edit'}
              </Button>
              <Button size="sm" className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                Save
              </Button>
            </div>
          </div>

          {/* Editor Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-4xl mx-auto">
              {isEditing ? (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full h-full min-h-[600px] bg-nova-secondary border border-border-subtle rounded-lg p-6 font-mono text-sm text-text-primary focus:ring-1 focus:ring-accent-primary focus:outline-none resize-none"
                />
              ) : (
                <div className="prose prose-invert prose-sm max-w-none">
                  <div className="bg-nova-secondary border border-border-subtle rounded-lg p-6">
                    {content.split('\n').map((line, i) => {
                      if (line.startsWith('# ')) {
                        return <h1 key={i} className="text-2xl font-bold text-white mb-4">{line.replace('# ', '')}</h1>
                      }
                      if (line.startsWith('## ')) {
                        return <h2 key={i} className="text-xl font-bold text-white mt-6 mb-3">{line.replace('## ', '')}</h2>
                      }
                      if (line.startsWith('### ')) {
                        return <h3 key={i} className="text-lg font-bold text-white mt-4 mb-2">{line.replace('### ', '')}</h3>
                      }
                      if (line.startsWith('- [x]')) {
                        return (
                          <div key={i} className="flex items-center gap-2 text-accent-success">
                            <div className="size-4 rounded border-2 border-accent-success bg-accent-success/20 flex items-center justify-center">✓</div>
                            <span className="line-through text-text-muted">{line.replace('- [x] ', '')}</span>
                          </div>
                        )
                      }
                      if (line.startsWith('- [ ]')) {
                        return (
                          <div key={i} className="flex items-center gap-2 text-text-primary">
                            <div className="size-4 rounded border-2 border-text-muted" />
                            <span>{line.replace('- [ ] ', '')}</span>
                          </div>
                        )
                      }
                      if (line.startsWith('- ')) {
                        return <li key={i} className="text-text-muted ml-4">{line.replace('- ', '')}</li>
                      }
                      if (line.startsWith('---')) {
                        return <hr key={i} className="border-border-subtle my-4" />
                      }
                      if (line.startsWith('*')) {
                        return <p key={i} className="text-text-muted/60 text-xs italic">{line.replace(/\*/g, '')}</p>
                      }
                      if (line.trim() === '') {
                        return <br key={i} />
                      }
                      return <p key={i} className="text-text-muted leading-relaxed">{line}</p>
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Status Bar */}
          <div className="h-8 border-t border-border-subtle bg-nova-secondary flex items-center justify-between px-4 text-xs text-text-muted">
            <div className="flex items-center gap-4">
              <span>Markdown</span>
              <span>UTF-8</span>
              <span>LF</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-3 w-3" />
              <span>Auto-save enabled</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
