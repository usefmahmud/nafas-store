import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Mail, Reply } from 'lucide-react'
import { toast } from 'sonner'
import { fetchContactMessages, updateContactMessage } from '@/services/api'
import { Badge } from '@/components/ui/badge'
import { formatDateTime } from '@/utils/format'
import type { ContactMessage } from '@/types'

const labels: Record<string, string> = { new: 'جديدة', replied: 'تم الرد', archived: 'مؤرشفة' }

export function AdminMessages() {
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: ['admin-messages'], queryFn: fetchContactMessages })
  const [filter, setFilter] = useState('all')
  const messages = (query.data ?? []).filter((m) => filter === 'all' || m.status === filter)

  async function setStatus(m: ContactMessage, status: ContactMessage['status']) {
    try {
      await updateContactMessage(m.id, status)
      await queryClient.invalidateQueries({ queryKey: ['admin-messages'] })
      toast.success('تم تحديث حالة الرسالة')
    } catch (err) { toast.error(err instanceof Error ? err.message : 'تعذر التحديث') }
  }

  return (
    <div className="space-y-5">
      <div><h2 className="m-0 font-display text-3xl font-bold">رسائل العملاء</h2><p className="m-0 mt-1 text-xs text-muted">{(query.data ?? []).filter((m) => m.status === 'new').length} رسالة جديدة</p></div>
      <div className="flex flex-wrap gap-2">
        {[['all', 'الكل'], ['new', 'جديدة'], ['replied', 'تم الرد'], ['archived', 'مؤرشفة']].map(([v, l]) => (
          <button key={v} type="button" onClick={() => setFilter(v)} className={`min-h-11 rounded-full px-4 text-xs font-semibold ${filter === v ? 'bg-ink text-bg' : 'bg-surface text-muted hover:text-ink'}`}>{l}</button>
        ))}
      </div>
      <div className="space-y-3">
        {query.isLoading ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-36 animate-pulse rounded-[16px] bg-surface-2" />) : messages.length === 0 ? <div className="rounded-[16px] border border-line bg-surface p-10 text-center text-sm text-muted">مفيش رسائل في القسم ده.</div> : messages.map((m) => (
          <article key={m.id} className="rounded-[16px] border border-line bg-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2"><Mail size={15} className="text-gold-deep" /><strong className="text-sm">{m.name}</strong><Badge tone={m.status === 'new' ? 'gold' : m.status === 'replied' ? 'success' : 'neutral'}>{labels[m.status]}</Badge></div>
                <p className="m-0 mt-1 text-[11px] text-muted"><a href={`mailto:${m.email}`} className="underline" dir="ltr">{m.email}</a> · {formatDateTime(m.created_at)}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {m.status !== 'replied' && <button type="button" onClick={() => void setStatus(m, 'replied')} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-3 text-[11px] font-semibold hover:border-gold"><Reply size={13} /> تم الرد</button>}
                {m.status !== 'archived' && <button type="button" onClick={() => void setStatus(m, 'archived')} className="inline-flex min-h-10 items-center rounded-full border border-line px-3 text-[11px] font-semibold hover:border-gold">أرشفة</button>}
                <a href={`mailto:${m.email}?subject=رد على: ${m.subject || 'رسالتك لنَفَس'}`} className="inline-flex min-h-10 items-center rounded-full bg-ink px-3 text-[11px] font-semibold text-bg">رد بالبريد</a>
              </div>
            </div>
            {m.subject && <h3 className="m-0 mt-4 font-display text-lg font-bold">{m.subject}</h3>}
            <p className="m-0 mt-2 rounded-[10px] bg-bg p-3 text-[13px] leading-8 text-muted">{m.message}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
