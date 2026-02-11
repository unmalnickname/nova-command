import { useQuery, useMutation } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import type { Doc, Id } from '../../../../convex/_generated/dataModel'

export interface StreamLine {
  id: string
  timestamp: string
  type: 'thinking' | 'tool_call' | 'output' | 'error' | 'system'
  content: string
  toolName?: string
  toolArgs?: string
}

// Stream with agent from openclaw.getAllActiveStreams
type StreamWithAgent = Doc<'agentStreams'> & {
  agent: Doc<'agents'> | null
  chunks: Array<Doc<'streamChunks'>>
}

// Get active stream for a specific agent
export function useAgentActiveStream(agentId: Id<'agents'> | undefined) {
  const stream = useQuery(
    api.openclaw.getActiveStream,
    agentId ? { agentId } : 'skip'
  )

  if (!stream) return undefined

  const lines: StreamLine[] = stream.chunks.map((chunk: Doc<'streamChunks'>, index: number) => ({
    id: String(index),
    timestamp: formatChunkTimestamp(chunk.order, stream.startedAt),
    type: chunk.type as StreamLine['type'],
    content: chunk.content,
    toolName: chunk.toolName,
    toolArgs: chunk.toolArgs,
  }))

  return {
    runId: stream.runId,
    prompt: stream.prompt,
    progress: stream.progress,
    status: stream.status,
    startedAt: stream.startedAt,
    lines,
  }
}

// Get all active streams
export function useAllAgentStreams() {
  const streams = useQuery(api.openclaw.getAllActiveStreams)

  if (!streams) return undefined

  return streams.map((stream: StreamWithAgent) => ({
    runId: stream.runId,
    agentId: String(stream.agentId),
    agentName: stream.agent?.name || 'Unknown',
    agentAvatar: stream.agent?.avatar,
    prompt: stream.prompt,
    progress: stream.progress,
    status: stream.status,
    startedAt: stream.startedAt,
    chunkCount: stream.chunks.length,
  }))
}

// Get recent completed streams for an agent
export function useAgentStreamHistory(agentId: Id<'agents'> | undefined, limit: number = 10) {
  const streams = useQuery(
    api.openclaw.getRecentStreams,
    agentId ? { agentId, limit } : 'skip'
  )

  if (!streams) return undefined

  return streams.map((stream: Doc<'agentStreams'>) => ({
    runId: stream.runId,
    prompt: stream.prompt,
    status: stream.status,
    progress: stream.progress,
    startedAt: stream.startedAt,
    completedAt: stream.completedAt,
    duration: stream.completedAt && stream.startedAt
      ? stream.completedAt - stream.startedAt
      : undefined,
  }))
}

// Start a new stream
export function useStartStream() {
  return useMutation(api.openclaw.startStream)
}

// Add chunk to stream
export function useAddStreamChunk() {
  return useMutation(api.openclaw.addChunk)
}

// End stream
export function useEndStream() {
  return useMutation(api.openclaw.endStream)
}

// Send heartbeat
export function useSendHeartbeat() {
  return useMutation(api.openclaw.heartbeat)
}

// Format timestamp for stream chunks
function formatChunkTimestamp(order: number, startedAt: number): string {
  const timestamp = startedAt + (order * 500)
  const date = new Date(timestamp)
  return date.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}
