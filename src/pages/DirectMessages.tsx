import { useState, useEffect, useRef } from 'react'
import { cn } from '@/utils/cn'
import { Search, Send, ArrowLeft, Plus } from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { Skeleton, AvatarSkeleton } from '@/components/atoms/Skeleton'
import { useToast } from '@/contexts/ToastContext'
import { useAgents } from '@/hooks'
import {
  useConversations,
  useConversation,
  useDMMessages,
  useGetOrCreateConversation,
  useSendDMWithResponse,
  useMarkAsRead,
} from '@/features/dm'
import type { Id } from '../../convex/_generated/dataModel'

interface ConversationItem {
  _id: Id<"conversations">
  recipientId: Id<"agents">
  recipientName: string
  recipientAvatar?: string
  recipientStatus?: string
  recipientColor?: string
  lastMessageAt: number
  lastMessagePreview?: string
  unreadCount?: number
}

interface DirectMessageItem {
  _id: Id<"directMessages">
  conversationId: Id<"conversations">
  agentId?: Id<"agents">
  senderName: string
  senderAvatar?: string
  isFromAgent: boolean
  content: string
}

interface DirectMessagesProps {
  initialAgentId?: Id<"agents">
  onAgentIdConsumed?: () => void
}

export const DirectMessages = ({ initialAgentId, onAgentIdConsumed }: DirectMessagesProps) => {
  const [activeConversationId, setActiveConversationId] = useState<Id<"conversations"> | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [messageInput, setMessageInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [showAgentPicker, setShowAgentPicker] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { error: showError } = useToast()

  // Convex data
  const conversations = useConversations()
  const activeConversation = useConversation(activeConversationId)
  const messages = useDMMessages(activeConversationId)
  const agents = useAgents()
  const getOrCreateConversation = useGetOrCreateConversation()
  const sendDMWithResponse = useSendDMWithResponse()
  const markAsRead = useMarkAsRead()

  // Initialize with agent if provided
  useEffect(() => {
    if (initialAgentId && agents) {
      handleStartConversation(initialAgentId)
      // Clear the initial agent ID after starting conversation
      onAgentIdConsumed?.()
    }
  }, [initialAgentId, agents, onAgentIdConsumed])

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Mark as read when viewing conversation
  useEffect(() => {
    if (activeConversationId) {
      markAsRead({ conversationId: activeConversationId })
    }
  }, [activeConversationId, markAsRead])

  const handleStartConversation = async (agentId: Id<"agents">) => {
    try {
      const conversationId = await getOrCreateConversation({ agentId })
      setActiveConversationId(conversationId)
      setShowAgentPicker(false)
    } catch (error) {
      console.error('Failed to start conversation:', error)
      showError('Failed to Start Conversation', 'Please try again.')
    }
  }

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !activeConversationId || isSending) return

    const content = messageInput.trim()
    setMessageInput('')
    setIsSending(true)

    try {
      await sendDMWithResponse({
        conversationId: activeConversationId,
        content,
        senderName: 'Luis',
      })
    } catch (error) {
      console.error('Failed to send message:', error)
      showError('Failed to Send Message', 'Please try again.')
      setMessageInput(content) // Restore message on error
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // Filter conversations by search
  const filteredConversations = (conversations as ConversationItem[] | undefined)?.filter((conv) =>
    conv.recipientName.toLowerCase().includes(searchQuery.toLowerCase())
  ) || []

  interface AgentItem {
  _id: Id<"agents">
  name: string
  role: string
  avatar?: string
  status: string
  color?: string
}

  // Filter agents for new conversation picker
  const availableAgents = (agents as AgentItem[] | undefined)?.filter((agent) =>
    agent.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || []

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'online':
      case 'active':
        return 'bg-accent-success'
      case 'idle':
        return 'bg-accent-warning'
      case 'busy':
        return 'bg-accent-danger'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <div className="flex h-full bg-nova-bg">
      {/* Left Panel - Conversations List */}
      <aside className="w-80 bg-nova-secondary border-r border-border-subtle flex flex-col shrink-0">
        {/* Header */}
        <div className="h-14 border-b border-border-subtle flex items-center justify-between px-4">
          <h2 className="font-bold text-white tracking-wide text-sm">Direct Messages</h2>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setShowAgentPicker(true)}
            title="New Conversation"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-border-subtle">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-nova-input border border-border-subtle rounded-md py-2 pl-10 pr-4 text-sm text-white placeholder-text-muted focus:outline-none focus:border-accent-primary"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto py-2">
          {showAgentPicker ? (
            // Agent Picker for new conversation
            <>
              <div className="px-4 py-2 flex items-center gap-2">
                <button
                  onClick={() => setShowAgentPicker(false)}
                  className="p-1 hover:bg-white/10 rounded"
                >
                  <ArrowLeft className="h-4 w-4 text-text-muted" />
                </button>
                <span className="text-xs text-text-muted uppercase tracking-wider font-bold">
                  Start New Conversation
                </span>
              </div>
              {availableAgents.map((agent: AgentItem) => (
                <button
                  key={agent._id}
                  onClick={() => handleStartConversation(agent._id)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors"
                >
                  <div className="relative">
                    <Avatar
                      src={agent.avatar}
                      alt={agent.name}
                      size="md"
                    />
                    <span
                      className={cn(
                        'absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-nova-secondary',
                        getStatusColor(agent.status)
                      )}
                    />
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <div className="text-sm font-medium text-white">{agent.name}</div>
                    <div className="text-xs text-text-muted truncate">{agent.role}</div>
                  </div>
                </button>
              ))}
            </>
          ) : conversations === undefined ? (
            // Loading state
            <div className="px-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <AvatarSkeleton size="md" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredConversations.length === 0 ? (
            // Empty state
            <div className="px-4 py-8 text-center">
              <p className="text-text-muted text-sm">No conversations yet</p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3"
                onClick={() => setShowAgentPicker(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Start a Conversation
              </Button>
            </div>
          ) : (
            // Conversation list
            filteredConversations.map((conv: ConversationItem) => (
              <button
                key={conv._id}
                onClick={() => setActiveConversationId(conv._id)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 transition-colors',
                  activeConversationId === conv._id
                    ? 'bg-white/10'
                    : 'hover:bg-white/5'
                )}
              >
                <div className="relative">
                  <Avatar
                    src={conv.recipientAvatar}
                    alt={conv.recipientName}
                    size="md"
                  />
                  <span
                    className={cn(
                      'absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-nova-secondary',
                      getStatusColor(conv.recipientStatus)
                    )}
                  />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{conv.recipientName}</span>
                    {(conv.unreadCount ?? 0) > 0 && (
                      <span className="min-w-[18px] h-[18px] flex items-center justify-center text-[10px] bg-accent-danger text-white px-1 rounded-full font-bold">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-text-muted truncate">
                    {conv.lastMessagePreview || 'No messages yet'}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </aside>

      {/* Right Panel - Chat */}
      <main className="flex-1 flex flex-col min-w-0">
        {activeConversation ? (
          <>
            {/* Chat Header */}
            <header className="h-14 border-b border-border-subtle flex items-center justify-between px-4 bg-nova-bg shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar
                    src={activeConversation.recipientAvatar}
                    alt={activeConversation.recipientName}
                    size="md"
                  />
                  <span
                    className={cn(
                      'absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-nova-bg',
                      getStatusColor(activeConversation.recipientStatus)
                    )}
                  />
                </div>
                <div>
                  <h2 className="font-semibold text-white">{activeConversation.recipientName}</h2>
                  <p className="text-xs text-text-muted">{activeConversation.recipientRole}</p>
                </div>
              </div>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages === undefined ? (
                // Loading messages
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-3">
                      <AvatarSkeleton size="md" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-16 w-3/4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : messages.length === 0 ? (
                // Empty chat
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <Avatar
                    src={activeConversation.recipientAvatar}
                    alt={activeConversation.recipientName}
                    size="xl"
                    className="mb-4"
                  />
                  <h3 className="text-lg font-semibold text-white mb-1">
                    {activeConversation.recipientName}
                  </h3>
                  <p className="text-text-muted text-sm mb-4">
                    {activeConversation.recipientRole}
                  </p>
                  <p className="text-text-muted text-sm">
                    This is the beginning of your direct message history with {activeConversation.recipientName}.
                  </p>
                </div>
              ) : (
                // Message list
                (messages as DirectMessageItem[]).map((msg) => (
                  <div
                    key={msg._id}
                    className={cn(
                      'flex gap-3',
                      !msg.isFromAgent && 'flex-row-reverse'
                    )}
                  >
                    <Avatar
                      src={msg.senderAvatar}
                      alt={msg.senderName}
                      size="md"
                    />
                    <div
                      className={cn(
                        'max-w-[70%] rounded-lg p-3',
                        msg.isFromAgent
                          ? 'bg-nova-input'
                          : 'bg-accent-primary/20'
                      )}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-white">
                          {msg.senderName}
                        </span>
                      </div>
                      <p className="text-sm text-text-primary whitespace-pre-wrap">
                        {msg.content}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-border-subtle bg-nova-bg">
              <div className="flex items-center gap-3">
                <Input
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Message ${activeConversation.recipientName}...`}
                  disabled={isSending}
                  className="flex-1"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim() || isSending}
                  size="icon"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              {isSending && (
                <p className="text-xs text-text-muted mt-2">
                  {activeConversation.recipientName} is typing...
                </p>
              )}
            </div>
          </>
        ) : (
          // No conversation selected
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-24 h-24 rounded-full bg-nova-input flex items-center justify-center mb-6">
              <Send className="h-10 w-10 text-text-muted" />
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">Your Messages</h2>
            <p className="text-text-muted max-w-md mb-6">
              Send private messages to any agent. Have direct conversations, ask questions, or get personalized help.
            </p>
            <Button onClick={() => setShowAgentPicker(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Start a Conversation
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}

export default DirectMessages
