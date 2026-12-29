import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { CheckCircle2, Copy, Mail, MapPin, PackageCheck, Phone, Truck } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { EGP, paymentMethodLabel, shippingLabel } from '@/utils/format'
import { SUPPORT_EMAIL } from '@/utils/constants'
import type { PaymentMethod, ShippingMethod } from '@/types'

type LastOrder = {
  id: string
  order_number: string
  subtotal: number
  discount: number
  shipping_fee: number
  total: number
  items_count: number
  payment_method: PaymentMethod
  shipping_method: ShippingMethod
  customer_name: string
  customer_email: string
  customer_phone: string
  governorate: string
  city: string
  street: string
  building?: string | null
  notes?: string | null
  coupon_code?: string | null
  items: { product_name: string; product_slug: string | null; size_label: string | null; unit_price: number; quantity: number; image_url: string | null }[]
  created_at: string
}

export function OrderConfirmationPage() {
  const { orderNumber = '' } = useParams()
  const location = useLocation()
  const [order, setOrder] = useState<LastOrder | null>(() => {
    const fromState = location.state as LastOrder | null
    if (fromState && fromState.order_number === orderNumber) return fromState
    try {
      const saved = JSON.parse(sessionStorage.getItem('nafas-last-order') || 'null') as LastOrder | null
      return saved && saved.order_number === orderNumber ? saved : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (!order) {
      try {
        const saved = JSON.parse(sessionStorage.getItem('nafas-last-order') || 'null') as LastOrder | null
        if (saved && saved.order_number === orderNumber) setOrder(saved)
      } catch { /* ignore */ }
    }
  }, [order, orderNumber])

  if (!order) {
    return (
      <div className="wrap py-20 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-surface-2 text-gold-deep"><PackageCheck size={27} /></span>
        <h1 className="mt-4 font-display text-3xl font-bold">الطلب رقم {orderNumber}</h1>
        <p className="mx-auto mt-2 max-w-[42ch] text-sm leading-7 text-muted">لو الطلب ده بتاعك، تقدر تتابع حالته برقم الطلب والبريد اللي استخدمته.</p>
        <Button asChild className="mt-6"><Link to="/track">تتبع الطلب</Link></Button>
      </div>
    )
  }

  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text)
    toast.success('اتنسخ')
  }

  return (
    <div className="wrap max-w-3xl py-10 md:py-14">
      <div className="rounded-[20px] border border-line bg-surface p-6 text-center md:p-10">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#e4efe6] text-success"><CheckCircle2 size={30} /></span>
        <p className="eyebrow mt-5 justify-center">تم استلام طلبك</p>
        <h1 className="m-0 mt-2 font-display text-[34px] font-normal leading-[1.35] md:text-[42px]">تم استلام طلبك</h1>
        <p className="mx-auto mt-3 max-w-[46ch] text-[15px] leading-8 text-muted">شكرًا {order.customer_name.split(' ')[0]}، هنراجع الطلب ونبدأ تجهيزه. هيوصلك تحديث أول ما يتشحن، وتقدر تتابع حالته في أي وقت.</p>
        <div className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-dashed border-gold/60 bg-[#fbf6ee] px-5 py-2.5">
          <span className="text-[11px] text-muted">رقم الطلب</span>
          <b className="font-latin text-base tracking-wider text-ink" dir="ltr">{order.order_number}</b>
          <button type="button" onClick={() => copy(order.order_number)} aria-label="نسخ رقم الطلب" className="grid size-8 place-items-center rounded-full text-gold-deep hover:bg-white"><Copy size={14} /></button>
        </div>

        <div className="mt-8 grid gap-3 text-start sm:grid-cols-3">
          <div className="rounded-[12px] border border-line bg-bg p-3.5"><Mail size={16} className="mb-1.5 text-gold-deep" /><p className="m-0 text-[10px] text-muted">البريد</p><p className="m-0 mt-0.5 truncate text-xs font-semibold" dir="ltr">{order.customer_email}</p></div>
          <div className="rounded-[12px] border border-line bg-bg p-3.5"><Phone size={16} className="mb-1.5 text-gold-deep" /><p className="m-0 text-[10px] text-muted">الموبايل</p><p className="m-0 mt-0.5 text-xs font-semibold" dir="ltr">{order.customer_phone}</p></div>
          <div className="rounded-[12px] border border-line bg-bg p-3.5"><Truck size={16} className="mb-1.5 text-gold-deep" /><p className="m-0 text-[10px] text-muted">طريقة الدفع</p><p className="m-0 mt-0.5 truncate text-xs font-semibold">{paymentMethodLabel[order.payment_method]}</p></div>
        </div>

        {order.payment_method === 'instapay' && (
          <div className="mt-5 rounded-[12px] border border-gold/40 bg-[#fbf6ee] p-4 text-start text-xs leading-7">
            <b className="text-ink">خطوة أخيرة:</b> حوّل مبلغ <b dir="ltr">{EGP(order.total)}</b> على إنستاباي <b dir="ltr">nafas@instapay</b> وابعت رقم الطلب على {SUPPORT_EMAIL}. الطلب يتأكد بعد وصول المبلغ.
          </div>
        )}
      </div>

      <div className="mt-6 rounded-[12px] border border-line bg-surface p-5 md:p-6">
        <h2 className="m-0 mb-4 font-display text-[26px] font-normal">تفاصيل الطلب</h2>
        <ul className="m-0 list-none space-y-3 border-b border-line pb-4 p-0">
          {order.items.map((item, idx) => (
            <li key={idx} className="flex items-center gap-3">
              <img src={item.image_url || ''} alt={item.product_name} className="size-14 rounded-lg object-cover bg-surface-2" />
              <div className="min-w-0 flex-1"><p className="m-0 truncate font-display text-base font-bold">{item.product_name}</p><p className="m-0 mt-0.5 text-[11px] text-muted">{item.size_label} × {item.quantity}</p></div>
              <span className="text-xs font-semibold" dir="ltr">{EGP(item.unit_price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="m-0 mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-muted">المجموع الفرعي</dt><dd className="m-0" dir="ltr">{EGP(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between text-success"><dt>خصم {order.coupon_code}</dt><dd className="m-0">- {EGP(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">الشحن — {shippingLabel[order.shipping_method]}</dt><dd className="m-0">{order.shipping_fee === 0 ? 'مجاني' : EGP(order.shipping_fee)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-bold"><dt>الإجمالي</dt><dd className="m-0 font-latin" dir="ltr">{EGP(order.total)}</dd></div>
        </dl>
        <div className="mt-5 flex items-start gap-2 rounded-[12px] bg-bg p-4 text-xs leading-7 text-muted">
          <MapPin size={16} className="mt-1 shrink-0 text-gold-deep" />
          <span>{order.governorate}، {order.city} — {order.street}{order.building ? ` — ${order.building}` : ''}{order.notes ? ` · ${order.notes}` : ''}</span>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="outline" className="flex-1"><Link to="/track">تتبع الطلب</Link></Button>
          <Button asChild className="flex-1"><Link to="/shop">متابعة التسوق</Link></Button>
        </div>
      </div>
    </div>
  )
}
