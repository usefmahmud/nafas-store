import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Star, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { deleteReview, fetchAllReviews, updateReviewStatus } from '@/services/api'
import { Badge } from '@/components/ui/badge'
import { formatDate, reviewStatusLabel } from '@/utils/format'

export function AdminReviews() {
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: ['admin-reviews'], queryFn: fetchAllReviews })
  const [filter, setFilter] = useState('all')
  const reviews = query.data ?? []
  const filtered = useMemo(() => reviews.filter((r) => filter === 'all' || r.status === filter), [reviews, filter])

  async function setStatus(id: string, status: 'approved' | 'rejected' | 'pending') {
    try {
      await updateReviewStatus(id, status)
      await queryClient.invalidateQueries({ queryKey: ['admin-reviews'] })
      toast.success(status === 'approved' ? 'تم نشر التقييم' : status === 'rejected' ? 'تم رفض التقييم' : 'رجع للانتظار')
    } catch (err) { toast.error(err instanceof Error ? err.message : 'تعذر تحديث التقييم') }
  }
  async function remove(id: string) {
    if (!window.confirm('حذف التقييم نهائيًا؟')) return
    try { await deleteReview(id); await queryClient.invalidateQueries({ queryKey: ['admin-reviews'] }); toast.success('تم الحذف') } catch (err) { toast.error(err instanceof Error ? err.message : 'تعذر الحذف') }
  }

  const pendingCount = reviews.filter((r) => r.status === 'pending').length
  return (
    <div className="space-y-5">
      <div><h2 className="m-0 font-display text-3xl font-bold">تقييمات العملاء</h2><p className="m-0 mt-1 text-xs text-muted">{pendingCount} تقييم في انتظار المراجعة من {reviews.length}</p></div>
      <div className="flex flex-wrap gap-2">
        {[['all', 'الكل'], ['pending', 'في الانتظار'], ['approved', 'منشور'], ['rejected', 'مرفوض']].map(([v, l]) => (
          <button key={v} type="button" onClick={() => setFilter(v)} className={`min-h-11 rounded-full px-4 text-xs font-semibold ${filter === v ? 'bg-ink text-bg' : 'bg-surface text-muted hover:text-ink'}`}>{l}</button>
        ))}
      </div>
      <div className="space-y-3">
        {query.isLoading ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-[16px] bg-surface-2" />) : filtered.length === 0 ? <div className="rounded-[16px] border border-line bg-surface p-10 text-center text-sm text-muted">مفيش تقييمات في القسم ده.</div> : filtered.map((r) => (
          <article key={r.id} className="rounded-[16px] border border-line bg-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <strong>{r.author_name}</strong>
                  <span className="inline-flex items-center gap-0.5 text-gold" aria-label={`${r.rating} من 5`}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={12} fill={i < r.rating ? 'currentColor' : 'none'} />)}</span>
                  <Badge tone={r.status === 'approved' ? 'success' : r.status === 'pending' ? 'gold' : 'danger'}>{reviewStatusLabel[r.status]}</Badge>
                </div>
                <p className="m-0 mt-1 text-[11px] text-muted">{r.products ? <Link to={`/product/${r.products.slug}`} className="text-gold-deep hover:underline">{r.products.name}</Link> : 'منتج محذوف'} · {formatDate(r.created_at)}</p>
              </div>
              <div className="flex items-center gap-1">
                {r.status !== 'approved' && <button type="button" onClick={() => void setStatus(r.id, 'approved')} aria-label="نشر التقييم" title="نشر" className="grid size-10 place-items-center rounded-full text-success hover:bg-[#e4efe6]"><Check size={16} /></button>}
                {r.status !== 'rejected' && <button type="button" onClick={() => void setStatus(r.id, 'rejected')} aria-label="رفض التقييم" title="رفض" className="grid size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-danger"><X size={16} /></button>}
                <button type="button" onClick={() => void remove(r.id)} aria-label="حذف التقييم" title="حذف" className="grid size-10 place-items-center rounded-full text-muted hover:bg-[#f6e3e0] hover:text-danger"><Trash2 size={15} /></button>
              </div>
            </div>
            {r.title && <h3 className="m-0 mt-3 font-display text-lg font-bold">{r.title}</h3>}
            <p className="m-0 mt-1.5 text-[13px] leading-8 text-muted">{r.body}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
