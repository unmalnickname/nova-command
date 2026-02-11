import { useQuery, useMutation } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import type { Doc, Id } from '../../../../convex/_generated/dataModel'

export interface ServerItem {
  id: string
  name: string
  icon?: string
  color?: string
  isActive?: boolean
}

// Get servers for the ServerRail
export function useServersForRail(): ServerItem[] | undefined {
  const servers = useQuery(api.servers.list)

  if (!servers) return undefined

  return servers.map((server: Doc<'servers'>) => ({
    id: String(server._id),
    name: server.name,
    icon: server.icon,
    color: server.color,
    isActive: server.isActive,
  }))
}

// Get a single server
export function useServer(id: Id<'servers'> | undefined) {
  return useQuery(
    api.servers.get,
    id ? { id } : 'skip'
  )
}

// Create server mutation
export function useCreateServer() {
  return useMutation(api.servers.create)
}

// Set active server mutation
export function useSetActiveServerMutation() {
  return useMutation(api.servers.setActive)
}

// Join server by invite
export function useJoinServerByInvite() {
  return useMutation(api.servers.joinByInvite)
}

// Note: Generate invite code is not yet implemented in Convex
// export function useGenerateInviteCode() { ... }

// Delete server mutation
export function useDeleteServer() {
  return useMutation(api.servers.remove)
}
