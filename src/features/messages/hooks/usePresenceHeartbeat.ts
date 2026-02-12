import { useEffect, useRef, useCallback } from 'react'
import { useMutation } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import type { Id } from '../../../../convex/_generated/dataModel'

interface UsePresenceHeartbeatOptions {
  /** User name for presence tracking */
  userName?: string
  /** Agent ID for agent presence tracking */
  agentId?: Id<'agents'>
  /** Current channel the user is viewing */
  currentChannel?: Id<'channels'>
  /** Heartbeat interval in milliseconds (default: 30000 = 30 seconds) */
  intervalMs?: number
  /** Whether the heartbeat is enabled (default: true) */
  enabled?: boolean
}

/**
 * Hook that sends periodic heartbeats to maintain online presence status.
 * Also updates presence when the user switches channels.
 *
 * @example
 * ```tsx
 * // In your app layout or provider
 * usePresenceHeartbeat({
 *   userName: 'CurrentUser',
 *   currentChannel: selectedChannelId,
 * })
 * ```
 */
export function usePresenceHeartbeat({
  userName,
  agentId,
  currentChannel,
  intervalMs = 30000, // 30 seconds default
  enabled = true,
}: UsePresenceHeartbeatOptions) {
  const heartbeat = useMutation(api.presence.heartbeat)
  const updatePresence = useMutation(api.presence.updatePresence)
  const setOffline = useMutation(api.presence.setOffline)

  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const lastChannelRef = useRef<Id<'channels'> | undefined>(currentChannel)

  // Send heartbeat
  const sendHeartbeat = useCallback(async () => {
    if (!userName && !agentId) return

    try {
      await heartbeat({ userName, agentId })
    } catch (error) {
      console.error('Failed to send presence heartbeat:', error)
    }
  }, [userName, agentId, heartbeat])

  // Update presence with channel change
  const updateChannelPresence = useCallback(async () => {
    if (!userName && !agentId) return

    try {
      await updatePresence({
        userName,
        agentId,
        currentChannel,
      })
    } catch (error) {
      console.error('Failed to update presence:', error)
    }
  }, [userName, agentId, currentChannel, updatePresence])

  // Mark user offline
  const markOffline = useCallback(async () => {
    if (!userName && !agentId) return

    try {
      await setOffline({ userName, agentId })
    } catch (error) {
      console.error('Failed to set offline:', error)
    }
  }, [userName, agentId, setOffline])

  // Start heartbeat interval
  useEffect(() => {
    if (!enabled || (!userName && !agentId)) {
      return
    }

    // Send initial heartbeat/presence update
    updateChannelPresence()

    // Set up periodic heartbeat
    intervalRef.current = setInterval(sendHeartbeat, intervalMs)

    // Cleanup on unmount
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [enabled, userName, agentId, intervalMs, sendHeartbeat, updateChannelPresence])

  // Update presence when channel changes
  useEffect(() => {
    if (currentChannel !== lastChannelRef.current) {
      lastChannelRef.current = currentChannel
      updateChannelPresence()
    }
  }, [currentChannel, updateChannelPresence])

  // Handle page visibility changes
  useEffect(() => {
    if (!enabled || (!userName && !agentId)) {
      return
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Page is hidden, stop heartbeats (will timeout naturally)
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
          intervalRef.current = null
        }
      } else {
        // Page is visible, restart heartbeats
        sendHeartbeat()
        intervalRef.current = setInterval(sendHeartbeat, intervalMs)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [enabled, userName, agentId, intervalMs, sendHeartbeat])

  // Handle page unload - mark user offline
  useEffect(() => {
    if (!enabled || (!userName && !agentId)) {
      return
    }

    const handleBeforeUnload = () => {
      // Use sendBeacon for reliability during page unload
      // Since we can't use Convex directly, we'll rely on the timeout mechanism
      // But we can try to mark offline synchronously
      markOffline()
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [enabled, userName, agentId, markOffline])

  return {
    sendHeartbeat,
    updateChannelPresence,
    markOffline,
  }
}

export default usePresenceHeartbeat
