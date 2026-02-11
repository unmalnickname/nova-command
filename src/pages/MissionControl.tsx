import { useState } from 'react'
import { getTodayFormatted } from '@/utils/date'
import { DevHighlight } from '@/components/dev'
import { useNavigation } from '@/contexts/NavigationContext'
import { useToast } from '@/contexts/ToastContext'
import { Button } from '@/components/atoms/Button'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { ActivityFeed } from '@/components/organisms/ActivityFeed'

// Feature hooks
import {
  useAgentsForTelemetry,
  useAgentMetrics,
} from '@/features/agents/hooks'
import {
  useChannelMessages,
} from '@/features/messages/hooks'
import {
  useChannelByName,
} from '@/features/channels/hooks'
import {
  useLinkedChannelTasks,
} from '@/features/tasks/hooks'

import { useClaudeFlowTelemetry } from '@/hooks/useClaudeFlow'

// Mock data
import {
  fallbackAgents,
  mockMessages,
} from '@/mocks'

// Types
import type { Id } from '../../convex/_generated/dataModel'


// Icons
import {
  Bot,
  LayoutGrid,
  Radio,
  Zap,
  TrendingUp,
  MessageSquare,
  CheckCircle,
  Clock,
  ArrowRight,
  Activity,
  BarChart3,
  Target,
  Cpu,
  Hash,
} from 'lucide-react'

// ============================================
// TYPES
// ============================================

interface DashboardStats {
  activeAgents: number
  totalAgents: number
  runningTasks: number
  totalTasks: number
  messagesToday: number
  voiceUsers: number
  costPerHour: string
  uptime: string
}

interface RecentActivity {
  id: string
  type: 'agent' | 'task' | 'message' | 'system'
  title: string
  description: string
  timestamp: string
  icon?: React.ReactNode
}

// ============================================
// COMPONENT
// ============================================

export const MissionControl = () => {
  const { navigate, openCommandPalette } = useNavigation()
  const toast = useToast()
  const [activeTimeRange, setActiveTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h')

  // ============================================
  // DATA FETCHING
  // ============================================

  // Agents
  const { data: agents, isLoading: agentsLoading } = useAgentsForTelemetry()
  const { activeAgents, totalAgents } = useAgentMetrics()

  // Channel & Messages
  const channelFromConvex = useChannelByName('mission-control')
  const channelId = channelFromConvex?._id as Id<"channels"> | undefined
  const { data: convexMessages, isLoading: messagesLoading } = useChannelMessages(channelId)

  // Tasks
  const linkedTasks = useLinkedChannelTasks(channelId)

  // Claude-Flow
  const { isLoading: claudeFlowLoading } = useClaudeFlowTelemetry()
  const isTelemetryLoading = agentsLoading || claudeFlowLoading

  // Stats
  const stats: DashboardStats = {
    activeAgents: activeAgents || 0,
    totalAgents: totalAgents || 0,
    runningTasks: linkedTasks?.filter(t => t.status === 'in_progress').length || 0,
    totalTasks: linkedTasks?.length || 0,
    messagesToday: convexMessages?.filter(m => {
      const msgDate = new Date(m.timestamp)
      const today = new Date()
      return msgDate.toDateString() === today.toDateString()
    }).length || 0,
    voiceUsers: 4, // Mock data
    costPerHour: '$4.20',
    uptime: '99.9%',
  }

  // Recent activity
  const recentActivity: RecentActivity[] = [
    {
      id: '1',
      type: 'agent',
      title: 'Research-Bot completed analysis',
      description: 'Finished processing 1,247 documents',
      timestamp: '2 min ago',
      icon: <Bot className="h-4 w-4 text-accent-primary" />,
    },
    {
      id: '2',
      type: 'task',
      title: 'Task #452 moved to Done',
      description: 'API integration completed by Dev-Ops',
      timestamp: '5 min ago',
      icon: <CheckCircle className="h-4 w-4 text-accent-success" />,
    },
    {
      id: '3',
      type: 'message',
      title: 'New message in #agent-chat',
      description: 'Friday: "Analysis complete, ready for review"',
      timestamp: '12 min ago',
      icon: <MessageSquare className="h-4 w-4 text-accent-info" />,
    },
    {
      id: '4',
      type: 'system',
      title: 'System backup completed',
      description: 'All data backed up to S3 successfully',
      timestamp: '1 hour ago',
      icon: <Activity className="h-4 w-4 text-text-muted" />,
    },
  ]

  // Quick actions
  const quickActions = [
    { label: 'Deploy Agent', icon: Bot, onClick: () => navigate('agents'), color: 'bg-accent-primary' },
    { label: 'New Task', icon: Target, onClick: () => navigate('channels'), color: 'bg-accent-success' },
    { label: 'Join Voice', icon: Radio, onClick: () => navigate('voice'), color: 'bg-accent-info' },
    { label: 'View Reports', icon: BarChart3, onClick: () => navigate('channels'), color: 'bg-accent-warning' },
  ]

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="h-screen flex flex-col bg-nova-bg overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b border-border-subtle bg-nova-secondary flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-accent-primary flex items-center justify-center">
              <LayoutGrid className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-lg font-bold text-white">Mission Control</h1>
          </div>
          <Badge variant="ghost" className="text-xs">
            <Activity className="h-3 w-3 mr-1 text-accent-success" />
            Live
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted mr-2">Time range:</span>
          {(['1h', '24h', '7d', '30d'] as const).map((range) => (
            <Button
              key={range}
              variant={activeTimeRange === range ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setActiveTimeRange(range)}
              className={activeTimeRange === range ? 'text-accent-primary' : ''}
            >
              {range}
            </Button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          
          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <StatCard
              label="Active Agents"
              value={isTelemetryLoading ? '-' : `${stats.activeAgents}/${stats.totalAgents}`}
              icon={<Bot className="h-5 w-5" />}
              trend="+2 today"
              trendUp={true}
              onClick={() => navigate('agents')}
            />
            <StatCard
              label="Running Tasks"
              value={isTelemetryLoading ? '-' : `${stats.runningTasks}`}
              icon={<Target className="h-5 w-5" />}
              subtext={`of ${stats.totalTasks} total`}
              onClick={() => navigate('channels')}
            />
            <StatCard
              label="Messages Today"
              value={messagesLoading ? '-' : `${stats.messagesToday}`}
              icon={<MessageSquare className="h-5 w-5" />}
              trend="+12%"
              trendUp={true}
              onClick={() => navigate('channels')}
            />
            <StatCard
              label="Voice Users"
              value={`${stats.voiceUsers}`}
              icon={<Radio className="h-5 w-5" />}
              subtext="in 2 rooms"
              onClick={() => navigate('voice')}
            />
            <StatCard
              label="Cost/Hour"
              value={stats.costPerHour}
              icon={<TrendingUp className="h-5 w-5" />}
              trend="-5%"
              trendUp={true}
              onClick={() => toast.info('Cost Analytics', 'Detailed billing dashboard coming soon')}
            />
            <StatCard
              label="Uptime"
              value={stats.uptime}
              icon={<Clock className="h-5 w-5" />}
              subtext="Last 30 days"
              onClick={() => toast.info('System Status', 'Detailed uptime monitoring coming soon')}
            />
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <Button
                key={action.label}
                variant="ghost"
                onClick={action.onClick}
                className="h-auto py-4 px-4 justify-start gap-3 bg-nova-secondary hover:bg-nova-input border border-border-subtle"
              >
                <div className={`size-10 rounded-lg ${action.color} flex items-center justify-center shrink-0`}>
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <div className="text-left">
                  <span className="block text-sm font-medium text-white">{action.label}</span>
                  <ArrowRight className="h-3 w-3 text-text-muted mt-1" />
                </div>
              </Button>
            ))}
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Activity Chart Area */}
            <div className="lg:col-span-2 space-y-6">
              {/* Activity Timeline */}
              <DevHighlight
                componentName="ActivityFeed"
                filePath="src/components/organisms/ActivityFeed"
                changeType="added"
                description="Compact activity feed for dashboard overview"
              >
                <section className="bg-nova-secondary rounded-xl border border-border-subtle overflow-hidden">
                  <div className="h-12 px-4 border-b border-border-subtle flex items-center justify-between">
                    <h2 className="font-semibold text-white flex items-center gap-2">
                      <Activity className="h-4 w-4 text-accent-primary" />
                      Live Activity
                    </h2>
                    <Button variant="ghost" size="sm" onClick={() => navigate('channels')}>
                      View All
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                  <div className="h-96">
                    <ActivityFeed
                      channelName="mission-control"
                      channelDescription="Real-time system activity"
                      messages={convexMessages.length > 0 ? convexMessages.slice(0, 20) : mockMessages.slice(0, 20)}
                      currentDate={getTodayFormatted('long')}
                      onSendMessage={async () => {}}
                      typingAgents={[]}
                      onSearch={openCommandPalette}
                    />
                  </div>
                </section>
              </DevHighlight>

              {/* Agent Performance */}
              <section className="bg-nova-secondary rounded-xl border border-border-subtle p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-white flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-accent-primary" />
                    Agent Performance
                  </h2>
                  <Button variant="ghost" size="sm" onClick={() => navigate('agents')}>
                    Manage Agents
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(agents || fallbackAgents).slice(0, 3).map((agent) => (
                    <div
                      key={agent.id}
                      className="bg-nova-bg rounded-lg p-3 border border-border-subtle hover:border-accent-primary/50 transition-colors cursor-pointer"
                      onClick={() => navigate('agents')}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <Avatar src={agent.avatar} alt={agent.name} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{agent.name}</p>
                          <p className="text-xs text-text-muted truncate">{agent.role}</p>
                        </div>
                        <div className={`size-2 rounded-full ${agent.status === 'online' ? 'bg-accent-success' : agent.status === 'busy' ? 'bg-accent-warning' : 'bg-text-muted'}`} />
                      </div>
                      <div className="flex items-center justify-between text-xs text-text-muted">
                        <span>Status: {agent.statusText || 'Active'}</span>
                        <span>{agent.isHealthy ? 'Healthy' : 'Issues'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-6">
              {/* Recent Activity */}
              <section className="bg-nova-secondary rounded-xl border border-border-subtle p-4">
                <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-accent-warning" />
                  Recent Activity
                </h2>
                <div className="space-y-3">
                  {recentActivity.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 p-2 rounded-lg hover:bg-nova-bg transition-colors cursor-pointer"
                    >
                      <div className="size-8 rounded-lg bg-nova-bg flex items-center justify-center shrink-0">
                        {activity.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white truncate">{activity.title}</p>
                        <p className="text-xs text-text-muted truncate">{activity.description}</p>
                        <p className="text-xs text-text-muted/60 mt-1">{activity.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Active Channels */}
              <section className="bg-nova-secondary rounded-xl border border-border-subtle p-4">
                <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <Hash className="h-4 w-4 text-accent-info" />
                  Active Channels
                </h2>
                <div className="space-y-2">
                  {['general', 'agent-chat', 'random'].map((channel) => (
                    <Button
                      key={channel}
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate('channels')}
                      className="w-full justify-between text-text-muted hover:text-white"
                    >
                      <span className="flex items-center gap-2">
                        <Hash className="h-4 w-4" />
                        #{channel}
                      </span>
                      <Badge variant="default" size="sm">
                        {channel === 'agent-chat' ? '3' : channel === 'general' ? '12' : '0'}
                      </Badge>
                    </Button>
                  ))}
                </div>
              </section>

              {/* System Status */}
              <section className="bg-nova-secondary rounded-xl border border-border-subtle p-4">
                <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-accent-success" />
                  System Status
                </h2>
                <div className="space-y-3">
                  {[
                    { name: 'API Gateway', status: 'Operational', healthy: true },
                    { name: 'Agent Workers', status: 'Active', healthy: true },
                    { name: 'Database', status: 'Operational', healthy: true },
                    { name: 'Voice Servers', status: 'Degraded', healthy: false },
                  ].map((service) => (
                    <div key={service.name} className="flex items-center justify-between">
                      <span className="text-sm text-text-muted">{service.name}</span>
                      <div className="flex items-center gap-2">
                        <div className={`size-2 rounded-full ${service.healthy ? 'bg-accent-success' : 'bg-accent-warning'}`} />
                        <span className={`text-xs ${service.healthy ? 'text-accent-success' : 'text-accent-warning'}`}>
                          {service.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

// ============================================
// SUBCOMPONENTS
// ============================================

interface StatCardProps {
  label: string
  value: string
  icon: React.ReactNode
  trend?: string
  trendUp?: boolean
  subtext?: string
  onClick: () => void
}

function StatCard({ label, value, icon, trend, trendUp, subtext, onClick }: StatCardProps) {
  return (
    <button
      onClick={onClick}
      className="bg-nova-secondary rounded-xl border border-border-subtle p-4 text-left hover:border-accent-primary/50 transition-all hover:shadow-lg hover:shadow-accent-primary/5"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="text-text-muted">{icon}</div>
        {trend && (
          <span className={`text-xs font-medium ${trendUp ? 'text-accent-success' : 'text-accent-danger'}`}>
            {trend}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-xs text-text-muted">{label}</div>
      {subtext && <div className="text-xs text-text-muted/60 mt-1">{subtext}</div>}
    </button>
  )
}
