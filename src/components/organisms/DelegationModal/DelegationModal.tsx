import * as React from 'react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/atoms/Button'
import { Badge } from '@/components/atoms/Badge'
import { Avatar } from '@/components/atoms/Avatar'
import { SpecPreview } from '@/components/molecules/SpecPreview'
import type { SpecStatus, SpecRequirement, SpecChecklistItem } from '@/components/molecules/SpecPreview'
import {
  X,
  Sparkles,
  Bot,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Loader2,
} from 'lucide-react'

export interface Agent {
  id: string
  name: string
  role: string
  avatar: string
  status: 'online' | 'offline' | 'busy' | 'idle'
  specialties?: string[]
}

export interface DelegationModalProps {
  /** Modal open state */
  isOpen: boolean
  /** Close callback */
  onClose: () => void
  /** Task being delegated */
  task: {
    id: string
    title: string
    description?: string
  }
  /** Generated spec (if available) */
  spec?: {
    changeId: string
    title: string
    status: SpecStatus
    summary?: string
    requirements?: SpecRequirement[]
    checklist?: SpecChecklistItem[]
  }
  /** Available agents for delegation */
  agents: Agent[]
  /** Recommended agent ID */
  recommendedAgentId?: string
  /** Is spec being generated */
  isGeneratingSpec?: boolean
  /** Approve and delegate callback */
  onDelegate: (agentId: string) => void
  /** Request changes to spec */
  onRequestChanges?: () => void
  }

const DelegationModal: React.FC<DelegationModalProps> = ({
  isOpen,
  onClose,
  task,
  spec,
  agents,
  recommendedAgentId,
  isGeneratingSpec = false,
  onDelegate,
  onRequestChanges,
}) => {
  const [selectedAgentId, setSelectedAgentId] = React.useState<string | null>(
    recommendedAgentId || null
  )
  const [step, setStep] = React.useState<'review' | 'select-agent' | 'confirm'>('review')

  React.useEffect(() => {
    if (recommendedAgentId) {
      setSelectedAgentId(recommendedAgentId)
    }
  }, [recommendedAgentId])

  React.useEffect(() => {
    if (isOpen) {
      setStep('review')
    }
  }, [isOpen])

  if (!isOpen) return null

  const availableAgents = agents.filter((a) => a.status !== 'offline')
  const selectedAgent = agents.find((a) => a.id === selectedAgentId)

  const handleApprove = () => {
    if (availableAgents.length === 1) {
      // Auto-select if only one agent available
      onDelegate(availableAgents[0].id)
    } else if (selectedAgentId) {
      setStep('confirm')
    } else {
      setStep('select-agent')
    }
  }

  const handleDelegate = () => {
    if (selectedAgentId) {
      onDelegate(selectedAgentId)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden bg-nova-bg-secondary border border-border-subtle rounded-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent-cyan/20">
              <Sparkles className="h-5 w-5 text-accent-cyan" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-text-primary">
                {step === 'review' && 'Review Specification'}
                {step === 'select-agent' && 'Select Agent'}
                {step === 'confirm' && 'Confirm Delegation'}
              </h2>
              <p className="text-sm text-text-muted">{task.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-nova-hover transition-colors text-text-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[calc(90vh-180px)]">
          {/* Step: Generating Spec */}
          {isGeneratingSpec && (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-12 w-12 text-accent-cyan animate-spin mb-4" />
              <p className="text-text-primary font-medium">Generating Specification...</p>
              <p className="text-sm text-text-muted mt-1">
                AI is analyzing the task and creating a detailed plan
              </p>
            </div>
          )}

          {/* Step: Review Spec */}
          {!isGeneratingSpec && step === 'review' && spec && (
            <div className="space-y-4">
              <SpecPreview
                changeId={spec.changeId}
                title={spec.title}
                status={spec.status}
                summary={spec.summary}
                requirements={spec.requirements}
                checklist={spec.checklist}
                expanded={true}
              />

              {/* Warnings */}
              {spec.requirements && spec.requirements.filter((r) => r.priority === 'must').length > 5 && (
                <div className="flex items-start gap-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-yellow-500">Complex Task Detected</p>
                    <p className="text-xs text-text-muted mt-1">
                      This spec has many must-have requirements. Consider breaking it into smaller tasks.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step: Select Agent */}
          {step === 'select-agent' && (
            <div className="space-y-4">
              <p className="text-sm text-text-muted">
                Choose an agent to execute this task:
              </p>

              <div className="space-y-2">
                {agents.map((agent) => {
                  const isRecommended = agent.id === recommendedAgentId
                  const isSelected = agent.id === selectedAgentId
                  const isAvailable = agent.status !== 'offline'

                  return (
                    <button
                      key={agent.id}
                      onClick={() => isAvailable && setSelectedAgentId(agent.id)}
                      disabled={!isAvailable}
                      className={cn(
                        'w-full flex items-center gap-3 p-3 rounded-lg border transition-all',
                        isSelected
                          ? 'bg-accent-cyan/10 border-accent-cyan'
                          : 'bg-nova-card border-border-subtle hover:border-border-hover',
                        !isAvailable && 'opacity-50 cursor-not-allowed'
                      )}
                    >
                      <Avatar
                        src={agent.avatar}
                        alt={agent.name}
                        fallback={agent.name.slice(0, 2)}
                        status={agent.status}
                        size="md"
                      />
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-text-primary">{agent.name}</span>
                          {isRecommended && (
                            <Badge variant="primary" size="sm">Recommended</Badge>
                          )}
                          {agent.status === 'busy' && (
                            <Badge variant="warning" size="sm">Busy</Badge>
                          )}
                        </div>
                        <p className="text-xs text-text-muted">{agent.role}</p>
                        {agent.specialties && (
                          <div className="flex gap-1 mt-1">
                            {agent.specialties.slice(0, 3).map((s) => (
                              <Badge key={s} variant="default" size="sm">{s}</Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="h-5 w-5 text-accent-cyan" />
                      )}
                    </button>
                  )
                })}
              </div>

              {availableAgents.length === 0 && (
                <div className="text-center py-8">
                  <Bot className="h-12 w-12 text-text-muted mx-auto mb-3" />
                  <p className="text-text-primary font-medium">No Agents Available</p>
                  <p className="text-sm text-text-muted mt-1">
                    All agents are currently offline. Please try again later.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step: Confirm */}
          {step === 'confirm' && selectedAgent && (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-4 py-6">
                <div className="text-center">
                  <div className="p-3 rounded-full bg-nova-card border border-border-subtle mb-2 mx-auto w-fit">
                    <Sparkles className="h-8 w-8 text-accent-cyan" />
                  </div>
                  <p className="text-sm text-text-muted">Spec</p>
                  <p className="text-text-primary font-medium">{spec?.changeId}</p>
                </div>

                <ArrowRight className="h-6 w-6 text-text-muted" />

                <div className="text-center">
                  <Avatar
                    src={selectedAgent.avatar}
                    alt={selectedAgent.name}
                    fallback={selectedAgent.name.slice(0, 2)}
                    status={selectedAgent.status}
                    size="lg"
                    className="mx-auto mb-2"
                  />
                  <p className="text-sm text-text-muted">Agent</p>
                  <p className="text-text-primary font-medium">{selectedAgent.name}</p>
                </div>
              </div>

              <div className="p-4 bg-nova-card rounded-lg border border-border-subtle">
                <h4 className="text-sm font-medium text-text-primary mb-2">What will happen:</h4>
                <ul className="space-y-2 text-sm text-text-secondary">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent-green" />
                    Spec will be marked as approved
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent-green" />
                    {selectedAgent.name} will begin executing the checklist
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent-green" />
                    You'll see real-time progress updates
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-border-subtle bg-nova-bg">
          <div>
            {step !== 'review' && (
              <Button
                variant="ghost"
                onClick={() => setStep(step === 'confirm' ? 'select-agent' : 'review')}
              >
                Back
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step === 'review' && !isGeneratingSpec && (
              <>
                {onRequestChanges && (
                  <Button variant="secondary" onClick={onRequestChanges}>
                    Request Changes
                  </Button>
                )}
                <Button variant="primary" onClick={handleApprove} disabled={!spec}>
                  {availableAgents.length === 1
                    ? `Approve & Delegate to ${availableAgents[0]?.name}`
                    : 'Approve & Select Agent'}
                </Button>
              </>
            )}

            {step === 'select-agent' && (
              <Button
                variant="primary"
                onClick={() => setStep('confirm')}
                disabled={!selectedAgentId}
              >
                Continue
              </Button>
            )}

            {step === 'confirm' && (
              <Button variant="primary" onClick={handleDelegate}>
                <Bot className="h-4 w-4 mr-2" />
                Delegate to {selectedAgent?.name}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export { DelegationModal }
