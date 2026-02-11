import * as React from 'react'
import { cn } from '@/utils/cn'

export interface SkipLinkProps {
  /** Target element ID to skip to */
  targetId?: string
  /** Link text */
  children?: React.ReactNode
  /** Additional className */
  className?: string
}

/**
 * Skip Link - Accessibility component for keyboard users
 *
 * Allows keyboard users to skip repetitive navigation and jump directly
 * to the main content. Only visible when focused.
 */
export function SkipLink({
  targetId = 'main-content',
  children = 'Skip to main content',
  className,
}: SkipLinkProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    const target = document.getElementById(targetId)
    if (target) {
      target.focus()
      target.scrollIntoView()
    }
  }

  return (
    <a
      href={`#${targetId}`}
      onClick={handleClick}
      className={cn(
        // Visually hidden but accessible
        'sr-only focus:not-sr-only',
        // Positioning when visible
        'focus:fixed focus:top-4 focus:left-4 focus:z-[9999]',
        // Styling when visible
        'focus:px-4 focus:py-2 focus:bg-accent-primary focus:text-white',
        'focus:rounded-lg focus:shadow-lg focus:outline-none',
        'focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-nova-bg',
        // Transition
        'transition-all',
        className
      )}
    >
      {children}
    </a>
  )
}
