import { useState, useRef, useEffect } from 'react'
import { cn } from '@/utils/cn'
import {
  Hash, Search, Inbox, HelpCircle, PlusCircle, Mic, Smile, Send, Server, Bot,
  Code, FileText, Image as ImageIcon, Link, ExternalLink, Copy, Reply, Pin,
  MoreHorizontal, Loader2, Sparkles, Users, X, Maximize2, Download, Filter
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { EmptyState } from '@/components/atoms/EmptyState'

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
  onReact?: (messageId: string, emoji: string) => void
  onPin?: (messageId: string) => void
  onSearch?: () => void
  onInbox?: () => void
  onHelp?: () => void
  onAddAttachment?: () => void
  onAddImage?: () => void
  onAddCodeBlock?: () => void
  onAddLink?: () => void
  onAddEmoji?: (emoji: string) => void
  onVoiceInput?: () => void
  className?: string
}

import { defaultAgents } from '@/mocks/agents'

// Re-export for backwards compatibility
export { defaultAgents }

// Parse message content for status tags like [SUCCESS], [ERROR], [WARNING], [INFO] and @mentions
function parseStatusTags(content: string): string {
  return content
    .replace(
      /\[SUCCESS\]/g,
      '<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-accent-success/20 text-accent-success border border-accent-success/30">[SUCCESS]</span>'
    )
    .replace(
      /\[ERROR\]/g,
      '<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-accent-danger/20 text-accent-danger border border-accent-danger/30">[ERROR]</span>'
    )
    .replace(
      /\[WARNING\]/g,
      '<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-accent-warning/20 text-accent-warning border border-accent-warning/30">[WARNING]</span>'
    )
    .replace(
      /\[INFO\]/g,
      '<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-accent-primary/20 text-accent-primary border border-accent-primary/30">[INFO]</span>'
    )
    .replace(
      /\[PENDING\]/g,
      '<span class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-text-muted/20 text-text-muted border border-text-muted/30">[PENDING]</span>'
    )
    .replace(
      /@(\w+)/g,
      '<span class="text-accent-primary font-medium cursor-pointer hover:underline">@$1</span>'
    )
}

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
const CodeEmbed = ({ embed }: { embed: MessageEmbed }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const code = embed.code || embed.content || ''
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="mt-3 rounded-lg border border-border-subtle overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 bg-nova-input border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <Code className="h-4 w-4 text-accent-cyan" />
          <span className="text-xs font-medium text-white">{embed.title || 'Code'}</span>
          {embed.language && (
            <Badge variant="info" size="sm">{embed.language}</Badge>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="p-1 text-text-muted hover:text-white rounded transition-colors"
          title={copied ? 'Copied!' : 'Copy code'}
        >
          {copied ? <span className="text-accent-success text-xs">✓</span> : <Copy className="h-4 w-4" />}
        </button>
      </div>
      <pre className="p-4 bg-[#0d1117] text-sm font-mono text-text-muted overflow-x-auto">
        <code>{embed.code || embed.content}</code>
      </pre>
    </div>
  )
}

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

// Full-screen Chart Explorer Modal
const ChartExplorerModal = ({
  embed,
  isOpen,
  onClose
}: {
  embed: MessageEmbed | null
  isOpen: boolean
  onClose: () => void
}) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      document.addEventListener('keydown', handleEsc)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleEsc)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen || !embed) return null

  const chartData = [
    { label: 'Jan', value: 40, color: 'bg-accent-cyan' },
    { label: 'Feb', value: 65, color: 'bg-accent-cyan' },
    { label: 'Mar', value: 35, color: 'bg-accent-cyan' },
    { label: 'Apr', value: 80, color: 'bg-accent-primary' },
    { label: 'May', value: 55, color: 'bg-accent-cyan' },
    { label: 'Jun', value: 70, color: 'bg-accent-cyan' },
    { label: 'Jul', value: 45, color: 'bg-accent-cyan' },
    { label: 'Aug', value: 90, color: 'bg-accent-success' },
    { label: 'Sep', value: 60, color: 'bg-accent-cyan' },
    { label: 'Oct', value: 75, color: 'bg-accent-cyan' },
    { label: 'Nov', value: 50, color: 'bg-accent-cyan' },
    { label: 'Dec', value: 85, color: 'bg-accent-cyan' },
  ]

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] bg-nova-bg border border-border-subtle rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle bg-nova-secondary/50">
          <div className="flex items-center gap-3">
            <Server className="h-5 w-5 text-accent-cyan" />
            <div>
              <h2 className="text-lg font-bold text-white">{embed.title || 'Data Explorer'}</h2>
              <p className="text-xs text-text-muted">dataset_alpha_v2.csv</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-text-muted hover:text-white hover:bg-nova-input rounded-lg transition-colors">
              <Filter className="h-4 w-4" />
            </button>
            <button className="p-2 text-text-muted hover:text-white hover:bg-nova-input rounded-lg transition-colors">
              <Download className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-text-muted hover:text-white hover:bg-nova-input rounded-lg transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Chart Area */}
        <div className="p-6">
          {/* Stats Row */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total Records', value: '12,847', change: '+2.4%' },
              { label: 'Avg Value', value: '62.5', change: '+5.1%' },
              { label: 'Peak', value: '90', change: 'Aug' },
              { label: 'Processing', value: '45ms', change: 'Fast' },
            ].map((stat) => (
              <div key={stat.label} className="p-4 bg-nova-secondary rounded-lg border border-border-subtle">
                <p className="text-xs text-text-muted uppercase tracking-wider mb-1">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-white font-mono">{stat.value}</span>
                  <span className="text-xs text-accent-success">{stat.change}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Main Chart */}
          <div className="p-6 bg-nova-secondary rounded-lg border border-border-subtle">
            <div className="h-64 flex items-end gap-2">
              {chartData.map((item, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className={cn(
                      'w-full rounded-t transition-all cursor-pointer hover:opacity-80',
                      item.color
                    )}
                    style={{ height: `${item.value}%` }}
                  />
                  <span className="text-[10px] text-text-muted font-mono">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Data Table Preview */}
          <div className="mt-6 p-4 bg-nova-secondary rounded-lg border border-border-subtle">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Raw Data Preview</span>
              <span className="text-[10px] text-text-muted/60 font-mono">Showing 5 of 12,847 rows</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border-subtle">
                    <th className="text-left py-2 px-3 text-text-muted font-medium">Month</th>
                    <th className="text-left py-2 px-3 text-text-muted font-medium">Value</th>
                    <th className="text-left py-2 px-3 text-text-muted font-medium">Change</th>
                    <th className="text-left py-2 px-3 text-text-muted font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {chartData.slice(0, 5).map((item, i) => (
                    <tr key={i} className="border-b border-border-subtle/50 hover:bg-white/[0.02]">
                      <td className="py-2 px-3 text-white">{item.label}</td>
                      <td className="py-2 px-3 text-white">{item.value}</td>
                      <td className="py-2 px-3 text-accent-success">+{Math.floor((i * 7 + 3) % 10)}%</td>
                      <td className="py-2 px-3">
                        <span className="px-1.5 py-0.5 rounded bg-accent-success/20 text-accent-success text-[10px]">
                          OK
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-border-subtle bg-nova-secondary/30 flex items-center justify-between">
          <span className="text-[10px] text-text-muted/60 font-mono">Last updated: 2 minutes ago</span>
          <div className="flex items-center gap-2">
            <kbd className="px-1.5 py-0.5 bg-nova-input rounded text-[10px] text-text-muted">Esc</kbd>
            <span className="text-[10px] text-text-muted">to close</span>
          </div>
        </div>
      </div>
    </div>
  )
}

const ChartEmbed = ({
  embed,
  onExpand
}: {
  embed: MessageEmbed
  onExpand?: () => void
}) => {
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

  // Default bar chart style - clickable for expansion
  return (
    <div
      onClick={onExpand}
      className="mt-3 p-3 bg-nova-secondary border border-border-subtle rounded-lg max-w-lg cursor-pointer group hover:border-accent-cyan/30 transition-all"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-accent-cyan" />
          <span className="text-xs font-bold text-text-primary uppercase">{embed.title || 'Analysis'}</span>
        </div>
        <Maximize2 className="h-3.5 w-3.5 text-text-muted/50 group-hover:text-accent-cyan transition-colors" />
      </div>
      <div className="h-24 w-full flex items-end gap-1 pb-2 border-b border-border-subtle">
        {[40, 65, 35, 80, 55, 70].map((height, i) => (
          <div
            key={i}
            className="w-1/6 bg-accent-cyan/20 group-hover:bg-accent-cyan/30 rounded-t transition-all"
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-text-muted/60 font-mono">
        <span>dataset_alpha_v2.csv</span>
        <span className="group-hover:text-accent-cyan transition-colors">Click to expand</span>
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
  onPin,
  onExpandChart
}: {
  message: ActivityMessage
  isGrouped: boolean
  onReact?: (messageId: string, emoji: string) => void
  onReply?: () => void
  onPin?: (messageId: string) => void
  onExpandChart?: (embed: MessageEmbed) => void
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
            dangerouslySetInnerHTML={{ __html: parseStatusTags(message.content) }}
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
              {embed.type === 'chart' && <ChartEmbed embed={embed} onExpand={() => onExpandChart?.(embed)} />}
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
        <div
          className="absolute right-4 -top-3 flex items-center gap-0.5 p-1 bg-nova-secondary border border-border-subtle rounded-lg shadow-lg z-10"
          role="toolbar"
          aria-label="Message actions"
        >
          <button
            onClick={() => onReact?.(message.id, '👍')}
            className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
            aria-label="Add reaction"
            title="Add reaction"
          >
            <Smile className="h-4 w-4" />
          </button>
          <button
            onClick={() => onReply?.()}
            className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
            aria-label="Reply in thread"
            title="Reply in thread"
          >
            <Reply className="h-4 w-4" />
          </button>
          <button
            onClick={() => onPin?.(message.id)}
            className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
            aria-label={message.isPinned ? 'Unpin message' : 'Pin message'}
            title={message.isPinned ? 'Unpin message' : 'Pin message'}
          >
            <Pin className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              // TODO: Implement message context menu
              // For now, show a tooltip that feature is coming
            }}
            className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
            aria-label="More options"
            title="More options (coming soon)"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}

// Neural Search dropdown component
interface SearchResult {
  id: string
  type: 'agent' | 'channel' | 'message' | 'command' | 'recent'
  title: string
  subtitle?: string
  icon?: 'agent' | 'channel' | 'message' | 'command' | 'clock'
}

const NeuralSearchDropdown = ({
  query,
  agents,
  visible,
  selectedIndex,
  onSelect,
}: {
  query: string
  agents: MentionableAgent[]
  visible: boolean
  selectedIndex: number
  onSelect: (result: SearchResult) => void
}) => {
  if (!visible) return null

  // Generate search results based on query
  const results: SearchResult[] = []

  // Recent searches (when query is empty or short)
  if (query.length < 2) {
    results.push(
      { id: 'recent-1', type: 'recent', title: 'deployment errors', subtitle: 'Searched 2h ago', icon: 'clock' },
      { id: 'recent-2', type: 'recent', title: 'agent:nova status', subtitle: 'Searched yesterday', icon: 'clock' },
    )
  }

  // Filter agents
  const matchingAgents = agents.filter(a =>
    a.name.toLowerCase().includes(query.toLowerCase()) ||
    a.role.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 3)

  matchingAgents.forEach(agent => {
    results.push({
      id: `agent-${agent.id}`,
      type: 'agent',
      title: agent.name,
      subtitle: agent.role,
      icon: 'agent'
    })
  })

  // Add command suggestions
  if (query.startsWith('/') || query.length === 0) {
    results.push(
      { id: 'cmd-1', type: 'command', title: '/deploy', subtitle: 'Deploy to production', icon: 'command' },
      { id: 'cmd-2', type: 'command', title: '/status', subtitle: 'Check swarm status', icon: 'command' },
    )
  }

  // Add channel suggestions
  if (query.includes('#') || query.length === 0) {
    results.push(
      { id: 'ch-1', type: 'channel', title: '#mission-control', subtitle: 'Primary command interface', icon: 'channel' },
      { id: 'ch-2', type: 'channel', title: '#alerts-log', subtitle: 'System alerts', icon: 'channel' },
    )
  }

  // Add message search suggestion
  if (query.length >= 2) {
    results.push({
      id: 'search-messages',
      type: 'message',
      title: `Search messages for "${query}"`,
      subtitle: `Find in all channels`,
      icon: 'message'
    })
  }

  const getIcon = (icon?: string) => {
    switch (icon) {
      case 'agent':
        return <Bot className="h-4 w-4 text-accent-primary" />
      case 'channel':
        return <Hash className="h-4 w-4 text-text-muted" />
      case 'command':
        return <Code className="h-4 w-4 text-accent-cyan" />
      case 'clock':
        return <Search className="h-4 w-4 text-text-muted/60" />
      default:
        return <Search className="h-4 w-4 text-text-muted" />
    }
  }

  return (
    <div className="absolute top-full left-0 right-0 mt-1 bg-nova-secondary border border-border-subtle rounded-lg shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
      {/* Header */}
      <div className="px-3 py-2 border-b border-border-subtle bg-nova-bg/50">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-accent-primary" />
          <span className="text-xs font-bold text-accent-primary uppercase tracking-wider">Neural Search</span>
        </div>
      </div>

      {/* Results */}
      <div className="max-h-64 overflow-y-auto">
        {results.length === 0 ? (
          <EmptyState
            variant="compact"
            title="No results found"
            description="Try a different search term"
          />
        ) : (
          results.map((result, index) => (
            <button
              key={result.id}
              type="button"
              onClick={() => onSelect(result)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 text-left transition-colors',
                selectedIndex === index
                  ? 'bg-accent-primary/20 text-white'
                  : 'text-text-muted hover:bg-nova-input hover:text-white'
              )}
            >
              <div className="size-8 rounded-lg bg-nova-input flex items-center justify-center shrink-0">
                {getIcon(result.icon)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{result.title}</p>
                {result.subtitle && (
                  <p className="text-xs text-text-muted truncate">{result.subtitle}</p>
                )}
              </div>
              {result.type === 'recent' && (
                <span className="text-[10px] text-text-muted/50">Recent</span>
              )}
            </button>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-3 py-1.5 border-t border-border-subtle bg-nova-bg/30 text-[10px] text-text-muted flex items-center gap-3">
        <span><kbd className="px-1 py-0.5 bg-nova-input rounded">↑↓</kbd> navigate</span>
        <span><kbd className="px-1 py-0.5 bg-nova-input rounded">Enter</kbd> select</span>
        <span><kbd className="px-1 py-0.5 bg-nova-input rounded">Esc</kbd> close</span>
        <span className="ml-auto text-accent-primary">AI-powered</span>
      </div>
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
  onReact,
  onPin,
  onInbox,
  onHelp,
  onAddAttachment,
  onAddImage,
  onAddCodeBlock,
  onAddLink,
  onAddEmoji,
  onVoiceInput,
  className,
}: ActivityFeedProps) => {
  const [inputValue, setInputValue] = useState('')
  const [showMentions, setShowMentions] = useState(false)
  const [mentionFilter, setMentionFilter] = useState('')
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0)
  const [isInputFocused, setIsInputFocused] = useState(false)
  const [expandedChart, setExpandedChart] = useState<MessageEmbed | null>(null)
  const [searchValue, setSearchValue] = useState('')
  const [showNeuralSearch, setShowNeuralSearch] = useState(false)
  const [selectedSearchIndex, setSelectedSearchIndex] = useState(0)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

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
          {/* Neural Search */}
          <div className="relative hidden lg:block">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted z-10" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value)
                setShowNeuralSearch(true)
                setSelectedSearchIndex(0)
              }}
              onFocus={() => setShowNeuralSearch(true)}
              onBlur={() => {
                // Delay to allow click on dropdown
                setTimeout(() => setShowNeuralSearch(false), 200)
              }}
              onKeyDown={(e) => {
                if (!showNeuralSearch) return
                if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  setSelectedSearchIndex(prev => prev + 1)
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault()
                  setSelectedSearchIndex(prev => Math.max(0, prev - 1))
                } else if (e.key === 'Escape') {
                  setShowNeuralSearch(false)
                  searchInputRef.current?.blur()
                } else if (e.key === 'Enter') {
                  // Handle selection
                  setShowNeuralSearch(false)
                }
              }}
              placeholder="Search logs..."
              className="bg-nova-secondary border border-border-subtle text-sm rounded text-text-primary pl-9 pr-3 py-1.5 focus:ring-1 focus:ring-accent-primary focus:outline-none w-64 placeholder-text-muted/60"
            />
            <NeuralSearchDropdown
              query={searchValue}
              agents={mentionableAgents}
              visible={showNeuralSearch}
              selectedIndex={selectedSearchIndex}
              onSelect={(result) => {
                setSearchValue(result.title)
                setShowNeuralSearch(false)
                // Could trigger actual search here
              }}
            />
          </div>
          <button
            onClick={onInbox}
            className="bg-accent-primary/20 hover:bg-accent-primary/30 text-accent-primary border border-accent-primary/30 p-2 rounded transition-colors relative"
            title="Notifications"
          >
            <Inbox className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 size-2 bg-accent-danger rounded-full border border-nova-bg" />
          </button>
          <button
            onClick={onHelp}
            className="text-text-muted hover:text-white transition-colors p-2 hover:bg-nova-input rounded"
            title="Help"
          >
            <HelpCircle className="h-5 w-5" />
          </button>
          {showContextPanelButton && (
            <button
              onClick={onToggleContextPanel}
              className="text-text-muted hover:text-white transition-colors p-2 hover:bg-nova-input rounded"
              title="Channel Members"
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
              onReact={onReact}
              onPin={onPin}
              onExpandChart={setExpandedChart}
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
              <div
                className="flex items-center gap-2 px-3 py-2 border-b border-white/5"
                role="toolbar"
                aria-label="Message formatting"
              >
                <button
                  onClick={onAddAttachment}
                  className="p-1 text-text-muted hover:text-white rounded transition-colors"
                  aria-label="Add attachment"
                  title="Add attachment"
                >
                  <PlusCircle className="h-5 w-5" />
                </button>
                <button
                  onClick={onAddImage}
                  className="p-1 text-text-muted hover:text-white rounded transition-colors"
                  aria-label="Add image"
                  title="Add image"
                >
                  <ImageIcon className="h-5 w-5" />
                </button>
                <button
                  onClick={onAddCodeBlock}
                  className="p-1 text-text-muted hover:text-white rounded transition-colors"
                  aria-label="Add code block"
                  title="Add code block"
                >
                  <Code className="h-5 w-5" />
                </button>
                <button
                  onClick={onAddLink}
                  className="p-1 text-text-muted hover:text-white rounded transition-colors"
                  aria-label="Add link"
                  title="Add link"
                >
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
                  <button
                    onClick={() => onAddEmoji?.('😊')}
                    className="p-1 text-text-muted hover:text-white rounded transition-colors"
                    aria-label="Add emoji"
                    title="Add emoji"
                  >
                    <Smile className="h-5 w-5" />
                  </button>
                  <button
                    onClick={onVoiceInput}
                    className="p-1 text-text-muted hover:text-white rounded transition-colors"
                    aria-label="Voice input"
                    title="Voice input"
                  >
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

      {/* Chart Explorer Modal */}
      <ChartExplorerModal
        embed={expandedChart}
        isOpen={expandedChart !== null}
        onClose={() => setExpandedChart(null)}
      />
    </main>
  )
}
