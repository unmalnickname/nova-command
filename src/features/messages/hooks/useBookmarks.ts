import { useQuery, useMutation } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import type { Id } from '../../../../convex/_generated/dataModel'

// Add a bookmark to a message
export function useAddBookmark() {
  return useMutation(api.bookmarks.add)
}

// Remove a bookmark from a message
export function useRemoveBookmark() {
  return useMutation(api.bookmarks.remove)
}

// Get all bookmarks for a user with message data
export function useBookmarks(userName: string) {
  const bookmarks = useQuery(api.bookmarks.list, { userName })

  if (bookmarks === undefined) {
    return { data: undefined, isLoading: true }
  }

  // Filter out any null bookmarks and map to typed structure
  const validBookmarks = bookmarks.filter(
    (bookmark): bookmark is NonNullable<typeof bookmark> => bookmark !== null
  )

  return {
    data: validBookmarks.map((bookmark) => ({
      id: String(bookmark._id),
      messageId: String(bookmark.messageId),
      note: bookmark.note,
      createdAt: bookmark.createdAt,
      message: {
        id: String(bookmark.message._id),
        author: bookmark.message.authorName,
        avatar: bookmark.message.authorAvatar,
        color: bookmark.message.authorColor,
        content: bookmark.message.content,
        isAgent: bookmark.message.isAgent,
        channelId: String(bookmark.message.channelId),
        channelName: bookmark.message.channelName,
        timestamp: formatTimestamp(bookmark.message._creationTime),
      },
    })),
    isLoading: false,
  }
}

// Check if a message is bookmarked by a user
export function useIsBookmarked(messageId: Id<'messages'> | undefined, userName: string) {
  return useQuery(
    api.bookmarks.isBookmarked,
    messageId ? { messageId, userName } : 'skip'
  )
}

// Update bookmark note
export function useUpdateBookmarkNote() {
  return useMutation(api.bookmarks.updateNote)
}

// Format timestamp from Convex _creationTime
function formatTimestamp(creationTime: number): string {
  const date = new Date(creationTime)
  const now = new Date()
  const isToday = date.toDateString() === now.toDateString()

  if (isToday) {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}
