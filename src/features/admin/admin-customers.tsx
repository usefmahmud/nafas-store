import { useQuery } from '@tanstack/react-query'
import { Mail, UserRound } from 'lucide-react'
import { fetchAdminOrders, fetchNewsletterSubscribers, fetchProfiles } from '@/services/api'
import { Badge } from '@/components/ui/badge'
import { EGP, formatDate } from '@/utils/format'

export function AdminCustomers() {
  const profilesQuery = useQuery({ queryKey: ['admin-profiles'], queryFn: fetchProfiles })
  const subsQuery = useQuery({ queryKey: ['admin-newsletter'], queryFn: fetchNewsletterSubscribers })
  const ordersQuery = useQuery({ queryKey: ['admin-orders'], queryFn: fetchAdminOrders })
  const profiles = profilesQuery.data ?? []
  const subs = subsQuery.data ?? []
  const orders = ordersQuery.data ?? []

  const orderStats = (userId: string) => {
    const mine = orders.filter((o) => o.user_id === userId && o.status !== 'cancelled')
    return { count: mine.length, spent: mine.reduce((s, o) => s + o.total, 0) }
  }

  return (
    <div className="space-y-6">
      <div><h2 className="m-0 font-display text-3xl font-bold">العملاء</h2><p className="m-0 mt-1 text-xs text-muted">{profiles.length} مستخدم مسجل · {subs.length} مشترك في النشرة</p></div>

      <div className="overflow-x-auto rounded-[16px] border border-line bg-surface">
        <table className="w-full min-w-[700px] text-xs">
          <thead><tr className="border-b border-line text-[10px] text-muted"><th className="px-4 py-3 text-start font-medium">العميل</th><th className="px-4 py-3 text-start font-medium">الموبايل</th><th className="px-4 py-3 text-start font-medium">الصلاحية</th><th className="px-4 py-3 text-start font-medium">الطلبات</th><th className="px-4 py-3 text-start font-medium">إجمالي الشراء</th><th className="px-4 py-3 text-start font-medium">تاريخ التسجيل</th></tr></thead>
          <tbody className="divide-y divide-line">
            {profilesQuery.isLoading ? Array.from({ length: 4 }).map((_, i) => <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-10 animate-pulse rounded bg-surface-2" /></td></tr>) : profiles.map((p) => {
              const stats = orderStats(p.id)
              return (
                <tr key={p.id} className="hover:bg-bg/40">
                  <td className="px-4 py-3"><div className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-full bg-surface-2 text-gold-deep"><UserRound size={15} /></span><div><p className="m-0 font-semibold">{p.full_name || 'بدون اسم'}</p><p className="m-0 mt-0.5 text-[10px] text-muted" dir="ltr">{p.id.slice(0, 8)}…</p></div></div></td>
                  <td className="px-4 py-3 text-muted" dir="ltr">{p.phone || '—'}</td>
                  <td className="px-4 py-3"><Badge tone={p.role === 'admin' ? 'dark' : 'neutral'}>{p.role === 'admin' ? 'إدارة' : 'عميل'}</Badge></td>
                  <td className="px-4 py-3 font-semibold">{stats.count}</td>
                  <td className="px-4 py-3 font-semibold" dir="ltr">{EGP(stats.spent)}</td>
                  <td className="px-4 py-3 text-muted">{formatDate(p.created_at)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <section className="rounded-[16px] border border-line bg-surface p-5">
        <h3 className="m-0 mb-4 flex items-center gap-2 font-display text-xl font-bold"><Mail size={17} className="text-gold-deep" /> مشتركو النشرة البريدية</h3>
        {subs.length === 0 ? <p className="m-0 text-xs text-muted">لسه مفيش مشتركين. لما حد يشترك من الفوتر هيظهر هنا.</p> : (
          <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {subs.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 rounded-[10px] bg-bg px-3 py-2.5 text-xs">
                <span className="min-w-0 truncate" dir="ltr">{s.email}</span>
                <span className="shrink-0 text-[10px] text-muted">{formatDate(s.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
