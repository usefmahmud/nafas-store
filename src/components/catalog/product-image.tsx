import { useState } from 'react'
import { cn } from '@/utils/cn'

export function ProductImage({ src, alt, className, priority }: { src?: string | null; alt: string; className?: string; priority?: boolean }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn('flex items-center justify-center bg-[radial-gradient(ellipse_at_30%_20%,#d9c5a8,transparent_60%),linear-gradient(145deg,#3a2c20,#1a1511)] text-gold', className)}
      >
        <span className="flex flex-col items-center gap-2 font-display text-lg">
          <span className="grid size-10 place-items-center rounded-full border border-gold/50 text-base">ن</span>
          <span className="font-latin text-[11px] tracking-[0.28em]">NAFAS</span>
        </span>
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setFailed(true)}
      className={cn('h-full w-full object-cover', className)}
    />
  )
}
