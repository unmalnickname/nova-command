import { useState } from 'react'
import { cn } from '@/utils/cn'
import { Search, X } from 'lucide-react'

// Common emoji categories
const EMOJI_CATEGORIES = {
  recent: ['👍', '❤️', '😂', '🎉', '🔥', '👀', '💯', '✅'],
  smileys: ['😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😍', '🥰', '😘', '😋', '😛', '🤪', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥'],
  gestures: ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '💪', '🦾'],
  symbols: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '⭐', '🌟', '✨', '💫', '🔥', '💯', '✅', '❌', '⚠️', '🚀', '🎉', '🎊', '🏆', '🥇'],
  objects: ['💻', '🖥️', '⌨️', '🖱️', '💾', '📱', '📲', '☎️', '📞', '📟', '📠', '🔋', '🔌', '💡', '🔦', '🕯️', '📷', '📸', '📹', '🎥', '📽️', '🎞️', '📺', '📻', '🎙️', '🎚️', '🎛️', '⏱️', '⏰', '🔔', '🔕'],
  nature: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🌸', '🌹', '🌺', '🌻', '🌼', '🌷', '🌱', '🌲', '🌳', '🌴', '🌵', '🍀', '☀️', '🌙', '⭐', '🌈', '☁️'],
}

type Category = keyof typeof EMOJI_CATEGORIES

interface EmojiPickerProps {
  onSelect: (emoji: string) => void
  onClose: () => void
  className?: string
}

export const EmojiPicker = ({ onSelect, onClose, className }: EmojiPickerProps) => {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category>('recent')

  const categoryLabels: Record<Category, string> = {
    recent: '🕐 Recent',
    smileys: '😀 Smileys',
    gestures: '👋 Gestures',
    symbols: '❤️ Symbols',
    objects: '💻 Objects',
    nature: '🌸 Nature',
  }

  // Filter emojis by search
  const filteredEmojis = search
    ? Object.values(EMOJI_CATEGORIES)
        .flat()
        .filter((emoji) => emoji.includes(search))
    : EMOJI_CATEGORIES[activeCategory]

  const handleSelect = (emoji: string) => {
    onSelect(emoji)
    onClose()
  }

  return (
    <div
      className={cn(
        'w-80 bg-nova-secondary border border-border-subtle rounded-lg shadow-xl overflow-hidden',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border-subtle">
        <span className="text-sm font-medium text-white">Emoji</span>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white/10 rounded transition-colors"
        >
          <X className="h-4 w-4 text-text-muted" />
        </button>
      </div>

      {/* Search */}
      <div className="p-2 border-b border-border-subtle">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search emoji..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-nova-input border border-border-subtle rounded pl-8 pr-3 py-1.5 text-sm text-white placeholder-text-muted focus:outline-none focus:border-accent-primary"
          />
        </div>
      </div>

      {/* Category tabs */}
      {!search && (
        <div className="flex gap-1 px-2 py-1.5 border-b border-border-subtle overflow-x-auto">
          {(Object.keys(EMOJI_CATEGORIES) as Category[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                'px-2 py-1 text-xs rounded whitespace-nowrap transition-colors',
                activeCategory === cat
                  ? 'bg-accent-primary/20 text-accent-primary'
                  : 'text-text-muted hover:bg-white/10'
              )}
            >
              {categoryLabels[cat]}
            </button>
          ))}
        </div>
      )}

      {/* Emoji grid */}
      <div className="p-2 max-h-48 overflow-y-auto">
        <div className="grid grid-cols-8 gap-1">
          {filteredEmojis.map((emoji, i) => (
            <button
              key={`${emoji}-${i}`}
              onClick={() => handleSelect(emoji)}
              className="w-8 h-8 flex items-center justify-center text-lg hover:bg-white/10 rounded transition-colors"
            >
              {emoji}
            </button>
          ))}
        </div>
        {filteredEmojis.length === 0 && (
          <p className="text-center text-text-muted text-sm py-4">No emoji found</p>
        )}
      </div>
    </div>
  )
}

export default EmojiPicker
