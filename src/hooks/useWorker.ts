/**
 * Worker Hook
 *
 * React hooks for interacting with the Task Worker (Dimension 4).
 * Provides real-time worker status and ability to trigger processing.
 */

import { useQuery, useAction } from 'convex/react'
import { useCallback, useState } from 'react'
import { api } from '../../convex/_generated/api'

export interface WorkerStatus {
  pendingTasks: number
  inProgressTasks: number
  completedTasks: number
  runningStreams: number
  isProcessing: boolean
}

/**
 * Hook to get real-time worker status
 */
export function useWorkerStatus() {
  const status = useQuery(api.worker.getWorkerStatus)

  return {
    status,
    isLoading: status === undefined,
    isHealthy: status !== undefined,
    hasPendingTasks: (status?.pendingTasks ?? 0) > 0,
  }
}

/**
 * Hook to trigger task processing
 */
export function useProcessTasks() {
  const processNext = useAction(api.worker.processNextTask)
  const processAll = useAction(api.worker.processAllPending)
  const [isProcessing, setIsProcessing] = useState(false)
  const [lastResult, setLastResult] = useState<{
    processed: boolean
    taskId?: string
    result?: string
    error?: string
  } | null>(null)

  const triggerProcessNext = useCallback(async () => {
    setIsProcessing(true)
    try {
      const result = await processNext()
      setLastResult(result)
      return result
    } finally {
      setIsProcessing(false)
    }
  }, [processNext])

  const triggerProcessAll = useCallback(async (maxTasks?: number) => {
    setIsProcessing(true)
    try {
      const result = await processAll({ maxTasks })
      return result
    } finally {
      setIsProcessing(false)
    }
  }, [processAll])

  return {
    processNext: triggerProcessNext,
    processAll: triggerProcessAll,
    isProcessing,
    lastResult,
  }
}

/**
 * Combined hook for worker management
 */
export function useWorker() {
  const { status, isLoading, isHealthy, hasPendingTasks } = useWorkerStatus()
  const { processNext, processAll, isProcessing, lastResult } = useProcessTasks()

  return {
    // Status
    status,
    isLoading,
    isHealthy,
    hasPendingTasks,

    // Actions
    processNext,
    processAll,
    isProcessing,
    lastResult,

    // Derived state
    canProcess: isHealthy && hasPendingTasks && !isProcessing,
  }
}
