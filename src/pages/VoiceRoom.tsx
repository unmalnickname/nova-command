import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  Radio, Hash, Lock, Mic, MicOff, PhoneOff, Settings, Users,
  Volume2, VolumeX, ScreenShare, MessageSquare, MoreVertical
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'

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

const WaveAnimation = () => (
  <div className="flex items-center gap-0.5 h-5">
    {[1, 2, 3, 4, 5].map((i) => (
      <div
        key={i}
        className="w-0.5 bg-accent-cyan rounded-full animate-pulse"
        style={{
          height: `${20 + Math.random() * 80}%`,
          animationDelay: `${i * 0.1}s`,
        }}
      />
    ))}
  </div>
)

export const VoiceRoom = () => {
  const [isMuted, setIsMuted] = useState(false)
  const [isDeafened, setIsDeafened] = useState(false)
  const [_activeChannel] = useState('1')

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
                className={cn(
                  'group flex flex-col gap-1 p-2 rounded-lg cursor-pointer transition-colors',
                  channel.isActive
                    ? 'bg-nova-input border border-accent-primary/30 shadow-[0_0_10px_rgba(88,101,242,0.3)]'
                    : 'hover:bg-nova-secondary'
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {channel.type === 'voice' && <Radio className={cn('h-5 w-5', channel.isActive ? 'text-accent-primary' : 'text-text-muted')} />}
                    {channel.type === 'text' && <Hash className="h-5 w-5 text-text-muted group-hover:text-white" />}
                    {channel.type === 'locked' && <Lock className="h-5 w-5 text-text-muted group-hover:text-white" />}
                    <span className={cn('text-sm font-medium', channel.isActive ? 'text-white font-bold' : 'text-text-muted group-hover:text-white')}>
                      {channel.name}
                    </span>
                  </div>
                  {channel.isActive && <span className="size-2 rounded-full bg-accent-success" />}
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
              <button className="p-1.5 hover:bg-nova-input rounded text-white">
                <Mic className="h-4 w-4" />
              </button>
              <button className="p-1.5 hover:bg-nova-input rounded text-white">
                <Settings className="h-4 w-4" />
              </button>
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
              <h2 className="text-white font-bold text-lg tracking-tight">General Command</h2>
              <div className="flex items-center gap-2 text-xs text-text-muted">
                <span className="flex items-center gap-1">
                  <span className="size-1.5 rounded-full bg-accent-success" /> Live
                </span>
                <span>•</span>
                <span>Latency: 24ms</span>
                <span>•</span>
                <span>Uptime: 04:22:10</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-nova-input rounded-lg text-text-muted hover:text-white transition-colors">
              <Users className="h-5 w-5" />
            </button>
            <button className="p-2 hover:bg-nova-input rounded-lg text-text-muted hover:text-white transition-colors">
              <MessageSquare className="h-5 w-5" />
            </button>
            <button className="p-2 hover:bg-nova-input rounded-lg text-text-muted hover:text-white transition-colors">
              <MoreVertical className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Participant Grid */}
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {mockParticipants.map((participant) => (
              <div
                key={participant.id}
                className={cn(
                  'relative flex flex-col items-center p-6 rounded-2xl border transition-all',
                  participant.isSpeaking
                    ? 'bg-accent-cyan/5 border-accent-cyan/30 shadow-[0_0_20px_rgba(0,229,255,0.2)]'
                    : 'bg-nova-secondary/50 border-border-subtle hover:border-accent-primary/30'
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

          <Button variant="ghost" className="size-14 rounded-full p-0">
            <ScreenShare className="h-6 w-6" />
          </Button>

          <Button className="size-14 rounded-full p-0 bg-accent-danger hover:bg-accent-danger/80">
            <PhoneOff className="h-6 w-6" />
          </Button>
        </div>
      </main>
    </div>
  )
}
