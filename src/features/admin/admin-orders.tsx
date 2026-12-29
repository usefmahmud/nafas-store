import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { fetchAdminOrders } from '@/services/api'
import { Badge } from '@/components/ui/badge'
import { EGP, formatDateTime, statusLabel } from '@/utils/format'

const statusTone: Record<string, 'neutral' | 'gold' | 'success' | 'danger'> = { pending: 'neutral', confirmed: 'gold', processing: 'gold', shipped: 'gold', delivered: 'success', cancelled: 'danger' }
const statuses = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']

export function AdminOrders() {
  const query = useQuery({ queryKey: ['admin-orders'], queryFn: fetchAdminOrders })
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const orders = query.data ?? []
  const filtered = useMemo(() => orders.filter((o) => {
    if (status !== 'all' && o.status !== status) return false
    const hay = `${o.order_number} ${o.customer_name} ${o.customer_email} ${o.customer_phone} ${o.governorate}`.toLowerCase()
    return !q.trim() || hay.includes(q.trim().toLowerCase())
  }), [orders, q, status])

  return (
    <div className="space-y-5">
      <div><h2 className="m-0 font-display text-3xl font-bold">الطلبات</h2><p className="m-0 mt-1 text-xs text-muted">{orders.length} طلب إجمالي</p></div>
      <div className="flex flex-wrap gap-2 rounded-[14px] border border-line bg-surface p-3">
        <div className="relative flex min-h-11 flex-1 items-center gap-2 rounded-lg border border-line bg-bg px-3 md:max-w-xs">
          <Search size={15} className="text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="رقم الطلب، الاسم، الموبايل…" aria-label="بحث في الطلبات" className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none md:text-xs" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="فلترة بالحالة" className="field h-11 min-h-11 w-auto text-xs">
          {statuses.map((s) => <option key={s} value={s}>{s === 'all' ? 'كل الحالات' : statusLabel[s]}</option>)}
        </select>
      </div>
      <div className="overflow-x-auto rounded-[16px] border border-line bg-surface">
        <table className="w-full min-w-[780px] text-xs">
          <thead><tr className="border-b border-line text-[10px] text-muted"><th className="px-4 py-3 text-start font-medium">رقم الطلب</th><th className="px-4 py-3 text-start font-medium">العميل</th><th className="px-4 py-3 text-start font-medium">التاريخ</th><th className="px-4 py-3 text-start font-medium">الدفع</th><th className="px-4 py-3 text-start font-medium">الإجمالي</th><th className="px-4 py-3 text-start font-medium">الحالة</th></tr></thead>
          <tbody className="divide-y divide-line">
            {query.isLoading ? Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-10 animate-pulse rounded bg-surface-2" /></td></tr>) : filtered.map((o) => (
              <tr key={o.id} className="hover:bg-bg/40">
                <td className="px-4 py-3"><Link to={`/admin/orders/${o.id}`} className="font-latin font-semibold tracking-wide text-gold-deep hover:underline" dir="ltr">{o.order_number}</Link></td>
                <td className="px-4 py-3"><p className="m-0 font-semibold">{o.customer_name}</p><p className="m-0 mt-0.5 text-[10px] text-muted">{o.customer_phone} · {o.governorate}</p></td>
                <td className="px-4 py-3 text-muted">{formatDateTime(o.created_at)}</td>
                <td className="px-4 py-3 text-muted">{o.payment_method === 'cod' ? 'عند الاستلام' : 'إنستاباي'}</td>
                <td className="px-4 py-3 font-semibold" dir="ltr">{EGP(o.total)}</td>
                <td className="px-4 py-3"><Badge tone={statusTone[o.status]}>{statusLabel[o.status]}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!query.isLoading && filtered.length === 0 && <p className="m-0 p-10 text-center text-sm text-muted">مفيش طلبات مطابقة.</p>}
      </div>
    </div>
  )
}
