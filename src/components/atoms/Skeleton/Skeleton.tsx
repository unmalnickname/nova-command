import * as React from 'react'
import { cn } from '@/utils/cn'

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string | number
  height?: string | number
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded'
  animate?: boolean
}

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ width, height, variant = 'text', animate = true, className, style, ...props }, ref) => {
    const variantStyles = {
      text: 'rounded',
      circular: 'rounded-full',
      rectangular: 'rounded-none',
      rounded: 'rounded-lg',
    }

    return (
      <div
        ref={ref}
        className={cn('bg-nova-input', animate && 'skeleton', variantStyles[variant], className)}
        style={{
          width: width ?? (variant === 'circular' ? height : '100%'),
          height: height ?? (variant === 'text' ? '1em' : undefined),
          ...style,
        }}
        aria-hidden="true"
        {...props}
      />
    )
  }
)
Skeleton.displayName = 'Skeleton'

export interface TextSkeletonProps {
  lines?: number
  lastLineWidth?: string
  lineHeight?: string | number
  gap?: string | number
  animate?: boolean
  className?: string
}

const TextSkeleton = React.forwardRef<HTMLDivElement, TextSkeletonProps>(
  ({ lines = 3, lastLineWidth = '60%', lineHeight = '1rem', gap = '0.5rem', animate = true, className }, ref) => (
    <div ref={ref} className={cn('space-y-2', className)} style={{ gap }}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} variant="text" height={lineHeight} width={i === lines - 1 ? lastLineWidth : '100%'} animate={animate} />
      ))}
    </div>
  )
)
TextSkeleton.displayName = 'TextSkeleton'

export interface AvatarSkeletonProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  animate?: boolean
  className?: string
}

const sizeMap = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64 }

const AvatarSkeleton = React.forwardRef<HTMLDivElement, AvatarSkeletonProps>(
  ({ size = 'md', animate = true, className }, ref) => (
    <Skeleton ref={ref} variant="circular" width={sizeMap[size]} height={sizeMap[size]} animate={animate} className={className} />
  )
)
AvatarSkeleton.displayName = 'AvatarSkeleton'

export interface CardSkeletonProps {
  showAvatar?: boolean
  lines?: number
  showActions?: boolean
  animate?: boolean
  className?: string
}

const CardSkeleton = React.forwardRef<HTMLDivElement, CardSkeletonProps>(
  ({ showAvatar = true, lines = 2, showActions = false, animate = true, className }, ref) => (
    <div ref={ref} className={cn('p-4 rounded-lg bg-nova-card border border-border-subtle', className)}>
      <div className="flex items-start gap-3">
        {showAvatar && <AvatarSkeleton size="md" animate={animate} />}
        <div className="flex-1 space-y-2">
          <Skeleton width="40%" height="1rem" animate={animate} />
          <TextSkeleton lines={lines} animate={animate} />
        </div>
      </div>
      {showActions && (
        <div className="flex gap-2 mt-4">
          <Skeleton width={80} height={32} variant="rounded" animate={animate} />
          <Skeleton width={80} height={32} variant="rounded" animate={animate} />
        </div>
      )}
    </div>
  )
)
CardSkeleton.displayName = 'CardSkeleton'

const AgentCardSkeleton = React.forwardRef<HTMLDivElement, { animate?: boolean; className?: string }>(
  ({ animate = true, className }, ref) => (
    <div ref={ref} className={cn('flex items-center gap-3 p-3 rounded-lg bg-nova-card border border-border-subtle', className)}>
      <AvatarSkeleton size="md" animate={animate} />
      <div className="flex-1 space-y-2">
        <Skeleton width="60%" height="0.875rem" animate={animate} />
        <Skeleton width="40%" height="0.75rem" animate={animate} />
      </div>
      <Skeleton width={60} height={24} variant="rounded" animate={animate} />
    </div>
  )
)
AgentCardSkeleton.displayName = 'AgentCardSkeleton'

// Aliases for backwards compatibility
const SkeletonAgent = AgentCardSkeleton
const SkeletonMetricCard = CardSkeleton

export {
  Skeleton,
  TextSkeleton,
  AvatarSkeleton,
  CardSkeleton,
  AgentCardSkeleton,
  // Aliases
  SkeletonAgent,
  SkeletonMetricCard,
}
