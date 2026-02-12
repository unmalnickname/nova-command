import { useState, useRef } from 'react'
import { cn } from '@/utils/cn'
import {
  X, Hash, Reply, Pin, Smile, Send, PlusCircle, MoreHorizontal,
  Bot, Image as ImageIcon, Code, Link
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { EmptyState } from '@/components/atoms/EmptyState'
import type { ActivityMessage, Reaction } from '../ActivityFeed/ActivityFeed'

export interface ThreadReply {
  id: string
  author: {
    name: string
    avatar?: string
    isAgent?: boolean
    status?: 'online' | 'idle' | 'busy' | 'offline'
  }
  content: string
  timestamp: string
  reactions?: Reaction[]
}

export interface ThreadPanelProps {
  isOpen: boolean
  onClose: () => void
  parentMessage?: ActivityMessage
  replies?: ThreadReply[]
  channelName?: string
  onSendReply?: (content: string) => void
  onAddAttachment?: () => void
  onAddImage?: () => void
  onAddCodeBlock?: () => void
  onAddLink?: () => void
  onAddEmoji?: (emoji: string) => void
  className?: string
}

const ReplyItem = ({
  reply,
  onReact
}: {
  reply: ThreadReply
  onReact?: (replyId: string, emoji: string) => void
}) => {
  const [showActions, setShowActions] = useState(false)

  return (
    <div
      className="group relative px-4 py-3 hover:bg-white/[0.02] transition-colors"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="flex gap-3">
        <div className="relative shrink-0">
          <Avatar src={reply.author.avatar} alt={reply.author.name} size="sm" />
          {reply.author.isAgent && (
            <div className="absolute -bottom-1 -right-1 size-4 rounded-full bg-accent-primary flex items-center justify-center border-2 border-nova-bg">
              <Bot className="h-2.5 w-2.5 text-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-bold text-sm text-white hover:underline cursor-pointer">
              {reply.author.name}
            </span>
            <span className="text-xs text-text-muted/60 font-mono">{reply.timestamp}</span>
          </div>

          <div className="text-sm text-text-primary leading-relaxed">
            {reply.content}
          </div>

          {/* Reactions */}
          {reply.reactions && reply.reactions.length > 0 && (
            <div className="flex items-center gap-1 mt-2">
              {reply.reactions.map((reaction, i) => (
                <button
                  key={i}
                  onClick={() => onReact?.(reply.id, reaction.emoji)}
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
            </div>
          )}
        </div>
      </div>

      {/* Hover actions */}
      {showActions && (
        <div className="absolute right-2 -top-2 flex items-center gap-0.5 p-1 bg-nova-secondary border border-border-subtle rounded-lg shadow-lg z-10">
          <button
            onClick={() => onReact?.(reply.id, '👍')}
            className="p-1 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
          >
            <Smile className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onReact?.(reply.id, '👍')}
            className="p-1 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
            aria-label="More options"
            title="More options"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}

export const ThreadPanel = ({
  isOpen,
  onClose,
  parentMessage,
  replies = [],
  channelName = 'thread',
  onSendReply,
  onAddAttachment,
  onAddImage,
  onAddCodeBlock,
  onAddLink,
  onAddEmoji,
  className,
}: ThreadPanelProps) => {
  const [inputValue, setInputValue] = useState('')
  const [isInputFocused, setIsInputFocused] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = () => {
    if (inputValue.trim()) {
      onSendReply?.(inputValue)
      setInputValue('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  if (!isOpen) return null

  return (
    <div className={cn(
      'w-[400px] bg-nova-bg border-l border-border-subtle flex flex-col shrink-0 animate-in slide-in-from-right duration-200',
      className
    )}>
      {/* Header */}
      <header className="h-14 border-b border-border-subtle flex items-center justify-between px-4 bg-nova-bg/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Reply className="h-5 w-5 text-text-muted" />
          <div>
            <h2 className="text-white font-bold text-sm">Thread</h2>
            <p className="text-xs text-text-muted flex items-center gap-1">
              <Hash className="h-3 w-3" />
              {channelName}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      {/* Parent Message */}
      {parentMessage && (
        <div className="border-b border-border-subtle p-4 bg-nova-secondary/30">
          <div className="flex gap-3">
            <div className="relative shrink-0">
              <Avatar src={parentMessage.author.avatar} alt={parentMessage.author.name} size="md" />
              {parentMessage.author.isAgent && (
                <div className="absolute -bottom-1 -right-1 size-5 rounded-full bg-accent-primary flex items-center justify-center border-2 border-nova-bg">
                  <Bot className="h-3 w-3 text-white" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-sm text-white">
                  {parentMessage.author.name}
                </span>
                {parentMessage.author.role && (
                  <Badge variant="default" size="sm">
                    {parentMessage.author.role}
                  </Badge>
                )}
                <span className="text-xs text-text-muted/60 font-mono">
                  {parentMessage.timestamp}
                </span>
                {parentMessage.isPinned && <Pin className="h-3 w-3 text-accent-warning" />}
              </div>

              <div className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap">
                {parentMessage.content}
              </div>

              {/* Reply count */}
              <div className="mt-3 flex items-center gap-2 text-xs text-accent-primary">
                <Reply className="h-3.5 w-3.5" />
                <span>{replies.length} {replies.length === 1 ? 'reply' : 'replies'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Replies */}
      <div className="flex-1 overflow-y-auto">
        {replies.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <EmptyState
              icon={<Reply className="h-8 w-8" />}
              title="No replies yet"
              description="Be the first to reply"
            />
          </div>
        ) : (
          <div className="divide-y divide-border-subtle/50">
            {replies.map(reply => (
              <ReplyItem key={reply.id} reply={reply} />
            ))}
          </div>
        )}
      </div>

      {/* Reply Input */}
      <div className="p-3 border-t border-border-subtle">
        {/* Minimized input */}
        {!isInputFocused && !inputValue && (
          <button
            onClick={() => {
              setIsInputFocused(true)
              setTimeout(() => inputRef.current?.focus(), 50)
            }}
            className="w-full flex items-center gap-3 px-4 py-2 bg-nova-secondary/95 backdrop-blur-md hover:bg-nova-secondary rounded-full border border-white/10 hover:border-white/20 text-text-muted hover:text-white transition-all group"
          >
            <Reply className="h-4 w-4 text-text-muted group-hover:text-accent-primary transition-colors" />
            <span className="text-sm font-medium">Reply to thread...</span>
          </button>
        )}

        {/* Expanded input */}
        {(isInputFocused || inputValue) && (
          <div className="bg-nova-secondary/90 backdrop-blur-md rounded-xl border border-white/10 focus-within:ring-2 focus-within:ring-accent-primary/50 focus-within:border-accent-primary transition-all">
            <div className="flex items-center gap-2 px-3 py-2 border-b border-white/5">
              <button
                onClick={onAddAttachment}
                className="p-1 text-text-muted hover:text-white rounded transition-colors"
                aria-label="Add attachment"
                title="Add attachment"
              >
                <PlusCircle className="h-4 w-4" />
              </button>
              <button
                onClick={onAddImage}
                className="p-1 text-text-muted hover:text-white rounded transition-colors"
                aria-label="Add image"
                title="Add image"
              >
                <ImageIcon className="h-4 w-4" />
              </button>
              <button
                onClick={onAddCodeBlock}
                className="p-1 text-text-muted hover:text-white rounded transition-colors"
                aria-label="Add code block"
                title="Add code block"
              >
                <Code className="h-4 w-4" />
              </button>
              <button
                onClick={onAddLink}
                className="p-1 text-text-muted hover:text-white rounded transition-colors"
                aria-label="Add link"
                title="Add link"
              >
                <Link className="h-4 w-4" />
              </button>
            </div>
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsInputFocused(true)}
              onBlur={() => {
                if (!inputValue) setIsInputFocused(false)
              }}
              placeholder="Reply to thread..."
              rows={2}
              className="w-full bg-transparent border-none text-white px-4 py-3 focus:ring-0 focus:outline-none placeholder-text-muted/60 font-medium resize-none text-sm"
            />
            <div className="flex items-center justify-between px-3 py-2 border-t border-white/5">
              <button
                onClick={() => onAddEmoji?.('😊')}
                className="p-1 text-text-muted hover:text-white rounded transition-colors"
                aria-label="Add emoji"
                title="Add emoji"
              >
                <Smile className="h-4 w-4" />
              </button>
              <Button size="sm" onClick={handleSubmit} disabled={!inputValue.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
