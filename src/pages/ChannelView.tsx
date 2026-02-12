import { useState, useEffect, useRef } from 'react'
import { cn } from '@/utils/cn'
import {
  Hash, Volume2, MessageCircle, Bot, Crown, X, Loader2
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { Skeleton, AvatarSkeleton } from '@/components/atoms/Skeleton'
import { ChatChannel } from '@/components/organisms/ChatChannel'
import { EmojiPicker } from '@/components/molecules/EmojiPicker'
import { ProfileModal } from '@/components/molecules/ProfileModal'
import { useNavigation } from '@/contexts/NavigationContext'
import { useToast } from '@/contexts/ToastContext'
import {
  useChannelByName,
  useChannelMessages,
  useSendChannelMessage,
  useAddMessageReaction,
  usePinMessageMutation,
  useAgentsAsMembers,
  useCategoriesWithChannels,
} from '@/hooks/useMissionControl'
import { useSendWithAgentResponse } from '@/hooks'
import { useCreateChannel } from '@/hooks/useConvex'
import {
  useEditMessage,
  useDeleteMessage,
  useSendWithReply,
  useSetTyping,
  useClearTyping,
  useTypingIndicators,
} from '@/features/messages/hooks'
import type { Id } from '../../convex/_generated/dataModel'

interface Channel {
  id: string
  name: string
  type: 'text' | 'voice' | 'locked'
  unread?: boolean
  hasAlert?: boolean
  userCount?: number
}

interface Category {
  id: string
  name: string
  channels: Channel[]
}


// Fallback categories when Convex data is loading
const fallbackCategories: Category[] = [
  {
    id: 'general',
    name: 'General',
    channels: [
      { id: 'mission-control', name: 'mission-control', type: 'text' },
    ]
  }
]

interface MemberInfo {
  name: string
  role: string
  avatar: string
  status?: string
  isAgent?: boolean
}

/*
const serverList = [
  { id: 'nova', name: 'Nova Command', initial: 'NC', isPrimary: true },
  { id: 'alpha', name: 'Alpha Server', initial: 'A' },
  { id: 'beta', name: 'Beta Server', initial: 'B' },
  { id: 'dev', name: 'Dev Server', initial: 'D' },
]*/

interface ChannelViewProps {
  selectedChannel?: string
}

export const ChannelView = ({ selectedChannel = 'general' }: ChannelViewProps) => {
  const { navigate } = useNavigation()
  // Map selectedChannel to internal channel name
  const channelNameMap: Record<string, string> = { general: 'mission-control', 'agent-chat': 'agent-updates', random: 'random' }
  const [activeChannel, setActiveChannel] = useState(channelNameMap[selectedChannel] || 'mission-control')
  // State for modals (still needed for UI interactions)
  const [showAddServerModal, setShowAddServerModal] = useState(false)
  const [showCreateChannelModal, setShowCreateChannelModal] = useState(false)
  const [newChannelName, setNewChannelName] = useState('')
  const [newChannelType, setNewChannelType] = useState<'text' | 'voice'>('text')
  const [selectedMember, setSelectedMember] = useState<MemberInfo | null>(null)
  const [showMemberModal, setShowMemberModal] = useState(false)

  // Processing feedback state
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingAgentName, setProcessingAgentName] = useState<string | null>(null)

  // Convex data
  const convexCategories = useCategoriesWithChannels()
  const createChannel = useCreateChannel()
  const channel = useChannelByName(activeChannel)
  const { success: showSuccess, error: showError } = useToast()

  // Use Convex categories if available, otherwise use fallback
  const displayCategories = convexCategories || fallbackCategories
  const channelId = channel?._id as Id<"channels"> | undefined
  const messages = useChannelMessages(channelId)
  const sendMessage = useSendChannelMessage()
  const sendWithAgentResponse = useSendWithAgentResponse()
  const addReaction = useAddMessageReaction()
  const pinMessage = usePinMessageMutation()
  const members = useAgentsAsMembers()

  /*
  const toggleCategory = (id: string) => {
    setCollapsedCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }
  */

  // Get current channel with fallback
  const currentChannel = displayCategories
    .flatMap((c: Category) => c.channels)
    .find((ch: Channel) => ch.id === activeChannel || ch.name === activeChannel) || fallbackCategories[0].channels[0]

  const handleReact = async (messageId: string, emoji: string) => {
    try {
      await addReaction({
        messageId: messageId as Id<"messages">,
        emoji,
        userId: 'user-shepard',
      })
    } catch (error) {
      console.error('Failed to add reaction:', error)
      showError(
        'Failed to Add Reaction',
        error instanceof Error ? error.message : 'Please try again.'
      )
    }
  }

  const handlePin = async (messageId: string) => {
    try {
      await pinMessage({
        messageId: messageId as Id<"messages">,
        pinnedBy: 'Luis',
      })
      showSuccess('Message Pinned', 'The message has been pinned successfully.')
    } catch (error) {
      console.error('Failed to pin message:', error)
      showError(
        'Failed to Pin Message',
        error instanceof Error ? error.message : 'Please try again.'
      )
    }
  }

  // Handle server switch
  /*
  const handleServerClick = (serverId: string) => {
    setActiveServer(serverId)
    // Could load different channels for different servers
    // For now, just show feedback
  }
  */

  // Handle member click
  const handleMemberClick = (member: MemberInfo) => {
    setSelectedMember(member)
    setShowMemberModal(true)
  }

  // Sync active channel with URL on mount only
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const channelParam = params.get('channel')
    if (channelParam && channelParam !== activeChannel) {
      // Use requestAnimationFrame to avoid synchronous setState during render
      requestAnimationFrame(() => {
        setActiveChannel(channelParam)
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Update URL when channel changes
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    params.set('channel', activeChannel)
    window.history.replaceState({}, '', `${window.location.pathname}?${params}`)
  }, [activeChannel])

  // Handle channel creation with error handling
  const handleCreateChannel = async () => {
    if (!newChannelName.trim()) return

    try {
      await createChannel({
        name: newChannelName.toLowerCase().replace(/\s+/g, '-'),
        type: newChannelType,
      })
      setShowCreateChannelModal(false)
      setNewChannelName('')
      showSuccess(
        'Channel Created',
        `#${newChannelName.toLowerCase().replace(/\s+/g, '-')} has been created successfully.`
      )
    } catch (error) {
      console.error('Failed to create channel:', error)
      showError(
        'Failed to Create Channel',
        error instanceof Error ? error.message : 'An unexpected error occurred.'
      )
    }
  }

  // Handle send message with error handling
  // Detects @mentions and triggers agent responses automatically
  const handleSendMessage = async (content: string) => {
    if (!channelId) {
      showError('Cannot Send Message', 'Channel not found. Please try again.')
      return
    }
    try {
      // Check if message contains @mentions
      const mentionMatch = content.match(/@(\w+)/)
      const hasMentions = mentionMatch !== null

      if (hasMentions) {
        // Extract agent name from mention for processing feedback
        const agentName = mentionMatch[1]
        setProcessingAgentName(agentName)
        setIsProcessing(true)

        // Use the agent-response action for @mentions
        await sendWithAgentResponse({
          channelId,
          authorName: 'Luis',
          content,
        })

        // Clear processing state after response
        setIsProcessing(false)
        setProcessingAgentName(null)
      } else {
        // Regular message send
        await sendMessage({
          channelId,
          authorName: 'Luis',
          authorAvatar: 'https://api.dicebear.com/9.x/personas/svg?seed=luis-commander&backgroundColor=b6e3f4',
          authorRole: 'Commander',
          authorColor: '#5865F2',
          isAgent: false,
          content,
        })
      }
    } catch (error) {
      console.error('Failed to send message:', error)
      setIsProcessing(false)
      setProcessingAgentName(null)
      showError(
        'Failed to Send Message',
        error instanceof Error ? error.message : 'Please try again.'
      )
    }
  }

  return (
    <div className="h-screen flex bg-nova-bg overflow-hidden">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        <ChatChannel
          channelName={currentChannel?.name || 'mission-control'}
          channelDescription="Primary command interface for fleet operations"
          memberCount={members?.data?.length || 12}
          pinnedCount={3}
          messages={messages?.data?.map((m) => ({
            id: m.id,
            author: {
              id: m.author.id || 'unknown',
              name: m.author.name,
              avatar: m.author.avatar || 'https://api.dicebear.com/9.x/personas/svg?seed=default',
              isAgent: m.author.isAgent,
              status: m.author.status as 'online' | 'offline' | 'busy' | 'idle' | undefined,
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
          typingAgents={isProcessing && processingAgentName ? [processingAgentName] : []}
          isProcessing={isProcessing}
        />
      </div>

      {/* Members Sidebar (optional) */}
      <div className="w-80 bg-nova-secondary border-l border-border-subtle hidden xl:flex flex-col shrink-0">
        {(() => {
          // Loading state
          if (members.isLoading) {
            return (
              <div className="p-4 space-y-3">
                <Skeleton width="6rem" height="1rem" />
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center gap-3">
                    <AvatarSkeleton size="sm" />
                    <div className="flex-1 space-y-1">
                      <Skeleton width="6rem" height="0.75rem" />
                      <Skeleton width="4rem" height="0.5rem" />
                    </div>
                  </div>
                ))}
              </div>
            )
          }
          
          // Handle empty or undefined data
          const memberData = members.data || []
          const onlineMembers = memberData.filter(m => m.status === 'online' || m.status === 'idle')
          const offlineMembers = memberData.filter(m => m.status === 'offline')
          // Add commander as a static online member
          const allOnline = [
            { name: 'Luis', role: 'Admin', avatar: 'https://api.dicebear.com/9.x/personas/svg?seed=luis-commander&backgroundColor=b6e3f4', status: 'online' as const, isAgent: false },
            ...onlineMembers
          ]
          return (
            <>
              <div className="p-4">
                <h3 className="text-xs font-bold uppercase tracking-wide text-text-muted mb-3">
                  Online — {allOnline.length}
                </h3>
                {allOnline.map(member => (
                  <div
                    key={member.name}
                    onClick={() => handleMemberClick({
                      ...member,
                      role: member.role || 'Agent',
                      avatar: member.avatar || `https://api.dicebear.com/9.x/personas/svg?seed=${member.name.toLowerCase()}`
                    })}
                    className="flex items-center gap-3 py-2 px-2 rounded hover:bg-nova-input cursor-pointer group"
                  >
                    <div className="relative">
                      <Avatar
                        src={member.avatar || `https://api.dicebear.com/9.x/personas/svg?seed=${member.name.toLowerCase()}`}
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

              {offlineMembers.length > 0 && (
                <div className="p-4 border-t border-border-subtle">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-text-muted mb-3">
                    Offline — {offlineMembers.length}
                  </h3>
                  {offlineMembers.map(member => (
                    <div
                      key={member.name}
                      onClick={() => handleMemberClick({
                        ...member,
                        role: member.role || 'Agent',
                        avatar: member.avatar || `https://api.dicebear.com/9.x/personas/svg?seed=${member.name.toLowerCase()}`
                      })}
                      className="flex items-center gap-3 py-2 px-2 rounded hover:bg-nova-input cursor-pointer group opacity-50"
                    >
                      <Avatar
                        src={member.avatar || `https://api.dicebear.com/9.x/personas/svg?seed=${member.name.toLowerCase()}`}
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
              )}
            </>
          )
        })()}
      </div>

      {/* Add Server Modal */}
      {showAddServerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddServerModal(false)} />
          <div className="relative w-full max-w-md bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Add a Server</h3>
            <p className="text-text-muted text-sm mb-6">Create your own server or join an existing one to start collaborating with AI agents.</p>
            <div className="space-y-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowAddServerModal(false)
                  navigate('agents')
                }}
                className="w-full h-auto p-4 justify-start text-left"
              >
                <div>
                  <p className="text-white font-medium">Create My Own</p>
                  <p className="text-text-muted text-xs mt-1">Start a new server with your own agents</p>
                </div>
              </Button>
              <Button
                variant="secondary"
                onClick={() => setShowAddServerModal(false)}
                className="w-full h-auto p-4 justify-start text-left"
              >
                <div>
                  <p className="text-white font-medium">Join a Server</p>
                  <p className="text-text-muted text-xs mt-1">Enter an invite code to join</p>
                </div>
              </Button>
            </div>
            <Button
              variant="ghost"
              onClick={() => setShowAddServerModal(false)}
              className="w-full mt-4"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Create Channel Modal */}
      {showCreateChannelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowCreateChannelModal(false)} />
          <div className="relative w-full max-w-md bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Create Channel</h3>

            {/* Channel Type */}
            <div className="mb-4">
              <label className="text-xs font-bold uppercase text-text-muted mb-2 block">Channel Type</label>
              <div className="flex gap-2">
                <Button
                  variant={newChannelType === 'text' ? 'primary' : 'secondary'}
                  onClick={() => setNewChannelType('text')}
                  className="flex-1 h-auto py-3"
                >
                  <Hash className="h-5 w-5" />
                  <span className="font-medium">Text</span>
                </Button>
                <Button
                  variant={newChannelType === 'voice' ? 'primary' : 'secondary'}
                  onClick={() => setNewChannelType('voice')}
                  className="flex-1 h-auto py-3"
                >
                  <Volume2 className="h-5 w-5" />
                  <span className="font-medium">Voice</span>
                </Button>
              </div>
            </div>

            {/* Channel Name */}
            <div className="mb-6">
              <label className="text-xs font-bold uppercase text-text-muted mb-2 block">Channel Name</label>
              <Input
                type="text"
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="new-channel"
                startIcon={newChannelType === 'text' ? <Hash className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                autoFocus
              />
              <p className="text-xs text-text-muted mt-2">
                Channel names can't contain spaces. Use hyphens instead.
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setShowCreateChannelModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateChannel}
                disabled={!newChannelName.trim()}
                className="flex-1"
              >
                Create Channel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Member Profile Modal */}
      {showMemberModal && selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowMemberModal(false)} />
          <div className="relative w-full max-w-sm bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl overflow-hidden">
            {/* Header Banner */}
            <div className={cn(
              'h-24 relative',
              selectedMember.isAgent ? 'bg-gradient-to-br from-accent-primary to-accent-cyan' : 'bg-gradient-to-br from-accent-success to-accent-primary'
            )}>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowMemberModal(false)}
                className="absolute top-2 right-2 bg-black/20 hover:bg-black/40 rounded-full"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Profile Info */}
            <div className="px-6 pb-6">
              <div className="relative -mt-12 mb-4">
                <div className="size-20 rounded-full border-4 border-nova-secondary overflow-hidden bg-nova-bg">
                  <img
                    src={`https://api.dicebear.com/7.x/${selectedMember.isAgent ? 'bottts' : 'avataaars'}/svg?seed=${selectedMember.name.toLowerCase().replace(/\s+/g, '-')}`}
                    alt={selectedMember.name}
                    className="w-full h-full"
                  />
                </div>
                <div className={cn(
                  'absolute bottom-1 right-1 size-5 rounded-full border-4 border-nova-secondary',
                  selectedMember.status === 'online' && 'bg-accent-success',
                  selectedMember.status === 'idle' && 'bg-accent-warning',
                  selectedMember.status === 'offline' && 'bg-text-muted'
                )} />
              </div>

              <div className="mb-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  {selectedMember.name}
                  {selectedMember.isAgent && <Bot className="h-5 w-5 text-accent-primary" />}
                </h3>
                <p className="text-text-muted text-sm">{selectedMember.role}</p>
              </div>

              {/* Divider */}
              <div className="h-px bg-border-subtle mb-4" />

              {/* About Section */}
              <div className="bg-nova-bg rounded-lg p-3 mb-4">
                <h4 className="text-xs font-bold uppercase text-text-muted mb-2">About</h4>
                <p className="text-sm text-text-primary">
                  {selectedMember.isAgent
                    ? `${selectedMember.name} is an AI agent specialized in autonomous task execution and fleet operations.`
                    : `${selectedMember.name} is a member of Nova Command with full access to fleet operations.`
                  }
                </p>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowMemberModal(false)
                    // Could open DM here
                  }}
                  className="w-full h-auto py-3 justify-start border-accent-primary/20 text-accent-primary hover:bg-accent-primary/10"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span className="font-medium">Send Message</span>
                </Button>

                {selectedMember.isAgent && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setShowMemberModal(false)
                      navigate('agents')
                    }}
                    className="w-full h-auto py-3 justify-start"
                  >
                    <Crown className="h-5 w-5 text-accent-primary" />
                    <span className="font-medium">View in Agent Codex</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
