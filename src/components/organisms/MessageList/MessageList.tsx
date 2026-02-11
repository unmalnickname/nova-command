import * as React from 'react'
import * as ScrollArea from '@radix-ui/react-scroll-area'
import { cn } from '@/utils/cn'
import { MessageBubble, SystemMessage, type MessageReaction } from '@/components/molecules/MessageBubble'
import { Button } from '@/components/atoms/Button'
import { Send, Smile, Paperclip, AtSign, PlusCircle } from 'lucide-react'

export interface Message {
  id: string
  author: string
  avatarSrc?: string
  content: string
  timestamp: string
  isAI?: boolean
  agentBadge?: string
  authorStatus?: 'online' | 'offline' | 'busy' | 'idle' | 'processing'
  reactions?: MessageReaction[]
  replyCount?: number
  isSelf?: boolean
  isSystem?: boolean
}

export interface MessageListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Messages to display */
  messages: Message[]
  /** Channel name for input placeholder */
  channelName?: string
  /** Show input bar */
  showInput?: boolean
  /** Auto-scroll to bottom on new messages */
  autoScroll?: boolean
  /** On send message */
  onSendMessage?: (content: string) => void
  /** On reply to message */
  onReply?: (messageId: string) => void
  /** On react to message */
  onReact?: (messageId: string) => void
  /** Loading state */
  loading?: boolean
  /** Empty state message */
  emptyMessage?: string
}

const MessageList = React.forwardRef<HTMLDivElement, MessageListProps>(
  (
    {
      className,
      messages,
      channelName = 'channel',
      showInput = true,
      autoScroll = true,
      onSendMessage,
      onReply,
      onReact,
      loading,
      emptyMessage = 'No messages yet. Start the conversation!',
      ...props
    },
    ref
  ) => {
    const [inputValue, setInputValue] = React.useState('')
    const [isInputFocused, setIsInputFocused] = React.useState(false)
    const [isNearBottom, setIsNearBottom] = React.useState(true)
    const scrollRef = React.useRef<HTMLDivElement>(null)
    const bottomRef = React.useRef<HTMLDivElement>(null)
    const inputRef = React.useRef<HTMLInputElement>(null)

    // Track scroll position to respect user reading history
    const handleScroll = React.useCallback(() => {
      const viewport = scrollRef.current?.parentElement
      if (viewport) {
        const { scrollTop, scrollHeight, clientHeight } = viewport
        // Consider "near bottom" if within 100px of bottom
        setIsNearBottom(scrollHeight - scrollTop - clientHeight < 100)
      }
    }, [])

    // Auto-scroll to bottom only if user is near bottom
    React.useEffect(() => {
      if (autoScroll && bottomRef.current && isNearBottom) {
        bottomRef.current.scrollIntoView({ behavior: 'smooth' })
      }
    }, [messages, autoScroll, isNearBottom])

    const handleSend = () => {
      if (inputValue.trim() && onSendMessage) {
        onSendMessage(inputValue.trim())
        setInputValue('')
      }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    }

    return (
      <div
        ref={ref}
        className={cn('flex flex-col h-full bg-nova-bg relative', className)}
        {...props}
      >
        {/* Messages area */}
        <ScrollArea.Root className="flex-1 overflow-hidden">
          <ScrollArea.Viewport className="h-full w-full" ref={scrollRef} onScroll={handleScroll}>
            <div className="p-4 pb-20 space-y-4">
              {messages.length === 0 && !loading && (
                <div className="flex items-center justify-center h-32 text-text-muted">
                  {emptyMessage}
                </div>
              )}

              {messages.map((message) =>
                message.isSystem ? (
                  <SystemMessage
                    key={message.id}
                    content={message.content}
                    timestamp={message.timestamp}
                  />
                ) : (
                  <MessageBubble
                    key={message.id}
                    author={message.author}
                    avatarSrc={message.avatarSrc}
                    content={message.content}
                    timestamp={message.timestamp}
                    isAI={message.isAI}
                    agentBadge={message.agentBadge}
                    authorStatus={message.authorStatus}
                    reactions={message.reactions}
                    replyCount={message.replyCount}
                    isSelf={message.isSelf}
                    onReply={() => onReply?.(message.id)}
                    onReact={() => onReact?.(message.id)}
                  />
                )
              )}

              {loading && (
                <div className="flex items-center gap-2 text-text-muted">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-accent-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-accent-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-accent-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-sm">Agent is typing...</span>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          </ScrollArea.Viewport>
          <ScrollArea.Scrollbar
            className="flex select-none touch-none p-0.5 bg-transparent transition-colors duration-150 ease-out hover:bg-nova-bg-secondary data-[orientation=vertical]:w-2.5"
            orientation="vertical"
          >
            <ScrollArea.Thumb className="flex-1 bg-nova-input rounded-full relative" />
          </ScrollArea.Scrollbar>
        </ScrollArea.Root>

        {/* Scroll to bottom button */}
        {!isNearBottom && (
          <button
            onClick={() => {
              bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
              setIsNearBottom(true)
            }}
            className="absolute bottom-24 right-4 p-2 bg-accent-primary text-white rounded-full shadow-lg hover:bg-accent-primary/90 transition-all animate-in fade-in slide-in-from-bottom-2"
            aria-label="Scroll to bottom"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </button>
        )}

        {/* Input bar - Floating */}
        {showInput && (
          <div className={cn(
            "absolute bottom-0 left-0 right-0 transition-all duration-200 z-20",
            isInputFocused ? "pt-0 px-4 pb-4" : "pt-0 px-3 pb-3"
          )}>
            {/* Minimized input */}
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

            {/* Expanded input */}
            {(isInputFocused || inputValue) && (
              <div className="bg-nova-secondary/90 backdrop-blur-md rounded-xl border border-white/10 shadow-lg">
                <div className="flex items-center gap-2 px-3 py-2">
                  <button className="p-1 text-text-muted hover:text-text-primary transition-colors">
                    <Paperclip className="h-5 w-5" />
                  </button>
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => setIsInputFocused(true)}
                    onBlur={() => {
                      if (!inputValue) {
                        setIsInputFocused(false)
                      }
                    }}
                    placeholder={`Message #${channelName}`}
                    className="flex-1 bg-transparent text-text-primary placeholder:text-text-muted focus:outline-none"
                  />
                  <button className="p-1 text-text-muted hover:text-text-primary transition-colors">
                    <AtSign className="h-5 w-5" />
                  </button>
                  <button className="p-1 text-text-muted hover:text-text-primary transition-colors">
                    <Smile className="h-5 w-5" />
                  </button>
                  <Button
                    size="icon-sm"
                    variant={inputValue.trim() ? 'primary' : 'ghost'}
                    onClick={handleSend}
                    disabled={!inputValue.trim()}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }
)
MessageList.displayName = 'MessageList'

export { MessageList }
