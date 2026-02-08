import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  X, Users, Pin, Link2, CheckSquare, ChevronDown, Bot,
  Hash, ExternalLink
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'

export interface ChannelMember {
  id: string
  name: string
  role?: string
  avatar?: string
  status: 'online' | 'idle' | 'busy' | 'offline'
  isAgent?: boolean
}

export interface PinnedMessage {
  id: string
  author: string
  content: string
  timestamp: string
  pinned_by?: string
}

export interface LinkedTask {
  id: string
  title: string
  status: 'backlog' | 'in_progress' | 'done'
  assignee?: string
  priority?: 'low' | 'medium' | 'high'
}

export interface ContextPanelProps {
  isOpen: boolean
  onClose: () => void
  channelName?: string
  members?: ChannelMember[]
  pinnedMessages?: PinnedMessage[]
  linkedTasks?: LinkedTask[]
  onMemberClick?: (memberId: string) => void
  onPinnedClick?: (messageId: string) => void
  onTaskClick?: (taskId: string) => void
  className?: string
}

type TabId = 'members' | 'pinned' | 'tasks'

export const ContextPanel = ({
  isOpen,
  onClose,
  channelName = 'channel',
  members = [],
  pinnedMessages = [],
  linkedTasks = [],
  onMemberClick,
  onPinnedClick,
  onTaskClick,
  className,
}: ContextPanelProps) => {
  const [activeTab, setActiveTab] = useState<TabId>('members')
  const [collapsedSections, setCollapsedSections] = useState<string[]>([])

  const toggleSection = (section: string) => {
    setCollapsedSections(prev =>
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    )
  }

  const onlineMembers = members.filter(m => m.status !== 'offline')
  const offlineMembers = members.filter(m => m.status === 'offline')

  const tabs: { id: TabId; label: string; icon: React.ReactNode; count: number }[] = [
    { id: 'members', label: 'Members', icon: <Users className="h-4 w-4" />, count: members.length },
    { id: 'pinned', label: 'Pins', icon: <Pin className="h-4 w-4" />, count: pinnedMessages.length },
    { id: 'tasks', label: 'Tasks', icon: <CheckSquare className="h-4 w-4" />, count: linkedTasks.length },
  ]

  if (!isOpen) return null

  return (
    <div className={cn(
      'w-[320px] bg-nova-secondary border-l border-border-subtle flex flex-col shrink-0 animate-in slide-in-from-right duration-200',
      className
    )}>
      {/* Header */}
      <header className="h-14 border-b border-border-subtle flex items-center justify-between px-4 bg-nova-secondary">
        <div className="flex items-center gap-2">
          <Hash className="h-4 w-4 text-text-muted" />
          <h2 className="text-white font-bold text-sm">{channelName}</h2>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      {/* Tabs */}
      <div className="flex border-b border-border-subtle">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors relative',
              activeTab === tab.id
                ? 'text-white'
                : 'text-text-muted hover:text-white'
            )}
          >
            {tab.icon}
            <span>{tab.count}</span>
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-2 right-2 h-0.5 bg-accent-primary rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Members Tab */}
        {activeTab === 'members' && (
          <div className="py-4">
            {/* Online */}
            <div className="mb-4">
              <button
                onClick={() => toggleSection('online')}
                className="flex items-center gap-2 px-4 mb-2 w-full group"
              >
                <ChevronDown className={cn(
                  'h-3 w-3 text-text-muted transition-transform',
                  collapsedSections.includes('online') && '-rotate-90'
                )} />
                <span className="text-[11px] font-bold uppercase tracking-wide text-text-muted group-hover:text-white">
                  Online — {onlineMembers.length}
                </span>
              </button>

              {!collapsedSections.includes('online') && (
                <div className="space-y-0.5 px-2">
                  {onlineMembers.map(member => (
                    <button
                      key={member.id}
                      onClick={() => onMemberClick?.(member.id)}
                      className="w-full flex items-center gap-3 py-2 px-2 rounded hover:bg-nova-input transition-colors group"
                    >
                      <div className="relative">
                        <Avatar src={member.avatar} alt={member.name} size="sm" />
                        <div className={cn(
                          'absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-nova-secondary',
                          member.status === 'online' && 'bg-accent-success',
                          member.status === 'idle' && 'bg-accent-warning',
                          member.status === 'busy' && 'bg-accent-danger'
                        )} />
                        {member.isAgent && (
                          <div className="absolute -top-0.5 -right-0.5 size-3.5 rounded-full bg-accent-primary flex items-center justify-center">
                            <Bot className="h-2 w-2 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <p className={cn(
                          'text-sm font-medium truncate',
                          member.isAgent ? 'text-accent-cyan' : 'text-white'
                        )}>{member.name}</p>
                        {member.role && (
                          <p className="text-[10px] text-text-muted truncate">{member.role}</p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Offline */}
            {offlineMembers.length > 0 && (
              <div>
                <button
                  onClick={() => toggleSection('offline')}
                  className="flex items-center gap-2 px-4 mb-2 w-full group"
                >
                  <ChevronDown className={cn(
                    'h-3 w-3 text-text-muted transition-transform',
                    collapsedSections.includes('offline') && '-rotate-90'
                  )} />
                  <span className="text-[11px] font-bold uppercase tracking-wide text-text-muted group-hover:text-white">
                    Offline — {offlineMembers.length}
                  </span>
                </button>

                {!collapsedSections.includes('offline') && (
                  <div className="space-y-0.5 px-2">
                    {offlineMembers.map(member => (
                      <button
                        key={member.id}
                        onClick={() => onMemberClick?.(member.id)}
                        className="w-full flex items-center gap-3 py-2 px-2 rounded hover:bg-nova-input transition-colors group opacity-50"
                      >
                        <Avatar src={member.avatar} alt={member.name} size="sm" />
                        <div className="flex-1 text-left min-w-0">
                          <p className="text-sm font-medium text-text-muted truncate">{member.name}</p>
                          {member.role && (
                            <p className="text-[10px] text-text-muted truncate">{member.role}</p>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Pinned Messages Tab */}
        {activeTab === 'pinned' && (
          <div className="py-4">
            {pinnedMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-text-muted">
                <Pin className="h-8 w-8 mb-2 opacity-50" />
                <p className="text-sm">No pinned messages</p>
                <p className="text-xs opacity-60">Pin important messages to find them later</p>
              </div>
            ) : (
              <div className="space-y-2 px-3">
                {pinnedMessages.map(msg => (
                  <button
                    key={msg.id}
                    onClick={() => onPinnedClick?.(msg.id)}
                    className="w-full p-3 rounded-lg bg-nova-input/50 hover:bg-nova-input border border-border-subtle hover:border-accent-primary/30 transition-all text-left group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-white">{msg.author}</span>
                      <span className="text-[10px] text-text-muted font-mono">{msg.timestamp}</span>
                    </div>
                    <p className="text-sm text-text-muted line-clamp-2">{msg.content}</p>
                    <div className="flex items-center gap-2 mt-2 text-xs text-text-muted/60">
                      <Pin className="h-3 w-3 text-accent-warning" />
                      <span>Pinned by {msg.pinned_by || 'System'}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Linked Tasks Tab */}
        {activeTab === 'tasks' && (
          <div className="py-4">
            {linkedTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-text-muted">
                <Link2 className="h-8 w-8 mb-2 opacity-50" />
                <p className="text-sm">No linked tasks</p>
                <p className="text-xs opacity-60">Link tasks to this channel for context</p>
              </div>
            ) : (
              <div className="space-y-2 px-3">
                {linkedTasks.map(task => (
                  <button
                    key={task.id}
                    onClick={() => onTaskClick?.(task.id)}
                    className="w-full p-3 rounded-lg bg-nova-input/50 hover:bg-nova-input border border-border-subtle hover:border-accent-primary/30 transition-all text-left group"
                  >
                    <div className="flex items-start gap-3">
                      <CheckSquare className={cn(
                        'h-4 w-4 mt-0.5 shrink-0',
                        task.status === 'done' ? 'text-accent-success' : 'text-text-muted'
                      )} />
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          'text-sm font-medium',
                          task.status === 'done' ? 'text-text-muted line-through' : 'text-white'
                        )}>{task.title}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <Badge
                            variant={
                              task.status === 'done' ? 'success' :
                              task.status === 'in_progress' ? 'primary' : 'default'
                            }
                            size="sm"
                          >
                            {task.status.replace('_', ' ')}
                          </Badge>
                          {task.priority === 'high' && (
                            <Badge variant="danger" size="sm">High</Badge>
                          )}
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
