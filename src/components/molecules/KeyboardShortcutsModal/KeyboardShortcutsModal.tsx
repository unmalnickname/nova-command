import { cn } from '@/utils/cn'
import { X, Search, Keyboard, MessageSquare, Hash, AtSign, ArrowUp } from 'lucide-react'

interface Shortcut {
  keys: string[]
  description: string
  icon?: React.ReactNode
}

interface ShortcutGroup {
  title: string
  icon: React.ReactNode
  shortcuts: Shortcut[]
}

interface KeyboardShortcutsModalProps {
  onClose: () => void
  className?: string
}

const Kbd = ({ children }: { children: React.ReactNode }) => (
  <kbd
    className={cn(
      'inline-flex items-center justify-center',
      'min-w-[24px] h-6 px-1.5',
      'text-xs font-semibold',
      'bg-nova-bg border border-border-subtle rounded',
      'text-text-primary shadow-[0_2px_0_0] shadow-border-subtle',
      'font-mono'
    )}
  >
    {children}
  </kbd>
)

const ShortcutRow = ({ shortcut }: { shortcut: Shortcut }) => (
  <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-nova-bg/50 transition-colors">
    <span className="text-sm text-text-secondary flex items-center gap-2">
      {shortcut.icon}
      {shortcut.description}
    </span>
    <div className="flex items-center gap-1">
      {shortcut.keys.map((key, index) => (
        <span key={index} className="flex items-center gap-1">
          {index > 0 && <span className="text-text-muted text-xs">+</span>}
          <Kbd>{key}</Kbd>
        </span>
      ))}
    </div>
  </div>
)

const ShortcutSection = ({ group }: { group: ShortcutGroup }) => (
  <div className="mb-6 last:mb-0">
    <div className="flex items-center gap-2 mb-3 px-3">
      <span className="text-text-muted">{group.icon}</span>
      <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
        {group.title}
      </h3>
    </div>
    <div className="space-y-0.5">
      {group.shortcuts.map((shortcut, index) => (
        <ShortcutRow key={index} shortcut={shortcut} />
      ))}
    </div>
  </div>
)

export const KeyboardShortcutsModal = ({
  onClose,
  className,
}: KeyboardShortcutsModalProps) => {
  const shortcutGroups: ShortcutGroup[] = [
    {
      title: 'Navigation',
      icon: <Search className="h-4 w-4" />,
      shortcuts: [
        {
          keys: ['Ctrl', 'K'],
          description: 'Open search',
          icon: <Search className="h-3.5 w-3.5 text-text-muted" />,
        },
        {
          keys: ['Ctrl', '/'],
          description: 'Show keyboard shortcuts',
          icon: <Keyboard className="h-3.5 w-3.5 text-text-muted" />,
        },
        {
          keys: ['Esc'],
          description: 'Close modals and panels',
        },
      ],
    },
    {
      title: 'Messages',
      icon: <MessageSquare className="h-4 w-4" />,
      shortcuts: [
        {
          keys: ['Ctrl', 'Enter'],
          description: 'Send message',
        },
        {
          keys: ['Ctrl', 'E'],
          description: 'Edit last message',
        },
        {
          keys: ['\u2191'],
          description: 'Edit last message (in empty input)',
          icon: <ArrowUp className="h-3.5 w-3.5 text-text-muted" />,
        },
      ],
    },
    {
      title: 'Channels',
      icon: <Hash className="h-4 w-4" />,
      shortcuts: [
        {
          keys: ['@'],
          description: 'Open mention dropdown',
          icon: <AtSign className="h-3.5 w-3.5 text-text-muted" />,
        },
      ],
    },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="keyboard-shortcuts-title"
        className={cn(
          'relative w-full max-w-md bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl overflow-hidden',
          className
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-brand-primary/20">
              <Keyboard className="h-5 w-5 text-brand-primary" />
            </div>
            <h2
              id="keyboard-shortcuts-title"
              className="text-lg font-semibold text-text-primary"
            >
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-nova-bg transition-colors text-text-muted hover:text-text-primary"
            aria-label="Close shortcuts modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 max-h-[60vh] overflow-y-auto">
          {shortcutGroups.map((group, index) => (
            <ShortcutSection key={index} group={group} />
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border-subtle bg-nova-bg/50 flex items-center justify-center gap-4 text-xs text-text-muted">
          <span className="flex items-center gap-1.5">
            Press <Kbd>Esc</Kbd> to close
          </span>
        </div>
      </div>
    </div>
  )
}

export default KeyboardShortcutsModal
