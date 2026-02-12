/**
 * Simplified Server Configuration
 * 
 * Only SOME servers have channels (Channels, Voice).
 * Others are full-page views without sidebar complexity.
 */

import {
  LayoutDashboard,
  MessageSquare,
  Bot,
  Radio,
  Settings,
  Hash,
  Volume2,
  Gamepad2,
  Activity,
  Mail,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type ServerId =
  | 'mission'
  | 'channels'
  | 'agents'
  | 'voice'
  | 'settings'
  | 'arcade'
  | 'status'
  | 'dm'

export interface Channel {
  id: string
  name: string
  icon: LucideIcon
  unreadCount?: number
}

export interface ChannelCategory {
  name: string
  channels: Channel[]
}

export interface Server {
  id: ServerId
  name: string
  icon: LucideIcon
  color: string
  description: string
  hasChannels: boolean // NEW: Does this server show a channel sidebar?
  categories: ChannelCategory[]
}

// SIMPLIFIED: Only 5 main servers
export const servers: Server[] = [
  {
    id: 'mission',
    name: 'Mission Control',
    icon: LayoutDashboard,
    color: '#5865F2',
    description: 'Dashboard & overview',
    hasChannels: false, // Full page view
    categories: [],
  },
  {
    id: 'channels',
    name: 'Channels',
    icon: MessageSquare,
    color: '#3BA55C',
    description: 'Team chat & discussions',
    hasChannels: true, // Shows channel sidebar
    categories: [
      {
        name: 'TEXT CHANNELS',
        channels: [
          { id: 'general', name: 'general', icon: Hash },
          { id: 'agent-chat', name: 'agent-chat', icon: Hash, unreadCount: 3 },
          { id: 'random', name: 'random', icon: Hash },
        ],
      },
      {
        name: 'VOICE CHANNELS',
        channels: [
          { id: 'general-voice', name: 'General', icon: Volume2 },
          { id: 'team-voice', name: 'Team Room', icon: Volume2 },
        ],
      },
    ],
  },
  {
    id: 'agents',
    name: 'Agents',
    icon: Bot,
    color: '#FAA61A',
    description: 'Agent management',
    hasChannels: false, // Full page view
    categories: [],
  },
  {
    id: 'voice',
    name: 'Voice',
    icon: Radio,
    color: '#EB459E',
    description: 'Voice rooms & meetings',
    hasChannels: false, // Full page view - no sidebar
    categories: [],
  },
  {
    id: 'settings',
    name: 'Settings',
    icon: Settings,
    color: '#949BA4',
    description: 'System settings',
    hasChannels: false, // Full page view
    categories: [],
  },
  {
    id: 'arcade',
    name: 'Arcade',
    icon: Gamepad2,
    color: '#00f0f0',
    description: 'Retro games',
    hasChannels: false, // Full page view
    categories: [],
  },
  {
    id: 'status',
    name: 'System Status',
    icon: Activity,
    color: '#5865F2',
    description: '5D Architecture Health',
    hasChannels: false, // Full page view
    categories: [],
  },
  {
    id: 'dm',
    name: 'Direct Messages',
    icon: Mail,
    color: '#ED4245',
    description: 'Private conversations with agents',
    hasChannels: false, // Full page view
    categories: [],
  },
]

// Helper to get server by ID
export function getServer(id: ServerId): Server | undefined {
  return servers.find(s => s.id === id)
}

// Helper to check if server has channels sidebar
export function hasChannelsSidebar(serverId: ServerId): boolean {
  const server = getServer(serverId)
  return server?.hasChannels ?? false
}

// Helper to get default channel for a server
export function getDefaultChannel(serverId: ServerId): string | null {
  const server = getServer(serverId)
  if (!server?.hasChannels) return null
  return server.categories[0]?.channels[0]?.id || null
}
