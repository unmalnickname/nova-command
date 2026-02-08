import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  Hash, Volume2, Lock, ChevronDown, Settings, Headphones,
  Mic, Plus, Compass
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { ChatChannel } from '@/components/organisms/ChatChannel'
import {
  useChannelByName,
  useChannelMessages,
  useSendChannelMessage,
  useAddMessageReaction,
  usePinMessageMutation,
  useAgentsAsMembers,
} from '@/hooks/useMissionControl'
import type { Id } from '../../convex/_generated/dataModel'

interface Channel {
  id: string
  name: string
  type: 'text' | 'voice' | 'locked'
  unread?: boolean
  mentions?: number
}

interface Category {
  id: string
  name: string
  channels: Channel[]
  collapsed?: boolean
}

const categories: Category[] = [
  {
    id: 'info',
    name: 'Information',
    channels: [
      { id: 'announcements', name: 'announcements', type: 'locked' },
      { id: 'rules', name: 'rules', type: 'locked' },
    ]
  },
  {
    id: 'general',
    name: 'General',
    channels: [
      { id: 'general', name: 'general', type: 'text', unread: true },
      { id: 'mission-control', name: 'mission-control', type: 'text', mentions: 3 },
      { id: 'random', name: 'random', type: 'text' },
    ]
  },
  {
    id: 'agents',
    name: 'Agent Channels',
    channels: [
      { id: 'friday-log', name: 'friday-log', type: 'text', unread: true },
      { id: 'nova-log', name: 'nova-log', type: 'text' },
      { id: 'shuri-log', name: 'shuri-log', type: 'text' },
    ]
  },
  {
    id: 'dev',
    name: 'Development',
    channels: [
      { id: 'dev-tasks', name: 'dev-tasks', type: 'text', mentions: 1 },
      { id: 'code-review', name: 'code-review', type: 'text' },
      { id: 'deployments', name: 'deployments', type: 'text' },
    ]
  },
  {
    id: 'voice',
    name: 'Voice Channels',
    channels: [
      { id: 'general-voice', name: 'General', type: 'voice' },
      { id: 'war-room', name: 'War Room', type: 'voice' },
      { id: 'standup', name: 'Daily Standup', type: 'voice' },
    ]
  }
]

const ChannelIcon = ({ type }: { type: Channel['type'] }) => {
  switch (type) {
    case 'voice':
      return <Volume2 className="h-4 w-4" />
    case 'locked':
      return <Lock className="h-4 w-4" />
    default:
      return <Hash className="h-4 w-4" />
  }
}

export const ChannelView = () => {
  const [activeChannel, setActiveChannel] = useState('mission-control')
  const [collapsedCategories, setCollapsedCategories] = useState<string[]>([])

  // Convex data
  const channel = useChannelByName(activeChannel)
  const channelId = channel?._id as Id<"channels"> | undefined
  const messages = useChannelMessages(channelId)
  const sendMessage = useSendChannelMessage()
  const addReaction = useAddMessageReaction()
  const pinMessage = usePinMessageMutation()
  const members = useAgentsAsMembers()

  const toggleCategory = (id: string) => {
    setCollapsedCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  const currentChannel = categories
    .flatMap(c => c.channels)
    .find(ch => ch.id === activeChannel)

  const handleSendMessage = async (content: string) => {
    if (channelId) {
      await sendMessage({
        channelId,
        authorName: 'Cmdr. Shepard',
        authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard',
        authorRole: 'Commander',
        authorColor: '#5865F2',
        isAgent: false,
        content,
      })
    }
  }

  const handleReact = async (messageId: string, emoji: string) => {
    await addReaction({
      messageId: messageId as Id<"messages">,
      emoji,
      userId: 'user-shepard',
    })
  }

  const handlePin = async (messageId: string) => {
    await pinMessage({
      messageId: messageId as Id<"messages">,
      pinnedBy: 'Cmdr. Shepard',
    })
  }

  return (
    <div className="h-screen flex bg-nova-bg overflow-hidden">
      {/* Server Rail */}
      <div className="w-[72px] bg-[#0a0b0d] flex flex-col items-center py-3 gap-2 shrink-0">
        <div className="size-12 rounded-2xl bg-accent-primary flex items-center justify-center text-white font-bold text-lg hover:rounded-xl transition-all cursor-pointer">
          NC
        </div>
        <div className="w-8 h-0.5 bg-border-subtle rounded-full my-1" />
        {['Alpha', 'Beta', 'Dev'].map((server, i) => (
          <div
            key={server}
            className={cn(
              'size-12 rounded-3xl bg-nova-input flex items-center justify-center text-text-muted hover:rounded-xl hover:bg-accent-primary hover:text-white transition-all cursor-pointer',
              i === 0 && 'bg-nova-secondary'
            )}
          >
            {server[0]}
          </div>
        ))}
        <div className="w-8 h-0.5 bg-border-subtle rounded-full my-1" />
        <div className="size-12 rounded-3xl bg-nova-input flex items-center justify-center text-accent-success hover:rounded-xl hover:bg-accent-success hover:text-white transition-all cursor-pointer">
          <Plus className="h-5 w-5" />
        </div>
        <div className="size-12 rounded-3xl bg-nova-input flex items-center justify-center text-text-muted hover:rounded-xl hover:bg-accent-primary hover:text-white transition-all cursor-pointer">
          <Compass className="h-5 w-5" />
        </div>
      </div>

      {/* Channel Sidebar */}
      <div className="w-72 bg-nova-secondary flex flex-col shrink-0">
        {/* Server Header */}
        <div className="h-14 border-b border-border-subtle flex items-center justify-between px-4 hover:bg-nova-input cursor-pointer">
          <h2 className="font-bold text-white text-sm">Nova Command</h2>
          <ChevronDown className="h-4 w-4 text-text-muted" />
        </div>

        {/* Channels */}
        <div className="flex-1 overflow-y-auto py-4">
          {categories.map(category => (
            <div key={category.id} className="mb-4">
              <button
                onClick={() => toggleCategory(category.id)}
                className="flex items-center gap-1 px-2 mb-1 w-full group"
              >
                <ChevronDown className={cn(
                  'h-3 w-3 text-text-muted transition-transform',
                  collapsedCategories.includes(category.id) && '-rotate-90'
                )} />
                <span className="text-[11px] font-bold uppercase tracking-wide text-text-muted group-hover:text-white">
                  {category.name}
                </span>
              </button>

              {!collapsedCategories.includes(category.id) && (
                <div className="space-y-0.5 px-2">
                  {category.channels.map(channel => (
                    <button
                      key={channel.id}
                      onClick={() => channel.type !== 'voice' && setActiveChannel(channel.id)}
                      className={cn(
                        'w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors group',
                        activeChannel === channel.id
                          ? 'bg-white/10 text-white'
                          : 'text-text-muted hover:bg-white/5 hover:text-white'
                      )}
                    >
                      <ChannelIcon type={channel.type} />
                      <span className={cn(
                        'flex-1 text-left truncate',
                        channel.unread && 'font-semibold text-white'
                      )}>
                        {channel.name}
                      </span>
                      {channel.mentions && (
                        <span className="size-5 rounded-full bg-accent-danger text-white text-xs flex items-center justify-center font-bold">
                          {channel.mentions}
                        </span>
                      )}
                      {channel.unread && !channel.mentions && (
                        <span className="size-2 rounded-full bg-white" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* User Panel */}
        <div className="h-14 bg-[#0d0e12] border-t border-border-subtle flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=shepard" alt="User" size="sm" />
              <div className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-accent-success border-2 border-[#0d0e12]" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-white">Cmdr. Shepard</span>
              <span className="text-[10px] text-text-muted">Online</span>
            </div>
          </div>
          <div className="flex items-center gap-0.5">
            <button className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors">
              <Mic className="h-4 w-4" />
            </button>
            <button className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors">
              <Headphones className="h-4 w-4" />
            </button>
            <button className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded transition-colors">
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        <ChatChannel
          channelName={currentChannel?.name || 'mission-control'}
          channelDescription="Primary command interface for fleet operations"
          memberCount={members?.length || 12}
          pinnedCount={3}
          messages={messages?.map(m => ({
            id: m.id,
            author: {
              id: m.author.id || 'unknown',
              name: m.author.name,
              avatar: m.author.avatar,
              isAgent: m.author.isAgent,
              status: m.author.status,
              color: m.author.color,
            },
            content: m.content,
            timestamp: m.timestamp,
            embeds: m.embeds,
            reactions: m.reactions,
            isPinned: m.isPinned,
          }))}
          onSendMessage={handleSendMessage}
          onReact={handleReact}
          onPin={handlePin}
        />
      </div>

      {/* Members Sidebar (optional) */}
      <div className="w-80 bg-nova-secondary border-l border-border-subtle hidden xl:flex flex-col shrink-0">
        <div className="p-4">
          <h3 className="text-xs font-bold uppercase tracking-wide text-text-muted mb-3">
            Online — 4
          </h3>
          {[
            { name: 'Cmdr. Shepard', role: 'Admin', avatar: 'shepard', status: 'online' },
            { name: 'Friday', role: 'AI Agent', avatar: 'friday', status: 'online', isAgent: true },
            { name: 'Nova', role: 'AI Agent', avatar: 'nova', status: 'online', isAgent: true },
            { name: 'Jarvis', role: 'AI Agent', avatar: 'jarvis', status: 'idle', isAgent: true },
          ].map(member => (
            <div key={member.name} className="flex items-center gap-3 py-2 px-2 rounded hover:bg-nova-input cursor-pointer group">
              <div className="relative">
                <Avatar
                  src={`https://api.dicebear.com/7.x/${member.isAgent ? 'bottts' : 'avataaars'}/svg?seed=${member.avatar}`}
                  alt={member.name}
                  size="sm"
                />
                <div className={cn(
                  'absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-nova-secondary',
                  member.status === 'online' && 'bg-accent-success',
                  member.status === 'idle' && 'bg-accent-warning'
                )} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn(
                  'text-sm font-medium truncate',
                  member.isAgent ? 'text-accent-cyan' : 'text-white'
                )}>{member.name}</p>
                <p className="text-[10px] text-text-muted truncate">{member.role}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-border-subtle">
          <h3 className="text-xs font-bold uppercase tracking-wide text-text-muted mb-3">
            Offline — 2
          </h3>
          {[
            { name: 'Shuri', role: 'AI Agent', avatar: 'shuri', isAgent: true },
            { name: 'Analyst', role: 'Member', avatar: 'analyst' },
          ].map(member => (
            <div key={member.name} className="flex items-center gap-3 py-2 px-2 rounded hover:bg-nova-input cursor-pointer group opacity-50">
              <Avatar
                src={`https://api.dicebear.com/7.x/${member.isAgent ? 'bottts' : 'avataaars'}/svg?seed=${member.avatar}`}
                alt={member.name}
                size="sm"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-muted truncate">{member.name}</p>
                <p className="text-[10px] text-text-muted truncate">{member.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
