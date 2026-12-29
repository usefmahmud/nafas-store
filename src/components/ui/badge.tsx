import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'neutral' | 'gold' | 'dark' | 'success' | 'danger' | 'outline'; className?: string }) {
  const tones: Record<string, string> = {
    neutral: 'bg-surface-2 text-ink',
    gold: 'bg-gold-deep text-white',
    dark: 'bg-ink text-bg',
    success: 'bg-[#e4efe6] text-success',
    danger: 'bg-[#f6e3e0] text-danger',
    outline: 'border border-line text-muted',
  }
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none', tones[tone], className)}>
      {children}
    </span>
  )
}
