import * as React from 'react'
import { cn } from '@/utils/cn'

/**
 * Standard Layout Dimensions for Nova Command
 *
 * | Element        | Width/Height | Tailwind    |
 * |----------------|--------------|-------------|
 * | Server Rail    | 72px         | w-[72px]    |
 * | Left Sidebar   | 288px        | w-72        |
 * | Right Panel    | 320px        | w-80        |
 * | Header         | 56px         | h-14        |
 */

export const LAYOUT = {
  serverRail: 'w-[72px]',
  sidebar: 'w-72',        // 288px
  rightPanel: 'w-80',     // 320px
  header: 'h-14',         // 56px
} as const

// Main app container - always use this as root
export interface AppShellProps {
  children: React.ReactNode
  className?: string
}

export const AppShell = ({ children, className }: AppShellProps) => (
  <div className={cn('h-screen flex overflow-hidden bg-nova-bg', className)}>
    {children}
  </div>
)

// Left sidebar container
export interface SidebarProps {
  children: React.ReactNode
  className?: string
  width?: 'default' | 'narrow' | 'wide'
}

const sidebarWidths = {
  narrow: 'w-64',   // 256px
  default: 'w-72',  // 288px - standard
  wide: 'w-80',     // 320px
}

export const Sidebar = ({ children, className, width = 'default' }: SidebarProps) => (
  <aside className={cn(
    'flex-shrink-0 flex flex-col border-r border-border-subtle bg-nova-secondary',
    'hidden md:flex',
    sidebarWidths[width],
    className
  )}>
    {children}
  </aside>
)

// Right panel container
export interface RightPanelProps {
  children: React.ReactNode
  className?: string
  width?: 'default' | 'narrow'
  /** Hide on smaller screens */
  responsive?: boolean
}

const rightPanelWidths = {
  narrow: 'w-72',   // 288px
  default: 'w-80',  // 320px - standard
}

export const RightPanel = ({
  children,
  className,
  width = 'default',
  responsive = true
}: RightPanelProps) => (
  <aside className={cn(
    'flex-shrink-0 flex flex-col border-l border-border-subtle bg-nova-secondary overflow-hidden',
    rightPanelWidths[width],
    responsive && 'hidden xl:flex',
    className
  )}>
    {children}
  </aside>
)

// Main content area
export interface MainContentProps {
  children: React.ReactNode
  className?: string
}

export const MainContent = ({ children, className }: MainContentProps) => (
  <main className={cn('flex-1 flex flex-col min-w-0 overflow-hidden', className)}>
    {children}
  </main>
)

// Standard header
export interface HeaderProps {
  children: React.ReactNode
  className?: string
}

export const Header = ({ children, className }: HeaderProps) => (
  <header className={cn(
    'h-14 flex-shrink-0 flex items-center justify-between px-4 border-b border-border-subtle bg-nova-bg',
    className
  )}>
    {children}
  </header>
)

// Content body (scrollable area below header)
export interface ContentBodyProps {
  children: React.ReactNode
  className?: string
  scrollable?: boolean
}

export const ContentBody = ({ children, className, scrollable = true }: ContentBodyProps) => (
  <div className={cn(
    'flex-1',
    scrollable && 'overflow-y-auto',
    className
  )}>
    {children}
  </div>
)

// Sidebar header
export interface SidebarHeaderProps {
  children: React.ReactNode
  className?: string
}

export const SidebarHeader = ({ children, className }: SidebarHeaderProps) => (
  <div className={cn(
    'h-14 flex-shrink-0 flex items-center px-4 border-b border-border-subtle',
    className
  )}>
    {children}
  </div>
)

// Sidebar body (scrollable)
export interface SidebarBodyProps {
  children: React.ReactNode
  className?: string
}

export const SidebarBody = ({ children, className }: SidebarBodyProps) => (
  <div className={cn('flex-1 overflow-y-auto', className)}>
    {children}
  </div>
)

// Sidebar footer
export interface SidebarFooterProps {
  children: React.ReactNode
  className?: string
}

export const SidebarFooter = ({ children, className }: SidebarFooterProps) => (
  <div className={cn(
    'flex-shrink-0 border-t border-border-subtle p-4',
    className
  )}>
    {children}
  </div>
)
