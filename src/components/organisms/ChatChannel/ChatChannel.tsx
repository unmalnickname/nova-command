import { useState, useRef, useEffect, useCallback } from 'react'
import { cn } from '@/utils/cn'
import { formatDateDivider } from '@/utils/date'
import {
  Hash, Search, Bell, Pin, Users, PlusCircle, Smile,
  Send, Mic, Bot, Sparkles, MessageCircle,
  Reply, Copy, Loader2, Edit3, Trash2, X, Check,
  Code, FileText, Image as ImageIcon, Link, ExternalLink
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { EmojiPicker } from '@/components/molecules/EmojiPicker'
import { MessageFormatter } from '@/components/molecules/MessageFormatter'
import { SlashCommandDropdown } from '@/components/molecules/SlashCommandDropdown'
import {
  useSlashCommandAutocomplete,
  useCommandParser,
  executeCommand,
  type SlashCommand,
  type CommandContext,
} from '@/features/slashCommands'

// A2UI-inspired message types
interface MessageEmbed {
  type: 'code' | 'card' | 'image' | 'link' | 'chart' | 'action' | 'file'
  title?: string
  description?: string
  code?: string
  language?: string
  imageUrl?: string
  linkUrl?: string
  actions?: { label: string; primary?: boolean }[]
  data?: Record<string, unknown>
}

interface Reaction {
  emoji: string
  count: number
  reacted: boolean
}

interface Message {
  id: string
  author: {
    id: string
    name: string
    avatar?: string
    isAgent?: boolean
    status?: 'online' | 'idle' | 'busy' | 'offline'
    color?: string
  }
  content: string
  timestamp: string
  isStreaming?: boolean
  embeds?: MessageEmbed[]
  reactions?: Reaction[]
  replyTo?: { author: string; content: string }
  isRead?: boolean
  isPinned?: boolean
  isEdited?: boolean
}

export interface MentionableMember {
  id: string
  name: string
  avatar?: string
  isAgent?: boolean
  status?: 'online' | 'idle' | 'busy' | 'offline'
}

export interface ChatChannelProps {
  channelName?: string
  channelDescription?: string
  memberCount?: number
  pinnedCount?: number
  messages?: Message[]
  members?: MentionableMember[]
  currentUserId?: string
  currentUserName?: string
  onSendMessage?: (content: string, replyToId?: string) => void
  onReact?: (messageId: string, emoji: string) => void
  onPin?: (messageId: string) => void
  onReply?: (messageId: string) => void
  onEdit?: (messageId: string, newContent: string) => void
  onDelete?: (messageId: string) => void
  onMemberClick?: (member: MentionableMember) => void
  onThreadClick?: (message: { id: string; authorName: string; authorAvatar?: string; content: string; timestamp: string }) => void
  typingAgents?: string[]
  isProcessing?: boolean
  onNotifications?: () => void
  onViewPinned?: () => void
  onViewMembers?: () => void
  onSearch?: (query: string) => void
  onAddAttachment?: () => void
  onAddImage?: () => void
  onAddCodeBlock?: () => void
  onAddLink?: () => void
  onVoiceInput?: () => void
  /** Show toast notification */
  showToast?: (message: string, type?: 'success' | 'error' | 'info') => void
  /** Clear local chat messages */
  onClearChat?: () => void
  /** Update user status */
  onSetStatus?: (status: string) => void | Promise<void>
  /** Update user nickname */
  onSetNickname?: (nickname: string) => void | Promise<void>
  className?: string
}

// Mock messages with A2UI-style components
const mockMessages: Message[] = [
  {
    id: '1',
    author: { id: 'system', name: 'Nova Command', isAgent: true, status: 'online', color: '#5865F2' },
    content: 'Session initialized. All agents are online and ready.',
    timestamp: '09:00 AM',
    isRead: true,
    embeds: [{
      type: 'card',
      title: 'System Status',
      description: 'All agents connected. Latency: 12ms. Memory: 2.4GB/8GB.',
      actions: [{ label: 'View Details' }, { label: 'Run Diagnostics', primary: true }]
    }]
  },
  {
    id: '2',
    author: { id: 'friday', name: 'Friday', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday', isAgent: true, status: 'online', color: '#00e5ff' },
    content: 'I\'ve analyzed the codebase. Found 3 areas that need optimization.',
    timestamp: '09:15 AM',
    isRead: true,
    embeds: [{
      type: 'code',
      title: 'Performance Analysis',
      language: 'typescript',
      code: `// Hot path identified in data processing
const processData = async (items: Item[]) => {
  // Current: O(n²) - needs optimization
  return items.filter(i => items.some(j => j.id === i.ref));
};`
    }],
    reactions: [{ emoji: '👍', count: 2, reacted: true }, { emoji: '🔥', count: 1, reacted: false }]
  },
  {
    id: '3',
    author: { id: 'user', name: 'Cmdr. Shepard', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard', status: 'online' },
    content: '@Friday Can you create a PR with the fix?',
    timestamp: '09:18 AM',
    isRead: true,
  },
  {
    id: '4',
    author: { id: 'friday', name: 'Friday', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday', isAgent: true, status: 'online', color: '#00e5ff' },
    content: 'Creating the pull request now...',
    timestamp: '09:19 AM',
    isStreaming: true,
    embeds: [{
      type: 'action',
      title: 'Pull Request #247',
      description: 'fix: Optimize data processing with Set lookup',
      actions: [{ label: 'View PR', primary: true }, { label: 'Approve' }]
    }]
  },
  {
    id: '5',
    author: { id: 'nova', name: 'Nova', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova', isAgent: true, status: 'online', color: '#a855f7' },
    content: 'I\'ll monitor the deployment once the PR is merged. Current pipeline status:',
    timestamp: '09:20 AM',
    replyTo: { author: 'Friday', content: 'Creating the pull request now...' },
    embeds: [{
      type: 'chart',
      title: 'Deployment Pipeline',
      data: { stages: ['Build', 'Test', 'Deploy'], current: 0 }
    }]
  }
]

// Typing indicator component with processing feedback
const TypingIndicator = ({ agents, isProcessing }: { agents: string[]; isProcessing?: boolean }) => (
  <div className="flex items-center gap-3 px-4 py-3 mx-4 mb-2 text-sm bg-nova-secondary/50 rounded-lg border border-border-subtle">
    <div className="flex items-center gap-2">
      <div className="relative">
        <Bot className="h-5 w-5 text-accent-primary" />
        <div className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-accent-success animate-pulse" />
      </div>
      <div className="flex gap-1">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="size-1.5 rounded-full bg-accent-cyan animate-bounce"
            style={{ animationDelay: `${i * 150}ms` }}
          />
        ))}
      </div>
    </div>
    <div className="flex-1">
      <span className="text-white font-medium">
        {agents.join(', ')}
      </span>
      <span className="text-text-muted ml-1">
        {isProcessing ? 'is thinking...' : agents.length === 1 ? 'is typing...' : 'are typing...'}
      </span>
    </div>
    {isProcessing && (
      <div className="flex items-center gap-1.5 text-xs text-accent-cyan">
        <Loader2 className="h-3 w-3 animate-spin" />
        <span>Processing</span>
      </div>
    )}
  </div>
)

// Mention autocomplete dropdown
const MentionDropdown = ({
  members,
  filter,
  onSelect,
}: {
  members: MentionableMember[]
  filter: string
  onSelect: (member: MentionableMember) => void
}) => {
  const filteredMembers = members.filter(m =>
    m.name.toLowerCase().includes(filter.toLowerCase())
  ).slice(0, 6)

  if (filteredMembers.length === 0) return null

  return (
    <div className="absolute bottom-full left-0 right-0 mb-2 bg-nova-secondary border border-border-subtle rounded-lg shadow-xl overflow-hidden z-30">
      <div className="px-3 py-2 border-b border-border-subtle">
        <p className="text-xs font-semibold text-text-muted uppercase">Members matching @{filter}</p>
      </div>
      <div className="max-h-60 overflow-y-auto">
        {filteredMembers.map((member) => (
          <button
            key={member.id}
            onClick={() => onSelect(member)}
            className="w-full flex items-center gap-3 px-3 py-2 hover:bg-accent-primary/10 transition-colors text-left"
          >
            <div className="relative">
              <Avatar src={member.avatar} alt={member.name} size="sm" />
              {member.isAgent && (
                <div className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-accent-primary flex items-center justify-center border border-nova-secondary">
                  <Bot className="h-2 w-2 text-white" />
                </div>
              )}
              {member.status && !member.isAgent && (
                <div className={cn(
                  'absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-nova-secondary',
                  member.status === 'online' && 'bg-accent-success',
                  member.status === 'idle' && 'bg-accent-warning',
                  member.status === 'busy' && 'bg-accent-danger',
                  member.status === 'offline' && 'bg-text-muted'
                )} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className={cn(
                'text-sm font-medium truncate',
                member.isAgent ? 'text-accent-cyan' : 'text-white'
              )}>
                {member.name}
              </p>
            </div>
            {member.isAgent && (
              <Badge variant="primary" size="sm">AI</Badge>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

// Message embed components (A2UI-inspired)
const CodeEmbed = ({ embed }: { embed: MessageEmbed }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (embed.code) {
      await navigator.clipboard.writeText(embed.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="mt-3 rounded-lg border border-border-subtle overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 bg-nova-input border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <Code className="h-4 w-4 text-accent-cyan" />
          <span className="text-xs font-medium text-white">{embed.title}</span>
          {embed.language && (
            <Badge variant="ghost" size="sm">{embed.language}</Badge>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="p-1 text-text-muted hover:text-white rounded transition-colors"
          aria-label={copied ? 'Copied!' : 'Copy code'}
          title={copied ? 'Copied!' : 'Copy code'}
        >
          {copied ? <Check className="h-4 w-4 text-accent-success" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
      <pre className="p-4 bg-[#0d1117] text-sm font-mono text-text-muted overflow-x-auto">
        <code>{embed.code}</code>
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
          <Button key={i} size="sm" variant={action.primary ? 'primary' : 'ghost'}>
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
      <ExternalLink className="h-4 w-4 text-text-muted" />
    </div>
    {embed.actions && (
      <div className="flex gap-2 mt-3 pt-3 border-t border-border-subtle">
        {embed.actions.map((action, i) => (
          <Button key={i} size="sm" variant={action.primary ? 'primary' : 'ghost'}>
            {action.label}
          </Button>
        ))}
      </div>
    )}
  </div>
)

const ChartEmbed = ({ embed }: { embed: MessageEmbed }) => (
  <div className="mt-3 p-4 rounded-lg border border-border-subtle bg-nova-secondary/50">
    <div className="flex items-center gap-2 mb-3">
      <Sparkles className="h-4 w-4 text-accent-primary" />
      <span className="text-sm font-medium text-white">{embed.title}</span>
    </div>
    <div className="flex items-center gap-2">
      {(embed.data?.stages as string[] || []).map((stage, i) => (
        <div key={stage} className="flex items-center gap-2">
          <div className={cn(
            'size-8 rounded-full flex items-center justify-center text-xs font-bold',
            i === 0 ? 'bg-accent-primary text-white' : 'bg-nova-input text-text-muted'
          )}>
            {i + 1}
          </div>
          <span className={cn('text-sm', i === 0 ? 'text-white' : 'text-text-muted')}>{stage}</span>
          {i < (embed.data?.stages as string[] || []).length - 1 && (
            <div className="w-8 h-0.5 bg-border-subtle" />
          )}
        </div>
      ))}
    </div>
  </div>
)

// Message component
const MessageItem = ({
  message,
  isGrouped,
  isOwnMessage,
  onReact,
  onPin,
  onReply,
  onEdit,
  onDelete,
  onAuthorClick,
  onThread,
}: {
  message: Message
  isGrouped: boolean
  isOwnMessage?: boolean
  onReact?: (messageId: string, emoji: string) => void
  onPin?: (messageId: string) => void
  onReply?: (messageId: string) => void
  onEdit?: (messageId: string, newContent: string) => void
  onDelete?: (messageId: string) => void
  onAuthorClick?: () => void
  onThread?: (message: Message) => void
}) => {
  const [showActions, setShowActions] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(message.content)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleSaveEdit = () => {
    if (editContent.trim() && editContent !== message.content) {
      onEdit?.(message.id, editContent.trim())
    }
    setIsEditing(false)
  }

  const handleCancelEdit = () => {
    setEditContent(message.content)
    setIsEditing(false)
  }

  const handleDelete = () => {
    onDelete?.(message.id)
    setShowDeleteConfirm(false)
  }

  return (
    <div
      className={cn(
        'group relative px-4 py-1 hover:bg-white/[0.02] transition-colors',
        isGrouped ? 'pt-0.5' : 'pt-4'
      )}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => {
        setShowActions(false)
        setShowEmojiPicker(false)
      }}
    >
      {/* Reply context */}
      {message.replyTo && (
        <div className="flex items-center gap-2 ml-12 mb-1 text-xs text-text-muted">
          <Reply className="h-3 w-3" />
          <span className="font-medium text-accent-primary">{message.replyTo.author}</span>
          <span className="truncate max-w-xs">{message.replyTo.content}</span>
        </div>
      )}

      <div className="flex gap-4">
        {/* Avatar or timestamp gutter */}
        <div className="w-10 shrink-0">
          {!isGrouped ? (
            <div className="relative cursor-pointer" onClick={onAuthorClick}>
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
                className="font-semibold text-sm hover:underline cursor-pointer"
                style={{ color: message.author.color || '#ffffff' }}
                onClick={onAuthorClick}
              >
                {message.author.name}
              </span>
              {message.author.isAgent && (
                <Badge variant="primary" size="sm">AI</Badge>
              )}
              <span className="text-xs text-text-muted font-mono">{message.timestamp}</span>
              {message.isPinned && <Pin className="h-3 w-3 text-accent-warning" />}
              {message.isEdited && (
                <span className="text-[10px] text-text-muted">(edited)</span>
              )}
            </div>
          )}

          {/* Message content or edit mode */}
          {isEditing ? (
            <div className="bg-nova-input rounded-lg p-2 border border-accent-primary">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full bg-transparent text-sm text-white resize-none focus:outline-none"
                rows={2}
                autoFocus
              />
              <div className="flex items-center justify-end gap-2 mt-2">
                <Button size="sm" variant="ghost" onClick={handleCancelEdit}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSaveEdit}>
                  <Check className="h-3 w-3 mr-1" />
                  Save
                </Button>
              </div>
            </div>
          ) : (
            <div className={cn(
              'text-sm text-text-primary leading-relaxed',
              message.isStreaming && 'animate-pulse'
            )}>
              <MessageFormatter
                content={message.content}
                showLinkPreviews={!message.embeds?.length}
              />
              {message.isStreaming && (
                <span className="inline-flex items-center gap-1 ml-2">
                  <Loader2 className="h-3 w-3 animate-spin text-accent-primary" />
                </span>
              )}
            </div>
          )}

          {/* Embeds */}
          {message.embeds?.map((embed, i) => (
            <div key={i}>
              {embed.type === 'code' && <CodeEmbed embed={embed} />}
              {embed.type === 'card' && <CardEmbed embed={embed} />}
              {embed.type === 'action' && <ActionEmbed embed={embed} />}
              {embed.type === 'chart' && <ChartEmbed embed={embed} />}
            </div>
          ))}

          {/* Reactions */}
          {message.reactions && message.reactions.length > 0 && (
            <div className="flex items-center gap-1 mt-2 relative">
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
              <div className="relative">
                <button
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="size-6 rounded-full bg-nova-input border border-border-subtle text-text-muted hover:text-white hover:border-accent-primary/30 flex items-center justify-center"
                >
                  <Smile className="h-3 w-3" />
                </button>
                {showEmojiPicker && (
                  <div className="absolute bottom-full left-0 mb-2 z-50">
                    <EmojiPicker
                      onSelect={(emoji) => {
                        onReact?.(message.id, emoji)
                        setShowEmojiPicker(false)
                      }}
                      onClose={() => setShowEmojiPicker(false)}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hover actions */}
      {showActions && !isEditing && (
        <div className="absolute right-4 -top-3 flex items-center gap-0.5 p-1 bg-nova-secondary border border-border-subtle rounded-lg shadow-lg z-20">
          {/* Emoji reaction picker */}
          <div className="relative">
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
            >
              <Smile className="h-4 w-4" />
            </button>
            {showEmojiPicker && (
              <div className="absolute top-full right-0 mt-1 z-50">
                <EmojiPicker
                  onSelect={(emoji) => {
                    onReact?.(message.id, emoji)
                    setShowEmojiPicker(false)
                  }}
                  onClose={() => setShowEmojiPicker(false)}
                />
              </div>
            )}
          </div>
          <button
            onClick={() => onReply?.(message.id)}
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

          {/* Edit/Delete for own messages (non-agent) */}
          {isOwnMessage && !message.author.isAgent && (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowDeleteConfirm(!showDeleteConfirm)}
                  className="p-1.5 text-text-muted hover:text-accent-danger hover:bg-nova-input rounded transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                {showDeleteConfirm && (
                  <div className="absolute top-full right-0 mt-1 p-3 bg-nova-secondary border border-border-subtle rounded-lg shadow-xl z-50 w-48">
                    <p className="text-xs text-text-muted mb-2">Delete this message?</p>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setShowDeleteConfirm(false)} className="flex-1">
                        Cancel
                      </Button>
                      <Button size="sm" variant="danger" onClick={handleDelete} className="flex-1">
                        Delete
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          <button
            onClick={() => onThread?.(message)}
            className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
            aria-label="View thread"
            title="View thread"
          >
            <MessageCircle className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}

export const ChatChannel = ({
  channelName = 'mission-control',
  channelDescription = 'Primary command interface for fleet operations',
  memberCount = 12,
  pinnedCount = 3,
  messages,
  members = [],
  currentUserId = 'user',
  currentUserName = 'User',
  onSendMessage,
  onReact,
  onPin,
  onReply,
  onEdit,
  onDelete,
  onMemberClick,
  onThreadClick: _onThreadClick,
  typingAgents = [],
  isProcessing = false,
  onNotifications,
  onViewPinned,
  onViewMembers,
  onSearch,
  onAddAttachment,
  onAddImage,
  onAddCodeBlock,
  onAddLink,
  onVoiceInput,
  showToast,
  onClearChat,
  onSetStatus,
  onSetNickname,
  className,
}: ChatChannelProps) => {
  const [inputValue, setInputValue] = useState('')
  const [isInputFocused, setIsInputFocused] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showMentionDropdown, setShowMentionDropdown] = useState(false)
  const [mentionFilter, setMentionFilter] = useState('')
  const [replyingTo, setReplyingTo] = useState<Message | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Use provided messages or fall back to mock for Storybook
  const displayMessages = messages || mockMessages
  const isTyping = typingAgents.length > 0

  // Slash command autocomplete
  const { isCommand, isTyping: isTypingCommand, parsedCommand } = useCommandParser(inputValue)

  const handleCommandSelect = useCallback((command: SlashCommand) => {
    const hasRequiredArgs = command.options?.some(o => o.required)
    setInputValue(`/${command.name}${hasRequiredArgs ? ' ' : ''}`)
    setTimeout(() => inputRef.current?.focus(), 0)
  }, [])

  const {
    isOpen: showSlashDropdown,
    filteredCommands,
    handleKeyDown: handleSlashKeyDown,
    close: closeSlashDropdown,
    selectCommand,
    filter: slashFilter,
  } = useSlashCommandAutocomplete(inputValue, handleCommandSelect)

  // Command context for execution
  const commandContext: CommandContext = {
    channelId: currentUserId,
    channelName,
    userId: currentUserId,
    userName: currentUserName,
    sendMessage: (content) => onSendMessage?.(content),
    showToast,
    clearChat: onClearChat,
    setStatus: onSetStatus,
    setNickname: onSetNickname,
  }

  // Handle @ mention detection
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    setInputValue(value)

    // Check for @ mention
    const cursorPos = e.target.selectionStart || 0
    const textBeforeCursor = value.slice(0, cursorPos)
    const mentionMatch = textBeforeCursor.match(/@(\w*)$/)

    if (mentionMatch) {
      setMentionFilter(mentionMatch[1])
      setShowMentionDropdown(true)
    } else {
      setShowMentionDropdown(false)
      setMentionFilter('')
    }
  }, [])

  // Handle mention selection
  const handleMentionSelect = useCallback((member: MentionableMember) => {
    const cursorPos = inputRef.current?.selectionStart || 0
    const textBeforeCursor = inputValue.slice(0, cursorPos)
    const textAfterCursor = inputValue.slice(cursorPos)

    // Find the @ symbol position
    const atPos = textBeforeCursor.lastIndexOf('@')
    const newText = textBeforeCursor.slice(0, atPos) + `@${member.name} ` + textAfterCursor

    setInputValue(newText)
    setShowMentionDropdown(false)
    setMentionFilter('')

    // Focus back to input
    setTimeout(() => {
      inputRef.current?.focus()
      const newCursorPos = atPos + member.name.length + 2
      inputRef.current?.setSelectionRange(newCursorPos, newCursorPos)
    }, 0)
  }, [inputValue])

  // Handle reply
  const handleReply = useCallback((messageId: string) => {
    const message = displayMessages.find(m => m.id === messageId)
    if (message) {
      setReplyingTo(message)
      setIsInputFocused(true)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
    onReply?.(messageId)
  }, [displayMessages, onReply])

  const handleCancelReply = useCallback(() => {
    setReplyingTo(null)
  }, [])

  const handleSend = async () => {
    if (!inputValue.trim()) return

    // Check if it's a slash command
    if (isCommand && parsedCommand?.isValid && parsedCommand.matchedCommand) {
      try {
        await executeCommand(parsedCommand.command, parsedCommand.args, commandContext)
        setInputValue('')
        setReplyingTo(null)
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Command failed'
        showToast?.(message, 'error')
      }
      return
    }

    // Invalid command - show error
    if (isCommand && parsedCommand && !parsedCommand.isValid) {
      showToast?.(parsedCommand.error || 'Invalid command', 'error')
      return
    }

    // Regular message
    if (onSendMessage) {
      onSendMessage(inputValue.trim(), replyingTo?.id)
      setInputValue('')
      setReplyingTo(null)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Let slash command dropdown handle navigation
    if (showSlashDropdown && handleSlashKeyDown(e)) {
      return
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
    if (e.key === 'Escape') {
      setShowMentionDropdown(false)
      closeSlashDropdown()
      setReplyingTo(null)
    }
  }

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [displayMessages.length])

  return (
    <div className={cn('flex flex-col h-full bg-nova-bg relative', className)}>
      {/* Channel Header */}
      <header className="h-14 border-b border-border-subtle flex items-center justify-between px-4 bg-nova-bg/90 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <Hash className="h-5 w-5 text-text-muted" />
          <div>
            <h2 className="font-semibold text-white text-sm">{channelName}</h2>
            <p className="text-xs text-text-muted hidden sm:block">{channelDescription}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onNotifications}
            className="p-2 text-text-muted hover:text-white hover:bg-nova-input rounded-lg transition-colors relative"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell className="h-5 w-5" />
          </button>
          <button
            onClick={onViewPinned}
            className="p-2 text-text-muted hover:text-white hover:bg-nova-input rounded-lg transition-colors flex items-center gap-1"
            aria-label="View pinned messages"
            title="View pinned messages"
          >
            <Pin className="h-5 w-5" />
            <span className="text-xs">{pinnedCount}</span>
          </button>
          <button
            onClick={onViewMembers}
            className="p-2 text-text-muted hover:text-white hover:bg-nova-input rounded-lg transition-colors flex items-center gap-1"
            aria-label="View members"
            title="View members"
          >
            <Users className="h-5 w-5" />
            <span className="text-xs">{memberCount}</span>
          </button>
          <div className="relative hidden md:block">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search"
              onChange={(e) => onSearch?.(e.target.value)}
              className="w-40 bg-nova-input border-none rounded-lg py-1.5 pl-9 pr-3 text-sm text-white placeholder-text-muted focus:ring-1 focus:ring-accent-primary focus:outline-none"
            />
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto pb-20">
        {/* Date divider */}
        <div className="flex items-center gap-4 px-4 py-3">
          <div className="h-px bg-border-subtle flex-1" />
          <span className="text-xs text-text-muted font-medium font-mono">{formatDateDivider()}</span>
          <div className="h-px bg-border-subtle flex-1" />
        </div>

        {/* Messages */}
        {displayMessages.map((message, index) => {
          const prevMessage = displayMessages[index - 1]
          const isGrouped = prevMessage?.author.id === message.author.id &&
            !message.replyTo &&
            index > 0
          const isOwnMessage = message.author.id === currentUserId || message.author.name === 'Luis'

          return (
            <MessageItem
              key={message.id}
              message={message}
              isGrouped={isGrouped}
              isOwnMessage={isOwnMessage}
              onReact={onReact}
              onPin={onPin}
              onReply={handleReply}
              onEdit={onEdit}
              onDelete={onDelete}
              onAuthorClick={() => {
                const member: MentionableMember = {
                  id: message.author.id,
                  name: message.author.name,
                  avatar: message.author.avatar,
                  isAgent: message.author.isAgent,
                  status: message.author.status,
                }
                onMemberClick?.(member)
              }}
              onThread={(msg) => {
                _onThreadClick?.({
                  id: msg.id,
                  authorName: msg.author.name,
                  authorAvatar: msg.author.avatar,
                  content: msg.content,
                  timestamp: msg.timestamp,
                })
              }}
            />
          )
        })}

        {/* Typing indicator with processing feedback */}
        {isTyping && <TypingIndicator agents={typingAgents} isProcessing={isProcessing} />}

        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Input Area - Floating */}
      <div className={cn(
        "absolute bottom-0 left-0 right-0 transition-all duration-200 z-20",
        isInputFocused ? "pt-0 px-4 pb-4" : "pt-0 px-3 pb-3"
      )}>
        {/* Minimized input (when not focused) */}
        {!isInputFocused && !inputValue && !replyingTo && (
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
        {(isInputFocused || inputValue || replyingTo) && (
          <div className="bg-nova-secondary/90 backdrop-blur-md rounded-xl border border-white/10 shadow-lg focus-within:ring-2 focus-within:ring-accent-primary/50 focus-within:border-accent-primary transition-all relative">
            {/* Reply preview */}
            {replyingTo && (
              <div className="flex items-center gap-2 px-3 py-2 border-b border-white/10 bg-accent-primary/5">
                <Reply className="h-4 w-4 text-accent-primary" />
                <span className="text-xs text-text-muted">Replying to</span>
                <span className="text-xs font-medium text-accent-primary">{replyingTo.author.name}</span>
                <span className="text-xs text-text-muted truncate flex-1">{replyingTo.content.slice(0, 50)}...</span>
                <button
                  onClick={handleCancelReply}
                  className="p-1 text-text-muted hover:text-white rounded transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}

            {/* Mention dropdown */}
            {showMentionDropdown && members.length > 0 && (
              <MentionDropdown
                members={members}
                filter={mentionFilter}
                onSelect={handleMentionSelect}
              />
            )}

            {/* Slash command dropdown */}
            <SlashCommandDropdown
              commands={filteredCommands}
              filter={slashFilter}
              isOpen={showSlashDropdown}
              onSelect={selectCommand}
              onClose={closeSlashDropdown}
            />

            {/* Attachment toolbar */}
            <div className="flex items-center gap-2 px-3 py-2 border-b border-white/5">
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
              onFocus={() => setIsInputFocused(true)}
              onBlur={() => {
                if (!inputValue && !replyingTo) {
                  setIsInputFocused(false)
                }
              }}
              onKeyDown={handleKeyDown}
              placeholder={`Message #${channelName}`}
              rows={1}
              className="w-full bg-transparent border-none text-white px-4 py-3 focus:ring-0 focus:outline-none placeholder-text-muted resize-none"
            />
            <div className="flex items-center justify-between px-3 py-2 border-t border-white/5">
              <div className="flex items-center gap-2 relative">
                <button
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className={cn(
                    "p-1 rounded transition-colors",
                    showEmojiPicker ? "text-accent-primary bg-accent-primary/10" : "text-text-muted hover:text-white"
                  )}
                >
                  <Smile className="h-5 w-5" />
                </button>
                {showEmojiPicker && (
                  <div className="absolute bottom-full left-0 mb-2 z-50">
                    <EmojiPicker
                      onSelect={(emoji) => {
                        setInputValue(prev => prev + emoji)
                        setShowEmojiPicker(false)
                        inputRef.current?.focus()
                      }}
                      onClose={() => setShowEmojiPicker(false)}
                    />
                  </div>
                )}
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
                  Type <kbd className="px-1 py-0.5 bg-nova-bg rounded text-[10px]">@</kbd> to mention, <kbd className="px-1 py-0.5 bg-nova-bg rounded text-[10px]">/</kbd> for commands
                </span>
                <Button size="sm" disabled={!inputValue.trim()} onClick={handleSend}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
