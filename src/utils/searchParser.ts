/**
 * Discord-style search query parser
 *
 * Supported filters:
 * - from:username - filter by author name
 * - has:link - messages with URLs
 * - has:image - messages with images (png, jpg, gif, etc.)
 * - has:file - messages with file attachments
 * - before:date - messages before date (YYYY-MM-DD or relative like "yesterday", "7d")
 * - after:date - messages after date (YYYY-MM-DD or relative like "yesterday", "7d")
 * - in:channel - specific channel name
 *
 * Example: "from:Nova has:link deployment"
 * -> { text: "deployment", filters: { from: "Nova", hasLink: true } }
 */

export interface SearchFilters {
  from?: string
  hasLink?: boolean
  hasImage?: boolean
  hasFile?: boolean
  before?: number  // Unix timestamp
  after?: number   // Unix timestamp
  inChannel?: string
}

export interface ParsedSearchQuery {
  text: string
  filters: SearchFilters
  rawFilters: Array<{ type: string; value: string; raw: string }>
}

// Regex patterns for each filter type
const FILTER_PATTERNS = {
  from: /from:(\S+)/gi,
  hasLink: /has:link/gi,
  hasImage: /has:image/gi,
  hasFile: /has:file/gi,
  before: /before:(\S+)/gi,
  after: /after:(\S+)/gi,
  inChannel: /in:(\S+)/gi,
}

/**
 * Parse a relative date string to a timestamp
 * Supports: YYYY-MM-DD, "today", "yesterday", "Xd" (X days ago), "Xw" (X weeks ago)
 */
function parseDate(dateStr: string): number | null {
  const now = new Date()
  const lowered = dateStr.toLowerCase()

  // Today
  if (lowered === 'today') {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    return today.getTime()
  }

  // Yesterday
  if (lowered === 'yesterday') {
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
    return yesterday.getTime()
  }

  // Relative days (e.g., "7d", "30d")
  const daysMatch = lowered.match(/^(\d+)d$/)
  if (daysMatch) {
    const days = parseInt(daysMatch[1], 10)
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days)
    return date.getTime()
  }

  // Relative weeks (e.g., "2w")
  const weeksMatch = lowered.match(/^(\d+)w$/)
  if (weeksMatch) {
    const weeks = parseInt(weeksMatch[1], 10)
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - weeks * 7)
    return date.getTime()
  }

  // ISO date format (YYYY-MM-DD)
  const isoMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (isoMatch) {
    const date = new Date(
      parseInt(isoMatch[1], 10),
      parseInt(isoMatch[2], 10) - 1,
      parseInt(isoMatch[3], 10)
    )
    if (!isNaN(date.getTime())) {
      return date.getTime()
    }
  }

  return null
}

/**
 * Parse a search query string and extract filters
 */
export function parseSearchQuery(query: string): ParsedSearchQuery {
  const filters: SearchFilters = {}
  const rawFilters: Array<{ type: string; value: string; raw: string }> = []
  let remainingText = query

  // Extract from:username
  const fromMatches = [...query.matchAll(FILTER_PATTERNS.from)]
  if (fromMatches.length > 0) {
    const match = fromMatches[0]
    filters.from = match[1]
    rawFilters.push({ type: 'from', value: match[1], raw: match[0] })
    remainingText = remainingText.replace(match[0], '')
  }

  // Extract has:link
  if (FILTER_PATTERNS.hasLink.test(query)) {
    filters.hasLink = true
    rawFilters.push({ type: 'has', value: 'link', raw: 'has:link' })
    remainingText = remainingText.replace(/has:link/gi, '')
  }

  // Extract has:image
  if (FILTER_PATTERNS.hasImage.test(query)) {
    filters.hasImage = true
    rawFilters.push({ type: 'has', value: 'image', raw: 'has:image' })
    remainingText = remainingText.replace(/has:image/gi, '')
  }

  // Extract has:file
  if (FILTER_PATTERNS.hasFile.test(query)) {
    filters.hasFile = true
    rawFilters.push({ type: 'has', value: 'file', raw: 'has:file' })
    remainingText = remainingText.replace(/has:file/gi, '')
  }

  // Extract before:date
  const beforeMatches = [...query.matchAll(/before:(\S+)/gi)]
  if (beforeMatches.length > 0) {
    const match = beforeMatches[0]
    const timestamp = parseDate(match[1])
    if (timestamp !== null) {
      // For "before", we want end of that day
      filters.before = timestamp + 24 * 60 * 60 * 1000 - 1
      rawFilters.push({ type: 'before', value: match[1], raw: match[0] })
      remainingText = remainingText.replace(match[0], '')
    }
  }

  // Extract after:date
  const afterMatches = [...query.matchAll(/after:(\S+)/gi)]
  if (afterMatches.length > 0) {
    const match = afterMatches[0]
    const timestamp = parseDate(match[1])
    if (timestamp !== null) {
      filters.after = timestamp
      rawFilters.push({ type: 'after', value: match[1], raw: match[0] })
      remainingText = remainingText.replace(match[0], '')
    }
  }

  // Extract in:channel
  const inMatches = [...query.matchAll(/in:(\S+)/gi)]
  if (inMatches.length > 0) {
    const match = inMatches[0]
    filters.inChannel = match[1].replace(/^#/, '') // Remove leading # if present
    rawFilters.push({ type: 'in', value: match[1], raw: match[0] })
    remainingText = remainingText.replace(match[0], '')
  }

  // Clean up remaining text
  const text = remainingText.trim().replace(/\s+/g, ' ')

  return { text, filters, rawFilters }
}

/**
 * Check if a query contains any filters
 */
export function hasFilters(query: string): boolean {
  const { rawFilters } = parseSearchQuery(query)
  return rawFilters.length > 0
}

/**
 * Get filter suggestions based on partial input
 */
export function getFilterSuggestions(partialQuery: string): string[] {
  const suggestions: string[] = []
  const lastWord = partialQuery.split(' ').pop()?.toLowerCase() || ''

  // Suggest filters based on partial match
  if (!lastWord || lastWord.startsWith('f')) {
    suggestions.push('from:')
  }
  if (!lastWord || lastWord.startsWith('h')) {
    suggestions.push('has:link', 'has:image', 'has:file')
  }
  if (!lastWord || lastWord.startsWith('b')) {
    suggestions.push('before:')
  }
  if (!lastWord || lastWord.startsWith('a')) {
    suggestions.push('after:')
  }
  if (!lastWord || lastWord.startsWith('i')) {
    suggestions.push('in:')
  }

  // If typing has: show has options
  if (lastWord.startsWith('has:')) {
    const hasValue = lastWord.replace('has:', '')
    if ('link'.startsWith(hasValue)) suggestions.push('has:link')
    if ('image'.startsWith(hasValue)) suggestions.push('has:image')
    if ('file'.startsWith(hasValue)) suggestions.push('has:file')
  }

  return suggestions
}

/**
 * Format a filter for display (human-readable)
 */
export function formatFilter(type: string, value: string): string {
  switch (type) {
    case 'from':
      return `from ${value}`
    case 'has':
      return `has ${value}`
    case 'before':
      return `before ${value}`
    case 'after':
      return `after ${value}`
    case 'in':
      return `in #${value}`
    default:
      return `${type}: ${value}`
  }
}

/**
 * Build a query string from filters
 */
export function buildQueryString(text: string, filters: SearchFilters): string {
  const parts: string[] = []

  if (filters.from) parts.push(`from:${filters.from}`)
  if (filters.hasLink) parts.push('has:link')
  if (filters.hasImage) parts.push('has:image')
  if (filters.hasFile) parts.push('has:file')
  if (filters.before) {
    const date = new Date(filters.before)
    parts.push(`before:${date.toISOString().split('T')[0]}`)
  }
  if (filters.after) {
    const date = new Date(filters.after)
    parts.push(`after:${date.toISOString().split('T')[0]}`)
  }
  if (filters.inChannel) parts.push(`in:${filters.inChannel}`)

  if (text) parts.push(text)

  return parts.join(' ')
}

// URL detection regex
export const URL_REGEX = /https?:\/\/[^\s<>"{}|\\^`[\]]+/gi

// Image URL detection
export const IMAGE_REGEX = /https?:\/\/[^\s<>"{}|\\^`[\]]+\.(png|jpg|jpeg|gif|webp|svg|bmp)/gi

/**
 * Check if content contains a URL
 */
export function contentHasLink(content: string): boolean {
  return URL_REGEX.test(content)
}

/**
 * Check if content contains an image URL
 */
export function contentHasImage(content: string): boolean {
  return IMAGE_REGEX.test(content)
}
