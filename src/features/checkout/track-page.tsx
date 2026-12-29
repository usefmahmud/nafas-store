import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock3, Package, PackageCheck, Search, Truck, XCircle } from 'lucide-react'
import { trackOrder } from '@/services/api'
import { Button } from '@/components/ui/button'
import { EGP, formatDateTime, paymentMethodLabel, paymentStatusLabel, shippingLabel, statusLabel } from '@/utils/format'
import type { Order } from '@/types'

const steps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'] as const
const stepMeta: Record<string, { icon: typeof Clock3; label: string; note: string }> = {
  pending: { icon: Clock3, label: 'تم استلام الطلب', note: 'هنراجع الطلب ونأكده معاك.' },
  confirmed: { icon: CheckCircle2, label: 'تم تأكيد الطلب', note: 'الطلب اتأكد وهنبدأ التجهيز.' },
  processing: { icon: Package, label: 'قيد التجهيز', note: 'بنجهز العطور ونتغلفها بعناية.' },
  shipped: { icon: Truck, label: 'تم الشحن', note: 'الطلب مع المندوب وفي طريقه ليك.' },
  delivered: { icon: PackageCheck, label: 'تم التوصيل', note: 'نتمنى تكون التجربة عجبتك.' },
}

export function TrackPage() {
  const [orderNumber, setOrderNumber] = useState('')
  const [email, setEmail] = useState('')
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(''); setOrder(null); setLoading(true)
    try {
      const res = await trackOrder(orderNumber.trim(), email.trim())
      if (!res) setError('مفيش طلب بالبيانات دي. تأكد من رقم الطلب والبريد الإلكتروني.')
      else setOrder(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر البحث عن الطلب')
    } finally {
      setLoading(false)
    }
  }

  const currentIndex = order ? steps.indexOf(order.status as (typeof steps)[number]) : -1

  return (
    <div className="wrap max-w-3xl py-10 md:py-14">
      <div className="text-center">
        <p className="eyebrow justify-center">خدمة العملاء</p>
        <h1 className="m-0 mt-2 font-display text-[38px] font-bold leading-tight md:text-[46px]">تتبع طلبك</h1>
        <p className="mx-auto mt-3 max-w-[46ch] text-sm leading-8 text-muted">اكتب رقم الطلب الموجود في رسالة التأكيد والبريد الإلكتروني اللي طلبت بيه.</p>
      </div>

      <form onSubmit={onSubmit} className="mx-auto mt-7 grid max-w-xl gap-4 rounded-[18px] border border-line bg-surface p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end md:p-6">
        <div>
          <label htmlFor="track-number" className="field-label">رقم الطلب</label>
          <input id="track-number" required value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="NF-000000-XXXXXX" className="field" dir="ltr" />
        </div>
        <div>
          <label htmlFor="track-email" className="field-label">البريد الإلكتروني</label>
          <input id="track-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className="field" dir="ltr" />
        </div>
        <Button type="submit" className="h-[46px] px-6 sm:self-end" disabled={loading}>
          <Search size={16} /> {loading ? '…' : 'تتبع'}
        </Button>
      </form>

      {error && <p role="alert" className="mx-auto mt-5 max-w-xl rounded-[10px] bg-[#f6e3e0] px-4 py-3 text-center text-xs leading-7 text-danger">{error}</p>}

      {order && (
        <div className="mt-7 rounded-[18px] border border-line bg-surface p-5 md:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
            <div>
              <p className="m-0 text-[11px] text-muted">رقم الطلب</p>
              <h2 className="m-0 mt-1 font-latin text-2xl font-semibold tracking-wider" dir="ltr">{order.order_number}</h2>
              <p className="m-0 mt-1 text-[11px] text-muted">{formatDateTime(order.created_at)}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${order.status === 'cancelled' ? 'bg-[#f6e3e0] text-danger' : order.status === 'delivered' ? 'bg-[#e4efe6] text-success' : 'bg-surface-2 text-gold-deep'}`}>
              {statusLabel[order.status]}
            </span>
          </div>

          {order.status === 'cancelled' ? (
            <div className="mt-6 flex items-center gap-3 rounded-[12px] bg-[#f6e3e0] p-4 text-sm text-danger"><XCircle size={20} /> الطلب ده اتلغى. لو محتاج مساعدة كلمنا.</div>
          ) : (
            <ol className="m-0 mt-6 grid list-none gap-4 p-0 sm:grid-cols-5">
              {steps.map((s, i) => {
                const meta = stepMeta[s]
                const done = i <= currentIndex
                const active = i === currentIndex
                return (
                  <li key={s} className="relative flex items-start gap-3 sm:flex-col sm:gap-2">
                    <span className={`relative z-[1] grid size-9 shrink-0 place-items-center rounded-full border ${done ? 'border-gold-deep bg-gold-deep text-white' : 'border-line bg-bg text-muted'}`}>
                      <meta.icon size={16} />
                    </span>
                    <div>
                      <p className={`m-0 text-xs font-semibold ${active ? 'text-gold-deep' : done ? 'text-ink' : 'text-muted'}`}>{meta.label}</p>
                      {active && <p className="m-0 mt-1 text-[11px] leading-6 text-muted">{meta.note}</p>}
                    </div>
                    {i < steps.length - 1 && <span className={`absolute end-0 top-[18px] hidden h-px w-[calc(100%-2.5rem)] sm:block ${i < currentIndex ? 'bg-gold-deep' : 'bg-line'}`} aria-hidden="true" />}
                  </li>
                )
              })}
            </ol>
          )}

          <div className="mt-7 grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
            <div>
              <h3 className="m-0 mb-3 font-display text-lg font-bold">المنتجات</h3>
              <ul className="m-0 list-none space-y-3 p-0">
                {(order.order_items ?? order.items ?? []).map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <img src={item.image_url || ''} alt={item.product_name} className="size-12 rounded-lg bg-surface-2 object-cover" />
                    <div className="min-w-0 flex-1"><p className="m-0 truncate text-xs font-semibold">{item.product_name}</p><p className="m-0 mt-0.5 text-[11px] text-muted">{item.size_label} × {item.quantity}</p></div>
                    <span className="text-[11px]" dir="ltr">{EGP(item.unit_price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="m-0 mb-3 font-display text-lg font-bold">الدفع والشحن</h3>
              <dl className="m-0 space-y-1.5 text-xs">
                <div className="flex justify-between gap-3"><dt className="text-muted">طريقة الدفع</dt><dd className="m-0">{paymentMethodLabel[order.payment_method]}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">حالة الدفع</dt><dd className="m-0">{paymentStatusLabel[order.payment_status]}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">الشحن</dt><dd className="m-0">{shippingLabel[order.shipping_method]}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">العنوان</dt><dd className="m-0 text-end">{order.governorate}، {order.city} — {order.street}</dd></div>
                <div className="mt-2 flex justify-between gap-3 border-t border-line pt-2 text-sm font-bold"><dt>الإجمالي</dt><dd className="m-0" dir="ltr">{EGP(order.total)}</dd></div>
              </dl>
            </div>
          </div>
          <div className="mt-6 flex justify-center"><Button asChild variant="outline"><Link to="/contact">محتاج مساعدة؟ تواصل معنا</Link></Button></div>
        </div>
      )}
    </div>
  )
}
