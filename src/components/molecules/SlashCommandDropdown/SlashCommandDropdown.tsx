/**
 * SlashCommandDropdown
 *
 * Autocomplete dropdown component that shows when typing slash commands.
 * Features:
 * - Filters commands as user types
 * - Shows command description and options
 * - Keyboard navigation (up/down/enter/escape)
 * - Category grouping
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { cn } from '@/utils/cn'
import {
  Command,
  Smile,
  Settings,
  Shield,
  Terminal,
  ChevronRight,
} from 'lucide-react'
import type { SlashCommand } from '@/features/slashCommands/types'

interface SlashCommandDropdownProps {
  /** Commands to display (already filtered) */
  commands: SlashCommand[]
  /** Current filter string */
  filter: string
  /** Whether the dropdown is visible */
  isOpen: boolean
  /** Called when a command is selected */
  onSelect: (command: SlashCommand) => void
  /** Called when dropdown should close */
  onClose: () => void
  /** Position relative to input */
  position?: 'top' | 'bottom'
  /** Additional class names */
  className?: string
}

/**
 * Get icon for command category
 */
function getCategoryIcon(category?: string) {
  switch (category) {
    case 'fun':
      return <Smile className="h-3.5 w-3.5" />
    case 'utility':
      return <Settings className="h-3.5 w-3.5" />
    case 'moderation':
      return <Shield className="h-3.5 w-3.5" />
    case 'system':
      return <Terminal className="h-3.5 w-3.5" />
    default:
      return <Command className="h-3.5 w-3.5" />
  }
}

/**
 * Get category label
 */
function getCategoryLabel(category?: string): string {
  switch (category) {
    case 'fun':
      return 'Fun'
    case 'utility':
      return 'Utility'
    case 'moderation':
      return 'Moderation'
    case 'system':
      return 'System'
    default:
      return 'Commands'
  }
}

/**
 * Highlight matching portion of text
 */
function HighlightedText({
  text,
  highlight,
}: {
  text: string
  highlight: string
}) {
  if (!highlight) return <>{text}</>

  const lowerText = text.toLowerCase()
  const lowerHighlight = highlight.toLowerCase()
  const index = lowerText.indexOf(lowerHighlight)

  if (index === -1) return <>{text}</>

  return (
    <>
      {text.slice(0, index)}
      <span className="text-accent-primary font-semibold">
        {text.slice(index, index + highlight.length)}
      </span>
      {text.slice(index + highlight.length)}
    </>
  )
}

export function SlashCommandDropdown({
  commands,
  filter,
  isOpen,
  onSelect,
  onClose,
  position = 'top',
  className,
}: SlashCommandDropdownProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Map<number, HTMLButtonElement>>(new Map())

  // Reset selection when commands change
  useEffect(() => {
    setSelectedIndex(0)
  }, [commands])

  // Scroll selected item into view
  useEffect(() => {
    const item = itemRefs.current.get(selectedIndex)
    if (item) {
      item.scrollIntoView({ block: 'nearest' })
    }
  }, [selectedIndex])

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!isOpen || commands.length === 0) return

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault()
          setSelectedIndex((prev) =>
            prev < commands.length - 1 ? prev + 1 : 0
          )
          break
        case 'ArrowUp':
          event.preventDefault()
          setSelectedIndex((prev) =>
            prev > 0 ? prev - 1 : commands.length - 1
          )
          break
        case 'Enter':
        case 'Tab':
          event.preventDefault()
          onSelect(commands[selectedIndex])
          break
        case 'Escape':
          event.preventDefault()
          onClose()
          break
      }
    },
    [isOpen, commands, selectedIndex, onSelect, onClose]
  )

  // Add keyboard listener
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
      return () => document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, handleKeyDown])

  if (!isOpen || commands.length === 0) {
    return null
  }

  // Group commands by category
  const groupedCommands = commands.reduce(
    (acc, cmd) => {
      const category = cmd.category || 'other'
      if (!acc[category]) acc[category] = []
      acc[category].push(cmd)
      return acc
    },
    {} as Record<string, SlashCommand[]>
  )

  // Calculate cumulative index for keyboard navigation
  let flatIndex = 0

  return (
    <div
      className={cn(
        'absolute left-0 right-0 z-40',
        'bg-nova-secondary border border-border-subtle rounded-lg shadow-xl',
        'overflow-hidden',
        position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
        className
      )}
      role="listbox"
      aria-label="Slash commands"
    >
      {/* Header */}
      <div className="px-3 py-2 border-b border-border-subtle bg-nova-bg/50">
        <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
          Commands matching /{filter || '...'}
        </p>
      </div>

      {/* Command list */}
      <div
        ref={listRef}
        className="max-h-72 overflow-y-auto"
        role="presentation"
      >
        {Object.entries(groupedCommands).map(([category, categoryCommands]) => (
          <div key={category}>
            {/* Category header - only show if multiple categories */}
            {Object.keys(groupedCommands).length > 1 && (
              <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-text-muted bg-nova-bg/30">
                {getCategoryIcon(category)}
                <span className="font-medium uppercase tracking-wide">
                  {getCategoryLabel(category)}
                </span>
              </div>
            )}

            {/* Commands in category */}
            {categoryCommands.map((command) => {
              const currentIndex = flatIndex
              flatIndex++

              return (
                <button
                  key={command.name}
                  ref={(el) => {
                    if (el) itemRefs.current.set(currentIndex, el)
                  }}
                  onClick={() => onSelect(command)}
                  onMouseEnter={() => setSelectedIndex(currentIndex)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5',
                    'text-left transition-colors',
                    currentIndex === selectedIndex
                      ? 'bg-accent-primary/10 text-white'
                      : 'text-text-primary hover:bg-white/5'
                  )}
                  role="option"
                  aria-selected={currentIndex === selectedIndex}
                >
                  {/* Command icon */}
                  <div
                    className={cn(
                      'flex items-center justify-center size-8 rounded-lg',
                      currentIndex === selectedIndex
                        ? 'bg-accent-primary/20 text-accent-primary'
                        : 'bg-nova-input text-text-muted'
                    )}
                  >
                    {getCategoryIcon(command.category)}
                  </div>

                  {/* Command info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-medium">
                        /<HighlightedText text={command.name} highlight={filter} />
                      </span>
                      {command.aliases && command.aliases.length > 0 && (
                        <span className="text-xs text-text-muted">
                          ({command.aliases.map((a) => `/${a}`).join(', ')})
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-text-muted truncate">
                      {command.description}
                    </p>
                  </div>

                  {/* Usage hint */}
                  {command.options && command.options.length > 0 && (
                    <div className="flex items-center gap-1 text-xs text-text-muted">
                      <span className="hidden sm:inline">
                        {command.options[0].required ? 'required' : 'optional'}
                      </span>
                      <ChevronRight className="h-3 w-3" />
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      {/* Footer hint */}
      <div className="px-3 py-2 border-t border-border-subtle bg-nova-bg/50">
        <div className="flex items-center justify-between text-[10px] text-text-muted">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1 py-0.5 bg-nova-input rounded text-[9px]">
                !!
              </kbd>{' '}
              <kbd className="px-1 py-0.5 bg-nova-input rounded text-[9px]">
                !!
              </kbd>{' '}
              navigate
            </span>
            <span>
              <kbd className="px-1 py-0.5 bg-nova-input rounded text-[9px]">
                Enter
              </kbd>{' '}
              select
            </span>
          </div>
          <span>
            <kbd className="px-1 py-0.5 bg-nova-input rounded text-[9px]">
              Esc
            </kbd>{' '}
            close
          </span>
        </div>
      </div>
    </div>
  )
}

export default SlashCommandDropdown
