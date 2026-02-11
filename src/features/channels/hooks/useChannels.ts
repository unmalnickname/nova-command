import { useQuery, useMutation } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import type { Doc } from '../../../../convex/_generated/dataModel'

// Category with channels from categories.listWithChannels
type CategoryWithChannels = Doc<'categories'> & {
  channels: Array<Doc<'channels'> & { unreadCount?: number }>
}

// Get all channels
export function useChannels() {
  return useQuery(api.channels.list)
}

// Get channel by name
export function useChannelByName(name: string) {
  const channels = useQuery(api.channels.list)

  if (!channels) return undefined

  return channels.find((c: Doc<'channels'>) => c.name === name)
}

// Get categories with channels for sidebar
export function useCategoriesWithChannels() {
  const data = useQuery(api.categories.listWithChannels)

  if (!data || data.length === 0) return undefined

  try {
    return data.map((category: CategoryWithChannels) => ({
      id: String(category._id),
      categoryName: category.name.toLowerCase(),
      name: category.name,
      channels: (category.channels || []).map((channel: Doc<'channels'> & { unreadCount?: number }) => ({
        id: String(channel._id),
        name: channel.name,
        type: channel.type as 'text' | 'voice' | 'locked',
        hasAlert: channel.hasAlert,
        unread: channel.unread,
        unreadCount: channel.unreadCount,
        userCount: channel.userCount,
      })),
    }))
  } catch (e) {
    console.error('Error transforming categories:', e)
    return undefined
  }
}

// Create channel mutation
export function useCreateChannel() {
  return useMutation(api.channels.create)
}

// Note: Voice room mutations are not yet implemented in Convex schema
// export function useJoinVoiceRoom() { ... }
// export function useLeaveVoiceRoom() { ... }
// export function useVoiceRoomParticipants() { ... }
