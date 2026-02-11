/**
 * Date formatting utilities for Nova Command
 * Single source of truth for all date/time formatting
 */

export type DateFormat = 'short' | 'long' | 'time' | 'relative' | 'full'

/**
 * Format a date with consistent styling across the app
 */
export function formatDate(
  date: Date | string | number,
  format: DateFormat = 'short'
): string {
  const d = date instanceof Date ? date : new Date(date)
  const now = new Date()

  // Check if same day
  const isToday = d.toDateString() === now.toDateString()
  const isYesterday = new Date(now.getTime() - 86400000).toDateString() === d.toDateString()

  switch (format) {
    case 'short':
      if (isToday) return 'Today'
      if (isYesterday) return 'Yesterday'
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

    case 'long':
      if (isToday) return `Today, ${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`
      if (isYesterday) return `Yesterday, ${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`
      return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

    case 'time':
      return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })

    case 'relative':
      return getRelativeTime(d, now)

    case 'full':
      return `${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} at ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`

    default:
      return d.toLocaleDateString()
  }
}

/**
 * Get relative time string (e.g., "5m ago", "2h ago")
 */
export function getRelativeTime(date: Date | string | number, now: Date = new Date()): string {
  const d = date instanceof Date ? date : new Date(date)
  const diffMs = now.getTime() - d.getTime()
  const diffSeconds = Math.floor(diffMs / 1000)
  const diffMinutes = Math.floor(diffSeconds / 60)
  const diffHours = Math.floor(diffMinutes / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSeconds < 60) return 'Just now'
  if (diffMinutes < 60) return `${diffMinutes}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`

  return formatDate(d, 'short')
}

/**
 * Get today's date formatted for display
 */
export function getTodayFormatted(format: 'short' | 'long' = 'long'): string {
  return formatDate(new Date(), format)
}

/**
 * Format timestamp for chat messages
 */
export function formatMessageTime(date: Date | string | number): string {
  const d = date instanceof Date ? date : new Date(date)
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

/**
 * Format date divider for chat (e.g., "Today, February 9, 2026")
 */
export function formatDateDivider(date: Date | string | number = new Date()): string {
  const d = date instanceof Date ? date : new Date(date)
  const now = new Date()
  const isToday = d.toDateString() === now.toDateString()

  const formatted = d.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })

  return isToday ? `Today, ${formatted}` : formatted
}

/**
 * Check if two dates are the same day
 */
export function isSameDay(date1: Date, date2: Date): boolean {
  return date1.toDateString() === date2.toDateString()
}
