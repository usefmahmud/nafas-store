import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

const suggestions = ['عود أسود', 'ورد وذهـب', 'مسك أبيض', 'ليالي العنبر', 'ياسمين']

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [value, setValue] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) setValue('')
  }, [open])

  function submit(event: FormEvent) {
    event.preventDefault()
    const q = value.trim()
    onOpenChange(false)
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideClose className="top-[12%] max-w-2xl translate-y-0 border-line bg-bg p-0 sm:p-0">
        <DialogTitle className="sr-only">ابحث في المتجر</DialogTitle>
        <form onSubmit={submit} className="flex items-center gap-2 border-b border-line px-4 py-3 sm:px-5">
          <Search size={20} className="shrink-0 text-gold-deep" aria-hidden="true" />
          <input
            autoFocus
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="ابحث عن عطر، عائلة، أو مكوّن…"
            aria-label="بحث في المتجر"
            className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70"
          />
          <button type="button" onClick={() => onOpenChange(false)} aria-label="إغلاق البحث" className="grid size-11 place-items-center rounded-full text-muted hover:bg-surface-2">
            <X size={18} />
          </button>
        </form>
        <div className="p-5">
          <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-muted">اقتراحات شائعة</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setValue(s)}
                className="min-h-10 rounded-full border border-line px-4 text-xs font-medium text-ink transition-colors hover:border-gold hover:bg-surface"
              >
                {s}
              </button>
            ))}
          </div>
          <Button type="submit" variant="gold" className="mt-5 w-full">
            ابحث في المجموعة
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
