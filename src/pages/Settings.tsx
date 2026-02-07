import { useState } from 'react'
import { cn } from '@/utils/cn'
import {
  Settings as SettingsIcon, Key, Shield, Bell, Palette, Database,
  Globe, Lock, Eye, EyeOff, Plus, Trash2, RefreshCw, Check, Copy,
  AlertTriangle, ExternalLink, Server, Zap, Sun, Moon, Monitor
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { useTheme } from '@/contexts/ThemeContext'

interface Secret {
  id: string
  name: string
  value: string
  lastUpdated: string
  source: 'doppler' | 'local' | 'env'
}

interface SettingSection {
  id: string
  label: string
  icon: React.ReactNode
}

const sections: SettingSection[] = [
  { id: 'secrets', label: 'Secrets & API Keys', icon: <Key className="h-4 w-4" /> },
  { id: 'security', label: 'Security', icon: <Shield className="h-4 w-4" /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
  { id: 'appearance', label: 'Appearance', icon: <Palette className="h-4 w-4" /> },
  { id: 'database', label: 'Database', icon: <Database className="h-4 w-4" /> },
  { id: 'integrations', label: 'Integrations', icon: <Globe className="h-4 w-4" /> },
]

const mockSecrets: Secret[] = [
  { id: '1', name: 'CONVEX_DEPLOYMENT', value: 'dev:rare-bloodhound-226', lastUpdated: '2 hours ago', source: 'doppler' },
  { id: '2', name: 'VITE_CONVEX_URL', value: 'https://rare-bloodhound-226.convex.cloud', lastUpdated: '2 hours ago', source: 'doppler' },
  { id: '3', name: 'ANTHROPIC_API_KEY', value: 'sk-ant-api03-***************', lastUpdated: '1 day ago', source: 'doppler' },
  { id: '4', name: 'LIVEKIT_API_KEY', value: 'API***************', lastUpdated: '3 days ago', source: 'doppler' },
  { id: '5', name: 'LIVEKIT_API_SECRET', value: '***************', lastUpdated: '3 days ago', source: 'doppler' },
  { id: '6', name: 'DISCORD_BOT_TOKEN', value: 'MTI***************', lastUpdated: '1 week ago', source: 'local' },
]

export const Settings = () => {
  const [activeSection, setActiveSection] = useState('secrets')
  const [revealedSecrets, setRevealedSecrets] = useState<string[]>([])
  const [copied, setCopied] = useState<string | null>(null)
  const { theme, accentColor, setTheme, setAccentColor } = useTheme()

  const toggleReveal = (id: string) => {
    setRevealedSecrets((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }

  const handleCopy = (id: string, value: string) => {
    navigator.clipboard.writeText(value)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="h-screen flex flex-col bg-nova-bg overflow-hidden">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-border-subtle px-6 bg-nova-secondary">
        <div className="flex items-center gap-4">
          <div className="size-10 bg-nova-input rounded-lg flex items-center justify-center">
            <SettingsIcon className="h-5 w-5 text-accent-primary" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-text-primary">Platform Settings</h1>
            <p className="text-xs text-text-muted">Manage secrets, integrations, and preferences</p>
          </div>
        </div>
        <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" alt="User" size="sm" />
      </header>

      <main className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 shrink-0 border-r border-border-subtle bg-nova-secondary p-4">
          <div className="space-y-1">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  activeSection === section.id
                    ? 'bg-accent-primary/20 text-accent-primary'
                    : 'text-text-muted hover:text-white hover:bg-nova-input'
                )}
              >
                {section.icon}
                {section.label}
              </button>
            ))}
          </div>

          {/* Doppler Status */}
          <div className="mt-8 p-4 bg-nova-bg rounded-xl border border-border-subtle">
            <div className="flex items-center gap-2 mb-3">
              <div className="size-2 rounded-full bg-accent-success animate-pulse" />
              <span className="text-xs font-bold text-white">Doppler Connected</span>
            </div>
            <div className="space-y-2 text-xs text-text-muted">
              <div className="flex justify-between">
                <span>Project</span>
                <span className="text-white">novaops-vps</span>
              </div>
              <div className="flex justify-between">
                <span>Config</span>
                <span className="text-white">prd</span>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="w-full mt-3 flex items-center justify-center gap-2">
              <RefreshCw className="h-3 w-3" />
              Sync Secrets
            </Button>
          </div>
        </aside>

        {/* Content */}
        <section className="flex-1 overflow-y-auto p-8">
          {activeSection === 'secrets' && (
            <div className="max-w-4xl space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Secrets & API Keys</h2>
                  <p className="text-sm text-text-muted mt-1">
                    Manage environment variables and API credentials
                  </p>
                </div>
                <Button className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add Secret
                </Button>
              </div>

              <div className="bg-nova-secondary border border-border-subtle rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border-subtle">
                      <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider text-text-muted">Name</th>
                      <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider text-text-muted">Value</th>
                      <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider text-text-muted">Source</th>
                      <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider text-text-muted">Updated</th>
                      <th className="w-24"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockSecrets.map((secret) => (
                      <tr key={secret.id} className="border-b border-border-subtle/50 hover:bg-nova-input/50">
                        <td className="px-4 py-3">
                          <code className="text-sm text-accent-primary font-mono">{secret.name}</code>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <code className="text-sm text-text-muted font-mono">
                              {revealedSecrets.includes(secret.id) ? secret.value : '••••••••••••••••'}
                            </code>
                            <button
                              onClick={() => toggleReveal(secret.id)}
                              className="p-1 text-text-muted hover:text-white"
                            >
                              {revealedSecrets.includes(secret.id) ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              secret.source === 'doppler'
                                ? 'primary'
                                : secret.source === 'local'
                                ? 'warning'
                                : 'secondary'
                            }
                          >
                            {secret.source}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-text-muted">{secret.lastUpdated}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleCopy(secret.id, secret.value)}
                              className="p-1.5 text-text-muted hover:text-white hover:bg-nova-input rounded"
                            >
                              {copied === secret.id ? (
                                <Check className="h-4 w-4 text-accent-success" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                            <button className="p-1.5 text-text-muted hover:text-accent-danger hover:bg-nova-input rounded">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Warning */}
              <div className="bg-accent-warning/10 border border-accent-warning/20 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-accent-warning shrink-0" />
                <div>
                  <p className="text-sm font-medium text-white">Security Notice</p>
                  <p className="text-sm text-text-muted mt-1">
                    Secrets are encrypted at rest and never logged. Use Doppler for production secrets management.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'database' && (
            <div className="max-w-4xl space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">Database Configuration</h2>
                <p className="text-sm text-text-muted mt-1">Manage your Convex database connection</p>
              </div>

              <div className="bg-nova-secondary border border-border-subtle rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="size-12 bg-accent-primary/20 rounded-lg flex items-center justify-center">
                      <Database className="h-6 w-6 text-accent-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white">Convex</h3>
                      <p className="text-sm text-text-muted">rare-bloodhound-226</p>
                    </div>
                  </div>
                  <Badge variant="success">Connected</Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border-subtle">
                  <div>
                    <span className="text-xs text-text-muted block mb-1">Deployment</span>
                    <span className="text-sm text-white">dev:rare-bloodhound-226</span>
                  </div>
                  <div>
                    <span className="text-xs text-text-muted block mb-1">Region</span>
                    <span className="text-sm text-white">us-east-1</span>
                  </div>
                  <div>
                    <span className="text-xs text-text-muted block mb-1">Tables</span>
                    <span className="text-sm text-white">12 tables</span>
                  </div>
                  <div>
                    <span className="text-xs text-text-muted block mb-1">Storage</span>
                    <span className="text-sm text-white">2.4 MB used</span>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-border-subtle">
                  <Button variant="ghost" className="flex items-center gap-2">
                    <ExternalLink className="h-4 w-4" />
                    Open Dashboard
                  </Button>
                  <Button variant="ghost" className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Test Connection
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'integrations' && (
            <div className="max-w-4xl space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">Integrations</h2>
                <p className="text-sm text-text-muted mt-1">Connect external services and APIs</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'LiveKit', icon: <Zap className="h-5 w-5" />, status: 'pending', desc: 'Real-time voice & video' },
                  { name: 'OpenClaw', icon: <Server className="h-5 w-5" />, status: 'connected', desc: 'Agent gateway' },
                  { name: 'Discord', icon: <Globe className="h-5 w-5" />, status: 'connected', desc: 'Bot integration' },
                  { name: 'GitHub', icon: <Globe className="h-5 w-5" />, status: 'connected', desc: 'Repository access' },
                ].map((integration) => (
                  <div
                    key={integration.name}
                    className="bg-nova-secondary border border-border-subtle rounded-xl p-4 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="size-10 bg-nova-input rounded-lg flex items-center justify-center text-accent-primary">
                        {integration.icon}
                      </div>
                      <div>
                        <h3 className="font-medium text-white">{integration.name}</h3>
                        <p className="text-xs text-text-muted">{integration.desc}</p>
                      </div>
                    </div>
                    <Badge variant={integration.status === 'connected' ? 'success' : 'warning'}>
                      {integration.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'security' && (
            <div className="max-w-4xl space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">Security Settings</h2>
                <p className="text-sm text-text-muted mt-1">Configure authentication and access controls</p>
              </div>

              <div className="space-y-4">
                {[
                  { label: 'Two-Factor Authentication', desc: 'Add an extra layer of security', enabled: true },
                  { label: 'Session Timeout', desc: 'Auto-logout after 30 minutes of inactivity', enabled: true },
                  { label: 'API Rate Limiting', desc: 'Limit API requests per minute', enabled: true },
                  { label: 'Audit Logging', desc: 'Log all agent actions and API calls', enabled: false },
                ].map((setting) => (
                  <div
                    key={setting.label}
                    className="bg-nova-secondary border border-border-subtle rounded-xl p-4 flex items-center justify-between"
                  >
                    <div>
                      <h3 className="font-medium text-white">{setting.label}</h3>
                      <p className="text-sm text-text-muted">{setting.desc}</p>
                    </div>
                    <button
                      className={cn(
                        'w-12 h-6 rounded-full transition-colors relative',
                        setting.enabled ? 'bg-accent-success' : 'bg-nova-input'
                      )}
                    >
                      <div
                        className={cn(
                          'size-5 bg-white rounded-full absolute top-0.5 transition-transform',
                          setting.enabled ? 'translate-x-6' : 'translate-x-0.5'
                        )}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className="max-w-4xl space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">Notification Preferences</h2>
                <p className="text-sm text-text-muted mt-1">Choose how you want to be notified</p>
              </div>

              <div className="space-y-4">
                {[
                  { label: 'Agent Status Changes', desc: 'When an agent goes online/offline', enabled: true },
                  { label: 'Task Completions', desc: 'When tasks are marked as done', enabled: true },
                  { label: 'Error Alerts', desc: 'Critical errors and failures', enabled: true },
                  { label: 'Daily Digest', desc: 'Summary of daily activities', enabled: false },
                ].map((setting) => (
                  <div
                    key={setting.label}
                    className="bg-nova-secondary border border-border-subtle rounded-xl p-4 flex items-center justify-between"
                  >
                    <div>
                      <h3 className="font-medium text-white">{setting.label}</h3>
                      <p className="text-sm text-text-muted">{setting.desc}</p>
                    </div>
                    <button
                      className={cn(
                        'w-12 h-6 rounded-full transition-colors relative',
                        setting.enabled ? 'bg-accent-primary' : 'bg-nova-input'
                      )}
                    >
                      <div
                        className={cn(
                          'size-5 bg-white rounded-full absolute top-0.5 transition-transform',
                          setting.enabled ? 'translate-x-6' : 'translate-x-0.5'
                        )}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'appearance' && (
            <div className="max-w-4xl space-y-6">
              <div>
                <h2 className="text-xl font-bold text-text-primary">Appearance</h2>
                <p className="text-sm text-text-muted mt-1">Customize the look and feel</p>
              </div>

              <div className="bg-nova-secondary border border-border-subtle rounded-xl p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-text-primary mb-3">Theme</label>
                  <div className="flex gap-3">
                    {[
                      { id: 'dark', label: 'Dark', icon: <Moon className="h-4 w-4" /> },
                      { id: 'light', label: 'Light', icon: <Sun className="h-4 w-4" /> },
                      { id: 'system', label: 'System', icon: <Monitor className="h-4 w-4" /> },
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setTheme(t.id as 'dark' | 'light' | 'system')}
                        className={cn(
                          'flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-all',
                          theme === t.id
                            ? 'bg-accent-primary border-accent-primary text-white shadow-lg shadow-accent-primary/25'
                            : 'bg-nova-input border-border-subtle text-text-muted hover:border-accent-primary/30 hover:text-text-primary'
                        )}
                      >
                        {t.icon}
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-border-subtle">
                  <label className="block text-sm font-medium text-text-primary mb-3">Accent Color</label>
                  <div className="flex gap-4">
                    {[
                      { id: 'nova-blue', name: 'Nova Blue', color: '#5865F2' },
                      { id: 'cyan', name: 'Cyan', color: '#00e5ff' },
                      { id: 'emerald', name: 'Emerald', color: '#23a55a' },
                      { id: 'amber', name: 'Amber', color: '#FEE75C' },
                    ].map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setAccentColor(c.id as 'nova-blue' | 'cyan' | 'emerald' | 'amber')}
                        className={cn(
                          'size-12 rounded-xl border-2 transition-all hover:scale-105',
                          accentColor === c.id
                            ? 'border-white scale-110 shadow-lg'
                            : 'border-transparent'
                        )}
                        style={{
                          backgroundColor: c.color,
                          boxShadow: accentColor === c.id ? `0 0 20px ${c.color}50` : undefined
                        }}
                        title={c.name}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-text-muted mt-3">
                    Selected: <span className="text-accent-primary font-medium">{
                      accentColor === 'nova-blue' ? 'Nova Blue' :
                      accentColor === 'cyan' ? 'Cyan' :
                      accentColor === 'emerald' ? 'Emerald' : 'Amber'
                    }</span>
                  </p>
                </div>

                <div className="pt-4 border-t border-border-subtle">
                  <label className="block text-sm font-medium text-text-primary mb-3">Preview</label>
                  <div className="bg-nova-bg border border-border-subtle rounded-lg p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-lg bg-accent-primary flex items-center justify-center text-white">
                        <Check className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-text-primary">Sample Component</p>
                        <p className="text-xs text-text-muted">This shows your current theme</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <span className="px-3 py-1 bg-accent-primary/20 text-accent-primary text-xs rounded-full">Active</span>
                      <span className="px-3 py-1 bg-nova-input text-text-muted text-xs rounded-full">Inactive</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
