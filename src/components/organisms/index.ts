// Organisms - complex composed components
export { Sidebar } from './Sidebar'
export type { SidebarProps, ChannelGroup, SidebarUser } from './Sidebar'
export type { Channel as SidebarChannel, Agent as SidebarAgent } from './Sidebar'

export { MessageList } from './MessageList'
export type { MessageListProps, Message } from './MessageList'

export { KanbanColumn, KanbanBoard } from './KanbanColumn'
export type { KanbanColumnProps, KanbanBoardProps, KanbanTask } from './KanbanColumn'

export { CommandPalette } from './CommandPalette'
export type { CommandPaletteProps } from './CommandPalette'

export { ServerRail } from './ServerRail'
export type { ServerRailProps, Server } from './ServerRail'

export { ChannelSidebar } from './ChannelSidebar'
export type { ChannelSidebarProps, ChannelCategory } from './ChannelSidebar'
export type { Channel as ChannelSidebarChannel } from './ChannelSidebar'

export { TelemetryPanel } from './TelemetryPanel'
export type { TelemetryPanelProps, Agent } from './TelemetryPanel'

export { ActivityFeed } from './ActivityFeed'
export type { ActivityFeedProps, ActivityMessage } from './ActivityFeed'

export { ThreadPanel } from './ThreadPanel'
export type { ThreadPanelProps, ThreadReply } from './ThreadPanel'

export { ContextPanel } from './ContextPanel'
export type { ContextPanelProps, ChannelMember, PinnedMessage, LinkedTask } from './ContextPanel'

export { ChatChannel } from './ChatChannel'
export type { ChatChannelProps } from './ChatChannel'

export { AgentStream } from './AgentStream'
export type { AgentStreamProps, StreamStatus, StreamEvent } from './AgentStream'

export { DelegationModal } from './DelegationModal'
export type { DelegationModalProps, Agent as DelegationAgent } from './DelegationModal'

export { TopNavigation, TabNavigation } from './TopNavigation'
export type { TopNavigationProps, TabNavigationProps, NavItem, TabItem } from './TopNavigation'
