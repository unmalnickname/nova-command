import { cn } from '@/utils/cn'

interface UnreadDividerProps {
  count?: number
  className?: string
}

export const UnreadDivider = ({ count, className }: UnreadDividerProps) => {
  return (
    <div
      className={cn(
        'flex items-center gap-3 my-2',
        className
      )}
    >
      <div className="flex-1 h-px bg-accent-danger" />
      <span className="text-xs font-semibold text-accent-danger uppercase tracking-wide px-2">
        {count ? `${count} new message${count !== 1 ? 's' : ''}` : 'New'}
      </span>
      <div className="flex-1 h-px bg-accent-danger" />
    </div>
  )
}

export default UnreadDivider
