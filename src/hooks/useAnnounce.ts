import { useCallback, useEffect, useRef } from 'react'

type Politeness = 'polite' | 'assertive'

/**
 * useAnnounce - Announce messages to screen readers
 *
 * Creates a live region that screen readers monitor for changes.
 * Use 'polite' for non-urgent updates, 'assertive' for important notifications.
 */
export function useAnnounce() {
  const politeRef = useRef<HTMLDivElement | null>(null)
  const assertiveRef = useRef<HTMLDivElement | null>(null)

  // Create live regions on mount
  useEffect(() => {
    // Polite announcements (waits for screen reader to finish)
    const polite = document.createElement('div')
    polite.setAttribute('role', 'status')
    polite.setAttribute('aria-live', 'polite')
    polite.setAttribute('aria-atomic', 'true')
    polite.className = 'sr-only'
    polite.id = 'aria-live-polite'
    document.body.appendChild(polite)
    politeRef.current = polite

    // Assertive announcements (interrupts screen reader)
    const assertive = document.createElement('div')
    assertive.setAttribute('role', 'alert')
    assertive.setAttribute('aria-live', 'assertive')
    assertive.setAttribute('aria-atomic', 'true')
    assertive.className = 'sr-only'
    assertive.id = 'aria-live-assertive'
    document.body.appendChild(assertive)
    assertiveRef.current = assertive

    return () => {
      polite.remove()
      assertive.remove()
    }
  }, [])

  const announce = useCallback((message: string, politeness: Politeness = 'polite') => {
    const container = politeness === 'assertive' ? assertiveRef.current : politeRef.current
    if (!container) return

    // Clear and re-add to ensure announcement
    container.textContent = ''
    // Small delay needed for screen readers to detect the change
    requestAnimationFrame(() => {
      container.textContent = message
    })
  }, [])

  return { announce }
}

/**
 * useLoadingAnnouncement - Announce loading state changes
 *
 * Automatically announces when loading starts and completes.
 */
export function useLoadingAnnouncement(
  isLoading: boolean,
  {
    loadingMessage = 'Loading...',
    loadedMessage = 'Content loaded',
  }: {
    loadingMessage?: string
    loadedMessage?: string
  } = {}
) {
  const { announce } = useAnnounce()
  const wasLoading = useRef(false)

  useEffect(() => {
    if (isLoading && !wasLoading.current) {
      announce(loadingMessage, 'polite')
    } else if (!isLoading && wasLoading.current) {
      announce(loadedMessage, 'polite')
    }
    wasLoading.current = isLoading
  }, [isLoading, loadingMessage, loadedMessage, announce])

  return { announce }
}
