import { useState } from 'react'
import { cn } from '@/utils/cn'
import { X, MessageCircle, Send } from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { useThreadRepliesHook, useSendChannelMessage } from '@/features/messages/hooks'
import type { Id } from '../../../../convex/_generated/dataModel'

interface ThreadMessage {
  id: string
  author: {
    name: string
    avatar?: string
    isAgent: boolean
  }
  content: string
  timestamp: string
}

interface ThreadPanelProps {
  channelId: Id<'channels'>
  threadId: Id<'messages'>
  parentMessage: {
    id: string
    authorName: string
    authorAvatar?: string
    content: string
    timestamp: string
  }
  onClose: () => void
  className?: string
}

export const ThreadPanel = ({
  channelId,
  threadId,
  parentMessage,
  onClose,
  className,
}: ThreadPanelProps) => {
  const [replyText, setReplyText] = useState('')
  const replies = useThreadRepliesHook(threadId) as ThreadMessage[] | undefined
  const sendMessage = useSendChannelMessage()

  const handleSendReply = async () => {
    if (!replyText.trim()) return

    await sendMessage({
      channelId,
      authorName: 'Luis',
      isAgent: false,
      content: replyText,
      threadId,
    })

    setReplyText('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendReply()
    }
  }

  return (
    <div
      className={cn(
        'fixed right-0 top-0 h-full w-96 bg-nova-secondary border-l border-border-subtle shadow-2xl z-40 flex flex-col',
        className
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-border-subtle flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-brand-primary" />
          <h3 className="font-semibold text-white">Thread</h3>
          <span className="text-xs text-text-muted">
            {replies?.length || 0} replies
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-nova-bg rounded-full transition-colors"
        >
          <X className="h-5 w-5 text-text-muted" />
        </button>
      </div>

      {/* Parent Message */}
      <div className="p-4 border-b border-border-subtle bg-nova-bg/30">
        <div className="flex gap-3">
          <Avatar
            src={parentMessage.authorAvatar}
            alt={parentMessage.authorName}
            size="sm"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-white text-sm">
                {parentMessage.authorName}
              </span>
              <span className="text-xs text-text-muted">
                {parentMessage.timestamp}
              </span>
            </div>
            <p className="text-sm text-text-secondary mt-1">
              {parentMessage.content}
            </p>
          </div>
        </div>
      </div>

      {/* Replies */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!replies || replies.length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="h-12 w-12 mx-auto mb-3 text-text-muted opacity-30" />
            <p className="text-sm text-text-muted">No replies yet</p>
            <p className="text-xs text-text-muted mt-1">
              Start the conversation!
            </p>
          </div>
        ) : (
          replies.map((reply) => (
            <div key={reply.id} className="flex gap-3">
              <Avatar
                src={reply.author.avatar}
                alt={reply.author.name}
                size="sm"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-white text-sm">
                    {reply.author.name}
                  </span>
                  <span className="text-xs text-text-muted">
                    {reply.timestamp}
                  </span>
                </div>
                <p className="text-sm text-text-secondary mt-1">
                  {reply.content}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Reply Input */}
      <div className="p-4 border-t border-border-subtle">
        <div className="flex items-end gap-2">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Reply to thread..."
            rows={1}
            className="flex-1 bg-nova-bg border border-border-subtle rounded-lg px-3 py-2 text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-brand-primary resize-none"
          />
          <button
            onClick={handleSendReply}
            disabled={!replyText.trim()}
            className={cn(
              'p-2 rounded-lg transition-colors',
              replyText.trim()
                ? 'bg-brand-primary hover:bg-brand-primary/80 text-white'
                : 'bg-nova-bg text-text-muted cursor-not-allowed'
            )}
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default ThreadPanel
