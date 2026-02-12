import { cn } from '@/utils/cn'
import { X, Pin, User } from 'lucide-react'
import { usePinnedChannelMessages, usePinMessageMutation } from '@/features/messages/hooks'
import type { Id } from '../../../../convex/_generated/dataModel'

interface PinnedMessagesPanelProps {
  channelId: Id<'channels'>
  channelName?: string
  onClose: () => void
  onMessageClick?: (messageId: string) => void
  className?: string
}

export const PinnedMessagesPanel = ({
  channelId,
  channelName,
  onClose,
  onMessageClick,
  className,
}: PinnedMessagesPanelProps) => {
  const pinnedMessages = usePinnedChannelMessages(channelId)
  const pinMutation = usePinMessageMutation()

  const handleUnpin = async (messageId: string) => {
    await pinMutation({
      messageId: messageId as Id<'messages'>,
      pinnedBy: 'Luis',
    })
  }

  return (
    <div
      className={cn(
        'fixed right-0 top-0 h-full w-80 bg-nova-secondary border-l border-border-subtle shadow-2xl z-40 flex flex-col',
        className
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-border-subtle flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Pin className="h-5 w-5 text-brand-primary" />
          <h3 className="font-semibold text-white">Pinned Messages</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-nova-bg rounded-full transition-colors"
        >
          <X className="h-5 w-5 text-text-muted" />
        </button>
      </div>

      {/* Channel Info */}
      {channelName && (
        <div className="px-4 py-2 text-sm text-text-muted border-b border-border-subtle">
          #{channelName}
        </div>
      )}

      {/* Pinned Messages List */}
      <div className="flex-1 overflow-y-auto">
        {!pinnedMessages || pinnedMessages.length === 0 ? (
          <div className="p-8 text-center">
            <Pin className="h-12 w-12 mx-auto mb-3 text-text-muted opacity-30" />
            <p className="text-sm text-text-muted">No pinned messages</p>
            <p className="text-xs text-text-muted mt-1">
              Pin important messages to keep them visible here
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border-subtle">
            {pinnedMessages.map((msg) => (
              <div
                key={msg.id}
                className="p-4 hover:bg-nova-bg/50 transition-colors group"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    onClick={() => onMessageClick?.(msg.id)}
                    className="flex-1 text-left"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <User className="h-4 w-4 text-text-muted" />
                      <span className="font-medium text-white text-sm">
                        {msg.author}
                      </span>
                      <span className="text-text-muted text-xs">
                        {msg.timestamp}
                      </span>
                    </div>
                    <p className="text-sm text-text-secondary line-clamp-3">
                      {msg.content}
                    </p>
                    <p className="text-xs text-text-muted mt-2">
                      Pinned by {msg.pinned_by}
                    </p>
                  </button>
                  <button
                    onClick={() => handleUnpin(msg.id)}
                    className="p-1.5 hover:bg-nova-bg rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Unpin message"
                  >
                    <X className="h-4 w-4 text-text-muted" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {pinnedMessages && pinnedMessages.length > 0 && (
        <div className="p-3 border-t border-border-subtle text-xs text-text-muted text-center">
          {pinnedMessages.length} pinned message{pinnedMessages.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  )
}

export default PinnedMessagesPanel
