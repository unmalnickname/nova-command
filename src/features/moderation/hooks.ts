import { useQuery, useMutation } from 'convex/react'
import { api } from '../../../convex/_generated/api'
import type { Id, Doc } from '../../../convex/_generated/dataModel'

// Types
export type ModerationAction = Doc<'moderationActions'>
export type ActionType = 'warn' | 'mute' | 'kick' | 'ban' | 'timeout'

export interface MuteStatus {
  isMuted: boolean
  action?: ModerationAction
  expiresAt?: number
  reason?: string
}

export interface BanStatus {
  isBanned: boolean
  action?: ModerationAction
  reason?: string
}

// ============================================
// QUERIES
// ============================================

/**
 * Get moderation history for a user
 */
export function useModerationHistory(targetUserName: string, limit = 50) {
  const actions = useQuery(api.moderation.getActions, { targetUserName, limit })

  return {
    actions: actions ?? [],
    isLoading: actions === undefined,
  }
}

/**
 * Check if a user is muted
 */
export function useIsMuted(targetUserName: string, channelId?: Id<'channels'>) {
  const status = useQuery(api.moderation.checkMuted, { targetUserName, channelId })

  return {
    ...status,
    isLoading: status === undefined,
  } as MuteStatus & { isLoading: boolean }
}

/**
 * Check if a user is banned
 */
export function useIsBanned(targetUserName: string) {
  const status = useQuery(api.moderation.checkBanned, { targetUserName })

  return {
    ...status,
    isLoading: status === undefined,
  } as BanStatus & { isLoading: boolean }
}

/**
 * List all moderation actions (admin view)
 */
export function useAllModerationActions(action?: ActionType, limit = 100) {
  const actions = useQuery(api.moderation.listAll, { action, limit })

  return {
    actions: actions ?? [],
    isLoading: actions === undefined,
  }
}

// ============================================
// MUTATIONS
// ============================================

/**
 * Warn a user
 */
export function useWarnUser() {
  return useMutation(api.moderation.warn)
}

/**
 * Mute a user
 */
export function useMuteUser() {
  return useMutation(api.moderation.mute)
}

/**
 * Unmute a user
 */
export function useUnmuteUser() {
  return useMutation(api.moderation.unmute)
}

/**
 * Kick a user
 */
export function useKickUser() {
  return useMutation(api.moderation.kick)
}

/**
 * Ban a user
 */
export function useBanUser() {
  return useMutation(api.moderation.ban)
}

/**
 * Unban a user
 */
export function useUnbanUser() {
  return useMutation(api.moderation.unban)
}

/**
 * Timeout a user
 */
export function useTimeoutUser() {
  return useMutation(api.moderation.timeout)
}

// ============================================
// COMBINED HOOKS
// ============================================

/**
 * All moderation mutations in one hook
 */
export function useModerationActions() {
  const warn = useWarnUser()
  const mute = useMuteUser()
  const unmute = useUnmuteUser()
  const kick = useKickUser()
  const ban = useBanUser()
  const unban = useUnbanUser()
  const timeout = useTimeoutUser()

  return {
    warn,
    mute,
    unmute,
    kick,
    ban,
    unban,
    timeout,
  }
}

/**
 * Get full moderation status for a user
 */
export function useUserModerationStatus(targetUserName: string, channelId?: Id<'channels'>) {
  const muteStatus = useIsMuted(targetUserName, channelId)
  const banStatus = useIsBanned(targetUserName)
  const history = useModerationHistory(targetUserName)

  return {
    isMuted: muteStatus.isMuted,
    isBanned: banStatus.isBanned,
    muteExpiresAt: muteStatus.expiresAt,
    muteReason: muteStatus.reason,
    banReason: banStatus.reason,
    history: history.actions,
    isLoading: muteStatus.isLoading || banStatus.isLoading || history.isLoading,
  }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Format duration in seconds to human readable string
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} second${seconds === 1 ? '' : 's'}`
  }
  if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60)
    return `${minutes} minute${minutes === 1 ? '' : 's'}`
  }
  if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600)
    return `${hours} hour${hours === 1 ? '' : 's'}`
  }
  const days = Math.floor(seconds / 86400)
  return `${days} day${days === 1 ? '' : 's'}`
}

/**
 * Get relative time string
 */
export function getRelativeTime(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp

  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return `${Math.floor(diff / 86400000)}d ago`
}

/**
 * Get action color for UI
 */
export function getActionColor(action: ActionType): string {
  switch (action) {
    case 'warn':
      return 'text-accent-warning'
    case 'mute':
    case 'timeout':
      return 'text-accent-primary'
    case 'kick':
      return 'text-orange-400'
    case 'ban':
      return 'text-accent-danger'
    default:
      return 'text-text-muted'
  }
}

/**
 * Get action icon name for UI
 */
export function getActionIcon(action: ActionType): string {
  switch (action) {
    case 'warn':
      return 'AlertTriangle'
    case 'mute':
      return 'VolumeX'
    case 'timeout':
      return 'Clock'
    case 'kick':
      return 'LogOut'
    case 'ban':
      return 'Ban'
    default:
      return 'Shield'
  }
}
