import { useState, useCallback, useMemo, useEffect } from 'react'
import { cn } from '@/utils/cn'
import {
  X,
  Search,
  Hash,
  MessageSquare,
  User,
  Link2,
  Image,
  FileText,
  Calendar,
  HelpCircle,
  ChevronRight,
} from 'lucide-react'
import { useQuery } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import { parseSearchQuery, formatFilter, type SearchFilters } from '@/utils/searchParser'
import type { Id } from '../../../../convex/_generated/dataModel'

interface SearchResult {
  _id: string
  content: string
  authorName: string
  channelName: string
  _creationTime: number
  hasLink?: boolean
  hasImage?: boolean
  attachments?: Array<{ fileName: string; fileType: string }>
}

interface SearchModalProps {
  channelId?: Id<'channels'>
  channelName?: string
  onClose: () => void
  onResultClick?: (result: SearchResult) => void
  className?: string
}

// Filter chip component
const FilterChip = ({
  type,
  value,
  onRemove,
}: {
  type: string
  value: string
  onRemove: () => void
}) => {
  const getIcon = () => {
    switch (type) {
      case 'from':
        return <User className="h-3 w-3" />
      case 'has':
        if (value === 'link') return <Link2 className="h-3 w-3" />
        if (value === 'image') return <Image className="h-3 w-3" />
        if (value === 'file') return <FileText className="h-3 w-3" />
        return null
      case 'before':
      case 'after':
        return <Calendar className="h-3 w-3" />
      case 'in':
        return <Hash className="h-3 w-3" />
      default:
        return null
    }
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-brand-primary/20 text-brand-primary rounded-md text-xs font-medium">
      {getIcon()}
      <span>{formatFilter(type, value)}</span>
      <button
        onClick={onRemove}
        className="ml-0.5 hover:bg-brand-primary/30 rounded p-0.5 transition-colors"
      >
        <X className="h-2.5 w-2.5" />
      </button>
    </span>
  )
}

// Filter suggestion button
const FilterSuggestion = ({
  label,
  description,
  icon: Icon,
  onClick,
}: {
  label: string
  description: string
  icon: React.ElementType
  onClick: () => void
}) => (
  <button
    onClick={onClick}
    className="flex items-center gap-3 w-full p-2 hover:bg-nova-bg rounded-md transition-colors text-left group"
  >
    <div className="p-1.5 bg-nova-bg group-hover:bg-nova-secondary rounded">
      <Icon className="h-4 w-4 text-text-muted" />
    </div>
    <div className="flex-1 min-w-0">
      <div className="text-sm font-medium text-white">{label}</div>
      <div className="text-xs text-text-muted truncate">{description}</div>
    </div>
    <ChevronRight className="h-4 w-4 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
  </button>
)

// Help panel for search syntax
const SearchHelpPanel = ({ onClose }: { onClose: () => void }) => (
  <div className="p-4 border-b border-border-subtle bg-nova-bg/30">
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-sm font-semibold text-white flex items-center gap-2">
        <HelpCircle className="h-4 w-4" />
        Search Filters
      </h3>
      <button
        onClick={onClose}
        className="text-xs text-text-muted hover:text-white transition-colors"
      >
        Hide
      </button>
    </div>
    <div className="grid grid-cols-2 gap-2 text-xs">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <code className="px-1.5 py-0.5 bg-nova-bg rounded text-brand-primary">from:username</code>
          <span className="text-text-muted">By author</span>
        </div>
        <div className="flex items-center gap-2">
          <code className="px-1.5 py-0.5 bg-nova-bg rounded text-brand-primary">has:link</code>
          <span className="text-text-muted">With URLs</span>
        </div>
        <div className="flex items-center gap-2">
          <code className="px-1.5 py-0.5 bg-nova-bg rounded text-brand-primary">has:image</code>
          <span className="text-text-muted">With images</span>
        </div>
        <div className="flex items-center gap-2">
          <code className="px-1.5 py-0.5 bg-nova-bg rounded text-brand-primary">has:file</code>
          <span className="text-text-muted">With attachments</span>
        </div>
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <code className="px-1.5 py-0.5 bg-nova-bg rounded text-brand-primary">in:channel</code>
          <span className="text-text-muted">In channel</span>
        </div>
        <div className="flex items-center gap-2">
          <code className="px-1.5 py-0.5 bg-nova-bg rounded text-brand-primary">before:date</code>
          <span className="text-text-muted">Before date</span>
        </div>
        <div className="flex items-center gap-2">
          <code className="px-1.5 py-0.5 bg-nova-bg rounded text-brand-primary">after:date</code>
          <span className="text-text-muted">After date</span>
        </div>
        <div className="flex items-center gap-2">
          <code className="px-1.5 py-0.5 bg-nova-bg rounded text-text-muted">today, yesterday, 7d</code>
          <span className="text-text-muted">Dates</span>
        </div>
      </div>
    </div>
    <p className="mt-3 text-xs text-text-muted">
      Example: <code className="px-1 bg-nova-bg rounded">from:Nova has:link deployment</code>
    </p>
  </div>
)

export const SearchModal = ({
  channelId,
  channelName,
  onClose,
  onResultClick,
  className,
}: SearchModalProps) => {
  const [query, setQuery] = useState('')
  const [searchScope, setSearchScope] = useState<'channel' | 'all'>('channel')
  const [showHelp, setShowHelp] = useState(false)

  // Parse the query to extract filters
  const parsedQuery = useMemo(() => parseSearchQuery(query), [query])

  // Build the search filters object for the API
  const searchFilters = useMemo((): SearchFilters | undefined => {
    const { filters } = parsedQuery
    if (Object.keys(filters).length === 0) return undefined
    return filters
  }, [parsedQuery])

  // Determine the effective search text (minimum 2 chars unless filters exist)
  const shouldSearch = useMemo(() => {
    const hasFilters = parsedQuery.rawFilters.length > 0
    const hasText = parsedQuery.text.length >= 2
    return hasFilters || hasText
  }, [parsedQuery])

  // Search with filters
  const results = useQuery(
    api.messages.search,
    shouldSearch
      ? {
          query: parsedQuery.text,
          channelId: searchScope === 'channel' ? channelId : undefined,
          filters: searchFilters,
          limit: 50,
        }
      : 'skip'
  )

  const handleResultClick = useCallback(
    (result: SearchResult) => {
      onResultClick?.(result)
      onClose()
    },
    [onResultClick, onClose]
  )

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()

    if (isToday) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  // Remove a filter from the query
  const removeFilter = useCallback(
    (filterRaw: string) => {
      setQuery((prev) => prev.replace(filterRaw, '').trim().replace(/\s+/g, ' '))
    },
    []
  )

  // Add a filter to the query
  const addFilter = useCallback((filter: string) => {
    setQuery((prev) => {
      const trimmed = prev.trim()
      return trimmed ? `${filter} ${trimmed}` : filter
    })
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  // Show filter suggestions when query is empty or has partial filter
  const showSuggestions = query.length === 0 || query.endsWith(':')

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={cn(
          'relative w-full max-w-2xl bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl overflow-hidden',
          className
        )}
      >
        {/* Search Header */}
        <div className="p-4 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <Search className="h-5 w-5 text-text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${searchScope === 'channel' ? `in #${channelName || 'channel'}` : 'all messages'}...`}
              className="flex-1 bg-transparent text-white placeholder:text-text-muted focus:outline-none text-lg"
              autoFocus
            />
            <button
              onClick={() => setShowHelp(!showHelp)}
              className={cn(
                'p-1.5 rounded-full transition-colors',
                showHelp ? 'bg-brand-primary text-white' : 'hover:bg-nova-bg text-text-muted'
              )}
              title="Search syntax help"
            >
              <HelpCircle className="h-5 w-5" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-nova-bg rounded-full transition-colors"
            >
              <X className="h-5 w-5 text-text-muted" />
            </button>
          </div>

          {/* Active Filter Chips */}
          {parsedQuery.rawFilters.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {parsedQuery.rawFilters.map((filter, i) => (
                <FilterChip
                  key={i}
                  type={filter.type}
                  value={filter.value}
                  onRemove={() => removeFilter(filter.raw)}
                />
              ))}
            </div>
          )}

          {/* Scope Toggle */}
          {channelId && (
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => setSearchScope('channel')}
                className={cn(
                  'px-3 py-1 text-sm rounded-md transition-colors',
                  searchScope === 'channel'
                    ? 'bg-brand-primary text-white'
                    : 'bg-nova-bg text-text-muted hover:text-text-primary'
                )}
              >
                <Hash className="h-3.5 w-3.5 inline mr-1.5" />
                This Channel
              </button>
              <button
                onClick={() => setSearchScope('all')}
                className={cn(
                  'px-3 py-1 text-sm rounded-md transition-colors',
                  searchScope === 'all'
                    ? 'bg-brand-primary text-white'
                    : 'bg-nova-bg text-text-muted hover:text-text-primary'
                )}
              >
                <MessageSquare className="h-3.5 w-3.5 inline mr-1.5" />
                All Channels
              </button>
            </div>
          )}
        </div>

        {/* Help Panel */}
        {showHelp && <SearchHelpPanel onClose={() => setShowHelp(false)} />}

        {/* Results */}
        <div className="max-h-96 overflow-y-auto">
          {showSuggestions && !showHelp ? (
            // Filter suggestions when query is empty
            <div className="p-3">
              <p className="text-xs text-text-muted uppercase tracking-wider mb-2 px-2">
                Filter options
              </p>
              <FilterSuggestion
                label="from:username"
                description="Search messages from a specific person"
                icon={User}
                onClick={() => addFilter('from:')}
              />
              <FilterSuggestion
                label="has:link"
                description="Find messages containing URLs"
                icon={Link2}
                onClick={() => addFilter('has:link')}
              />
              <FilterSuggestion
                label="has:image"
                description="Find messages with images"
                icon={Image}
                onClick={() => addFilter('has:image')}
              />
              <FilterSuggestion
                label="has:file"
                description="Find messages with file attachments"
                icon={FileText}
                onClick={() => addFilter('has:file')}
              />
              <FilterSuggestion
                label="before: / after:"
                description="Search within a date range"
                icon={Calendar}
                onClick={() => addFilter('after:')}
              />
              <FilterSuggestion
                label="in:channel"
                description="Search in a specific channel"
                icon={Hash}
                onClick={() => addFilter('in:')}
              />
            </div>
          ) : !shouldSearch ? (
            <div className="p-8 text-center text-text-muted">
              <Search className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Type at least 2 characters or use a filter</p>
            </div>
          ) : results === undefined ? (
            <div className="p-8 text-center text-text-muted">
              <div className="animate-pulse">Searching...</div>
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-text-muted">
              <p className="text-sm">No results found</p>
              {parsedQuery.rawFilters.length > 0 && (
                <p className="text-xs mt-2">Try removing some filters</p>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border-subtle">
              {results.map((result) => (
                <button
                  key={result._id}
                  onClick={() => handleResultClick(result as unknown as SearchResult)}
                  className="w-full p-4 hover:bg-nova-bg transition-colors text-left"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <User className="h-4 w-4 text-text-muted" />
                    <span className="font-medium text-white">{result.authorName}</span>
                    <span className="text-text-muted text-xs">in #{result.channelName}</span>
                    {/* Indicator badges */}
                    <div className="flex items-center gap-1 ml-auto">
                      {result.hasLink && (
                        <span className="p-1 bg-nova-bg rounded" title="Contains link">
                          <Link2 className="h-3 w-3 text-text-muted" />
                        </span>
                      )}
                      {result.hasImage && (
                        <span className="p-1 bg-nova-bg rounded" title="Contains image">
                          <Image className="h-3 w-3 text-text-muted" />
                        </span>
                      )}
                      {result.attachments && result.attachments.length > 0 && (
                        <span className="p-1 bg-nova-bg rounded" title="Has attachment">
                          <FileText className="h-3 w-3 text-text-muted" />
                        </span>
                      )}
                      <span className="text-text-muted text-xs">
                        {formatDate(result._creationTime)}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-text-secondary line-clamp-2">
                    {highlightQuery(result.content, parsedQuery.text)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Keyboard Hints */}
        <div className="p-3 border-t border-border-subtle bg-nova-bg/50 flex items-center gap-4 text-xs text-text-muted">
          <span>
            <kbd className="px-1.5 py-0.5 bg-nova-bg rounded text-[10px]">ESC</kbd> to close
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-nova-bg rounded text-[10px]">ENTER</kbd> to select
          </span>
          <span className="ml-auto">
            <kbd className="px-1.5 py-0.5 bg-nova-bg rounded text-[10px]">?</kbd> for help
          </span>
        </div>
      </div>
    </div>
  )
}

// Highlight matching text
function highlightQuery(text: string, query: string) {
  if (!query || query.length < 2) return text

  try {
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const parts = text.split(new RegExp(`(${escapedQuery})`, 'gi'))
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-yellow-500/30 text-yellow-200 rounded px-0.5">
          {part}
        </mark>
      ) : (
        part
      )
    )
  } catch {
    return text
  }
}

export default SearchModal
