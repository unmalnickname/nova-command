import { useState } from 'react'
import { useQuery } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import { cn } from '@/utils/cn'
import { Search, X, Star } from 'lucide-react'

// Common emoji categories
const EMOJI_CATEGORIES = {
  recent: ['thumbsup', 'heart', 'joy', 'tada', 'fire', 'eyes', '100', 'check'],
  smileys: ['grin', 'smile', 'laugh', 'rofl', 'blush', 'wink', 'heart_eyes', 'kiss', 'yum', 'stuck_out_tongue', 'zany', 'sunglasses', 'star_struck', 'partying', 'smirk', 'unamused', 'disappointed', 'pensive', 'worried', 'confused', 'slight_frown', 'persevere', 'confounded', 'tired', 'weary', 'pleading', 'cry', 'sob', 'triumph', 'angry', 'rage', 'cursing', 'exploding_head', 'flushed', 'hot', 'cold', 'scream', 'fearful', 'anxious', 'sweat'],
  gestures: ['wave', 'raised_back', 'hand_splayed', 'raised_hand', 'vulcan', 'ok_hand', 'pinched_fingers', 'pinching_hand', 'v', 'crossed_fingers', 'love_you', 'metal', 'call_me', 'point_left', 'point_right', 'point_up_2', 'point_down', 'point_up', 'thumbsup', 'thumbsdown', 'fist', 'punch', 'left_fist', 'right_fist', 'clap', 'raised_hands', 'open_hands', 'palms_up', 'handshake', 'pray', 'muscle', 'mechanical_arm'],
  symbols: ['heart', 'orange_heart', 'yellow_heart', 'green_heart', 'blue_heart', 'purple_heart', 'black_heart', 'white_heart', 'brown_heart', 'broken_heart', 'heart_exclamation', 'two_hearts', 'revolving_hearts', 'heartbeat', 'growing_heart', 'sparkling_heart', 'cupid', 'gift_heart', 'star', 'star2', 'sparkles', 'dizzy', 'fire', '100', 'check', 'x', 'warning', 'rocket', 'tada', 'confetti', 'trophy', 'first_place'],
  objects: ['computer', 'desktop', 'keyboard', 'mouse', 'floppy_disk', 'mobile', 'calling', 'telephone', 'telephone_receiver', 'pager', 'fax', 'battery', 'plug', 'bulb', 'flashlight', 'candle', 'camera', 'camera_flash', 'video_camera', 'movie_camera', 'projector', 'film_frames', 'tv', 'radio', 'microphone2', 'level_slider', 'control_knobs', 'stopwatch', 'alarm_clock', 'bell', 'no_bell'],
  nature: ['dog', 'cat', 'mouse_face', 'hamster', 'rabbit', 'fox', 'bear', 'panda', 'koala', 'tiger', 'lion', 'cow', 'pig', 'frog', 'monkey_face', 'cherry_blossom', 'rose', 'hibiscus', 'sunflower', 'blossom', 'tulip', 'seedling', 'evergreen_tree', 'deciduous_tree', 'palm_tree', 'cactus', 'four_leaf_clover', 'sunny', 'crescent_moon', 'star2', 'rainbow', 'cloud'],
}

// Unicode emoji mapping
const EMOJI_UNICODE: Record<string, string> = {
  'thumbsup': '👍', 'heart': '❤️', 'joy': '😂', 'tada': '🎉', 'fire': '🔥', 'eyes': '👀', '100': '💯', 'check': '✅',
  'grin': '😀', 'smile': '😊', 'laugh': '😄', 'rofl': '🤣', 'blush': '😊', 'wink': '😉', 'heart_eyes': '😍', 'kiss': '😘', 'yum': '😋', 'stuck_out_tongue': '😛', 'zany': '🤪', 'sunglasses': '😎', 'star_struck': '🤩', 'partying': '🥳', 'smirk': '😏', 'unamused': '😒', 'disappointed': '😞', 'pensive': '😔', 'worried': '😟', 'confused': '😕', 'slight_frown': '🙁', 'persevere': '😣', 'confounded': '😖', 'tired': '😫', 'weary': '😩', 'pleading': '🥺', 'cry': '😢', 'sob': '😭', 'triumph': '😤', 'angry': '😠', 'rage': '😡', 'cursing': '🤬', 'exploding_head': '🤯', 'flushed': '😳', 'hot': '🥵', 'cold': '🥶', 'scream': '😱', 'fearful': '😨', 'anxious': '😰', 'sweat': '😥',
  'wave': '👋', 'raised_back': '🤚', 'hand_splayed': '🖐️', 'raised_hand': '✋', 'vulcan': '🖖', 'ok_hand': '👌', 'pinched_fingers': '🤌', 'pinching_hand': '🤏', 'v': '✌️', 'crossed_fingers': '🤞', 'love_you': '🤟', 'metal': '🤘', 'call_me': '🤙', 'point_left': '👈', 'point_right': '👉', 'point_up_2': '👆', 'point_down': '👇', 'point_up': '☝️', 'thumbsdown': '👎', 'fist': '✊', 'punch': '👊', 'left_fist': '🤛', 'right_fist': '🤜', 'clap': '👏', 'raised_hands': '🙌', 'open_hands': '👐', 'palms_up': '🤲', 'handshake': '🤝', 'pray': '🙏', 'muscle': '💪', 'mechanical_arm': '🦾',
  'orange_heart': '🧡', 'yellow_heart': '💛', 'green_heart': '💚', 'blue_heart': '💙', 'purple_heart': '💜', 'black_heart': '🖤', 'white_heart': '🤍', 'brown_heart': '🤎', 'broken_heart': '💔', 'heart_exclamation': '❣️', 'two_hearts': '💕', 'revolving_hearts': '💞', 'heartbeat': '💓', 'growing_heart': '💗', 'sparkling_heart': '💖', 'cupid': '💘', 'gift_heart': '💝', 'star': '⭐', 'star2': '🌟', 'sparkles': '✨', 'dizzy': '💫', 'x': '❌', 'warning': '⚠️', 'rocket': '🚀', 'confetti': '🎊', 'trophy': '🏆', 'first_place': '🥇',
  'computer': '💻', 'desktop': '🖥️', 'keyboard': '⌨️', 'mouse': '🖱️', 'floppy_disk': '💾', 'mobile': '📱', 'calling': '📲', 'telephone': '☎️', 'telephone_receiver': '📞', 'pager': '📟', 'fax': '📠', 'battery': '🔋', 'plug': '🔌', 'bulb': '💡', 'flashlight': '🔦', 'candle': '🕯️', 'camera': '📷', 'camera_flash': '📸', 'video_camera': '📹', 'movie_camera': '🎥', 'projector': '📽️', 'film_frames': '🎞️', 'tv': '📺', 'radio': '📻', 'microphone2': '🎙️', 'level_slider': '🎚️', 'control_knobs': '🎛️', 'stopwatch': '⏱️', 'alarm_clock': '⏰', 'bell': '🔔', 'no_bell': '🔕',
  'dog': '🐶', 'cat': '🐱', 'mouse_face': '🐭', 'hamster': '🐹', 'rabbit': '🐰', 'fox': '🦊', 'bear': '🐻', 'panda': '🐼', 'koala': '🐨', 'tiger': '🐯', 'lion': '🦁', 'cow': '🐮', 'pig': '🐷', 'frog': '🐸', 'monkey_face': '🐵', 'cherry_blossom': '🌸', 'rose': '🌹', 'hibiscus': '🌺', 'sunflower': '🌻', 'blossom': '🌼', 'tulip': '🌷', 'seedling': '🌱', 'evergreen_tree': '🌲', 'deciduous_tree': '🌳', 'palm_tree': '🌴', 'cactus': '🌵', 'four_leaf_clover': '🍀', 'sunny': '☀️', 'crescent_moon': '🌙', 'rainbow': '🌈', 'cloud': '☁️',
}

type StandardCategory = keyof typeof EMOJI_CATEGORIES
type Category = StandardCategory | 'custom'

interface EmojiPickerProps {
  onSelect: (emoji: string) => void
  onClose: () => void
  className?: string
}

export const EmojiPicker = ({ onSelect, onClose, className }: EmojiPickerProps) => {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category>('recent')

  // Fetch custom emoji from Convex
  const customEmoji = useQuery(api.emoji.list, {})

  const categoryLabels: Record<Category, string> = {
    custom: 'Custom',
    recent: 'Recent',
    smileys: 'Smileys',
    gestures: 'Gestures',
    symbols: 'Symbols',
    objects: 'Objects',
    nature: 'Nature',
  }

  const categoryIcons: Record<Category, string> = {
    custom: '⭐',
    recent: '🕐',
    smileys: '😀',
    gestures: '👋',
    symbols: '❤️',
    objects: '💻',
    nature: '🌸',
  }

  // Get all categories including custom if we have custom emoji
  const allCategories: Category[] = customEmoji && customEmoji.length > 0
    ? ['custom', ...Object.keys(EMOJI_CATEGORIES) as StandardCategory[]]
    : Object.keys(EMOJI_CATEGORIES) as StandardCategory[]

  // Filter emojis by search
  const getFilteredEmojis = () => {
    if (search) {
      const searchLower = search.toLowerCase()

      // Search standard emoji
      const standardMatches = Object.entries(EMOJI_CATEGORIES)
        .flatMap(([, codes]) => codes)
        .filter((code) => code.includes(searchLower))
        .map((code) => ({ type: 'standard' as const, code, emoji: EMOJI_UNICODE[code] || code }))

      // Search custom emoji
      const customMatches = (customEmoji || [])
        .filter((e) => e.name.toLowerCase().includes(searchLower))
        .map((e) => ({ type: 'custom' as const, code: e.name, emoji: e.imageUrl, animated: e.animated }))

      return { standard: standardMatches, custom: customMatches }
    }

    if (activeCategory === 'custom') {
      return {
        standard: [],
        custom: (customEmoji || []).map((e) => ({
          type: 'custom' as const,
          code: e.name,
          emoji: e.imageUrl,
          animated: e.animated,
        })),
      }
    }

    const codes = EMOJI_CATEGORIES[activeCategory as StandardCategory] || []
    return {
      standard: codes.map((code) => ({ type: 'standard' as const, code, emoji: EMOJI_UNICODE[code] || code })),
      custom: [],
    }
  }

  const filteredEmojis = getFilteredEmojis()
  const allFiltered = [...filteredEmojis.custom, ...filteredEmojis.standard]

  const handleSelect = (emoji: { type: 'standard' | 'custom'; code: string; emoji: string }) => {
    if (emoji.type === 'custom') {
      // Insert custom emoji shortcode
      onSelect(`:${emoji.code}:`)
    } else {
      // Insert unicode emoji
      onSelect(emoji.emoji)
    }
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
          {allCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                'px-2 py-1 text-xs rounded whitespace-nowrap transition-colors flex items-center gap-1',
                activeCategory === cat
                  ? 'bg-accent-primary/20 text-accent-primary'
                  : 'text-text-muted hover:bg-white/10'
              )}
            >
              {cat === 'custom' ? (
                <Star className="h-3 w-3" />
              ) : (
                <span>{categoryIcons[cat]}</span>
              )}
              {categoryLabels[cat]}
            </button>
          ))}
        </div>
      )}

      {/* Emoji grid */}
      <div className="p-2 max-h-48 overflow-y-auto">
        {/* Custom emoji section in search results */}
        {search && filteredEmojis.custom.length > 0 && (
          <div className="mb-2">
            <p className="text-xs text-text-muted mb-1 px-1">Custom</p>
            <div className="grid grid-cols-8 gap-1">
              {filteredEmojis.custom.map((emoji, i) => (
                <button
                  key={`custom-${emoji.code}-${i}`}
                  onClick={() => handleSelect(emoji)}
                  className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded transition-colors"
                  title={`:${emoji.code}:`}
                >
                  <img
                    src={emoji.emoji}
                    alt={emoji.code}
                    className="w-6 h-6 object-contain"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Standard emoji or category content */}
        {(search ? filteredEmojis.standard.length > 0 : activeCategory !== 'custom') && (
          <div>
            {search && filteredEmojis.custom.length > 0 && (
              <p className="text-xs text-text-muted mb-1 px-1">Standard</p>
            )}
            <div className="grid grid-cols-8 gap-1">
              {(search ? filteredEmojis.standard : allFiltered).map((emoji, i) => (
                emoji.type === 'custom' ? (
                  <button
                    key={`custom-${emoji.code}-${i}`}
                    onClick={() => handleSelect(emoji)}
                    className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded transition-colors"
                    title={`:${emoji.code}:`}
                  >
                    <img
                      src={emoji.emoji}
                      alt={emoji.code}
                      className="w-6 h-6 object-contain"
                    />
                  </button>
                ) : (
                  <button
                    key={`standard-${emoji.code}-${i}`}
                    onClick={() => handleSelect(emoji)}
                    className="w-8 h-8 flex items-center justify-center text-lg hover:bg-white/10 rounded transition-colors"
                    title={`:${emoji.code}:`}
                  >
                    {emoji.emoji}
                  </button>
                )
              ))}
            </div>
          </div>
        )}

        {/* Custom emoji tab content */}
        {!search && activeCategory === 'custom' && (
          <div className="grid grid-cols-8 gap-1">
            {filteredEmojis.custom.map((emoji, i) => (
              <button
                key={`custom-${emoji.code}-${i}`}
                onClick={() => handleSelect(emoji)}
                className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded transition-colors"
                title={`:${emoji.code}:`}
              >
                <img
                  src={emoji.emoji}
                  alt={emoji.code}
                  className="w-6 h-6 object-contain"
                />
              </button>
            ))}
          </div>
        )}

        {allFiltered.length === 0 && (
          <p className="text-center text-text-muted text-sm py-4">
            {activeCategory === 'custom' && !search
              ? 'No custom emoji yet'
              : 'No emoji found'}
          </p>
        )}
      </div>
    </div>
  )
}

export default EmojiPicker
