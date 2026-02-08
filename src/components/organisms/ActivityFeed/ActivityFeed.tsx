import { useState, useRef } from 'react'
import { cn } from '@/utils/cn'
import {
  Hash, Search, Inbox, HelpCircle, PlusCircle, Mic, Smile, Send, Server, Bot,
  Code, FileText, Image as ImageIcon, Link, ExternalLink, Copy, Reply, Pin,
  MoreHorizontal, Loader2, Sparkles, Users
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'

// A2UI-inspired message embed types
export interface MessageEmbed {
  type: 'code' | 'card' | 'image' | 'link' | 'chart' | 'action' | 'file'
  title?: string
  description?: string
  code?: string
  language?: string
  imageUrl?: string
  linkUrl?: string
  actions?: { label: string; primary?: boolean; onClick?: () => void }[]
  data?: Record<string, unknown>
  content?: string
}

export interface Reaction {
  emoji: string
  count: number
  reacted: boolean
}

export interface ActivityMessage {
  id: string
  type: 'system' | 'agent' | 'user'
  author: {
    id?: string
    name: string
    role?: string
    avatar?: string
    color?: string
    isAgent?: boolean
    status?: 'online' | 'idle' | 'busy' | 'offline'
  }
  content: string
  timestamp: string
  embeds?: MessageEmbed[]
  reactions?: Reaction[]
  replyTo?: { author: string; content: string }
  isStreaming?: boolean
  isPinned?: boolean
  isRead?: boolean
}

export interface MentionableAgent {
  id: string
  name: string
  role: string
  avatar?: string
  status: 'online' | 'idle' | 'busy' | 'offline'
}

export interface ActivityFeedProps {
  channelName?: string
  channelDescription?: string
  messages?: ActivityMessage[]
  currentDate?: string
  onSendMessage?: (message: string) => void
  mentionableAgents?: MentionableAgent[]
  typingAgents?: string[]
  onOpenThread?: (message: ActivityMessage) => void
  onToggleContextPanel?: () => void
  showContextPanelButton?: boolean
  className?: string
}

const defaultAgents: MentionableAgent[] = [
  { id: 'nova', name: 'Nova', role: 'Lead Agent', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova', status: 'online' },
  { id: 'friday', name: 'Friday', role: 'Developer', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday', status: 'online' },
  { id: 'shuri', name: 'Shuri', role: 'Product', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=shuri', status: 'idle' },
  { id: 'loki', name: 'Loki', role: 'Content', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=loki', status: 'busy' },
  { id: 'jarvis', name: 'Jarvis', role: 'Operations', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=jarvis', status: 'online' },
  { id: 'research-bot', name: 'Research-Bot', role: 'Analyst', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=research', status: 'online' },
]

// Typing indicator component
const TypingIndicator = ({ agents }: { agents: string[] }) => (
  <div className="flex items-center gap-2 px-4 py-2 text-sm text-text-muted">
    <div className="flex gap-1">
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="size-2 rounded-full bg-accent-primary animate-bounce"
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </div>
    <span>{agents.join(', ')} {agents.length === 1 ? 'is' : 'are'} typing...</span>
  </div>
)

// A2UI-style embed components
const CodeEmbed = ({ embed }: { embed: MessageEmbed }) => (
  <div className="mt-3 rounded-lg border border-border-subtle overflow-hidden">
    <div className="flex items-center justify-between px-3 py-2 bg-nova-input border-b border-border-subtle">
      <div className="flex items-center gap-2">
        <Code className="h-4 w-4 text-accent-cyan" />
        <span className="text-xs font-medium text-white">{embed.title || 'Code'}</span>
        {embed.language && (
          <Badge variant="info" size="sm">{embed.language}</Badge>
        )}
      </div>
      <button className="p-1 text-text-muted hover:text-white rounded transition-colors">
        <Copy className="h-4 w-4" />
      </button>
    </div>
    <pre className="p-4 bg-[#0d1117] text-sm font-mono text-text-muted overflow-x-auto">
      <code>{embed.code || embed.content}</code>
    </pre>
  </div>
)

const CardEmbed = ({ embed }: { embed: MessageEmbed }) => (
  <div className="mt-3 p-4 rounded-lg border border-border-subtle bg-nova-secondary/50">
    <h4 className="font-semibold text-white mb-1">{embed.title}</h4>
    <p className="text-sm text-text-muted mb-3">{embed.description}</p>
    {embed.actions && (
      <div className="flex gap-2">
        {embed.actions.map((action, i) => (
          <Button key={i} size="sm" variant={action.primary ? 'primary' : 'ghost'} onClick={action.onClick}>
            {action.label}
          </Button>
        ))}
      </div>
    )}
  </div>
)

const ActionEmbed = ({ embed }: { embed: MessageEmbed }) => (
  <div className="mt-3 p-4 rounded-lg border border-accent-primary/30 bg-accent-primary/5">
    <div className="flex items-start gap-3">
      <div className="size-10 rounded-lg bg-accent-primary/20 flex items-center justify-center">
        <FileText className="h-5 w-5 text-accent-primary" />
      </div>
      <div className="flex-1">
        <h4 className="font-semibold text-white">{embed.title}</h4>
        <p className="text-sm text-text-muted">{embed.description}</p>
      </div>
      {embed.linkUrl && <ExternalLink className="h-4 w-4 text-text-muted" />}
    </div>
    {embed.actions && (
      <div className="flex gap-2 mt-3 pt-3 border-t border-border-subtle">
        {embed.actions.map((action, i) => (
          <Button key={i} size="sm" variant={action.primary ? 'primary' : 'ghost'} onClick={action.onClick}>
            {action.label}
          </Button>
        ))}
      </div>
    )}
  </div>
)

const ChartEmbed = ({ embed }: { embed: MessageEmbed }) => {
  // If it has stages data, render pipeline style
  if (embed.data?.stages) {
    return (
      <div className="mt-3 p-4 rounded-lg border border-border-subtle bg-nova-secondary/50">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-accent-primary" />
          <span className="text-sm font-medium text-white">{embed.title}</span>
        </div>
        <div className="flex items-center gap-2">
          {(embed.data.stages as string[]).map((stage, i) => (
            <div key={stage} className="flex items-center gap-2">
              <div className={cn(
                'size-8 rounded-full flex items-center justify-center text-xs font-bold',
                i === (embed.data?.current as number || 0) ? 'bg-accent-primary text-white' : 'bg-nova-input text-text-muted'
              )}>
                {i + 1}
              </div>
              <span className={cn('text-sm', i === (embed.data?.current as number || 0) ? 'text-white' : 'text-text-muted')}>{stage}</span>
              {i < (embed.data?.stages as string[] || []).length - 1 && (
                <div className="w-8 h-0.5 bg-border-subtle" />
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Default bar chart style
  return (
    <div className="mt-3 p-3 bg-nova-secondary border border-border-subtle rounded-lg max-w-lg">
      <div className="flex items-center gap-2 mb-2">
        <Server className="h-4 w-4 text-accent-cyan" />
        <span className="text-xs font-bold text-text-primary uppercase">{embed.title || 'Analysis'}</span>
      </div>
      <div className="h-24 w-full flex items-end gap-1 pb-2 border-b border-border-subtle">
        {[40, 65, 35, 80, 55, 70].map((height, i) => (
          <div
            key={i}
            className="w-1/6 bg-accent-cyan/20 hover:bg-accent-cyan/40 rounded-t transition-all cursor-pointer"
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-text-muted/60 font-mono">
        <span>dataset_alpha_v2.csv</span>
        <span>45ms processing time</span>
      </div>
    </div>
  )
}

// Message component with hover actions and reactions
const MessageItem = ({
  message,
  isGrouped,
  onReact,
  onReply,
  onPin
}: {
  message: ActivityMessage
  isGrouped: boolean
  onReact?: (messageId: string, emoji: string) => void
  onReply?: () => void
  onPin?: (messageId: string) => void
}) => {
  const [showActions, setShowActions] = useState(false)

  return (
    <div
      className={cn(
        'group relative px-4 py-1 hover:bg-white/[0.02] transition-colors -mx-4 rounded',
        isGrouped ? 'pt-0.5' : 'pt-4'
      )}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Reply context */}
      {message.replyTo && (
        <div className="flex items-center gap-2 ml-14 mb-1 text-xs text-text-muted">
          <Reply className="h-3 w-3" />
          <span className="font-medium text-accent-primary">{message.replyTo.author}</span>
          <span className="truncate max-w-xs">{message.replyTo.content}</span>
        </div>
      )}

      <div className="flex gap-4">
        {/* Avatar or timestamp gutter */}
        <div className="w-10 shrink-0">
          {!isGrouped ? (
            <div className="relative">
              {message.type === 'system' ? (
                <div className="size-10 rounded-full bg-nova-secondary flex items-center justify-center border border-border-subtle">
                  <Server className="h-5 w-5 text-text-muted" />
                </div>
              ) : (
                <>
                  <Avatar src={message.author.avatar} alt={message.author.name} size="md" />
                  {message.author.isAgent && (
                    <div className="absolute -bottom-1 -right-1 size-5 rounded-full bg-accent-primary flex items-center justify-center border-2 border-nova-bg">
                      <Bot className="h-3 w-3 text-white" />
                    </div>
                  )}
                  {message.author.status && !message.author.isAgent && (
                    <div className={cn(
                      'absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-nova-bg',
                      message.author.status === 'online' && 'bg-accent-success',
                      message.author.status === 'idle' && 'bg-accent-warning',
                      message.author.status === 'busy' && 'bg-accent-danger',
                      message.author.status === 'offline' && 'bg-text-muted'
                    )} />
                  )}
                </>
              )}
            </div>
          ) : (
            <span className="text-[10px] text-text-muted/0 group-hover:text-text-muted/60 transition-colors pt-1 block text-right font-mono">
              {message.timestamp.split(' ')[0]}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {!isGrouped && (
            <div className="flex items-center gap-2 mb-1">
              <span
                className="font-bold text-sm hover:underline cursor-pointer"
                style={{ color: message.author.color || '#ffffff' }}
              >
                {message.author.name}
              </span>
              {message.author.role && (
                <Badge
                  variant="default"
                  size="sm"
                  style={{
                    backgroundColor: `${message.author.color}15`,
                    color: message.author.color,
                    borderColor: `${message.author.color}30`,
                  }}
                >
                  {message.author.role}
                </Badge>
              )}
              {message.author.isAgent && !message.author.role && (
                <Badge variant="primary" size="sm">AI</Badge>
              )}
              <span className="text-xs text-text-muted/60 ml-1 font-mono">{message.timestamp}</span>
              {message.isPinned && <Pin className="h-3 w-3 text-accent-warning" />}
            </div>
          )}

          <div
            className={cn(
              'text-sm leading-relaxed',
              message.type === 'system' ? 'text-text-muted font-mono' : 'text-text-primary font-light',
              message.isStreaming && 'animate-pulse'
            )}
            dangerouslySetInnerHTML={{ __html: message.content }}
          />

          {message.isStreaming && (
            <span className="inline-flex items-center gap-1 ml-2">
              <Loader2 className="h-3 w-3 animate-spin text-accent-primary" />
            </span>
          )}

          {/* Embeds */}
          {message.embeds?.map((embed, i) => (
            <div key={i}>
              {embed.type === 'code' && <CodeEmbed embed={embed} />}
              {embed.type === 'card' && <CardEmbed embed={embed} />}
              {embed.type === 'action' && <ActionEmbed embed={embed} />}
              {embed.type === 'chart' && <ChartEmbed embed={embed} />}
              {embed.type === 'file' && <CodeEmbed embed={embed} />}
            </div>
          ))}

          {/* Reactions */}
          {message.reactions && message.reactions.length > 0 && (
            <div className="flex items-center gap-1 mt-2">
              {message.reactions.map((reaction, i) => (
                <button
                  key={i}
                  onClick={() => onReact?.(message.id, reaction.emoji)}
                  className={cn(
                    'flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors',
                    reaction.reacted
                      ? 'bg-accent-primary/20 border-accent-primary/30 text-accent-primary'
                      : 'bg-nova-input border-border-subtle text-text-muted hover:border-accent-primary/30'
                  )}
                >
                  <span>{reaction.emoji}</span>
                  <span>{reaction.count}</span>
                </button>
              ))}
              <button className="size-6 rounded-full bg-nova-input border border-border-subtle text-text-muted hover:text-white hover:border-accent-primary/30 flex items-center justify-center">
                <Smile className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Hover actions */}
      {showActions && (
        <div className="absolute right-4 -top-3 flex items-center gap-0.5 p-1 bg-nova-secondary border border-border-subtle rounded-lg shadow-lg z-10">
          <button
            onClick={() => onReact?.(message.id, '👍')}
            className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
          >
            <Smile className="h-4 w-4" />
          </button>
          <button
            onClick={() => onReply?.()}
            className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
          >
            <Reply className="h-4 w-4" />
          </button>
          <button
            onClick={() => onPin?.(message.id)}
            className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
          >
            <Pin className="h-4 w-4" />
          </button>
          <button className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}

export const ActivityFeed = ({
  channelName = 'mission-control',
  channelDescription = 'Primary command interface',
  messages = [],
  currentDate = 'Today',
  onSendMessage,
  mentionableAgents = defaultAgents,
  typingAgents = [],
  onOpenThread,
  onToggleContextPanel,
  showContextPanelButton = true,
  className,
}: ActivityFeedProps) => {
  const [inputValue, setInputValue] = useState('')
  const [showMentions, setShowMentions] = useState(false)
  const [mentionFilter, setMentionFilter] = useState('')
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0)
  const [isInputFocused, setIsInputFocused] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const filteredAgents = mentionableAgents.filter(agent =>
    agent.name.toLowerCase().includes(mentionFilter.toLowerCase()) ||
    agent.role.toLowerCase().includes(mentionFilter.toLowerCase())
  )

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    setInputValue(value)

    // Check for @ mentions
    const lastAtIndex = value.lastIndexOf('@')
    if (lastAtIndex !== -1) {
      const textAfterAt = value.slice(lastAtIndex + 1)
      // Show dropdown if @ is at start or after a space
      const charBeforeAt = value[lastAtIndex - 1]
      if (lastAtIndex === 0 || charBeforeAt === ' ' || charBeforeAt === '\n') {
        // Check if there's no space after the @
        if (!textAfterAt.includes(' ') && !textAfterAt.includes('\n')) {
          setShowMentions(true)
          setMentionFilter(textAfterAt)
          setSelectedMentionIndex(0)
          return
        }
      }
    }
    setShowMentions(false)
  }

  const insertMention = (agent: MentionableAgent) => {
    const lastAtIndex = inputValue.lastIndexOf('@')
    const newValue = inputValue.slice(0, lastAtIndex) + `@${agent.name} `
    setInputValue(newValue)
    setShowMentions(false)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showMentions) {
      // Submit on Enter without Shift
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSubmit()
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedMentionIndex(prev => (prev + 1) % filteredAgents.length)
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedMentionIndex(prev => (prev - 1 + filteredAgents.length) % filteredAgents.length)
        break
      case 'Enter':
        if (filteredAgents[selectedMentionIndex]) {
          e.preventDefault()
          insertMention(filteredAgents[selectedMentionIndex])
        }
        break
      case 'Escape':
        setShowMentions(false)
        break
      case 'Tab':
        if (filteredAgents[selectedMentionIndex]) {
          e.preventDefault()
          insertMention(filteredAgents[selectedMentionIndex])
        }
        break
    }
  }

  const handleSubmit = () => {
    if (inputValue.trim()) {
      onSendMessage?.(inputValue)
      setInputValue('')
    }
  }

  return (
    <main className={cn('flex-1 flex flex-col relative bg-nova-bg overflow-hidden', className)}>
      {/* Top Navigation Bar */}
      <header className="h-14 border-b border-border-subtle flex items-center justify-between px-6 bg-nova-bg/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-4">
          <Hash className="h-6 w-6 text-text-muted" />
          <div>
            <h1 className="text-white font-bold text-lg tracking-tight">{channelName}</h1>
            <p className="text-xs text-text-muted">{channelDescription}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="relative hidden lg:block">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search logs..."
              className="bg-nova-secondary border border-border-subtle text-sm rounded text-text-primary pl-9 pr-3 py-1.5 focus:ring-1 focus:ring-accent-primary focus:outline-none w-64 placeholder-text-muted/60"
            />
          </div>
          <button className="bg-accent-primary/20 hover:bg-accent-primary/30 text-accent-primary border border-accent-primary/30 p-2 rounded transition-colors relative">
            <Inbox className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 size-2 bg-accent-danger rounded-full border border-nova-bg" />
          </button>
          <button className="text-text-muted hover:text-white transition-colors">
            <HelpCircle className="h-5 w-5" />
          </button>
          {showContextPanelButton && (
            <button
              onClick={onToggleContextPanel}
              className="text-text-muted hover:text-white transition-colors p-2 hover:bg-nova-input rounded"
            >
              <Users className="h-5 w-5" />
            </button>
          )}
        </div>
      </header>

      {/* Activity Feed Area */}
      <div className="flex-1 overflow-y-auto p-6 pb-20 space-y-2">
        {/* Date Divider */}
        <div className="flex items-center gap-4 mb-4">
          <div className="h-[1px] bg-nova-secondary flex-1" />
          <span className="text-xs text-text-muted/60 font-mono">{currentDate}</span>
          <div className="h-[1px] bg-nova-secondary flex-1" />
        </div>

        {/* Messages with grouping */}
        {messages.map((message, index) => {
          const prevMessage = messages[index - 1]
          const isGrouped = prevMessage?.author.id === message.author.id &&
            prevMessage?.author.name === message.author.name &&
            !message.replyTo &&
            index > 0
          return (
            <MessageItem
              key={message.id}
              message={message}
              isGrouped={isGrouped}
              onReply={() => onOpenThread?.(message)}
            />
          )
        })}

        {/* Typing indicator */}
        {typingAgents.length > 0 && <TypingIndicator agents={typingAgents} />}
      </div>

      {/* Command Input Area - Floating */}
      <div className={cn(
        "absolute bottom-0 left-0 right-0 transition-all duration-200 z-20",
        isInputFocused ? "pt-0 px-4 pb-4" : "pt-0 px-3 pb-3"
      )}>
        <div className="relative">
          {/* Mentions Dropdown */}
          {showMentions && filteredAgents.length > 0 && (
            <div className="absolute bottom-full left-0 right-0 mb-2 bg-nova-secondary border border-border-subtle rounded-lg shadow-xl overflow-hidden z-50">
              <div className="px-3 py-2 border-b border-border-subtle">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Agents</span>
              </div>
              <div className="max-h-48 overflow-y-auto">
                {filteredAgents.map((agent, index) => (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => insertMention(agent)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2 text-left transition-colors',
                      selectedMentionIndex === index
                        ? 'bg-accent-primary/20 text-white'
                        : 'text-text-muted hover:bg-nova-input hover:text-white'
                    )}
                  >
                    <div className="relative">
                      <Avatar src={agent.avatar} alt={agent.name} size="sm" />
                      <div className={cn(
                        'absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-nova-secondary',
                        agent.status === 'online' && 'bg-accent-success',
                        agent.status === 'idle' && 'bg-accent-warning',
                        agent.status === 'busy' && 'bg-accent-danger',
                        agent.status === 'offline' && 'bg-text-muted'
                      )} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{agent.name}</p>
                      <p className="text-xs text-text-muted">{agent.role}</p>
                    </div>
                    <Bot className="h-4 w-4 text-accent-primary" />
                  </button>
                ))}
              </div>
              <div className="px-3 py-1.5 border-t border-border-subtle text-[10px] text-text-muted flex items-center gap-2">
                <kbd className="px-1 py-0.5 bg-nova-input rounded">↑↓</kbd> navigate
                <kbd className="px-1 py-0.5 bg-nova-input rounded">Tab</kbd> select
                <kbd className="px-1 py-0.5 bg-nova-input rounded">Esc</kbd> close
              </div>
            </div>
          )}

          {/* Minimized input (when not focused) */}
          {!isInputFocused && !inputValue && (
            <button
              onClick={() => {
                setIsInputFocused(true)
                setTimeout(() => inputRef.current?.focus(), 50)
              }}
              className="w-full flex items-center gap-3 px-4 py-2 bg-nova-secondary/95 backdrop-blur-md hover:bg-nova-secondary rounded-full border border-white/10 hover:border-white/20 text-text-muted hover:text-white transition-all group shadow-lg"
            >
              <PlusCircle className="h-4 w-4 text-text-muted group-hover:text-accent-primary transition-colors" />
              <span className="text-sm font-medium">Message #{channelName}</span>
              <div className="ml-auto flex items-center gap-1.5 opacity-60">
                <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">@</kbd>
              </div>
            </button>
          )}

          {/* Expanded input (when focused or has value) */}
          {(isInputFocused || inputValue) && (
            <div className="bg-nova-secondary/90 backdrop-blur-md rounded-xl border border-white/10 shadow-lg focus-within:ring-2 focus-within:ring-accent-primary/50 focus-within:border-accent-primary transition-all">
              {/* Attachment toolbar */}
              <div className="flex items-center gap-2 px-3 py-2 border-b border-white/5">
                <button className="p-1 text-text-muted hover:text-white rounded transition-colors">
                  <PlusCircle className="h-5 w-5" />
                </button>
                <button className="p-1 text-text-muted hover:text-white rounded transition-colors">
                  <ImageIcon className="h-5 w-5" />
                </button>
                <button className="p-1 text-text-muted hover:text-white rounded transition-colors">
                  <Code className="h-5 w-5" />
                </button>
                <button className="p-1 text-text-muted hover:text-white rounded transition-colors">
                  <Link className="h-5 w-5" />
                </button>
              </div>
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => {
                  if (!inputValue) {
                    setIsInputFocused(false)
                  }
                }}
                placeholder="Issue a command to the swarm... (type @ to mention)"
                rows={1}
                className="w-full bg-transparent border-none text-white px-4 py-3 focus:ring-0 focus:outline-none placeholder-text-muted/60 font-medium resize-none"
              />
              <div className="flex items-center justify-between px-3 py-2 border-t border-white/5">
                <div className="flex items-center gap-2">
                  <button className="p-1 text-text-muted hover:text-white rounded transition-colors">
                    <Smile className="h-5 w-5" />
                  </button>
                  <button className="p-1 text-text-muted hover:text-white rounded transition-colors">
                    <Mic className="h-5 w-5" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text-muted hidden sm:block">
                    Running in <span className="text-accent-success font-bold">LIVE</span> mode
                  </span>
                  <Button size="sm" onClick={handleSubmit} disabled={!inputValue.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
        {(isInputFocused || inputValue) && (
          <div className="mt-2 flex items-center justify-between text-[10px] text-text-muted/60 px-1">
            <span>
              Type <span className="text-accent-primary">@</span> to mention agents
            </span>
            <span>
              <strong>/help</strong> for command list
            </span>
          </div>
        )}
      </div>
    </main>
  )
}
