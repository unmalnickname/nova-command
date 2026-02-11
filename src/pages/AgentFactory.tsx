import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  Bot, Plus, Brain, ChevronRight,
  Code, MessageSquare, Search, FileText, Terminal, Sparkles,
  Upload, Copy, Check, AlertCircle, Rocket, RefreshCw
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Input, Textarea } from '@/components/atoms/Input'
import { useNavigation } from '@/contexts/NavigationContext'
import { useToast } from '@/contexts/ToastContext'
import { useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'

interface AgentTemplate {
  id: string
  name: string
  description: string
  icon: 'code' | 'chat' | 'search' | 'docs' | 'terminal'
  category: 'development' | 'operations' | 'research' | 'content'
  capabilities: string[]
  popularity: number
}

interface AgentConfig {
  name: string
  role: string
  template: string
  personality: string
  capabilities: string[]
}

const templates: AgentTemplate[] = [
  {
    id: 'dev',
    name: 'Developer Agent',
    description: 'Writes, reviews, and debugs code across multiple languages',
    icon: 'code',
    category: 'development',
    capabilities: ['Code Generation', 'Code Review', 'Debugging', 'Git Operations'],
    popularity: 94,
  },
  {
    id: 'ops',
    name: 'Operations Agent',
    description: 'Monitors systems, handles deployments, and manages infrastructure',
    icon: 'terminal',
    category: 'operations',
    capabilities: ['Deployment', 'Monitoring', 'Scaling', 'Incident Response'],
    popularity: 87,
  },
  {
    id: 'research',
    name: 'Research Agent',
    description: 'Gathers information, analyzes data, and produces insights',
    icon: 'search',
    category: 'research',
    capabilities: ['Web Search', 'Data Analysis', 'Report Generation', 'Trend Tracking'],
    popularity: 82,
  },
  {
    id: 'content',
    name: 'Content Agent',
    description: 'Creates documentation, writes copy, and manages content',
    icon: 'docs',
    category: 'content',
    capabilities: ['Documentation', 'Copywriting', 'Translation', 'SEO'],
    popularity: 78,
  },
  {
    id: 'chat',
    name: 'Assistant Agent',
    description: 'Handles conversations, answers questions, and provides support',
    icon: 'chat',
    category: 'operations',
    capabilities: ['Chat Support', 'FAQ Handling', 'Ticket Routing', 'User Onboarding'],
    popularity: 91,
  },
]

const TemplateIcon = ({ icon }: { icon: string }) => {
  switch (icon) {
    case 'code':
      return <Code className="h-6 w-6" />
    case 'terminal':
      return <Terminal className="h-6 w-6" />
    case 'search':
      return <Search className="h-6 w-6" />
    case 'docs':
      return <FileText className="h-6 w-6" />
    case 'chat':
      return <MessageSquare className="h-6 w-6" />
    default:
      return <Bot className="h-6 w-6" />
  }
}

export const AgentFactory = () => {
  const { navigate } = useNavigation()
  const toast = useToast()
  const createAgent = useMutation(api.agents.create)
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)
  const [step, setStep] = useState<'templates' | 'configure' | 'review'>('templates')
  const [config, setConfig] = useState<AgentConfig>({
    name: '',
    role: '',
    template: '',
    personality: '',
    capabilities: [],
  })
  const [copied, setCopied] = useState(false)
  const [isDeploying, setIsDeploying] = useState(false)
  const [deploySuccess, setDeploySuccess] = useState(false)
  const [deployError, setDeployError] = useState<string | null>(null)
  const [showAddCapability, setShowAddCapability] = useState(false)
  const [newCapability, setNewCapability] = useState('')
  const [showImportModal, setShowImportModal] = useState(false)
  const [temperature, setTemperature] = useState(70)

  const handleAddCapability = () => {
    if (newCapability.trim() && !config.capabilities.includes(newCapability.trim())) {
      setConfig({ ...config, capabilities: [...config.capabilities, newCapability.trim()] })
      setNewCapability('')
      setShowAddCapability(false)
    }
  }

  const handleRemoveCapability = (cap: string) => {
    setConfig({ ...config, capabilities: config.capabilities.filter(c => c !== cap) })
  }

  const handleDeploy = async () => {
    setIsDeploying(true)
    setDeployError(null)
    try {
      // Create the agent in Convex
      await createAgent({
        name: config.name,
        role: config.role,
        status: 'offline',
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${config.name}`,
      })
      setDeploySuccess(true)
      toast.success('Agent Deployed', `${config.name} is now active`)
      // Navigate to codex after 2 seconds to view the new agent
      setTimeout(() => {
        navigate('agents')
      }, 2000)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to deploy agent'
      setDeployError(errorMessage)
      toast.error('Deployment Failed', errorMessage)
    } finally {
      setIsDeploying(false)
    }
  }

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId)
    const template = templates.find((t) => t.id === templateId)
    if (template) {
      setConfig({
        ...config,
        template: template.name,
        capabilities: template.capabilities,
      })
    }
  }

  const handleCopySessionKey = () => {
    navigator.clipboard.writeText(`agent:${config.name.toLowerCase().replace(/\s+/g, '-')}:main`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="h-screen flex flex-col bg-nova-bg overflow-hidden">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle px-6 bg-nova-secondary">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="size-10 bg-gradient-to-br from-accent-primary to-accent-cyan rounded-lg flex items-center justify-center text-white shadow-lg shadow-accent-primary/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Agent Factory</h1>
              <p className="text-xs text-text-muted">Build & Deploy AI Agents</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            className="flex items-center gap-2"
            onClick={() => setShowImportModal(true)}
          >
            <Upload className="h-4 w-4" />
            Import Config
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => navigate('settings')} className="p-0">
            <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" alt="User" size="sm" />
          </Button>
        </div>
      </header>

      <main className="flex flex-1 overflow-hidden">
        {/* Sidebar: Steps */}
        <aside className="w-72 shrink-0 border-r border-border-subtle bg-nova-secondary p-6">
          <div className="space-y-2">
            {[
              { id: 'templates', label: 'Choose Template', step: 1 },
              { id: 'configure', label: 'Configure Agent', step: 2 },
              { id: 'review', label: 'Review & Deploy', step: 3 },
            ].map((s) => (
              <div
                key={s.id}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg transition-all',
                  step === s.id
                    ? 'bg-accent-primary/20 border border-accent-primary/30'
                    : s.id === 'configure' && !selectedTemplate
                    ? 'opacity-50 cursor-not-allowed'
                    : s.id === 'review' && (!config.name || !config.role)
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:bg-nova-input cursor-pointer'
                )}
                onClick={() => {
                  // Validate step transitions
                  if (s.id === 'configure' && !selectedTemplate) return
                  if (s.id === 'review' && (!config.name || !config.role)) return
                  setStep(s.id as typeof step)
                }}
              >
                <div
                  className={cn(
                    'size-8 rounded-full flex items-center justify-center text-sm font-bold',
                    step === s.id ? 'bg-accent-primary text-white' : 'bg-nova-input text-text-muted'
                  )}
                >
                  {s.step}
                </div>
                <span className={cn('text-sm font-medium', step === s.id ? 'text-white' : 'text-text-muted')}>
                  {s.label}
                </span>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="mt-8 pt-6 border-t border-border-subtle space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">Active Agents</span>
              <span className="text-sm font-bold text-white">4 / 10</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">API Calls Today</span>
              <span className="text-sm font-bold text-accent-cyan">2,847</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">Tokens Used</span>
              <span className="text-sm font-bold text-accent-warning">124K</span>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <section className="flex-1 overflow-y-auto p-8">
          {step === 'templates' && (
            <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Choose a Template</h2>
                <p className="text-text-muted">Select a base template to start building your agent</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    onClick={() => handleTemplateSelect(template.id)}
                    className={cn(
                      'p-5 rounded-xl border cursor-pointer transition-all',
                      selectedTemplate === template.id
                        ? 'bg-accent-primary/10 border-accent-primary shadow-lg shadow-accent-primary/10'
                        : 'bg-nova-secondary border-border-subtle hover:border-accent-primary/30'
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          'size-12 rounded-lg flex items-center justify-center',
                          selectedTemplate === template.id
                            ? 'bg-accent-primary text-white'
                            : 'bg-nova-input text-accent-primary'
                        )}
                      >
                        <TemplateIcon icon={template.icon} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-bold text-white">{template.name}</h3>
                          <Badge variant="info">{template.popularity}% match</Badge>
                        </div>
                        <p className="text-sm text-text-muted mb-3">{template.description}</p>
                        <div className="flex flex-wrap gap-1">
                          {template.capabilities.slice(0, 3).map((cap) => (
                            <span key={cap} className="px-2 py-0.5 bg-nova-bg rounded text-xs text-text-muted">
                              {cap}
                            </span>
                          ))}
                          {template.capabilities.length > 3 && (
                            <span className="px-2 py-0.5 bg-nova-bg rounded text-xs text-text-muted">
                              +{template.capabilities.length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={() => setStep('configure')}
                  disabled={!selectedTemplate}
                  className="flex items-center gap-2"
                >
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 'configure' && (
            <div className="max-w-2xl mx-auto space-y-6 animate-slide-in-right">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Configure Your Agent</h2>
                <p className="text-text-muted">Customize the agent's identity and behavior</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Agent Name</label>
                  <Input
                    type="text"
                    value={config.name}
                    onChange={(e) => setConfig({ ...config, name: e.target.value })}
                    placeholder="e.g., Friday, Jarvis, Nova"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Role Description</label>
                  <Input
                    type="text"
                    value={config.role}
                    onChange={(e) => setConfig({ ...config, role: e.target.value })}
                    placeholder="e.g., Lead Developer, Research Assistant"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Personality Traits</label>
                  <Textarea
                    value={config.personality}
                    onChange={(e) => setConfig({ ...config, personality: e.target.value })}
                    placeholder="Describe how this agent should communicate... (e.g., Professional and concise, friendly and helpful)"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">Capabilities</label>
                  <div className="flex flex-wrap gap-2">
                    {config.capabilities.map((cap) => (
                      <span
                        key={cap}
                        className="px-3 py-1.5 bg-accent-primary/20 border border-accent-primary/30 rounded-lg text-sm text-accent-primary flex items-center gap-2"
                      >
                        {cap}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveCapability(cap)}
                          className="h-auto py-0 px-1"
                        >
                          ×
                        </Button>
                      </span>
                    ))}
                    {showAddCapability ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="text"
                          value={newCapability}
                          onChange={(e) => setNewCapability(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddCapability()}
                          placeholder="New capability..."
                          autoFocus
                          className="w-40"
                        />
                        <Button size="sm" onClick={handleAddCapability}>Add</Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => { setShowAddCapability(false); setNewCapability('') }}
                        >
                          ×
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setShowAddCapability(true)}
                      >
                        <Plus className="h-3 w-3" />
                        Add
                      </Button>
                    )}
                  </div>
                </div>

                <div className="bg-nova-secondary border border-border-subtle rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Brain className="h-5 w-5 text-accent-primary" />
                    <span className="font-medium text-white">Model Settings</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-text-muted mb-1">Base Model</label>
                      <select className="w-full h-9 bg-nova-input border border-border-subtle rounded-lg px-3 text-sm text-white focus:ring-1 focus:ring-accent-primary focus:outline-none">
                        <option>Claude 3.5 Sonnet</option>
                        <option>Claude 3 Opus</option>
                        <option>Claude 3 Haiku</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-text-muted mb-1">
                        Temperature: <span className="text-accent-primary font-mono">{(temperature / 100).toFixed(2)}</span>
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={temperature}
                        onChange={(e) => setTemperature(Number(e.target.value))}
                        className="w-full accent-accent-primary"
                      />
                      <div className="flex justify-between text-[10px] text-text-muted mt-1">
                        <span>Precise</span>
                        <span>Creative</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="ghost" onClick={() => setStep('templates')}>
                  Back
                </Button>
                <Button
                  onClick={() => setStep('review')}
                  disabled={!config.name || !config.role}
                  className="flex items-center gap-2"
                >
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 'review' && (
            <div className="max-w-2xl mx-auto space-y-6 animate-slide-in-right">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Review & Deploy</h2>
                <p className="text-text-muted">Confirm your agent configuration before deployment</p>
              </div>

              <div className="bg-nova-secondary border border-border-subtle rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="size-16 rounded-xl bg-gradient-to-br from-accent-primary to-accent-cyan flex items-center justify-center">
                    <Bot className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{config.name || 'Unnamed Agent'}</h3>
                    <p className="text-text-muted">{config.role || 'No role defined'}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border-subtle space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-text-muted">Template</span>
                    <span className="text-sm text-white">{config.template}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-text-muted">Capabilities</span>
                    <span className="text-sm text-white">{config.capabilities.length} enabled</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-text-muted">Session Key</span>
                    <div className="flex items-center gap-2">
                      <code className="px-2 py-1 bg-nova-bg rounded text-xs text-accent-cyan font-mono">
                        agent:{config.name.toLowerCase().replace(/\s+/g, '-') || 'unnamed'}:main
                      </code>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={handleCopySessionKey}
                      >
                        {copied ? <Check className="h-4 w-4 text-accent-success" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>

                {config.personality && (
                  <div className="pt-4 border-t border-border-subtle">
                    <span className="text-sm text-text-muted block mb-2">Personality</span>
                    <p className="text-sm text-white bg-nova-bg rounded-lg p-3">{config.personality}</p>
                  </div>
                )}
              </div>

              <div className="bg-accent-warning/10 border border-accent-warning/20 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-accent-warning shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-white font-medium">Pre-deployment Checklist</p>
                  <ul className="text-sm text-text-muted mt-1 space-y-1">
                    <li>• Ensure API keys are configured in Secrets</li>
                    <li>• Review agent permissions and access levels</li>
                    <li>• Test in sandbox before production deployment</li>
                  </ul>
                </div>
              </div>

              {deployError && (
                <div className="flex items-center gap-2 p-4 bg-accent-danger/10 border border-accent-danger/20 rounded-xl text-accent-danger">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span className="text-sm">{deployError}</span>
                </div>
              )}

              <div className="flex justify-between pt-4">
                <Button variant="ghost" onClick={() => setStep('configure')} disabled={isDeploying}>
                  Back
                </Button>
                {deploySuccess ? (
                  <div className="flex items-center gap-2 px-4 py-2 bg-accent-success/20 border border-accent-success/30 rounded-lg text-accent-success">
                    <Check className="h-4 w-4" />
                    Agent Deployed Successfully!
                  </div>
                ) : (
                  <Button
                    onClick={handleDeploy}
                    disabled={isDeploying || !config.name || !config.role}
                    className="flex items-center gap-2 bg-accent-success hover:bg-accent-success/80"
                  >
                    {isDeploying ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Deploying...
                      </>
                    ) : (
                      <>
                        <Rocket className="h-4 w-4" />
                        Deploy Agent
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Import Config Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-backdrop-enter" onClick={() => setShowImportModal(false)} />
          <div className="relative w-full max-w-md bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl p-6 animate-modal-enter">
            <h3 className="text-lg font-bold text-white mb-4">Import Agent Configuration</h3>
            <p className="text-text-muted text-sm mb-4">
              Upload a JSON configuration file to quickly set up an agent with pre-defined settings.
            </p>

            <div
              className="border-2 border-dashed border-border-subtle rounded-xl p-8 text-center hover:border-accent-primary/50 transition-colors cursor-pointer"
              onClick={() => {
                const input = document.createElement('input')
                input.type = 'file'
                input.accept = '.json'
                input.onchange = (e) => {
                  const file = (e.target as HTMLInputElement).files?.[0]
                  if (file) {
                    const reader = new FileReader()
                    reader.onload = (event) => {
                      try {
                        const importedConfig = JSON.parse(event.target?.result as string)
                        if (importedConfig.name) setConfig(prev => ({ ...prev, name: importedConfig.name }))
                        if (importedConfig.role) setConfig(prev => ({ ...prev, role: importedConfig.role }))
                        if (importedConfig.personality) setConfig(prev => ({ ...prev, personality: importedConfig.personality }))
                        if (importedConfig.capabilities) setConfig(prev => ({ ...prev, capabilities: importedConfig.capabilities }))
                        if (importedConfig.template) {
                          setSelectedTemplate(importedConfig.template)
                          setConfig(prev => ({ ...prev, template: importedConfig.template }))
                        }
                        setShowImportModal(false)
                        setStep('configure')
                        toast.success('Configuration imported', 'Agent settings have been loaded from file')
                      } catch {
                        toast.error('Import failed', 'Invalid configuration file. Please ensure it is valid JSON.')
                      }
                    }
                    reader.onerror = () => {
                      toast.error('Import failed', 'Failed to read file. Please try again.')
                    }
                    reader.readAsText(file)
                  }
                }
                input.click()
              }}
            >
              <Upload className="h-8 w-8 text-text-muted mx-auto mb-2" />
              <p className="text-white font-medium">Click to upload</p>
              <p className="text-text-muted text-xs mt-1">JSON files only</p>
            </div>

            <Button
              variant="ghost"
              onClick={() => setShowImportModal(false)}
              className="w-full mt-4"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
