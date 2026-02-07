import { useState, useRef, useEffect } from 'react'
import { cn } from '@/utils/cn'
import { Hash, Search, Inbox, HelpCircle, PlusCircle, Mic, Smile, Send, Server, Bot } from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'

export interface ActivityMessage {
  id: string
  type: 'system' | 'agent'
  author: {
    name: string
    role?: string
    avatar?: string
    color?: string
  }
  content: string
  timestamp: string
  embed?: {
    type: 'chart' | 'code' | 'file'
    title?: string
    data?: unknown
    content?: string
  }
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

const CodeEmbed = ({ content }: { content?: string }) => (
  <div className="mt-2 font-mono text-xs bg-[#0d1117] p-3 rounded border border-border-subtle text-text-muted overflow-x-auto">
    <pre className="whitespace-pre-wrap">{content}</pre>
  </div>
)

const ChartEmbed = ({ title }: { title?: string }) => (
  <div className="mt-3 p-3 bg-nova-secondary border border-border-subtle rounded-lg max-w-lg">
    <div className="flex items-center gap-2 mb-2">
      <Server className="h-4 w-4 text-accent-cyan" />
      <span className="text-xs font-bold text-text-primary uppercase">{title || 'Analysis'}</span>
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

export const ActivityFeed = ({
  channelName = 'mission-control',
  channelDescription = 'Primary command interface',
  messages = [],
  currentDate = 'Today',
  onSendMessage,
  mentionableAgents = defaultAgents,
  className,
}: ActivityFeedProps) => {
  const [inputValue, setInputValue] = useState('')
  const [showMentions, setShowMentions] = useState(false)
  const [mentionFilter, setMentionFilter] = useState('')
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const filteredAgents = mentionableAgents.filter(agent =>
    agent.name.toLowerCase().includes(mentionFilter.toLowerCase()) ||
    agent.role.toLowerCase().includes(mentionFilter.toLowerCase())
  )

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setInputValue(value)

    // Check for @ mentions
    const lastAtIndex = value.lastIndexOf('@')
    if (lastAtIndex !== -1) {
      const textAfterAt = value.slice(lastAtIndex + 1)
      // Show dropdown if @ is at start or after a space
      const charBeforeAt = value[lastAtIndex - 1]
      if (lastAtIndex === 0 || charBeforeAt === ' ') {
        // Check if there's no space after the @
        if (!textAfterAt.includes(' ')) {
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showMentions) return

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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (inputValue.trim()) {
      onSendMessage?.(inputValue)
      setInputValue('')
    }
  }

  return (
    <main className={cn('flex-1 flex flex-col relative bg-nova-bg overflow-hidden', className)}>
      {/* Top Navigation Bar */}
      <header className="h-16 border-b border-border-subtle flex items-center justify-between px-6 bg-nova-bg/80 backdrop-blur-md z-10">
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
        </div>
      </header>

      {/* Activity Feed Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Date Divider */}
        <div className="flex items-center gap-4">
          <div className="h-[1px] bg-nova-secondary flex-1" />
          <span className="text-xs text-text-muted/60 font-mono">{currentDate}</span>
          <div className="h-[1px] bg-nova-secondary flex-1" />
        </div>

        {/* Messages */}
        {messages.map((message) => (
          <div
            key={message.id}
            className="flex gap-4 group hover:bg-white/[0.02] -mx-4 px-4 py-2 rounded transition-colors"
          >
            <div className="mt-1">
              {message.type === 'system' ? (
                <div className="size-10 rounded-full bg-nova-secondary flex items-center justify-center border border-border-subtle">
                  <Server className="h-5 w-5 text-text-muted" />
                </div>
              ) : (
                <Avatar src={message.author.avatar} alt={message.author.name} size="md" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="font-bold text-sm"
                  style={{ color: message.author.color || '#ffffff' }}
                >
                  {message.author.name}
                </span>
                {message.author.role && (
                  <Badge
                    variant="secondary"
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
                <span className="text-xs text-text-muted/60 ml-1">{message.timestamp}</span>
              </div>
              <div
                className={cn(
                  'text-sm leading-relaxed',
                  message.type === 'system' ? 'text-text-muted font-mono' : 'text-text-primary font-light'
                )}
                dangerouslySetInnerHTML={{ __html: message.content }}
              />
              {message.embed?.type === 'chart' && <ChartEmbed title={message.embed.title} />}
              {message.embed?.type === 'code' && <CodeEmbed content={message.embed.content} />}
            </div>
          </div>
        ))}
      </div>

      {/* Command Input Area */}
      <form onSubmit={handleSubmit} className="p-4 bg-nova-bg/95 backdrop-blur border-t border-border-subtle">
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

          <div className="bg-nova-secondary rounded-xl border border-border-subtle shadow-lg focus-within:ring-2 focus-within:ring-accent-primary/50 focus-within:border-accent-primary transition-all">
            <div className="absolute left-0 top-0 bottom-0 w-10 flex items-center justify-center cursor-pointer hover:text-white text-text-muted">
              <PlusCircle className="h-5 w-5" />
            </div>
            <input
              ref={inputRef}
              name="command"
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Issue a command to the swarm... (type @ to mention)"
              className="w-full bg-transparent border-none text-white px-10 py-3.5 focus:ring-0 focus:outline-none placeholder-text-muted/60 font-medium"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <Mic className="h-5 w-5 text-text-muted hover:text-white cursor-pointer p-1" />
              <Smile className="h-5 w-5 text-text-muted hover:text-white cursor-pointer p-1" />
              <button
                type="submit"
                className="bg-accent-primary hover:bg-accent-primary/80 text-white rounded p-1.5 transition-colors flex items-center justify-center shadow-[0_0_10px_rgba(88,101,242,0.3)]"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between text-[10px] text-text-muted/60 px-1">
          <span>
            Running in <span className="text-accent-success font-bold">LIVE</span> mode. Type <span className="text-accent-primary">@</span> to mention agents.
          </span>
          <span>
            <strong>/help</strong> for command list
          </span>
        </div>
      </form>
    </main>
  )
}
