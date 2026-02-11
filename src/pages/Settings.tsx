import { useState, useEffect } from 'react'
import { cn } from '@/utils/cn'
import {
  Settings as SettingsIcon, Key, Shield, Bell, Palette, Database,
  Globe, Eye, EyeOff, Plus, Trash2, RefreshCw, Check, Copy,
  AlertTriangle, ExternalLink, Server, Zap, Sun, Moon, Monitor,
  Link2, GitBranch, Upload, Download, Clock, User, FolderSync
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { useTheme } from '@/contexts/ThemeContext'
import { useNavigation } from '@/contexts/NavigationContext'
import { useDbHealthCheck } from '@/hooks/useConvex'
import { useToast } from '@/contexts/ToastContext'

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
  { id: 'vps-relay', label: 'VPS Relay', icon: <FolderSync className="h-4 w-4" /> },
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
  const { navigate } = useNavigation()
  const [activeSection, setActiveSection] = useState('secrets')
  const [revealedSecrets, setRevealedSecrets] = useState<string[]>([])
  const [copied, setCopied] = useState<string | null>(null)
  const [secrets, setSecrets] = useState<Secret[]>(mockSecrets)
  const [isSyncing, setIsSyncing] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newSecret, setNewSecret] = useState({ name: '', value: '' })
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle')
  const { theme, accentColor, setTheme, setAccentColor } = useTheme()
  const dbHealth = useDbHealthCheck()
  const toast = useToast()

  // Security settings state - load from localStorage
  const [securitySettings, setSecuritySettings] = useState(() => {
    const stored = localStorage.getItem('nova-security-settings')
    return stored ? JSON.parse(stored) : {
      twoFactor: true,
      sessionTimeout: true,
      rateLimit: true,
      auditLog: false,
    }
  })

  // Notification settings state - load from localStorage
  const [notificationSettings, setNotificationSettings] = useState(() => {
    const stored = localStorage.getItem('nova-notification-settings')
    return stored ? JSON.parse(stored) : {
      agentStatus: true,
      taskComplete: true,
      errorAlerts: true,
      dailyDigest: false,
    }
  })

  // VPS Relay settings state - load from localStorage
  const [vpsRelaySettings, setVpsRelaySettings] = useState(() => {
    const stored = localStorage.getItem('nova-vps-relay-settings')
    return stored ? JSON.parse(stored) : {
      enabled: true,
      vpsHost: 'hostinger',
      vpsPath: '/home/nova/handoff',
      syncInterval: 60,
      autoCommit: true,
      autoPush: true,
      syncOnBash: true,
      syncOnWrite: true,
      syncOnEdit: true,
      openclawName: 'OpenClaw',
      openclawEmail: 'openclaw@novaops.space',
    }
  })
  const [vpsSyncStatus, setVpsSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle')
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null)
  const [vpsTestStatus, setVpsTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle')

  // Persist security settings
  useEffect(() => {
    localStorage.setItem('nova-security-settings', JSON.stringify(securitySettings))
  }, [securitySettings])

  // Persist notification settings
  useEffect(() => {
    localStorage.setItem('nova-notification-settings', JSON.stringify(notificationSettings))
  }, [notificationSettings])

  // Persist VPS relay settings
  useEffect(() => {
    localStorage.setItem('nova-vps-relay-settings', JSON.stringify(vpsRelaySettings))
  }, [vpsRelaySettings])

  // Load last sync time
  useEffect(() => {
    const stored = localStorage.getItem('nova-vps-last-sync')
    if (stored) setLastSyncTime(stored)
  }, [])

  const handleSyncSecrets = async () => {
    setIsSyncing(true)
    try {
      // Simulate sync
      await new Promise(resolve => setTimeout(resolve, 1500))
      toast.success('Secrets Synced', 'All secrets are up to date')
    } catch (error) {
      toast.error('Sync Failed', error instanceof Error ? error.message : 'Please try again')
    } finally {
      setIsSyncing(false)
    }
  }

  const handleAddSecret = () => {
    if (!newSecret.name || !newSecret.value) return
    try {
      const secret: Secret = {
        id: Date.now().toString(),
        name: newSecret.name,
        value: newSecret.value,
        lastUpdated: 'Just now',
        source: 'local',
      }
      setSecrets([...secrets, secret])
      setNewSecret({ name: '', value: '' })
      setShowAddModal(false)
      toast.success('Secret Added', `${secret.name} has been added successfully`)
    } catch (error) {
      toast.error('Failed to Add Secret', error instanceof Error ? error.message : 'Please try again')
    }
  }

  const handleDeleteSecret = (id: string) => {
    try {
      const secret = secrets.find(s => s.id === id)
      setSecrets(secrets.filter(s => s.id !== id))
      if (secret) {
        toast.success('Secret Deleted', `${secret.name} has been removed`)
      }
    } catch (error) {
      toast.error('Failed to Delete Secret', error instanceof Error ? error.message : 'Please try again')
    }
  }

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

  const handleVpsTest = async () => {
    setVpsTestStatus('testing')
    try {
      // In a real implementation, this would call the backend to test SSH connection
      await new Promise(resolve => setTimeout(resolve, 2000))
      setVpsTestStatus('success')
      toast.success('VPS Connected', `Successfully connected to ${vpsRelaySettings.vpsHost}`)
      setTimeout(() => setVpsTestStatus('idle'), 3000)
    } catch (error) {
      setVpsTestStatus('error')
      toast.error('Connection Failed', error instanceof Error ? error.message : 'Could not connect to VPS')
      setTimeout(() => setVpsTestStatus('idle'), 3000)
    }
  }

  const handleVpsSync = async () => {
    setVpsSyncStatus('syncing')
    try {
      // In a real implementation, this would trigger the sync script
      await new Promise(resolve => setTimeout(resolve, 1500))
      const now = new Date().toISOString()
      setLastSyncTime(now)
      localStorage.setItem('nova-vps-last-sync', now)
      setVpsSyncStatus('success')
      toast.success('Sync Complete', 'Project synced to VPS successfully')
      setTimeout(() => setVpsSyncStatus('idle'), 3000)
    } catch (error) {
      setVpsSyncStatus('error')
      toast.error('Sync Failed', error instanceof Error ? error.message : 'Could not sync to VPS')
      setTimeout(() => setVpsSyncStatus('idle'), 3000)
    }
  }

  const handlePullFromVps = async () => {
    setVpsSyncStatus('syncing')
    try {
      // Pull OpenClaw's commits back from VPS
      await new Promise(resolve => setTimeout(resolve, 2000))
      setVpsSyncStatus('success')
      toast.success('Pull Complete', 'OpenClaw commits pulled successfully')
      setTimeout(() => setVpsSyncStatus('idle'), 3000)
    } catch (error) {
      setVpsSyncStatus('error')
      toast.error('Pull Failed', error instanceof Error ? error.message : 'Could not pull from VPS')
      setTimeout(() => setVpsSyncStatus('idle'), 3000)
    }
  }

  return (
    <div className="h-screen flex flex-col bg-nova-bg overflow-hidden">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle px-6 bg-nova-secondary">
        <div className="flex items-center gap-4">
          <Button
            variant="secondary"
            size="icon"
            onClick={() => navigate('mission')}
            title="Back to Dashboard"
          >
            <SettingsIcon className="h-5 w-5 text-accent-primary" />
          </Button>
          <div>
            <h1 className="text-lg font-bold text-text-primary">Platform Settings</h1>
            <p className="text-xs text-text-muted">Manage secrets, integrations, and preferences</p>
          </div>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={() => navigate('agents')} title="View Profile" className="p-0">
          <Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" alt="User" size="sm" />
        </Button>
      </header>

      <main className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-72 shrink-0 border-r border-border-subtle bg-nova-secondary p-4">
          <div className="space-y-1">
            {sections.map((section) => (
              <Button
                key={section.id}
                variant={activeSection === section.id ? 'secondary' : 'ghost'}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  'w-full justify-start gap-3',
                  activeSection === section.id && 'text-accent-primary bg-accent-primary/20'
                )}
              >
                {section.icon}
                {section.label}
              </Button>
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
            <Button
              variant="ghost"
              size="sm"
              className="w-full mt-3 flex items-center justify-center gap-2"
              onClick={handleSyncSecrets}
              disabled={isSyncing}
            >
              <RefreshCw className={cn("h-3 w-3", isSyncing && "animate-spin")} />
              {isSyncing ? 'Syncing...' : 'Sync Secrets'}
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
                <Button className="flex items-center gap-2" onClick={() => setShowAddModal(true)}>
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
                    {secrets.map((secret) => (
                      <tr key={secret.id} className="border-b border-border-subtle/50 hover:bg-nova-input/50">
                        <td className="px-4 py-3">
                          <code className="text-sm text-accent-primary font-mono">{secret.name}</code>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <code className="text-sm text-text-muted font-mono">
                              {revealedSecrets.includes(secret.id) ? secret.value : '••••••••••••••••'}
                            </code>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => toggleReveal(secret.id)}
                            >
                              {revealedSecrets.includes(secret.id) ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              secret.source === 'doppler'
                                ? 'primary'
                                : secret.source === 'local'
                                ? 'warning'
                                : 'ghost'
                            }
                          >
                            {secret.source}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-text-muted">{secret.lastUpdated}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleCopy(secret.id, secret.value)}
                            >
                              {copied === secret.id ? (
                                <Check className="h-4 w-4 text-accent-success" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleDeleteSecret(secret.id)}
                              className="hover:text-accent-danger"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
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

          {activeSection === 'vps-relay' && (
            <div className="max-w-4xl space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white">VPS Relay</h2>
                <p className="text-sm text-text-muted mt-1">
                  Sync projects to VPS for OpenClaw continuity when Mac is offline
                </p>
              </div>

              {/* Connection Status Card */}
              <div className="bg-nova-secondary border border-border-subtle rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="size-12 bg-accent-primary/20 rounded-lg flex items-center justify-center">
                      <Server className="h-6 w-6 text-accent-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white">VPS Connection</h3>
                      <p className="text-sm text-text-muted">{vpsRelaySettings.vpsHost}:{vpsRelaySettings.vpsPath}</p>
                    </div>
                  </div>
                  <Badge variant={vpsRelaySettings.enabled ? 'success' : 'ghost'}>
                    {vpsRelaySettings.enabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border-subtle">
                  <div>
                    <span className="text-xs text-text-muted block mb-1">Last Sync</span>
                    <span className="text-sm text-white">
                      {lastSyncTime ? new Date(lastSyncTime).toLocaleString() : 'Never'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-text-muted block mb-1">Sync Interval</span>
                    <span className="text-sm text-white">{vpsRelaySettings.syncInterval}s (debounce)</span>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-border-subtle">
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2"
                    onClick={handleVpsTest}
                    disabled={vpsTestStatus === 'testing'}
                  >
                    {vpsTestStatus === 'testing' ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : vpsTestStatus === 'success' ? (
                      <Check className="h-4 w-4 text-accent-success" />
                    ) : vpsTestStatus === 'error' ? (
                      <AlertTriangle className="h-4 w-4 text-accent-danger" />
                    ) : (
                      <Link2 className="h-4 w-4" />
                    )}
                    {vpsTestStatus === 'testing' ? 'Testing...' : 'Test Connection'}
                  </Button>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2"
                    onClick={handleVpsSync}
                    disabled={vpsSyncStatus === 'syncing'}
                  >
                    {vpsSyncStatus === 'syncing' ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    Push to VPS
                  </Button>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2"
                    onClick={handlePullFromVps}
                    disabled={vpsSyncStatus === 'syncing'}
                  >
                    <Download className="h-4 w-4" />
                    Pull OpenClaw Commits
                  </Button>
                </div>
              </div>

              {/* VPS Settings */}
              <div className="bg-nova-secondary border border-border-subtle rounded-xl p-6 space-y-4">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <Server className="h-4 w-4" />
                  VPS Configuration
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-muted mb-1">SSH Host</label>
                    <Input
                      type="text"
                      value={vpsRelaySettings.vpsHost}
                      onChange={(e) => setVpsRelaySettings({ ...vpsRelaySettings, vpsHost: e.target.value })}
                      placeholder="hostinger"
                      className="font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-muted mb-1">Remote Path</label>
                    <Input
                      type="text"
                      value={vpsRelaySettings.vpsPath}
                      onChange={(e) => setVpsRelaySettings({ ...vpsRelaySettings, vpsPath: e.target.value })}
                      placeholder="/home/nova/handoff"
                      className="font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-muted mb-1">Sync Interval (seconds)</label>
                  <Input
                    type="number"
                    value={vpsRelaySettings.syncInterval}
                    onChange={(e) => setVpsRelaySettings({ ...vpsRelaySettings, syncInterval: parseInt(e.target.value) || 60 })}
                    min={10}
                    max={600}
                  />
                  <p className="text-xs text-text-muted mt-1">Debounce time between auto-syncs (min: 10s)</p>
                </div>
              </div>

              {/* OpenClaw Git Identity */}
              <div className="bg-nova-secondary border border-border-subtle rounded-xl p-6 space-y-4">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <User className="h-4 w-4" />
                  OpenClaw Git Identity
                </h3>
                <p className="text-sm text-text-muted">
                  Commits made by OpenClaw on VPS will use this identity for attribution
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-muted mb-1">Name</label>
                    <Input
                      type="text"
                      value={vpsRelaySettings.openclawName}
                      onChange={(e) => setVpsRelaySettings({ ...vpsRelaySettings, openclawName: e.target.value })}
                      placeholder="OpenClaw"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-muted mb-1">Email</label>
                    <Input
                      type="email"
                      value={vpsRelaySettings.openclawEmail}
                      onChange={(e) => setVpsRelaySettings({ ...vpsRelaySettings, openclawEmail: e.target.value })}
                      placeholder="openclaw@novaops.space"
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="bg-nova-bg rounded-lg p-3 font-mono text-xs text-text-muted">
                  <span className="text-accent-primary">git config</span> user.name "{vpsRelaySettings.openclawName}"<br />
                  <span className="text-accent-primary">git config</span> user.email "{vpsRelaySettings.openclawEmail}"
                </div>
              </div>

              {/* Auto-Sync Triggers */}
              <div className="bg-nova-secondary border border-border-subtle rounded-xl p-6 space-y-4">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Auto-Sync Triggers
                </h3>
                <p className="text-sm text-text-muted">
                  Automatically sync when Claude Code completes these actions
                </p>

                <div className="space-y-3">
                  {[
                    { key: 'enabled', label: 'Enable Auto-Sync', desc: 'Master switch for all auto-sync features' },
                    { key: 'autoCommit', label: 'Auto-Commit WIP', desc: 'Create WIP commit before syncing' },
                    { key: 'syncOnBash', label: 'Sync on Bash', desc: 'Trigger sync after Bash commands complete' },
                    { key: 'syncOnWrite', label: 'Sync on Write', desc: 'Trigger sync after file writes' },
                    { key: 'syncOnEdit', label: 'Sync on Edit', desc: 'Trigger sync after file edits' },
                  ].map((setting) => (
                    <div
                      key={setting.key}
                      className="flex items-center justify-between p-3 bg-nova-bg rounded-lg"
                    >
                      <div>
                        <h4 className="font-medium text-white text-sm">{setting.label}</h4>
                        <p className="text-xs text-text-muted">{setting.desc}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setVpsRelaySettings((prev: typeof vpsRelaySettings) => ({
                          ...prev,
                          [setting.key]: !prev[setting.key as keyof typeof prev]
                        }))}
                        className={cn(
                          'w-12 h-6 rounded-full p-0 relative',
                          vpsRelaySettings[setting.key as keyof typeof vpsRelaySettings]
                            ? 'bg-accent-success hover:bg-accent-success/90'
                            : 'bg-nova-input hover:bg-nova-input'
                        )}
                      >
                        <div
                          className={cn(
                            'size-5 bg-white rounded-full absolute top-0.5 transition-transform',
                            vpsRelaySettings[setting.key as keyof typeof vpsRelaySettings] ? 'translate-x-6' : 'translate-x-0.5'
                          )}
                        />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* How It Works */}
              <div className="bg-accent-primary/10 border border-accent-primary/20 rounded-xl p-4">
                <h4 className="font-bold text-white flex items-center gap-2 mb-3">
                  <GitBranch className="h-4 w-4 text-accent-primary" />
                  How Attribution Works
                </h4>
                <div className="text-sm text-text-muted space-y-2">
                  <p>1. <span className="text-white">You work on Mac</span> → commits as your identity</p>
                  <p>2. <span className="text-white">Auto-sync pushes to VPS</span> → code + .git folder via SCP</p>
                  <p>3. <span className="text-white">OpenClaw continues on VPS</span> → commits as OpenClaw identity</p>
                  <p>4. <span className="text-white">You pull back</span> → full git history with correct authorship</p>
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
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2"
                    onClick={() => window.open('https://dashboard.convex.dev/d/rare-bloodhound-226', '_blank')}
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Dashboard
                  </Button>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2"
                    disabled={connectionStatus === 'testing'}
                    onClick={() => {
                      setConnectionStatus('testing')
                      // Use the dbHealth query result to verify connection
                      if (dbHealth) {
                        setConnectionStatus('success')
                        toast.success('Connection Successful', `Connected to Convex (${(dbHealth as { agentCount: number }).agentCount || 0} agents)`)
                      } else {
                        // Still testing - dbHealth might be loading
                        setTimeout(() => {
                          setConnectionStatus('error')
                          toast.error('Connection Failed', 'Could not connect to Convex database')
                        }, 1000)
                      }
                      setTimeout(() => setConnectionStatus('idle'), 3000)
                    }}
                  >
                    {connectionStatus === 'testing' ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : connectionStatus === 'success' ? (
                      <Check className="h-4 w-4 text-accent-success" />
                    ) : connectionStatus === 'error' ? (
                      <AlertTriangle className="h-4 w-4 text-accent-danger" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    {connectionStatus === 'testing' ? 'Testing...' :
                     connectionStatus === 'success' ? `Connected! (${dbHealth?.agentCount || 0} agents)` :
                     connectionStatus === 'error' ? 'Failed' : 'Test Connection'}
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
                  { key: 'twoFactor', label: 'Two-Factor Authentication', desc: 'Add an extra layer of security' },
                  { key: 'sessionTimeout', label: 'Session Timeout', desc: 'Auto-logout after 30 minutes of inactivity' },
                  { key: 'rateLimit', label: 'API Rate Limiting', desc: 'Limit API requests per minute' },
                  { key: 'auditLog', label: 'Audit Logging', desc: 'Log all agent actions and API calls' },
                ].map((setting) => (
                  <div
                    key={setting.key}
                    className="bg-nova-secondary border border-border-subtle rounded-xl p-4 flex items-center justify-between"
                  >
                    <div>
                      <h3 className="font-medium text-white">{setting.label}</h3>
                      <p className="text-sm text-text-muted">{setting.desc}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSecuritySettings((prev: typeof securitySettings) => ({ ...prev, [setting.key]: !prev[setting.key as keyof typeof prev] }))}
                      className={cn(
                        'w-12 h-6 rounded-full p-0 relative',
                        securitySettings[setting.key as keyof typeof securitySettings] ? 'bg-accent-success hover:bg-accent-success/90' : 'bg-nova-input hover:bg-nova-input'
                      )}
                    >
                      <div
                        className={cn(
                          'size-5 bg-white rounded-full absolute top-0.5 transition-transform',
                          securitySettings[setting.key as keyof typeof securitySettings] ? 'translate-x-6' : 'translate-x-0.5'
                        )}
                      />
                    </Button>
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
                  { key: 'agentStatus', label: 'Agent Status Changes', desc: 'When an agent goes online/offline' },
                  { key: 'taskComplete', label: 'Task Completions', desc: 'When tasks are marked as done' },
                  { key: 'errorAlerts', label: 'Error Alerts', desc: 'Critical errors and failures' },
                  { key: 'dailyDigest', label: 'Daily Digest', desc: 'Summary of daily activities' },
                ].map((setting) => (
                  <div
                    key={setting.key}
                    className="bg-nova-secondary border border-border-subtle rounded-xl p-4 flex items-center justify-between"
                  >
                    <div>
                      <h3 className="font-medium text-white">{setting.label}</h3>
                      <p className="text-sm text-text-muted">{setting.desc}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setNotificationSettings((prev: typeof notificationSettings) => ({ ...prev, [setting.key]: !prev[setting.key as keyof typeof prev] }))}
                      className={cn(
                        'w-12 h-6 rounded-full p-0 relative',
                        notificationSettings[setting.key as keyof typeof notificationSettings] ? 'bg-accent-primary hover:bg-accent-primary/90' : 'bg-nova-input hover:bg-nova-input'
                      )}
                    >
                      <div
                        className={cn(
                          'size-5 bg-white rounded-full absolute top-0.5 transition-transform',
                          notificationSettings[setting.key as keyof typeof notificationSettings] ? 'translate-x-6' : 'translate-x-0.5'
                        )}
                      />
                    </Button>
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
                      <Button
                        key={t.id}
                        variant={theme === t.id ? 'primary' : 'secondary'}
                        onClick={() => setTheme(t.id as 'dark' | 'light' | 'system')}
                        className={cn(
                          'gap-2',
                          theme === t.id && 'shadow-lg shadow-accent-primary/25'
                        )}
                      >
                        {t.icon}
                        {t.label}
                      </Button>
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
                      <Button
                        key={c.id}
                        variant="ghost"
                        size="icon"
                        onClick={() => setAccentColor(c.id as 'nova-blue' | 'cyan' | 'emerald' | 'amber')}
                        className={cn(
                          'size-12 rounded-xl border-2 transition-all hover:scale-105 p-0',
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

      {/* Add Secret Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative w-full max-w-md bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Add New Secret</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Name</label>
                <Input
                  type="text"
                  value={newSecret.name}
                  onChange={(e) => setNewSecret({ ...newSecret, name: e.target.value })}
                  placeholder="e.g., API_KEY"
                  className="font-mono"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1">Value</label>
                <Input
                  type="password"
                  value={newSecret.value}
                  onChange={(e) => setNewSecret({ ...newSecret, value: e.target.value })}
                  placeholder="Enter secret value..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="ghost" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button onClick={handleAddSecret} disabled={!newSecret.name || !newSecret.value}>Add Secret</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
