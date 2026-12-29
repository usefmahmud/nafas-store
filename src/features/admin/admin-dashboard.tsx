import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, ArrowLeft, Package, ShoppingBag, Tag, TrendingUp, Users } from 'lucide-react'
import { fetchAdminOrders, fetchAdminProducts, fetchContactMessages, fetchProfiles } from '@/services/api'
import { Badge } from '@/components/ui/badge'
import { EGP, formatDate, statusLabel } from '@/utils/format'

const statusTone: Record<string, 'neutral' | 'gold' | 'success' | 'danger'> = { pending: 'neutral', confirmed: 'gold', processing: 'gold', shipped: 'gold', delivered: 'success', cancelled: 'danger' }

export function AdminDashboard() {
  const ordersQuery = useQuery({ queryKey: ['admin-orders'], queryFn: fetchAdminOrders })
  const productsQuery = useQuery({ queryKey: ['admin-products'], queryFn: fetchAdminProducts })
  const profilesQuery = useQuery({ queryKey: ['admin-profiles'], queryFn: fetchProfiles })
  const messagesQuery = useQuery({ queryKey: ['admin-messages'], queryFn: fetchContactMessages })

  const orders = ordersQuery.data ?? []
  const products = productsQuery.data ?? []
  const profiles = profilesQuery.data ?? []
  const messages = messagesQuery.data ?? []
  const validOrders = orders.filter((o) => o.status !== 'cancelled')
  const revenue = validOrders.reduce((s, o) => s + o.total, 0)
  const pending = orders.filter((o) => o.status === 'pending').length
  const lowStock = products.flatMap((p) => (p.product_variants ?? []).filter((v) => v.stock <= 3).map((v) => ({ product: p.name, label: v.label, stock: v.stock, id: p.id }))).slice(0, 6)
  const newMessages = messages.filter((m) => m.status === 'new').length

  // last 7 days revenue chart
  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i))
    const next = new Date(d); next.setDate(d.getDate() + 1)
    const total = validOrders.filter((o) => { const t = new Date(o.created_at).getTime(); return t >= d.getTime() && t < next.getTime() }).reduce((s, o) => s + o.total, 0)
    return { label: new Intl.DateTimeFormat('ar-EG', { weekday: 'short' }).format(d), total }
  })
  const maxDay = Math.max(1, ...days.map((d) => d.total))

  const stats = [
    { label: 'إجمالي المبيعات', value: EGP(revenue), icon: TrendingUp, note: `${validOrders.length} طلب` },
    { label: 'طلبات جديدة', value: String(pending), icon: ShoppingBag, note: pending ? 'محتاجة مراجعة' : 'كله متابَع', to: '/admin/orders' },
    { label: 'المنتجات', value: String(products.length), icon: Tag, note: `${products.filter((p) => p.status === 'published').length} منشور`, to: '/admin/products' },
    { label: 'العملاء', value: String(profiles.filter((p) => p.role === 'customer').length), icon: Users, note: `${newMessages} رسالة جديدة`, to: '/admin/customers' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow mb-1">نظرة عامة</p><h2 className="m-0 font-display text-3xl font-bold">أهلًا بيك في الإدارة</h2></div>
        <Link to="/admin/products/new" className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-ink px-5 text-xs font-semibold text-bg hover:bg-espresso"><Package size={15} /> إضافة منتج</Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-[16px] border border-line bg-surface p-5">
            <div className="flex items-center justify-between"><span className="text-xs text-muted">{s.label}</span><span className="grid size-9 place-items-center rounded-full bg-surface-2 text-gold-deep"><s.icon size={16} /></span></div>
            <p className="m-0 mt-3 font-latin text-[28px] font-semibold leading-none" dir="auto">{s.value}</p>
            <p className="m-0 mt-2 text-[11px] text-muted">{s.to ? <Link to={s.to} className="hover:text-gold-deep">{s.note}</Link> : s.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-[16px] border border-line bg-surface p-5">
          <div className="mb-5 flex items-center justify-between"><h3 className="m-0 font-display text-xl font-bold">مبيعات آخر ٧ أيام</h3><span className="text-[11px] text-muted">إجمالي {EGP(days.reduce((s, d) => s + d.total, 0))}</span></div>
          <div className="flex h-44 items-end gap-2 sm:gap-4" role="img" aria-label="مخطط مبيعات آخر سبعة أيام">
            {days.map((d) => (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[10px] text-muted tabular-nums">{d.total ? Math.round(d.total) : ''}</span>
                <div className="flex h-28 w-full items-end rounded-t-md bg-surface-2/60">
                  <div className="w-full rounded-t-md bg-gradient-to-t from-gold-deep to-[#c9a77b]" style={{ height: `${Math.max(4, (d.total / maxDay) * 100)}%` }} title={EGP(d.total)} />
                </div>
                <span className="text-[10px] text-muted">{d.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[16px] border border-line bg-surface p-5">
          <div className="mb-4 flex items-center gap-2"><AlertTriangle size={16} className="text-danger" /><h3 className="m-0 font-display text-xl font-bold">مخزون منخفض</h3></div>
          {lowStock.length === 0 ? <p className="m-0 text-xs text-muted">كل الأحجام متوفرة بكميات كافية.</p> : (
            <ul className="m-0 list-none divide-y divide-line p-0">
              {lowStock.map((x) => (
                <li key={`${x.id}-${x.label}`} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                  <Link to={`/admin/products/${x.id}/edit`} className="min-w-0 truncate font-semibold hover:text-gold-deep">{x.product} <span className="font-normal text-muted">· {x.label}</span></Link>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${x.stock === 0 ? 'bg-[#f6e3e0] text-danger' : 'bg-surface-2 text-ink'}`}>{x.stock === 0 ? 'نفد' : `باقي ${x.stock}`}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-[16px] border border-line bg-surface p-5">
        <div className="mb-4 flex items-center justify-between"><h3 className="m-0 font-display text-xl font-bold">أحدث الطلبات</h3><Link to="/admin/orders" className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-gold-deep">كل الطلبات <ArrowLeft size={14} /></Link></div>
        {ordersQuery.isLoading ? <div className="h-40 animate-pulse rounded-[12px] bg-surface-2" /> : orders.length === 0 ? (
          <p className="m-0 py-8 text-center text-sm text-muted">لسه مفيش طلبات. أول طلب هيظهر هنا فورًا.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-start text-xs">
              <thead><tr className="border-b border-line text-[10px] text-muted"><th className="px-2 py-2.5 text-start font-medium">رقم الطلب</th><th className="px-2 py-2.5 text-start font-medium">العميل</th><th className="px-2 py-2.5 text-start font-medium">التاريخ</th><th className="px-2 py-2.5 text-start font-medium">الإجمالي</th><th className="px-2 py-2.5 text-start font-medium">الحالة</th></tr></thead>
              <tbody className="divide-y divide-line">
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id} className="hover:bg-bg/50">
                    <td className="px-2 py-3"><Link to={`/admin/orders/${o.id}`} className="font-latin font-semibold tracking-wide text-gold-deep hover:underline" dir="ltr">{o.order_number}</Link></td>
                    <td className="px-2 py-3"><p className="m-0 font-semibold">{o.customer_name}</p><p className="m-0 mt-0.5 text-[10px] text-muted">{o.governorate}</p></td>
                    <td className="px-2 py-3 text-muted">{formatDate(o.created_at)}</td>
                    <td className="px-2 py-3 font-semibold" dir="ltr">{EGP(o.total)}</td>
                    <td className="px-2 py-3"><Badge tone={statusTone[o.status]}>{statusLabel[o.status]}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
