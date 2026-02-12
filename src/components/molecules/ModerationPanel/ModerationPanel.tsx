import { useState } from 'react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/atoms/Button'
import {
  AlertTriangle,
  VolumeX,
  LogOut,
  Ban,
  Clock,
  ChevronDown,
  Shield,
} from 'lucide-react'
import { WarnModal } from './WarnModal'
import { TimeoutModal } from './TimeoutModal'
import { BanModal } from './BanModal'
import { ModerationHistory } from './ModerationHistory'
import type { Id } from '../../../../convex/_generated/dataModel'

interface ModerationPanelProps {
  targetUserName: string
  targetAgentId?: Id<'agents'>
  moderatorName: string
  channelId?: Id<'channels'>
  className?: string
}

type ModalType = 'warn' | 'timeout' | 'mute' | 'kick' | 'ban' | 'history' | null

export const ModerationPanel = ({
  targetUserName,
  targetAgentId,
  moderatorName,
  channelId,
  className,
}: ModerationPanelProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [activeModal, setActiveModal] = useState<ModalType>(null)

  const handleAction = (action: ModalType) => {
    setActiveModal(action)
    setIsOpen(false)
  }

  const closeModal = () => {
    setActiveModal(null)
  }

  return (
    <div className={cn('relative', className)}>
      {/* Dropdown Trigger */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="gap-1"
      >
        <Shield className="h-4 w-4" />
        <span>Moderate</span>
        <ChevronDown className={cn('h-3 w-3 transition-transform', isOpen && 'rotate-180')} />
      </Button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Menu */}
          <div className="absolute right-0 top-full mt-1 z-50 w-48 bg-nova-secondary border border-border-subtle rounded-lg shadow-lg py-1">
            <button
              onClick={() => handleAction('warn')}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-text-primary hover:bg-nova-hover transition-colors"
            >
              <AlertTriangle className="h-4 w-4 text-accent-warning" />
              Warn
            </button>

            <button
              onClick={() => handleAction('timeout')}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-text-primary hover:bg-nova-hover transition-colors"
            >
              <Clock className="h-4 w-4 text-accent-primary" />
              Timeout
            </button>

            <button
              onClick={() => handleAction('mute')}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-text-primary hover:bg-nova-hover transition-colors"
            >
              <VolumeX className="h-4 w-4 text-accent-primary" />
              Mute
            </button>

            <div className="h-px bg-border-subtle my-1" />

            <button
              onClick={() => handleAction('kick')}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-text-primary hover:bg-nova-hover transition-colors"
            >
              <LogOut className="h-4 w-4 text-orange-400" />
              Kick
            </button>

            <button
              onClick={() => handleAction('ban')}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-accent-danger hover:bg-nova-hover transition-colors"
            >
              <Ban className="h-4 w-4" />
              Ban
            </button>

            <div className="h-px bg-border-subtle my-1" />

            <button
              onClick={() => handleAction('history')}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-text-muted hover:bg-nova-hover transition-colors"
            >
              <Shield className="h-4 w-4" />
              View History
            </button>
          </div>
        </>
      )}

      {/* Modals */}
      {activeModal === 'warn' && (
        <WarnModal
          targetUserName={targetUserName}
          targetAgentId={targetAgentId}
          moderatorName={moderatorName}
          channelId={channelId}
          onClose={closeModal}
        />
      )}

      {(activeModal === 'timeout' || activeModal === 'mute') && (
        <TimeoutModal
          targetUserName={targetUserName}
          targetAgentId={targetAgentId}
          moderatorName={moderatorName}
          channelId={channelId}
          isMute={activeModal === 'mute'}
          onClose={closeModal}
        />
      )}

      {(activeModal === 'kick' || activeModal === 'ban') && (
        <BanModal
          targetUserName={targetUserName}
          targetAgentId={targetAgentId}
          moderatorName={moderatorName}
          isKick={activeModal === 'kick'}
          onClose={closeModal}
        />
      )}

      {activeModal === 'history' && (
        <ModerationHistory
          targetUserName={targetUserName}
          onClose={closeModal}
        />
      )}
    </div>
  )
}

export default ModerationPanel
