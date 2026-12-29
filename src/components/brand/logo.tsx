import { cn } from '@/utils/cn'

export function Logo({ light = false, compact = false, className }: { light?: boolean; compact?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 32 32" className={cn('size-7 shrink-0', light ? 'text-gold' : 'text-gold-deep')} fill="none" aria-hidden="true">
        <path d="M16 3c4.9 5.7 7.6 10.6 7.6 15.2A7.6 7.6 0 0 1 16 25.8a7.6 7.6 0 0 1-7.6-7.6C8.4 13.6 11.1 8.7 16 3Z" stroke="currentColor" strokeWidth="1.4" />
        <path d="M16 16.2c1.8 1.6 2.6 3.1 2.6 4.5a2.6 2.6 0 0 1-5.2 0c0-1.4.8-2.9 2.6-4.5Z" fill="currentColor" />
        <path d="M16 26v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={cn('font-display text-[27px] font-normal leading-[0.95]', light ? 'text-bg' : 'text-ink')}>نَفَس</span>
        {!compact && <span className={cn('mt-1 font-latin text-[10px] font-medium tracking-[0.22em]', light ? 'text-gold' : 'text-gold-deep')}>NAFAS</span>}
      </span>
    </span>
  )
}
