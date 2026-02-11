import { useState, useEffect } from 'react'
import { cn } from '@/utils/cn'
import {
  Code, FileText, FolderOpen, Calendar, Archive,
  RefreshCw, Bell, Save, Eye, Edit3, ChevronDown, Clock
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { SearchInput, Textarea } from '@/components/atoms/Input'
import { useNavigation } from '@/contexts/NavigationContext'
import { useToast } from '@/contexts/ToastContext'
import { useQuery, useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'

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

const fileContents: Record<string, string> = {
  '1': `# CORE_DIRECTIVES.md

## Primary Objectives
- Maintain system stability at all times
- Protect user data and privacy
- Optimize agent performance

## Security Protocols
- All external connections must be verified
- Rate limiting active on all endpoints
- Encryption required for sensitive data

## Operational Guidelines
1. Log all significant actions
2. Escalate critical issues immediately
3. Maintain 99.9% uptime target

---
*System Core Document - Read Only*
`,
  '2': `# PROJECT_OS.md - Operating System

## System Configuration
- Platform: Nova Command v2.4
- Runtime: Node.js 20 LTS
- Database: Convex (rare-bloodhound-226)

## Environment Variables
\`\`\`
NODE_ENV=production
API_VERSION=v2
REGION=us-east-1
\`\`\`

## Active Services
- Mission Control API
- Agent Orchestration
- Memory Sync
- Telemetry Pipeline

---
*Last updated: Feb 7, 2026*
`,
  '3': `# WORKING.md - Current Task State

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
`,
  '4-1': `# Daily Notes - Feb 7, 2026

## Morning Standup
- Friday reported API optimization complete
- Nova deploying sentiment analysis
- Shuri running load tests

## Tasks Completed
- [x] Deploy PR #247
- [x] Update rate limits
- [x] Sync memory files

## Notes
Weather was good. Team morale high.
`,
  '4-2': `# Daily Notes - Feb 6, 2026

## Morning Standup
- Code review session completed
- Bug fixes deployed to staging

## Tasks Completed
- [x] Fix authentication edge case
- [x] Update documentation
`,
  '4-3': `# Daily Notes - Feb 5, 2026

## Morning Standup
- Sprint planning for v2.4
- Resource allocation finalized

## Tasks Completed
- [x] Sprint kickoff meeting
- [x] Update roadmap
`,
  '5': `# Archived Context

## Previous Sprint: Alpha v2.3

This context has been archived after sprint completion.

### Summary
- Completed 47 tasks
- 3 bugs fixed
- Performance improved by 23%

### Lessons Learned
- Need better test coverage
- Consider caching for hot paths
- Agent coordination improved

---
*Archived: Feb 1, 2026*
`,
}

// Transform Convex docs to MemoryFile format
interface ConvexDoc {
  _id: Id<"documents">
  title: string
  content: string
  path: string
  parentId?: Id<"documents">
  isFolder: boolean
  updatedAt: number
  children?: ConvexDoc[]
}

const transformToMemoryFiles = (docs: ConvexDoc[] | undefined): MemoryFile[] => {
  if (!docs) return mockFiles // Fallback to mock while loading

  return docs.map(doc => ({
    id: doc._id,
    name: doc.title,
    type: doc.isFolder ? 'folder' as const : 'file' as const,
    icon: doc.isFolder ? undefined : (doc.path.includes('agent') ? 'settings' : 'file'),
    children: doc.children ? transformToMemoryFiles(doc.children) : undefined,
  }))
}

export const MemoryBase = () => {
  const { navigate } = useNavigation()
  const toast = useToast()

  // Convex queries and mutations
  const documentsTree = useQuery(api.documents.listAsTree)
  const updateDocument = useMutation(api.documents.update)

  const [expandedFolders, setExpandedFolders] = useState<string[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [activeFileId, setActiveFileId] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [isSyncing, setIsSyncing] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null)

  // Calculate storage stats from documents
  const calculateStorageStats = () => {
    if (!documentsTree) return { used: 0, total: 10 * 1024 * 1024 * 1024, percentage: 0 } // 10GB total

    const calculateSize = (docs: ConvexDoc[]): number => {
      return docs.reduce((total, doc) => {
        const contentSize = new Blob([doc.content || '']).size
        const childrenSize = doc.children ? calculateSize(doc.children) : 0
        return total + contentSize + childrenSize
      }, 0)
    }

    const usedBytes = calculateSize(documentsTree as ConvexDoc[])
    const totalBytes = 10 * 1024 * 1024 * 1024 // 10GB
    const percentage = Math.min((usedBytes / totalBytes) * 100, 100)

    return { used: usedBytes, total: totalBytes, percentage }
  }

  const storageStats = calculateStorageStats()

  // Format bytes to human readable
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  // Get last edited time for active document
  const getLastEditedTime = (): string => {
    if (!activeFileId || !documentsTree) return 'Unknown'

    const findDoc = (docs: ConvexDoc[]): ConvexDoc | undefined => {
      for (const doc of docs) {
        if (doc._id === activeFileId) return doc
        if (doc.children) {
          const found = findDoc(doc.children)
          if (found) return found
        }
      }
      return undefined
    }

    const doc = findDoc(documentsTree as ConvexDoc[])
    if (!doc?.updatedAt) return 'Unknown'

    const now = Date.now()
    const diff = now - doc.updatedAt
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
    return `${days} day${days > 1 ? 's' : ''} ago`
  }

  // Transform Convex docs to MemoryFile format
  const files = transformToMemoryFiles(documentsTree as ConvexDoc[] | undefined)

  // Auto-expand first folder and select first file
  useEffect(() => {
    if (documentsTree && documentsTree.length > 0 && !activeFileId) {
      const firstFolder = documentsTree.find((d: ConvexDoc) => d.isFolder)
      if (firstFolder) {
        setExpandedFolders([firstFolder._id])
      }
      const firstFile = documentsTree.find((d: ConvexDoc) => !d.isFolder)
      if (firstFile) {
        setActiveFileId(firstFile._id)
        setContent(firstFile.content)
      }
    }
  }, [documentsTree, activeFileId])

  // Get the active file info from Convex data
  const getActiveFile = (): MemoryFile | undefined => {
    if (!activeFileId) return undefined

    const findInDocs = (docs: ConvexDoc[]): ConvexDoc | undefined => {
      for (const doc of docs) {
        if (doc._id === activeFileId) return doc
        if (doc.children) {
          const found = findInDocs(doc.children)
          if (found) return found
        }
      }
      return undefined
    }

    const doc = documentsTree ? findInDocs(documentsTree as ConvexDoc[]) : undefined
    if (doc) {
      return {
        id: doc._id,
        name: doc.title,
        type: doc.isFolder ? 'folder' : 'file',
      }
    }
    return undefined
  }

  const activeFile = getActiveFile()

  // Handle file selection
  const handleFileSelect = (fileId: string) => {
    // Find the document content from Convex data
    const findContent = (docs: ConvexDoc[]): string | undefined => {
      for (const doc of docs) {
        if (doc._id === fileId) return doc.content
        if (doc.children) {
          const found = findContent(doc.children)
          if (found !== undefined) return found
        }
      }
      return undefined
    }

    const docContent = documentsTree ? findContent(documentsTree as ConvexDoc[]) : undefined
    setActiveFileId(fileId)
    setContent(docContent || fileContents[fileId] || '# No content available')
    setIsEditing(false)
  }

  // Filter files based on search query
  const filterFiles = (fileList: MemoryFile[]): MemoryFile[] => {
    if (!searchQuery) return fileList
    return fileList.reduce<MemoryFile[]>((acc, file) => {
      if (file.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        acc.push(file)
      } else if (file.children) {
        const filteredChildren = file.children.filter(child =>
          child.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
        if (filteredChildren.length > 0) {
          acc.push({ ...file, children: filteredChildren })
        }
      }
      return acc
    }, [])
  }

  const filteredFiles = filterFiles(files)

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
          <nav className="hidden md:flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('mission')}>Dashboard</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('agents')}>Agents</Button>
            <Button variant="ghost" size="sm" className="text-accent-primary underline underline-offset-8">Memory</Button>
            <Button variant="ghost" size="sm" onClick={() => toast.info('Logs', 'System logs viewer coming soon')}>Logs</Button>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden lg:block">
            <SearchInput
              placeholder="Search knowledge base..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
              className="w-64"
            />
          </div>
          <Button
            className="flex items-center gap-2"
            onClick={async () => {
              setIsSyncing(true)
              try {
                // Trigger a refetch by invalidating the cache
                // Convex automatically handles this, but we simulate a network delay
                // for better UX feedback
                await new Promise(r => setTimeout(r, 500))

                // If we have an active file, refresh its content from the server
                if (activeFileId && documentsTree) {
                  const findContent = (docs: ConvexDoc[]): string | undefined => {
                    for (const doc of docs) {
                      if (doc._id === activeFileId) return doc.content
                      if (doc.children) {
                        const found = findContent(doc.children)
                        if (found !== undefined) return found
                      }
                    }
                    return undefined
                  }
                  const freshContent = findContent(documentsTree as ConvexDoc[])
                  if (freshContent) {
                    setContent(freshContent)
                  }
                }

                setLastSyncTime(new Date())
                toast.success('Memory synced', 'All documents are up to date')
              } catch (error) {
                toast.error('Sync failed', error instanceof Error ? error.message : 'Please check your connection and try again')
              } finally {
                setIsSyncing(false)
              }
            }}
            loading={isSyncing}
            disabled={isSyncing}
          >
            <RefreshCw className="h-4 w-4" />
            Sync Memory
          </Button>
          <div className="h-8 w-px bg-border-subtle" />
          <Button
            variant="secondary"
            size="icon-sm"
            onClick={() => navigate('mission')}
            title="Notifications"
          >
            <Bell className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => navigate('settings')} className="p-0">
            <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" alt="User" size="sm" />
          </Button>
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
              {filteredFiles.length === 0 ? (
                <p className="text-text-muted text-sm px-2 py-4">No files match "{searchQuery}"</p>
              ) : (
                filteredFiles.map((file) => (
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
                                onClick={() => handleFileSelect(child.id)}
                                className={cn(
                                  "flex items-center gap-2 px-4 py-1.5 cursor-pointer rounded-lg transition-colors",
                                  activeFileId === child.id
                                    ? 'bg-accent-primary/20'
                                    : 'hover:bg-accent-primary/10'
                                )}
                              >
                                <FileIcon icon={child.icon} />
                                <span className={cn(
                                  "text-xs font-medium",
                                  activeFileId === child.id ? 'text-accent-primary' : 'text-text-muted'
                                )}>{child.name}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div
                        onClick={() => handleFileSelect(file.id)}
                        className={cn(
                          'flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-colors',
                          activeFileId === file.id ? 'bg-accent-primary/20' : 'hover:bg-nova-input'
                        )}
                      >
                        <FileIcon icon={file.icon} />
                        <span className={cn('text-sm font-medium', activeFileId === file.id ? 'text-accent-primary font-bold' : 'text-white')}>{file.name}</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Storage Info */}
          <div className="border-t border-border-subtle p-4">
            <div className="flex items-center justify-between bg-nova-bg/50 p-3 rounded-xl">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Storage Used</span>
                <span className="text-sm font-bold text-white">
                  {formatBytes(storageStats.used)} / {formatBytes(storageStats.total)}
                </span>
                {lastSyncTime && (
                  <span className="text-[9px] text-text-muted mt-1">
                    Last sync: {lastSyncTime.toLocaleTimeString()}
                  </span>
                )}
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
                    strokeDasharray={`${storageStats.percentage} 100`}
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
              <span className="text-white font-medium">{activeFile?.name || 'WORKING.md'}</span>
              <span className="text-text-muted/60">•</span>
              <span className="text-xs">Last edited {getLastEditedTime()}</span>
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
              <Button
                size="sm"
                className="flex items-center gap-2"
                onClick={async () => {
                  if (!activeFileId) return
                  setIsSaved(false)
                  try {
                    await updateDocument({
                      id: activeFileId as Id<"documents">,
                      content,
                      updatedBy: 'Cmdr. Shepard',
                    })
                    setIsSaved(true)
                    setTimeout(() => setIsSaved(false), 2000)
                    toast.success('Document Saved', 'Changes have been saved')
                  } catch (error) {
                    toast.error('Failed to Save', error instanceof Error ? error.message : 'Please try again')
                  }
                }}
                disabled={!activeFileId}
              >
                <Save className="h-4 w-4" />
                {isSaved ? 'Saved!' : 'Save'}
              </Button>
            </div>
          </div>

          {/* Editor Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-4xl mx-auto">
              {isEditing ? (
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full min-h-[600px] font-mono text-sm"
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
