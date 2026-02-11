import * as React from 'react'

export interface VisuallyHiddenProps {
  children: React.ReactNode
  /** Element to render as */
  as?: 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
}

/**
 * VisuallyHidden - Hide content visually but keep it accessible to screen readers
 *
 * Use this for:
 * - Icon-only buttons that need accessible labels
 * - Additional context for screen reader users
 * - Form labels that are visually implied but not shown
 */
export function VisuallyHidden({ children, as: Component = 'span' }: VisuallyHiddenProps) {
  return (
    <Component className="sr-only">
      {children}
    </Component>
  )
}
