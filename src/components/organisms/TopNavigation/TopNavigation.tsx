import * as React from 'react'
import { cn } from '@/utils/cn'
import { useNavigation, type Page } from '@/contexts/NavigationContext'
import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  id: string
  label: string
  page: Page
  icon?: LucideIcon
  badge?: number | string
  disabled?: boolean
}

export interface TopNavigationProps extends React.HTMLAttributes<HTMLElement> {
  /** Navigation items */
  items: NavItem[]
  /** Visual variant */
  variant?: 'pills' | 'tabs' | 'underline'
  /** Size */
  size?: 'sm' | 'md' | 'lg'
  /** Show icons */
  showIcons?: boolean
  /** Center items */
  centered?: boolean
}

const TopNavigation = React.forwardRef<HTMLElement, TopNavigationProps>(
  (
    {
      items,
      variant = 'pills',
      size = 'md',
      showIcons = true,
      centered = false,
      className,
      ...props
    },
    ref
  ) => {
    const { currentPage, navigate } = useNavigation()

    const sizeStyles = {
      sm: 'text-xs px-3 py-1.5 gap-1.5',
      md: 'text-sm px-4 py-2 gap-2',
      lg: 'text-base px-5 py-2.5 gap-2.5',
    }

    const variantStyles = {
      pills: {
        container: 'flex items-center gap-1 p-1 bg-nova-input rounded-full',
        item: 'rounded-full transition-all duration-200 cursor-pointer',
        active: 'bg-accent-primary text-white font-medium shadow-glow',
        inactive: 'text-text-muted hover:text-text-primary hover:bg-nova-hover',
      },
      tabs: {
        container: 'flex items-center gap-1 border-b border-border-subtle',
        item: 'border-b-2 border-transparent -mb-px transition-all duration-200 cursor-pointer',
        active: 'border-accent-primary text-accent-primary font-medium',
        inactive: 'text-text-muted hover:text-text-primary hover:border-border-hover',
      },
      underline: {
        container: 'flex items-center gap-4',
        item: 'border-b-2 border-transparent pb-2 transition-all duration-200 cursor-pointer',
        active: 'border-accent-primary text-text-primary font-medium',
        inactive: 'text-text-muted hover:text-text-primary',
      },
    }

    const styles = variantStyles[variant]

    return (
      <nav
        ref={ref}
        className={cn(styles.container, centered && 'justify-center', className)}
        {...props}
      >
        {items.map((item) => {
          const isActive = currentPage === item.page
          const Icon = item.icon

          return (
            <button
              key={item.id}
              onClick={() => !item.disabled && navigate(item.page)}
              className={cn(
                'flex items-center',
                sizeStyles[size],
                styles.item,
                isActive ? styles.active : styles.inactive,
                item.disabled && 'opacity-50 pointer-events-none'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              {showIcons && Icon && (
                <Icon className={cn(
                  size === 'sm' && 'h-3.5 w-3.5',
                  size === 'md' && 'h-4 w-4',
                  size === 'lg' && 'h-5 w-5'
                )} />
              )}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className={cn(
                  'ml-1 px-1.5 py-0.5 text-2xs font-medium rounded-full',
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-accent-primary/20 text-accent-primary'
                )}>
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>
    )
  }
)
TopNavigation.displayName = 'TopNavigation'

// Simple tab group without navigation context
export interface TabItem {
  id: string
  label: string
  icon?: LucideIcon
  disabled?: boolean
}

export interface TabNavigationProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  tabs: TabItem[]
  activeTab: string
  onChange: (tabId: string) => void
  variant?: 'pills' | 'tabs' | 'underline'
  size?: 'sm' | 'md' | 'lg'
  showIcons?: boolean
}

const TabNavigation = React.forwardRef<HTMLDivElement, TabNavigationProps>(
  (
    {
      tabs,
      activeTab,
      onChange,
      variant = 'pills',
      size = 'md',
      showIcons = true,
      className,
      ...props
    },
    ref
  ) => {
    const sizeStyles = {
      sm: 'text-xs px-3 py-1.5 gap-1.5',
      md: 'text-sm px-4 py-2 gap-2',
      lg: 'text-base px-5 py-2.5 gap-2.5',
    }

    const variantStyles = {
      pills: {
        container: 'flex items-center gap-1 p-1 bg-nova-input rounded-full',
        item: 'rounded-full transition-all duration-200 cursor-pointer',
        active: 'bg-accent-primary text-white font-medium shadow-glow',
        inactive: 'text-text-muted hover:text-text-primary hover:bg-nova-hover',
      },
      tabs: {
        container: 'flex items-center gap-1 border-b border-border-subtle',
        item: 'border-b-2 border-transparent -mb-px transition-all duration-200 cursor-pointer',
        active: 'border-accent-primary text-accent-primary font-medium',
        inactive: 'text-text-muted hover:text-text-primary hover:border-border-hover',
      },
      underline: {
        container: 'flex items-center gap-4',
        item: 'border-b-2 border-transparent pb-2 transition-all duration-200 cursor-pointer',
        active: 'border-accent-primary text-text-primary font-medium',
        inactive: 'text-text-muted hover:text-text-primary',
      },
    }

    const styles = variantStyles[variant]

    return (
      <div
        ref={ref}
        role="tablist"
        className={cn(styles.container, className)}
        {...props}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab
          const Icon = tab.icon

          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => !tab.disabled && onChange(tab.id)}
              className={cn(
                'flex items-center',
                sizeStyles[size],
                styles.item,
                isActive ? styles.active : styles.inactive,
                tab.disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              {showIcons && Icon && (
                <Icon className={cn(
                  size === 'sm' && 'h-3.5 w-3.5',
                  size === 'md' && 'h-4 w-4',
                  size === 'lg' && 'h-5 w-5'
                )} />
              )}
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    )
  }
)
TabNavigation.displayName = 'TabNavigation'

export { TopNavigation, TabNavigation }
