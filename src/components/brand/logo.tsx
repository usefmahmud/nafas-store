import { cn } from '@/utils/cn'

export function Logo({ light = false, compact = false, className }: { light?: boolean; compact?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className={cn('grid size-10 place-items-center rounded-full border', light ? 'border-gold/50 text-gold' : 'border-gold-deep/40 text-gold-deep')}>
        <svg viewBox="0 0 32 32" className="size-6" fill="none" aria-hidden="true">
          <path d="M16 4c4.6 5.3 7.2 9.9 7.2 14.3A7.2 7.2 0 0 1 16 25.5a7.2 7.2 0 0 1-7.2-7.2C8.8 13.9 11.4 9.3 16 4Z" stroke="currentColor" strokeWidth="1.4" />
          <path d="M16 16.5c1.7 1.5 2.4 2.9 2.4 4.2a2.4 2.4 0 0 1-4.8 0c0-1.3.7-2.7 2.4-4.2Z" fill="currentColor" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn('font-display text-[26px] font-bold leading-[0.9]', light ? 'text-bg' : 'text-ink')}>نَفَس</span>
        {!compact && <span className={cn('mt-1 font-latin text-[10px] font-semibold tracking-[0.34em]', light ? 'text-gold' : 'text-gold-deep')}>NAFAS</span>}
      </span>
    </span>
  )
}
