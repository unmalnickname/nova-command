import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  Radio, Hash, Lock, Mic, MicOff, PhoneOff, Settings, Users,
  Volume2, VolumeX, ScreenShare, MessageSquare, MoreVertical,
  MessageCircle, Ban, Crown, X
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { useNavigation } from '@/contexts/NavigationContext'
import { useToast } from '@/contexts/ToastContext'

interface Participant {
  id: string
  name: string
  avatar?: string
  role: 'human' | 'agent'
  isSpeaking?: boolean
  isMuted?: boolean
  isDeafened?: boolean
}

interface VoiceChannel {
  id: string
  name: string
  type: 'voice' | 'text' | 'locked'
  isActive?: boolean
  participants?: Participant[]
}

const mockChannels: VoiceChannel[] = [
  {
    id: '1',
    name: 'General Command',
    type: 'voice',
    isActive: true,
    participants: [
      { id: 'p1', name: 'Admin', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', role: 'human', isSpeaking: true },
      { id: 'p2', name: 'Research-Bot', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=research', role: 'agent' },
      { id: 'p3', name: 'Analyst', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=analyst', role: 'human', isMuted: true },
    ],
  },
  { id: '2', name: 'Dev-Ops Alpha', type: 'text' },
  { id: '3', name: 'Latent Space', type: 'text' },
  { id: '4', name: 'Tactical Ops', type: 'locked' },
]

const mockParticipants: Participant[] = [
  { id: 'p1', name: 'Admin', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', role: 'human', isSpeaking: true },
  { id: 'p2', name: 'Research-Bot', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=research', role: 'agent', isSpeaking: false },
  { id: 'p3', name: 'Coder-X', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=coder', role: 'agent' },
  { id: 'p4', name: 'Analyst', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=analyst', role: 'human', isMuted: true },
]

const waveHeights = [65, 42, 88, 35, 73]

const WaveAnimation = () => (
  <div className="flex items-center gap-0.5 h-5">
    {waveHeights.map((height, i) => (
      <div
        key={i}
        className="w-0.5 bg-accent-cyan rounded-full animate-pulse"
        style={{
          height: `${height}%`,
          animationDelay: `${i * 0.1}s`,
        }}
      />
    ))}
  </div>
)

export const VoiceRoom = () => {
  const { navigate } = useNavigation()
  const toast = useToast()
  const [isMuted, setIsMuted] = useState(false)
  const [isDeafened, setIsDeafened] = useState(false)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [activeChannelId, setActiveChannelId] = useState('1')
  const [isConnected, setIsConnected] = useState(true)
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null)
  const [showParticipantMenu, setShowParticipantMenu] = useState(false)

  // Use mock data for voice channels (Convex voice API not yet implemented)
  const channels = mockChannels
  const activeChannel = channels.find((c: VoiceChannel) => c.id === activeChannelId)

  // Use mock participants (Convex voice API not yet implemented)
  const participants: Participant[] = activeChannel?.participants || mockParticipants

  // Handle participant click - show actions menu
  const handleParticipantClick = (participant: Participant) => {
    try {
      setSelectedParticipant(participant)
      setShowParticipantMenu(true)
    } catch (error) {
      toast.error('Failed to open participant menu', error instanceof Error ? error.message : 'Please try again')
    }
  }

  // Participant actions
  const handleMuteParticipant = (participant: Participant) => {
    try {
      toast.info(
        `${participant.isMuted ? 'Unmuted' : 'Muted'} ${participant.name}`,
        'Voice channel permissions updated'
      )
      // In a real app, this would call a Convex mutation
      setShowParticipantMenu(false)
    } catch (error) {
      toast.error('Failed to update mute status', error instanceof Error ? error.message : 'Please try again')
    }
  }

  const handleMessageParticipant = (participant: Participant) => {
    try {
      toast.info('Opening conversation', `Starting DM with ${participant.name}`)
      navigate('channels')
      setShowParticipantMenu(false)
    } catch (error) {
      toast.error('Failed to open conversation', error instanceof Error ? error.message : 'Please try again')
    }
  }

  const handleViewProfile = (participant: Participant) => {
    try {
      if (participant.role === 'agent') {
        navigate('agents')
        toast.info('Viewing agent profile', `Opened ${participant.name} in Agent Codex`)
      } else {
        toast.info('Viewing profile', `Viewing ${participant.name}'s profile`)
      }
      setShowParticipantMenu(false)
    } catch (error) {
      toast.error('Failed to view profile', error instanceof Error ? error.message : 'Please try again')
    }
  }

  const handleHangUp = () => {
    try {
      setIsConnected(false)
      toast.info('Disconnecting from voice channel', 'Returning to mission control...')
      // Navigate back to mission control after disconnect
      setTimeout(() => {
        navigate('mission')
      }, 500)
    } catch (error) {
      toast.error('Failed to disconnect', error instanceof Error ? error.message : 'Please try again')
    }
  }

  const handleChannelClick = (channelId: string) => {
    try {
      const channel = mockChannels.find(c => c.id === channelId)
      if (channel?.type === 'voice') {
        setActiveChannelId(channelId)
        toast.success('Channel switched', `Connected to ${channel.name}`)
      } else if (channel?.type === 'locked') {
        toast.warning('Channel locked', 'You do not have permission to join this channel')
      }
    } catch (error) {
      toast.error('Failed to switch channel', error instanceof Error ? error.message : 'Please try again')
    }
  }

  return (
    <div className="h-screen flex bg-nova-bg overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="hidden md:flex flex-col w-72 bg-nova-secondary border-r border-border-subtle h-full flex-shrink-0">
        <div className="p-6 flex flex-col gap-6 h-full">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-accent-primary/20 flex items-center justify-center ring-2 ring-accent-primary/50">
              <Radio className="h-5 w-5 text-accent-primary" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-white text-base font-bold">Nova Command</h1>
              <p className="text-text-muted text-xs">v2.4.0 <span className="text-accent-success">● Online</span></p>
            </div>
          </div>

          {/* Channels List */}
          <div className="flex flex-col gap-1 flex-1 overflow-y-auto pr-2">
            <div className="text-text-muted text-xs font-bold uppercase tracking-wider mb-2 px-2">Voice Channels</div>

            {mockChannels.map((channel) => (
              <div
                key={channel.id}
                onClick={() => handleChannelClick(channel.id)}
                className={cn(
                  'group flex flex-col gap-1 p-2 rounded-lg cursor-pointer transition-colors',
                  channel.id === activeChannelId
                    ? 'bg-nova-input border border-accent-primary/30 shadow-[0_0_10px_rgba(88,101,242,0.3)]'
                    : 'hover:bg-nova-secondary'
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {channel.type === 'voice' && <Radio className={cn('h-5 w-5', channel.id === activeChannelId ? 'text-accent-primary' : 'text-text-muted')} />}
                    {channel.type === 'text' && <Hash className="h-5 w-5 text-text-muted group-hover:text-white" />}
                    {channel.type === 'locked' && <Lock className="h-5 w-5 text-text-muted group-hover:text-white" />}
                    <span className={cn('text-sm font-medium', channel.id === activeChannelId ? 'text-white font-bold' : 'text-text-muted group-hover:text-white')}>
                      {channel.name}
                    </span>
                  </div>
                  {channel.id === activeChannelId && <span className="size-2 rounded-full bg-accent-success" />}
                </div>

                {/* Nested Participants Preview */}
                {channel.participants && channel.participants.length > 0 && (
                  <div className="pl-8 flex -space-x-2 overflow-hidden py-1">
                    {channel.participants.slice(0, 3).map((p) => (
                      <Avatar key={p.id} src={p.avatar} alt={p.name} size="xs" className="ring-2 ring-nova-input" />
                    ))}
                    {channel.participants.length > 3 && (
                      <div className="size-6 rounded-full bg-nova-input flex items-center justify-center text-[10px] text-text-muted ring-2 ring-nova-input">
                        +{channel.participants.length - 3}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* User Status */}
          <div className="bg-nova-secondary p-3 rounded-xl border border-border-subtle flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" alt="Admin" size="sm" />
                <div className="absolute bottom-0 right-0 size-2.5 bg-accent-success rounded-full border-2 border-nova-secondary" />
              </div>
              <div className="flex flex-col">
                <p className="text-white text-sm font-bold">Admin</p>
                <p className="text-text-muted text-[10px]">#8842</p>
              </div>
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setIsMuted(!isMuted)}
                title={isMuted ? "Unmute" : "Mute"}
                className={isMuted ? "text-accent-danger" : "text-white"}
              >
                {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => navigate('settings')}
                title="Settings"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full relative bg-gradient-to-br from-nova-bg to-[#0d0f14]">
        {/* Header Info Bar */}
        <header className="h-14 border-b border-border-subtle flex items-center justify-between px-6 bg-nova-bg/90 backdrop-blur-sm z-10">
          <div className="flex items-center gap-4">
            <Radio className="h-6 w-6 text-accent-primary" />
            <div>
              <h2 className="text-white font-bold text-lg tracking-tight">{activeChannel?.name || 'General Command'}</h2>
              <div className="flex items-center gap-2 text-xs text-text-muted">
                <span className="flex items-center gap-1">
                  <span className={cn('size-1.5 rounded-full', isConnected ? 'bg-accent-success' : 'bg-accent-danger')} />
                  {isConnected ? 'Live' : 'Disconnected'}
                </span>
                <span>•</span>
                <span>Latency: 24ms</span>
                <span>•</span>
                <span>Uptime: 04:22:10</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => navigate('agents')}
              title="View Participants"
            >
              <Users className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => navigate('channels')}
              title="Text Chat"
            >
              <MessageSquare className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => navigate('settings')}
              title="More Options"
            >
              <MoreVertical className="h-5 w-5" />
            </Button>
          </div>
        </header>

        {/* Participant Grid */}
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {participants.map((participant) => (
              <div
                key={participant.id}
                onClick={() => handleParticipantClick(participant)}
                className={cn(
                  'relative flex flex-col items-center p-6 rounded-2xl border transition-all cursor-pointer',
                  participant.isSpeaking
                    ? 'bg-accent-cyan/5 border-accent-cyan/30 shadow-[0_0_20px_rgba(0,229,255,0.2)]'
                    : 'bg-nova-secondary/50 border-border-subtle hover:border-accent-primary/30 hover:bg-nova-secondary'
                )}
              >
                {/* Speaking Ring */}
                {participant.isSpeaking && (
                  <div className="absolute inset-0 rounded-2xl border-2 border-accent-cyan animate-pulse opacity-50" />
                )}

                {/* Avatar */}
                <div className="relative mb-4">
                  <div className={cn(
                    'size-20 rounded-full overflow-hidden border-2',
                    participant.isSpeaking ? 'border-accent-cyan shadow-[0_0_15px_rgba(0,229,255,0.5)]' : 'border-border-subtle'
                  )}>
                    <img src={participant.avatar} alt={participant.name} className="w-full h-full object-cover" />
                  </div>

                  {/* Role Badge */}
                  <div className={cn(
                    'absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase',
                    participant.role === 'agent'
                      ? 'bg-accent-primary text-white'
                      : 'bg-accent-success text-white'
                  )}>
                    {participant.role === 'agent' ? 'AI' : 'Human'}
                  </div>
                </div>

                {/* Name & Status */}
                <h3 className="text-white font-bold text-sm mb-2">{participant.name}</h3>

                {/* Speaking Indicator or Status */}
                {participant.isSpeaking ? (
                  <WaveAnimation />
                ) : participant.isMuted ? (
                  <div className="flex items-center gap-1 text-text-muted text-xs">
                    <MicOff className="h-3 w-3" />
                    <span>Muted</span>
                  </div>
                ) : (
                  <div className="text-text-muted text-xs">Listening</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Control Bar */}
        <div className="h-20 border-t border-border-subtle bg-nova-bg/95 backdrop-blur-sm flex items-center justify-center gap-4 px-6">
          <Button
            variant={isMuted ? 'secondary' : 'ghost'}
            onClick={() => setIsMuted(!isMuted)}
            className={cn(
              'size-14 rounded-full p-0',
              isMuted && 'bg-accent-danger/20 text-accent-danger border-accent-danger/30'
            )}
          >
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>

          <Button
            variant={isDeafened ? 'secondary' : 'ghost'}
            onClick={() => setIsDeafened(!isDeafened)}
            className={cn(
              'size-14 rounded-full p-0',
              isDeafened && 'bg-accent-danger/20 text-accent-danger border-accent-danger/30'
            )}
          >
            {isDeafened ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
          </Button>

          <Button
            variant={isScreenSharing ? 'secondary' : 'ghost'}
            onClick={() => setIsScreenSharing(!isScreenSharing)}
            className={cn(
              'size-14 rounded-full p-0',
              isScreenSharing && 'bg-accent-success/20 text-accent-success border-accent-success/30'
            )}
          >
            <ScreenShare className="h-6 w-6" />
          </Button>

          <Button
            onClick={handleHangUp}
            className={cn(
              'size-14 rounded-full p-0',
              isConnected
                ? 'bg-accent-danger hover:bg-accent-danger/80'
                : 'bg-nova-input text-text-muted'
            )}
            disabled={!isConnected}
          >
            <PhoneOff className="h-6 w-6" />
          </Button>
        </div>
      </main>

      {/* Participant Actions Modal */}
      {showParticipantMenu && selectedParticipant && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowParticipantMenu(false)}>
          <div
            className="bg-nova-secondary border border-border-subtle rounded-xl p-6 w-80 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Participant Header */}
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <Avatar
                  src={selectedParticipant.avatar}
                  alt={selectedParticipant.name}
                  size="lg"
                  className={cn(
                    'ring-2',
                    selectedParticipant.role === 'agent' ? 'ring-accent-primary' : 'ring-accent-success'
                  )}
                />
                <div className={cn(
                  'absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full text-[8px] font-bold uppercase',
                  selectedParticipant.role === 'agent' ? 'bg-accent-primary' : 'bg-accent-success'
                )}>
                  {selectedParticipant.role === 'agent' ? 'AI' : 'Human'}
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-white font-bold text-lg">{selectedParticipant.name}</h3>
                <p className="text-text-muted text-sm">
                  {selectedParticipant.isSpeaking ? '🔊 Speaking' : selectedParticipant.isMuted ? '🔇 Muted' : '👂 Listening'}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowParticipantMenu(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <Button
                variant="ghost"
                onClick={() => handleViewProfile(selectedParticipant)}
                className="w-full h-auto justify-start gap-3 py-3"
              >
                <Users className="h-5 w-5" />
                <span>View Profile</span>
              </Button>

              <Button
                variant="ghost"
                onClick={() => handleMessageParticipant(selectedParticipant)}
                className="w-full h-auto justify-start gap-3 py-3"
              >
                <MessageCircle className="h-5 w-5" />
                <span>Send Message</span>
              </Button>

              <Button
                variant="ghost"
                onClick={() => handleMuteParticipant(selectedParticipant)}
                className="w-full h-auto justify-start gap-3 py-3"
              >
                {selectedParticipant.isMuted ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                <span>{selectedParticipant.isMuted ? 'Unmute' : 'Mute'}</span>
              </Button>

              {selectedParticipant.role === 'agent' && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    navigate('agents')
                    setShowParticipantMenu(false)
                  }}
                  className="w-full h-auto justify-start gap-3 py-3 text-accent-primary hover:text-accent-primary/80"
                >
                  <Crown className="h-5 w-5" />
                  <span>View in Agent Codex</span>
                </Button>
              )}

              <div className="border-t border-border-subtle my-2" />

              <Button
                variant="ghost"
                onClick={() => setShowParticipantMenu(false)}
                className="w-full h-auto justify-start gap-3 py-3 text-accent-danger hover:text-accent-danger hover:bg-accent-danger/10"
              >
                <Ban className="h-5 w-5" />
                <span>Kick from Channel</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
