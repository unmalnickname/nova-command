import type { Agent } from '@/components/organisms/TelemetryPanel'
import type { ChannelMember } from '@/components/organisms/ContextPanel'

export interface MentionableAgent {
  id: string
  name: string
  role: string
  avatar?: string
  status: 'online' | 'idle' | 'busy' | 'offline'
}

export const fallbackAgents: Agent[] = [
  { id: 'loading', name: 'Loading...', role: 'Agent', status: 'offline', activity: [0, 0, 0, 0, 0] },
]

export const defaultAgents: MentionableAgent[] = [
  { id: 'nova', name: 'Nova', role: 'Lead Agent', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova', status: 'online' },
  { id: 'friday', name: 'Friday', role: 'Developer', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday', status: 'online' },
  { id: 'shuri', name: 'Shuri', role: 'Product', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=shuri', status: 'idle' },
  { id: 'loki', name: 'Loki', role: 'Content', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=loki', status: 'busy' },
  { id: 'jarvis', name: 'Jarvis', role: 'Operations', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=jarvis', status: 'online' },
  { id: 'research-bot', name: 'Research-Bot', role: 'Analyst', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=research', status: 'online' },
]

export const mockMembers: ChannelMember[] = [
  { id: '1', name: 'Cmdr. Shepard', role: 'Commander', status: 'online', isAgent: false },
  { id: '2', name: 'Nova', role: 'Lead Agent', status: 'online', isAgent: true },
  { id: '3', name: 'Friday', role: 'Developer', status: 'busy', isAgent: true },
  { id: '4', name: 'Shuri', role: 'Product', status: 'idle', isAgent: true },
]
