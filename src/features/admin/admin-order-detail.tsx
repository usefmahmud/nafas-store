import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Mail, MapPin, Phone, ReceiptText, Save, Truck, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { fetchOrderById, updateOrder } from '@/services/api'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EGP, formatDateTime, paymentMethodLabel, paymentStatusLabel, shippingLabel, statusLabel } from '@/utils/format'
import type { OrderStatus, PaymentStatus } from '@/types'

const statusTone: Record<string, 'neutral' | 'gold' | 'success' | 'danger'> = { pending: 'neutral', confirmed: 'gold', processing: 'gold', shipped: 'gold', delivered: 'success', cancelled: 'danger' }

export function AdminOrderDetail() {
  const { id = '' } = useParams()
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: ['admin-order', id], queryFn: () => fetchOrderById(id) })
  const order = query.data ?? null
  const [status, setStatus] = useState<OrderStatus>('pending')
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('unpaid')
  const [saving, setSaving] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (order && !loaded) { setStatus(order.status); setPaymentStatus(order.payment_status); setLoaded(true) }
  }, [order, loaded])

  async function onSave() {
    if (!order) return
    setSaving(true)
    try {
      await updateOrder(order.id, { status, payment_status: paymentStatus })
      await queryClient.invalidateQueries({ queryKey: ['admin-order', id] })
      await queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      await queryClient.invalidateQueries({ queryKey: ['my-orders'] })
      toast.success('تم تحديث الطلب')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر تحديث الطلب')
    } finally {
      setSaving(false)
    }
  }

  if (query.isLoading) return <div className="h-80 animate-pulse rounded-[16px] bg-surface-2" />
  if (!order) return <div className="rounded-[16px] border border-line bg-surface p-10 text-center text-sm text-muted">الطلب مش موجود. <Link to="/admin/orders" className="font-semibold text-gold-deep">رجوع للطلبات</Link></div>

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/admin/orders" className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"><ArrowRight size={14} /> كل الطلبات</Link>
          <h2 className="m-0 font-latin text-3xl font-semibold tracking-wider" dir="ltr">{order.order_number}</h2>
          <p className="m-0 mt-1 text-xs text-muted">تم الطلب {formatDateTime(order.created_at)}</p>
        </div>
        <Badge tone={statusTone[order.status]}>{statusLabel[order.status]}</Badge>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-5">
          <section className="rounded-[16px] border border-line bg-surface p-5">
            <h3 className="m-0 mb-4 font-display text-xl font-bold">المنتجات</h3>
            <ul className="m-0 list-none divide-y divide-line p-0">
              {(order.order_items ?? []).map((item, i) => (
                <li key={item.id ?? i} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <img src={item.image_url || ''} alt={item.product_name} className="size-16 rounded-lg bg-surface-2 object-cover" />
                  <div className="min-w-0 flex-1"><p className="m-0 truncate font-display text-base font-bold">{item.product_name}</p><p className="m-0 mt-0.5 text-[11px] text-muted">{item.size_label} · الكمية {item.quantity}</p></div>
                  <span className="text-xs font-semibold" dir="ltr">{EGP(item.unit_price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-[16px] border border-line bg-surface p-5">
            <h3 className="m-0 mb-4 flex items-center gap-2 font-display text-xl font-bold"><ReceiptText size={18} className="text-gold-deep" /> ملخص الحساب</h3>
            <dl className="m-0 space-y-2 text-xs">
              <div className="flex justify-between"><dt className="text-muted">المجموع الفرعي</dt><dd className="m-0" dir="ltr">{EGP(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-success"><dt>خصم {order.coupon_code}</dt><dd className="m-0">- {EGP(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">الشحن</dt><dd className="m-0">{order.shipping_fee === 0 ? 'مجاني' : EGP(order.shipping_fee)}</dd></div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>الإجمالي</dt><dd className="m-0" dir="ltr">{EGP(order.total)}</dd></div>
            </dl>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-[16px] border border-line bg-surface p-5">
            <h3 className="m-0 mb-4 font-display text-xl font-bold">إدارة الطلب</h3>
            <div className="space-y-3">
              <div><label htmlFor="o-status" className="field-label">حالة الطلب</label><select id="o-status" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)} className="field">{(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}</select></div>
              <div><label htmlFor="o-pay" className="field-label">حالة الدفع</label><select id="o-pay" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)} className="field">{(['unpaid', 'paid', 'refunded'] as PaymentStatus[]).map((s) => <option key={s} value={s}>{paymentStatusLabel[s]}</option>)}</select></div>
              <Button type="button" className="w-full" onClick={() => void onSave()} disabled={saving}><Save size={15} /> {saving ? 'جارٍ الحفظ…' : 'حفظ التحديث'}</Button>
            </div>
          </section>

          <section className="rounded-[16px] border border-line bg-surface p-5">
            <h3 className="m-0 mb-4 font-display text-xl font-bold">العميل والشحن</h3>
            <ul className="m-0 list-none space-y-3 p-0 text-xs">
              <li className="flex items-start gap-2.5"><UserRound size={15} className="mt-0.5 text-gold-deep" /><div><p className="m-0 font-semibold">{order.customer_name}</p><p className="m-0 mt-0.5 text-[11px] text-muted">حساب: {order.user_id ? 'عميل مسجل' : 'زائر'}</p></div></li>
              <li className="flex items-center gap-2.5"><Phone size={15} className="text-gold-deep" /><a href={`tel:${order.customer_phone}`} dir="ltr" className="hover:underline">{order.customer_phone}</a></li>
              <li className="flex items-center gap-2.5"><Mail size={15} className="text-gold-deep" /><a href={`mailto:${order.customer_email}`} dir="ltr" className="truncate hover:underline">{order.customer_email}</a></li>
              <li className="flex items-start gap-2.5"><MapPin size={15} className="mt-0.5 shrink-0 text-gold-deep" /><span className="leading-7 text-muted">{order.governorate}، {order.city} — {order.street}{order.building ? ` — ${order.building}` : ''}{order.notes ? ` · ${order.notes}` : ''}</span></li>
              <li className="flex items-center gap-2.5"><Truck size={15} className="text-gold-deep" /><span>{shippingLabel[order.shipping_method]}</span></li>
              <li className="border-t border-line pt-3 text-muted">الدفع: {paymentMethodLabel[order.payment_method]} — {paymentStatusLabel[order.payment_status]}</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
