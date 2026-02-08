import { motion, AnimatePresence } from 'framer-motion'
import { useDevOverlay } from '@/contexts/DevContext'
import { cn } from '@/utils/cn'
import {
  Eye,
  EyeOff,
  Trash2,
  X,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Wrench,
  Bug,
  FileCode,
  Navigation,
} from 'lucide-react'
import { useState } from 'react'

export function DevPanel() {
  const {
    isEnabled,
    setEnabled,
    changes,
    clearChanges,
    removeChange,
    highlightedId,
    goToChange,
    goToNext,
    goToPrevious,
    currentIndex,
    isPanelOpen,
    togglePanel,
  } = useDevOverlay()

  const [isMinimized, setIsMinimized] = useState(false)

  // Don't render in production
  if (typeof window === 'undefined') return null
  if (!import.meta.env.DEV) return null

  const typeIcons = {
    added: Sparkles,
    modified: Wrench,
    fixed: Bug,
  }

  const typeColors = {
    added: 'text-accent-success',
    modified: 'text-accent-primary',
    fixed: 'text-accent-warning',
  }

  const typeBg = {
    added: 'bg-accent-success/20',
    modified: 'bg-accent-primary/20',
    fixed: 'bg-accent-warning/20',
  }

  return (
    <>
      {/* Floating Navigation Bar - shows when there are changes */}
      <AnimatePresence>
        {isEnabled && changes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[100]"
          >
            <div className="flex items-center gap-2 px-4 py-2 bg-nova-card/95 backdrop-blur-sm border border-border-subtle rounded-full shadow-2xl">
              {/* Previous */}
              <button
                onClick={goToPrevious}
                className="p-1.5 rounded-full hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors"
                title="Previous change"
              >
                <ChevronLeft size={18} />
              </button>

              {/* Counter */}
              <div className="flex items-center gap-2 px-2">
                <Navigation size={14} className="text-accent-cyan" />
                <span className="text-sm font-mono">
                  <span className="text-text-primary">{currentIndex + 1}</span>
                  <span className="text-text-muted"> / {changes.length}</span>
                </span>
              </div>

              {/* Next */}
              <button
                onClick={goToNext}
                className="p-1.5 rounded-full hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors"
                title="Next change"
              >
                <ChevronRight size={18} />
              </button>

              {/* Divider */}
              <div className="w-px h-5 bg-border-subtle" />

              {/* Current change name */}
              {highlightedId && (
                <span className="text-xs font-mono text-accent-cyan max-w-[150px] truncate">
                  {changes.find(c => c.id === highlightedId)?.componentName}
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle FAB Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={togglePanel}
        className={cn(
          'fixed bottom-4 right-4 z-[100]',
          'w-12 h-12 rounded-full',
          'flex items-center justify-center',
          'shadow-lg shadow-black/50',
          'transition-colors duration-200',
          isEnabled
            ? 'bg-accent-cyan text-nova-bg'
            : 'bg-nova-secondary text-text-muted hover:text-text-primary'
        )}
        title={isEnabled ? 'Dev Overlay Active' : 'Dev Overlay Inactive'}
      >
        {isEnabled ? <Eye size={20} /> : <EyeOff size={20} />}
        {isEnabled && changes.length > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent-danger text-white text-[10px] font-bold flex items-center justify-center"
          >
            {changes.length}
          </motion.span>
        )}
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {isPanelOpen && (
          <motion.div
            initial={{ opacity: 0, x: 20, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 20, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={cn(
              'fixed bottom-20 right-4 z-[100]',
              'w-80 rounded-lg overflow-hidden',
              'bg-nova-card border border-border-subtle',
              'shadow-2xl shadow-black/50'
            )}
          >
            {/* Header */}
            <div className="px-4 py-3 bg-nova-secondary border-b border-border-subtle">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      'w-2 h-2 rounded-full',
                      isEnabled ? 'bg-accent-success animate-pulse' : 'bg-text-muted'
                    )}
                  />
                  <span className="font-semibold text-sm">Dev Overlay</span>
                  <span className="text-[10px] font-mono text-text-muted bg-nova-input px-1.5 py-0.5 rounded">
                    {changes.length} changes
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setIsMinimized(!isMinimized)}
                    className="p-1.5 rounded hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors"
                  >
                    {isMinimized ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                  <button
                    onClick={togglePanel}
                    className="p-1.5 rounded hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Controls */}
            <AnimatePresence>
              {!isMinimized && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 py-2 border-b border-border-subtle flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={e => setEnabled(e.target.checked)}
                        className="w-4 h-4 rounded border-border-subtle bg-nova-input accent-accent-cyan"
                      />
                      <span className="text-xs text-text-muted">Show highlights</span>
                    </label>
                    {changes.length > 0 && (
                      <button
                        onClick={clearChanges}
                        className="flex items-center gap-1 px-2 py-1 rounded text-[10px] text-accent-danger hover:bg-accent-danger/10 transition-colors"
                      >
                        <Trash2 size={10} />
                        Clear all
                      </button>
                    )}
                  </div>

                  {/* Navigation controls */}
                  {changes.length > 0 && (
                    <div className="px-4 py-2 border-b border-border-subtle bg-accent-cyan/5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-text-muted flex items-center gap-1.5">
                          <Navigation size={12} className="text-accent-cyan" />
                          Navigate changes
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={goToPrevious}
                            className="p-1 rounded hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors"
                          >
                            <ChevronLeft size={14} />
                          </button>
                          <span className="text-xs font-mono px-2">
                            {currentIndex + 1}/{changes.length}
                          </span>
                          <button
                            onClick={goToNext}
                            className="p-1 rounded hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors"
                          >
                            <ChevronRight size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Changes list */}
                  <div className="max-h-64 overflow-y-auto">
                    {changes.length === 0 ? (
                      <div className="px-4 py-8 text-center text-text-muted text-xs">
                        <FileCode size={24} className="mx-auto mb-2 opacity-50" />
                        <p>No changes tracked yet</p>
                        <p className="text-[10px] mt-1">
                          Wrap components with{' '}
                          <code className="bg-nova-input px-1 rounded">&lt;DevHighlight&gt;</code>
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-border-subtle">
                        {changes.map((change, index) => {
                          const Icon = typeIcons[change.changeType]
                          const isActive = highlightedId === change.id
                          return (
                            <motion.div
                              key={change.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 10 }}
                              className={cn(
                                'px-4 py-2 hover:bg-white/5 transition-colors cursor-pointer',
                                isActive && typeBg[change.changeType]
                              )}
                              onClick={() => goToChange(change.id)}
                            >
                              <div className="flex items-start gap-2">
                                <div className="flex items-center gap-1.5 flex-shrink-0 mt-0.5">
                                  <span className="text-[10px] font-mono text-text-subtle w-4">
                                    {index + 1}
                                  </span>
                                  <Icon
                                    size={14}
                                    className={typeColors[change.changeType]}
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className={cn(
                                      'font-mono text-xs font-medium truncate',
                                      isActive && 'text-accent-cyan'
                                    )}>
                                      {change.componentName}
                                    </span>
                                    <button
                                      onClick={e => {
                                        e.stopPropagation()
                                        removeChange(change.id)
                                      }}
                                      className="p-1 rounded hover:bg-white/10 text-text-subtle hover:text-accent-danger transition-colors"
                                    >
                                      <X size={10} />
                                    </button>
                                  </div>
                                  {change.description && (
                                    <p className="text-[10px] text-text-muted mt-0.5 line-clamp-2">
                                      {change.description}
                                    </p>
                                  )}
                                  {change.filePath && (
                                    <p className="text-[10px] text-text-subtle font-mono mt-0.5 truncate">
                                      {change.filePath}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="px-4 py-2 bg-nova-bg/50 border-t border-border-subtle">
                    <p className="text-[10px] text-text-subtle text-center">
                      Click item or use arrows to navigate to changes
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default DevPanel
