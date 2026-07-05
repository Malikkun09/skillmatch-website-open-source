import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number
  className?: string
  color?: 'brand' | 'emerald' | 'amber'
}

export function ProgressBar({ value, className, color = 'brand' }: ProgressBarProps) {
  const colors = {
    brand: 'bg-brand-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
  }

  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-slate-100', className)}>
      <div
        className={cn('h-full rounded-full transition-all duration-500', colors[color])}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}
