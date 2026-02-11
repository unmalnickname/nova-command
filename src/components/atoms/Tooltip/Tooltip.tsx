import * as React from 'react'
import { cn } from '@/utils/cn'

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right'

export interface TooltipProps {
  /** Content to show in the tooltip */
  content: React.ReactNode
  /** Element that triggers the tooltip */
  children: React.ReactElement<{
    onMouseEnter?: (e: React.MouseEvent) => void
    onMouseLeave?: (e: React.MouseEvent) => void
    onFocus?: (e: React.FocusEvent) => void
    onBlur?: (e: React.FocusEvent) => void
  }>
  /** Position of the tooltip relative to the trigger */
  position?: TooltipPosition
  /** Delay before showing tooltip (ms) */
  delay?: number
  /** Whether tooltip is disabled */
  disabled?: boolean
  /** Additional class for the tooltip */
  className?: string
  /** Max width of tooltip */
  maxWidth?: number
}

const positionStyles: Record<TooltipPosition, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
}

const arrowStyles: Record<TooltipPosition, string> = {
  top: 'top-full left-1/2 -translate-x-1/2 border-t-nova-bg border-x-transparent border-b-transparent',
  bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-nova-bg border-x-transparent border-t-transparent',
  left: 'left-full top-1/2 -translate-y-1/2 border-l-nova-bg border-y-transparent border-r-transparent',
  right: 'right-full top-1/2 -translate-y-1/2 border-r-nova-bg border-y-transparent border-l-transparent',
}

export function Tooltip({
  content,
  children,
  position = 'top',
  delay = 200,
  disabled = false,
  className,
  maxWidth = 200,
}: TooltipProps) {
  const [isVisible, setIsVisible] = React.useState(false)
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const childPropsRef = React.useRef(children.props)

  // Update ref when props change
  React.useEffect(() => {
    childPropsRef.current = children.props
  }, [children.props])

  const showTooltip = React.useCallback(() => {
    if (disabled) return
    timeoutRef.current = setTimeout(() => setIsVisible(true), delay)
  }, [delay, disabled])

  const hideTooltip = React.useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    setIsVisible(false)
  }, [])

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  // Wrap handlers to call both tooltip logic and original handlers
  const handleMouseEnter = React.useCallback((e: React.MouseEvent) => {
    showTooltip()
    // Call original handler after render
    setTimeout(() => childPropsRef.current.onMouseEnter?.(e), 0)
  }, [showTooltip])

  const handleMouseLeave = React.useCallback((e: React.MouseEvent) => {
    hideTooltip()
    setTimeout(() => childPropsRef.current.onMouseLeave?.(e), 0)
  }, [hideTooltip])

  const handleFocus = React.useCallback((e: React.FocusEvent) => {
    showTooltip()
    setTimeout(() => childPropsRef.current.onFocus?.(e), 0)
  }, [showTooltip])

  const handleBlur = React.useCallback((e: React.FocusEvent) => {
    hideTooltip()
    setTimeout(() => childPropsRef.current.onBlur?.(e), 0)
  }, [hideTooltip])

  return (
    <div className="relative inline-flex">
      <div
        className="inline-flex"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        {children}
      </div>
      {isVisible && content && (
        <div
          role="tooltip"
          className={cn(
            'absolute z-[var(--z-tooltip)] px-2 py-1.5',
            'bg-nova-bg text-text-primary text-xs font-medium',
            'rounded-md shadow-lg border border-border-subtle',
            'whitespace-normal break-words',
            'animate-scale-in pointer-events-none',
            positionStyles[position],
            className
          )}
          style={{ maxWidth }}
        >
          {content}
          {/* Arrow */}
          <span
            className={cn(
              'absolute w-0 h-0 border-4',
              arrowStyles[position]
            )}
          />
        </div>
      )}
    </div>
  )
}

// Simple tooltip for icons/buttons
export interface IconTooltipProps extends Omit<TooltipProps, 'children' | 'content'> {
  /** Icon element */
  icon: React.ReactElement
  /** Label for accessibility */
  label: string
  /** Tooltip content (defaults to label) */
  content?: React.ReactNode
  /** onClick handler */
  onClick?: () => void
}

export function IconTooltip({
  icon,
  label,
  onClick,
  content,
  ...props
}: IconTooltipProps) {
  return (
    <Tooltip content={content || label} {...props}>
      <button
        type="button"
        onClick={onClick}
        className="p-1.5 text-text-muted hover:text-text-primary hover:bg-nova-hover rounded transition-colors"
        aria-label={label}
      >
        {icon}
      </button>
    </Tooltip>
  )
}
