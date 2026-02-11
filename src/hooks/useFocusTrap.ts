import { useEffect, useRef, useCallback } from 'react'

const FOCUSABLE_SELECTORS = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

interface UseFocusTrapOptions {
  /** Whether the focus trap is active */
  enabled?: boolean
  /** Element to return focus to when trap is deactivated */
  returnFocusOnDeactivate?: boolean
  /** Auto-focus the first focusable element when activated */
  autoFocus?: boolean
}

/**
 * useFocusTrap - Trap focus within a container element
 *
 * Essential for modal accessibility - prevents keyboard users from
 * accidentally tabbing outside the modal.
 */
export function useFocusTrap<T extends HTMLElement = HTMLDivElement>(
  options: UseFocusTrapOptions = {}
) {
  const {
    enabled = true,
    returnFocusOnDeactivate = true,
    autoFocus = true,
  } = options

  const containerRef = useRef<T>(null)
  const previousActiveElement = useRef<HTMLElement | null>(null)

  const getFocusableElements = useCallback(() => {
    if (!containerRef.current) return []
    return Array.from(
      containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS)
    ).filter((el) => el.offsetParent !== null) // Filter out hidden elements
  }, [])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled || event.key !== 'Tab') return

      const focusableElements = getFocusableElements()
      if (focusableElements.length === 0) return

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      // Shift+Tab on first element -> focus last
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      }
      // Tab on last element -> focus first
      else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    },
    [enabled, getFocusableElements]
  )

  // Save and restore focus
  useEffect(() => {
    if (enabled) {
      // Save current focus
      previousActiveElement.current = document.activeElement as HTMLElement

      // Auto-focus first focusable element
      if (autoFocus) {
        const focusableElements = getFocusableElements()
        if (focusableElements.length > 0) {
          // Small delay to ensure the element is ready
          requestAnimationFrame(() => {
            focusableElements[0].focus()
          })
        }
      }
    }

    return () => {
      // Return focus on cleanup
      if (returnFocusOnDeactivate && previousActiveElement.current) {
        previousActiveElement.current.focus()
      }
    }
  }, [enabled, autoFocus, returnFocusOnDeactivate, getFocusableElements])

  // Add keyboard listener
  useEffect(() => {
    if (enabled) {
      document.addEventListener('keydown', handleKeyDown)
      return () => document.removeEventListener('keydown', handleKeyDown)
    }
  }, [enabled, handleKeyDown])

  return containerRef
}
