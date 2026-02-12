import { useQuery, useMutation, useAction } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import type { Doc, Id } from '../../../../convex/_generated/dataModel'
import type { ActivityMessage } from '@/components/organisms/ActivityFeed'

// Get messages for a channel
export function useChannelMessages(channelId: Id<'channels'> | undefined): { data: ActivityMessage[]; isLoading: boolean } {
  const messages = useQuery(
    api.messages.listByChannel,
    channelId ? { channelId } : 'skip'
  )

  if (messages === undefined) {
    return { data: [], isLoading: true }
  }

  if (messages.length === 0) {
    return { data: [], isLoading: false }
  }

  try {
    return {
      data: messages.map((msg: Doc<'messages'> & { 
        reactions?: Array<{ emoji: string; count: number; users: string[] }>;
        embeds?: unknown;
      }) => ({
        id: String(msg._id),
        type: msg.isAgent ? 'agent' : 'user' as const,
        author: {
          id: msg.authorId ? String(msg.authorId) : undefined,
          name: msg.authorName,
          role: msg.authorRole,
          avatar: msg.authorAvatar,
          color: msg.authorColor,
          isAgent: msg.isAgent,
        },
        content: msg.content,
        timestamp: formatTimestamp(msg._creationTime),
        embeds: msg.embeds as unknown as ActivityMessage['embeds'],
        reactions: msg.reactions?.map((r: { emoji: string; count: number; users: string[] }) => ({
          emoji: r.emoji,
          count: r.count,
          reacted: false,
        })),
        isPinned: msg.isPinned,
      })),
      isLoading: false,
    }
  } catch {
    return { data: [], isLoading: false }
  }
}

// Send message mutation
export function useSendChannelMessage() {
  return useMutation(api.messages.send)
}

// Add reaction mutation
export function useAddMessageReaction() {
  return useMutation(api.messages.addReaction)
}

// Pin message mutation
export function usePinMessageMutation() {
  return useMutation(api.messages.pin)
}

// Get pinned messages for a channel
export function usePinnedChannelMessages(channelId: Id<'channels'> | undefined) {
  const pinnedMessages = useQuery(
    api.messages.getPinned,
    channelId ? { channelId } : 'skip'
  )

  if (!pinnedMessages || pinnedMessages.length === 0) return undefined

  try {
    return pinnedMessages
      .filter((msg): msg is NonNullable<typeof msg> => msg !== null)
      .map((msg: Doc<'messages'> & { pinnedBy?: string }) => ({
        id: String(msg._id),
        author: msg.authorName,
        content: msg.content,
        timestamp: formatTimestamp(msg._creationTime),
        pinned_by: msg.pinnedBy || 'Unknown',
      }))
  } catch (e) {
    console.error('Error transforming pinned messages:', e)
    return undefined
  }
}

// Get thread replies
export function useThreadRepliesHook(threadId: Id<'messages'> | undefined) {
  const replies = useQuery(
    api.messages.listThreadReplies,
    threadId ? { threadId } : 'skip'
  )

  if (!replies || replies.length === 0) return undefined

  try {
    return replies.map((msg: Doc<'messages'>) => ({
      id: String(msg._id),
      author: {
        name: msg.authorName,
        avatar: msg.authorAvatar,
        isAgent: msg.isAgent,
      },
      content: msg.content,
      timestamp: formatTimestamp(msg._creationTime),
    }))
  } catch (e) {
    console.error('Error transforming thread replies:', e)
    return undefined
  }
}

// Format timestamp from Convex _creationTime
function formatTimestamp(creationTime: number): string {
  const date = new Date(creationTime)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}

// Get mission control channel
export function useMissionControlChannel() {
  const channels = useQuery(api.channels.list)

  if (!channels) return undefined

  return channels.find((c: Doc<'channels'>) => c.name === 'mission-control')
}

// Hook to send a message to mission-control
export function useSendMissionControlMessage() {
  const sendMessage = useMutation(api.messages.send)
  const channel = useMissionControlChannel()

  return async (content: string, authorName: string = 'You', authorRole?: string) => {
    if (!channel) {
      console.warn('Channel not found, message not sent')
      return
    }

    await sendMessage({
      channelId: channel._id,
      authorName,
      authorRole,
      authorColor: '#5865F2',
      isAgent: false,
      content,
    })
  }
}

// Hook to send message and trigger agent responses (for @mentions)
export function useSendWithAgentResponse() {
  return useAction(api.messages.sendAndTriggerAgents)
}

// Hook to chat directly with a specific agent
export function useChatWithAgent() {
  return useAction(api.messages.chatWithAgent)
}

// ============================================
// EDIT / DELETE / REPLY HOOKS
// ============================================

// Edit message
export function useEditMessage() {
  return useMutation(api.messages.edit)
}

// Delete message
export function useDeleteMessage() {
  return useMutation(api.messages.remove)
}

// Send message with reply
export function useSendWithReply() {
  return useMutation(api.messages.sendWithReply)
}

// Get single message (for reply preview)
export function useMessage(messageId: Id<'messages'> | undefined) {
  return useQuery(
    api.messages.get,
    messageId ? { messageId } : 'skip'
  )
}

// ============================================
// TYPING INDICATOR HOOKS
// ============================================

// Set typing indicator
export function useSetTyping() {
  return useMutation(api.messages.setTyping)
}

// Clear typing indicator
export function useClearTyping() {
  return useMutation(api.messages.clearTyping)
}

// Get typing indicators for a channel
export function useTypingIndicators(channelId: Id<'channels'> | undefined) {
  return useQuery(
    api.messages.getTyping,
    channelId ? { channelId } : 'skip'
  )
}

// Get typing indicators for a conversation (DM)
export function useDMTypingIndicators(conversationId: Id<'conversations'> | undefined) {
  return useQuery(
    api.messages.getTyping,
    conversationId ? { conversationId } : 'skip'
  )
}

// ============================================
// SEARCH HOOKS
// ============================================

// Search filter types for advanced Discord-style search
export interface SearchFilters {
  from?: string           // Author username
  hasLink?: boolean       // Contains URL
  hasImage?: boolean      // Contains image
  hasFile?: boolean       // Has file attachment
  before?: number         // Before timestamp
  after?: number          // After timestamp
  inChannel?: string      // Channel name filter
}

// Search messages with optional advanced filters
export function useSearchMessages(
  query: string,
  channelId?: Id<'channels'>,
  filters?: SearchFilters
) {
  // Search if we have text (>=2 chars) OR if we have filters
  const hasFilters = filters && Object.keys(filters).length > 0
  const shouldSearch = query.length >= 2 || hasFilters

  return useQuery(
    api.messages.search,
    shouldSearch ? { query, channelId, filters, limit: 50 } : 'skip'
  )
}

// Simple search (backward compatible, no filters)
export function useSearchMessagesSimple(query: string, channelId?: Id<'channels'>) {
  return useQuery(
    api.messages.searchSimple,
    query.length >= 2 ? { query, channelId, limit: 50 } : 'skip'
  )
}

// ============================================
// PAGINATION / INFINITE SCROLL HOOKS
// ============================================

// Get paginated messages
export function usePaginatedMessages(
  channelId: Id<'channels'> | undefined,
  cursor?: string,
  limit: number = 50
) {
  return useQuery(
    api.messages.listPaginated,
    channelId ? { channelId, cursor, limit, direction: 'older' } : 'skip'
  )
}

// ============================================
// FILE UPLOAD HOOKS
// ============================================

// Generate upload URL
export function useGenerateUploadUrl() {
  return useMutation(api.messages.generateUploadUrl)
}

// Record file attachment
export function useRecordAttachment() {
  return useMutation(api.messages.recordAttachment)
}

// Get attachments for a message
export function useMessageAttachments(messageId: Id<'messages'> | undefined) {
  return useQuery(
    api.messages.getAttachments,
    messageId ? { messageId } : 'skip'
  )
}

// Send message with attachment
export function useSendWithAttachment() {
  return useMutation(api.messages.sendWithAttachment)
}

// ============================================
// UNREAD INDICATORS HOOKS
// ============================================

// Mark channel as read
export function useMarkChannelAsRead() {
  return useMutation(api.channels.markAsRead)
}

// Get unread count for a channel
export function useUnreadCount(channelId: Id<'channels'> | undefined, userName: string) {
  return useQuery(
    api.channels.getUnreadCount,
    channelId ? { channelId, userName } : 'skip'
  )
}

// Get all unread counts
export function useAllUnreadCounts(userName: string) {
  return useQuery(api.channels.getAllUnreadCounts, { userName })
}

// Get first unread message ID
export function useFirstUnreadMessage(channelId: Id<'channels'> | undefined, userName: string) {
  return useQuery(
    api.channels.getFirstUnread,
    channelId ? { channelId, userName } : 'skip'
  )
}

// ============================================
// CHANNEL MUTE HOOKS
// ============================================

// Mute a channel
export function useMuteChannel() {
  return useMutation(api.channels.mute)
}

// Unmute a channel
export function useUnmuteChannel() {
  return useMutation(api.channels.unmute)
}

// Check if channel is muted
export function useIsChannelMuted(channelId: Id<'channels'> | undefined, userName: string) {
  return useQuery(
    api.channels.isMuted,
    channelId ? { channelId, userName } : 'skip'
  )
}

// Get all muted channels
export function useMutedChannels(userName: string) {
  return useQuery(api.channels.getMutedChannels, { userName })
}

// ============================================
// USER SETTINGS HOOKS
// ============================================
// Note: These hooks require running `npx convex dev` to generate types for api.settings

// Get user settings
export function useUserSettings(_userName: string) {
  // TODO: Uncomment after running npx convex dev
  // return useQuery(api.settings.get, { userName })
  return undefined
}

// Update user settings
export function useUpdateUserSettings() {
  // TODO: Uncomment after running npx convex dev
  // return useMutation(api.settings.update)
  return async () => {}
}

// Set status text
export function useSetStatusText() {
  // TODO: Uncomment after running npx convex dev
  // return useMutation(api.settings.setStatusText)
  return async () => {}
}

// Clear status text
export function useClearStatusText() {
  // TODO: Uncomment after running npx convex dev
  // return useMutation(api.settings.clearStatusText)
  return async () => {}
}

// ============================================
// USER PRESENCE HOOKS
// ============================================

// Update presence - call on user activity
export function useUpdatePresence() {
  return useMutation(api.presence.updatePresence)
}

// Get presence for a single user
export function useUserPresence(userName?: string, agentId?: Id<'agents'>) {
  return useQuery(
    api.presence.getPresence,
    userName || agentId ? { userName, agentId } : 'skip'
  )
}

// Get all online users
export function useOnlineUsers() {
  return useQuery(api.presence.getOnlineUsers, {})
}

// Heartbeat mutation for keepalive
export function usePresenceHeartbeat() {
  return useMutation(api.presence.heartbeat)
}

// Set user offline
export function useSetOffline() {
  return useMutation(api.presence.setOffline)
}

// Get users in a specific channel
export function useUsersInChannel(channelId: Id<'channels'> | undefined) {
  return useQuery(
    api.presence.getUsersInChannel,
    channelId ? { channelId } : 'skip'
  )
}
