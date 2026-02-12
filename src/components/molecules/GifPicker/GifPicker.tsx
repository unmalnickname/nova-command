import { useState, useEffect, useCallback, useRef } from 'react'
import { cn } from '@/utils/cn'
import { Search, X, Loader2, TrendingUp, Grid3X3 } from 'lucide-react'
import { searchGifs, getTrending, getCategories, type GifResult, type Category } from '@/services/tenor'

// Default categories shown when API fails
const DEFAULT_CATEGORIES = [
  { searchterm: 'reactions', name: 'Reactions' },
  { searchterm: 'happy', name: 'Happy' },
  { searchterm: 'sad', name: 'Sad' },
  { searchterm: 'love', name: 'Love' },
  { searchterm: 'angry', name: 'Angry' },
  { searchterm: 'celebrate', name: 'Celebrate' },
  { searchterm: 'thumbs up', name: 'Thumbs Up' },
  { searchterm: 'facepalm', name: 'Facepalm' },
]

type ViewMode = 'trending' | 'categories' | 'search' | 'category-results'

interface GifPickerProps {
  onSelect: (gifUrl: string, previewUrl: string) => void
  onClose: () => void
  className?: string
}

export const GifPicker = ({ onSelect, onClose, className }: GifPickerProps) => {
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('trending')
  const [gifs, setGifs] = useState<GifResult[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Load trending GIFs on mount
  useEffect(() => {
    const loadInitial = async () => {
      setLoading(true)
      setError(null)
      try {
        const [trendingGifs, categoryList] = await Promise.all([
          getTrending(20),
          getCategories(),
        ])
        setGifs(trendingGifs)
        setCategories(categoryList.length > 0 ? categoryList : DEFAULT_CATEGORIES as Category[])
      } catch (err) {
        setError('Failed to load GIFs')
        setCategories(DEFAULT_CATEGORIES as Category[])
      } finally {
        setLoading(false)
      }
    }
    loadInitial()
  }, [])

  // Debounced search
  const handleSearchChange = useCallback((value: string) => {
    setSearch(value)

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    if (!value.trim()) {
      setViewMode('trending')
      getTrending(20).then(setGifs)
      return
    }

    setViewMode('search')
    searchTimeoutRef.current = setTimeout(async () => {
      setLoading(true)
      setError(null)
      try {
        const results = await searchGifs(value, 20)
        setGifs(results)
      } catch (err) {
        setError('Search failed')
      } finally {
        setLoading(false)
      }
    }, 300)
  }, [])

  // Handle category selection
  const handleCategorySelect = useCallback(async (category: string) => {
    setSelectedCategory(category)
    setViewMode('category-results')
    setLoading(true)
    setError(null)
    try {
      const results = await searchGifs(category, 20)
      setGifs(results)
    } catch (err) {
      setError('Failed to load category')
    } finally {
      setLoading(false)
    }
  }, [])

  // Handle GIF selection
  const handleSelect = useCallback((gif: GifResult) => {
    onSelect(gif.url, gif.preview)
    onClose()
  }, [onSelect, onClose])

  // Switch between trending and categories view
  const toggleView = useCallback(() => {
    if (viewMode === 'categories') {
      setViewMode('trending')
      getTrending(20).then(setGifs)
    } else {
      setViewMode('categories')
    }
    setSelectedCategory(null)
    setSearch('')
  }, [viewMode])

  // Go back from category results
  const handleBack = useCallback(() => {
    setViewMode('categories')
    setSelectedCategory(null)
  }, [])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [])

  return (
    <div
      className={cn(
        'w-96 bg-nova-bg-secondary border border-border-subtle rounded-lg shadow-xl overflow-hidden animate-modal-enter',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-white">GIFs</span>
          {selectedCategory && (
            <>
              <span className="text-text-muted">/</span>
              <span className="text-sm text-text-secondary">{selectedCategory}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={toggleView}
            className={cn(
              'p-1.5 rounded transition-colors',
              viewMode === 'categories'
                ? 'bg-accent-primary/20 text-accent-primary'
                : 'hover:bg-white/10 text-text-muted'
            )}
            title={viewMode === 'categories' ? 'Show Trending' : 'Show Categories'}
          >
            {viewMode === 'categories' ? (
              <TrendingUp className="h-4 w-4" />
            ) : (
              <Grid3X3 className="h-4 w-4" />
            )}
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded transition-colors"
          >
            <X className="h-4 w-4 text-text-muted" />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="p-2 border-b border-border-subtle">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search GIFs..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full bg-nova-input border border-border-subtle rounded pl-8 pr-3 py-1.5 text-sm text-white placeholder-text-muted focus:outline-none focus:border-accent-primary transition-colors"
          />
        </div>
      </div>

      {/* View label */}
      {!search && viewMode !== 'category-results' && (
        <div className="px-3 py-1.5 border-b border-border-subtle">
          <span className="text-xs font-medium text-text-muted uppercase tracking-wide">
            {viewMode === 'trending' ? 'Trending' : 'Categories'}
          </span>
        </div>
      )}

      {/* Back button for category results */}
      {viewMode === 'category-results' && (
        <div className="px-3 py-1.5 border-b border-border-subtle">
          <button
            onClick={handleBack}
            className="text-xs text-accent-primary hover:underline"
          >
            Back to categories
          </button>
        </div>
      )}

      {/* Content area */}
      <div className="max-h-72 overflow-y-auto">
        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 text-accent-primary animate-spin" />
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div className="flex flex-col items-center justify-center py-8 px-4">
            <p className="text-text-muted text-sm text-center mb-2">{error}</p>
            <button
              onClick={() => {
                setViewMode('trending')
                setLoading(true)
                getTrending(20)
                  .then(setGifs)
                  .finally(() => setLoading(false))
              }}
              className="text-xs text-accent-primary hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Categories view */}
        {!loading && !error && viewMode === 'categories' && (
          <div className="grid grid-cols-2 gap-2 p-2">
            {categories.map((category) => (
              <button
                key={category.searchterm}
                onClick={() => handleCategorySelect(category.searchterm)}
                className="relative overflow-hidden rounded-lg bg-nova-hover hover:bg-white/10 transition-colors group"
              >
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-16 object-cover opacity-60 group-hover:opacity-80 transition-opacity"
                  />
                ) : (
                  <div className="w-full h-16 bg-gradient-to-br from-accent-primary/20 to-accent-cyan/20" />
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-medium text-white drop-shadow-lg">
                    {category.name}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* GIF grid */}
        {!loading && !error && viewMode !== 'categories' && (
          <div className="p-2">
            <div className="grid grid-cols-3 gap-1">
              {gifs.map((gif) => (
                <button
                  key={gif.id}
                  onClick={() => handleSelect(gif)}
                  className="relative aspect-square overflow-hidden rounded hover:ring-2 hover:ring-accent-primary transition-all group"
                  title={gif.content_description || gif.title}
                >
                  <img
                    src={gif.preview}
                    alt={gif.content_description || gif.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    loading="lazy"
                  />
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                </button>
              ))}
            </div>

            {/* Empty state */}
            {gifs.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8">
                <p className="text-text-muted text-sm">No GIFs found</p>
                {search && (
                  <p className="text-text-subtle text-xs mt-1">
                    Try a different search term
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-3 py-1.5 border-t border-border-subtle bg-nova-bg-tertiary">
        <span className="text-2xs text-text-subtle">Powered by Tenor</span>
      </div>
    </div>
  )
}

export default GifPicker
