import { type ReactNode, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDevOverlay } from '@/contexts/DevContext'
import { cn } from '@/utils/cn'
import { X, Eye, ChevronDown, ChevronUp } from 'lucide-react'

interface DevHighlightProps {
  children: ReactNode
  componentName: string
  filePath?: string
  changeType?: 'added' | 'modified' | 'fixed'
  description?: string
  previousState?: Record<string, unknown>
  currentState?: Record<string, unknown>
  className?: string
}

export function DevHighlight({
  children,
  componentName,
  filePath,
  changeType = 'modified',
  description,
  previousState,
  currentState,
  className,
}: DevHighlightProps) {
  const { isEnabled, registerChange, removeChange, highlightedId, setHighlightedId } = useDevOverlay()
  const [changeId, setChangeId] = useState<string | null>(null)
  const [showTooltip, setShowTooltip] = useState(false)
  const [showDiff, setShowDiff] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  // Register this change on mount
  useEffect(() => {
    if (!isEnabled) return

    const id = registerChange({
      componentName,
      filePath,
      changeType,
      description,
      previousState,
      currentState,
      elementRef: wrapperRef,
    })
    setChangeId(id)

    return () => {
      removeChange(id)
    }
  }, [isEnabled, componentName, filePath, changeType, description, previousState, currentState, registerChange, removeChange])

  // Scroll into view when this change is highlighted
  useEffect(() => {
    if (highlightedId === changeId && wrapperRef.current) {
      wrapperRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [highlightedId, changeId])

  // If dev overlay is disabled, just render children
  if (!isEnabled) {
    return <>{children}</>
  }

  const isHighlighted = highlightedId === changeId

  const typeConfig = {
    added: {
      color: '#23a55a',
      glow: 'rgba(35, 165, 90, 0.6)',
      bg: 'bg-accent-success/10',
      text: 'text-accent-success',
      label: 'NEW',
    },
    modified: {
      color: '#5865F2',
      glow: 'rgba(88, 101, 242, 0.6)',
      bg: 'bg-accent-primary/10',
      text: 'text-accent-primary',
      label: 'MODIFIED',
    },
    fixed: {
      color: '#FEE75C',
      glow: 'rgba(254, 231, 92, 0.6)',
      bg: 'bg-accent-warning/10',
      text: 'text-accent-warning',
      label: 'FIXED',
    },
  }

  const config = typeConfig[changeType]

  return (
    <motion.div
      ref={wrapperRef}
      data-dev-highlight={changeId}
      className={cn('relative', className)}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => {
        setShowTooltip(false)
        setShowDiff(false)
      }}
      animate={isHighlighted ? {
        boxShadow: [
          `0 0 0 2px ${config.color}, 0 0 20px ${config.glow}`,
          `0 0 0 3px ${config.color}, 0 0 40px ${config.glow}`,
          `0 0 0 2px ${config.color}, 0 0 20px ${config.glow}`,
        ],
      } : {}}
      transition={{ duration: 1, repeat: isHighlighted ? Infinity : 0 }}
      style={{
        borderRadius: '8px',
        boxShadow: `0 0 0 2px ${config.color}, 0 0 15px ${config.glow}`,
      }}
    >
      {/* Animated traveling border */}
      <div
        className="absolute inset-0 rounded-lg pointer-events-none overflow-hidden"
        style={{ zIndex: 9999 }}
      >
        <div
          className="absolute inset-[-50%] dev-highlight-border"
          style={{
            background: `conic-gradient(from 0deg, transparent 0deg, ${config.color} 60deg, transparent 120deg)`,
            animation: 'dev-border-spin 2s linear infinite',
          }}
        />
        {/* Cut out the inner part to show only the border */}
        <div
          className="absolute inset-[3px] rounded-md"
          style={{
            background: 'inherit',
            backgroundClip: 'padding-box',
          }}
        />
      </div>

      {/* Floating badge with pulse */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: -10 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        className={cn(
          'absolute -top-3 left-3 px-2 py-0.5 rounded text-[10px] font-mono font-bold',
          'border border-current/30 shadow-lg cursor-pointer',
          config.bg,
          config.text,
        )}
        style={{ zIndex: 10000 }}
        onClick={() => setHighlightedId(changeId)}
      >
        <motion.span
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {config.label}
        </motion.span>
      </motion.div>

      {/* Beacon arrow when highlighted from panel */}
      <AnimatePresence>
        {isHighlighted && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute -top-12 left-1/2 -translate-x-1/2 flex flex-col items-center"
            style={{ zIndex: 10001 }}
          >
            <div className={cn('px-3 py-1 rounded-full text-xs font-medium', config.bg, config.text)}>
              {componentName}
            </div>
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              style={{ color: config.color }}
            >
              ▼
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tooltip on hover */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 translate-y-full min-w-[280px] max-w-[400px]"
            style={{ zIndex: 10002 }}
          >
            <div className="bg-nova-card border border-border-subtle rounded-lg shadow-2xl overflow-hidden">
              {/* Header */}
              <div className={cn('px-3 py-2 border-b border-border-subtle', config.bg)}>
                <div className="flex items-center justify-between gap-2">
                  <span className={cn('font-mono text-sm font-semibold', config.text)}>
                    {componentName}
                  </span>
                  <button
                    onClick={() => {
                      if (changeId) removeChange(changeId)
                    }}
                    className="p-1 rounded hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors"
                  >
                    <X size={12} />
                  </button>
                </div>
                {filePath && (
                  <div className="text-[10px] text-text-muted font-mono mt-0.5 truncate">
                    {filePath}
                  </div>
                )}
              </div>

              {/* Description */}
              {description && (
                <div className="px-3 py-2 text-xs text-text-muted border-b border-border-subtle">
                  {description}
                </div>
              )}

              {/* Before/After comparison */}
              {(previousState || currentState) && (
                <div className="border-b border-border-subtle">
                  <button
                    onClick={() => setShowDiff(!showDiff)}
                    className="w-full px-3 py-2 flex items-center justify-between text-xs text-text-muted hover:text-text-primary hover:bg-white/5 transition-colors"
                  >
                    <span className="flex items-center gap-1.5">
                      <Eye size={12} />
                      Before / After
                    </span>
                    {showDiff ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  </button>

                  <AnimatePresence>
                    {showDiff && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-2 gap-2 p-3 bg-nova-bg/50">
                          <div className="space-y-1">
                            <div className="text-[10px] font-mono text-accent-danger uppercase tracking-wider">
                              Before
                            </div>
                            <pre className="text-[10px] font-mono text-text-muted bg-nova-input p-2 rounded overflow-auto max-h-32">
                              {previousState ? JSON.stringify(previousState, null, 2) : '(none)'}
                            </pre>
                          </div>
                          <div className="space-y-1">
                            <div className="text-[10px] font-mono text-accent-success uppercase tracking-wider">
                              After
                            </div>
                            <pre className="text-[10px] font-mono text-text-muted bg-nova-input p-2 rounded overflow-auto max-h-32">
                              {currentState ? JSON.stringify(currentState, null, 2) : '(none)'}
                            </pre>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Timestamp */}
              <div className="px-3 py-1.5 text-[10px] text-text-subtle font-mono bg-nova-bg/30">
                Changed just now
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actual content - ensure it's visible */}
      <div className="relative">{children}</div>
    </motion.div>
  )
}

export default DevHighlight
