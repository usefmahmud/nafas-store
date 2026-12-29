import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, MapPin, Package, ReceiptText } from 'lucide-react'
import { fetchOrderById } from '@/services/api'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EGP, formatDateTime, paymentMethodLabel, paymentStatusLabel, shippingLabel, statusLabel } from '@/utils/format'

const statusTone: Record<string, 'neutral' | 'gold' | 'success' | 'danger'> = { pending: 'neutral', confirmed: 'gold', processing: 'gold', shipped: 'gold', delivered: 'success', cancelled: 'danger' }

export function AccountOrderPage() {
  const { id = '' } = useParams()
  const query = useQuery({ queryKey: ['account-order', id], queryFn: () => fetchOrderById(id) })
  const order = query.data ?? null

  if (query.isLoading) return <div className="wrap py-16"><div className="h-64 animate-pulse rounded-[18px] bg-surface-2" /></div>
  if (!order) return (
    <div className="wrap py-20 text-center">
      <h1 className="font-display text-3xl font-bold">الطلب مش موجود</h1>
      <Button asChild className="mt-5"><Link to="/account">رجوع لحسابي</Link></Button>
    </div>
  )

  return (
    <div className="wrap max-w-4xl py-8 md:py-12">
      <Link to="/account" className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"><ArrowRight size={15} /> رجوع لطلباتي</Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow mb-1">تفاصيل الطلب</p>
          <h1 className="m-0 font-latin text-3xl font-semibold tracking-wider" dir="ltr">{order.order_number}</h1>
          <p className="m-0 mt-1 text-xs text-muted">تم الطلب في {formatDateTime(order.created_at)}</p>
        </div>
        <Badge tone={statusTone[order.status]}>{statusLabel[order.status]}</Badge>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-[16px] border border-line bg-surface p-5">
          <h2 className="m-0 mb-4 flex items-center gap-2 font-display text-xl font-bold"><Package size={18} className="text-gold-deep" /> المنتجات</h2>
          <ul className="m-0 list-none divide-y divide-line p-0">
            {(order.order_items ?? []).map((item, i) => (
              <li key={item.id ?? i} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <Link to={item.product_slug ? `/product/${item.product_slug}` : '/shop'} className="aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                  <img src={item.image_url || ''} alt={item.product_name} className="h-full w-full object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to={item.product_slug ? `/product/${item.product_slug}` : '/shop'} className="block truncate font-display text-base font-bold">{item.product_name}</Link>
                  <p className="m-0 mt-0.5 text-[11px] text-muted">{item.size_label} · الكمية {item.quantity}</p>
                </div>
                <span className="text-xs font-semibold" dir="ltr">{EGP(item.unit_price * item.quantity)}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-5">
          <section className="rounded-[16px] border border-line bg-surface p-5">
            <h2 className="m-0 mb-3 flex items-center gap-2 font-display text-xl font-bold"><ReceiptText size={18} className="text-gold-deep" /> الملخص</h2>
            <dl className="m-0 space-y-2 text-xs">
              <div className="flex justify-between"><dt className="text-muted">المجموع الفرعي</dt><dd className="m-0" dir="ltr">{EGP(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-success"><dt>خصم {order.coupon_code}</dt><dd className="m-0">- {EGP(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">الشحن</dt><dd className="m-0">{order.shipping_fee === 0 ? 'مجاني' : EGP(order.shipping_fee)}</dd></div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>الإجمالي</dt><dd className="m-0" dir="ltr">{EGP(order.total)}</dd></div>
              <div className="flex justify-between pt-1"><dt className="text-muted">الدفع</dt><dd className="m-0">{paymentMethodLabel[order.payment_method]} · {paymentStatusLabel[order.payment_status]}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">الشحن</dt><dd className="m-0">{shippingLabel[order.shipping_method]}</dd></div>
            </dl>
          </section>
          <section className="rounded-[16px] border border-line bg-surface p-5">
            <h2 className="m-0 mb-3 flex items-center gap-2 font-display text-xl font-bold"><MapPin size={18} className="text-gold-deep" /> عنوان التوصيل</h2>
            <p className="m-0 text-xs font-semibold">{order.customer_name} · <span dir="ltr">{order.customer_phone}</span></p>
            <p className="m-0 mt-1.5 text-xs leading-7 text-muted">{order.governorate}، {order.city} — {order.street}{order.building ? ` — ${order.building}` : ''}{order.notes ? ` · ${order.notes}` : ''}</p>
          </section>
        </div>
      </div>
    </div>
  )
}
