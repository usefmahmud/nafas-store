import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Check, CreditCard, LockKeyhole, MapPin, Truck, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import { fetchAddresses, placeOrder } from '@/services/api'
import { useAuth } from '@/features/auth/auth-provider'
import { useCart } from '@/features/cart/cart-provider'
import { ProductImage } from '@/components/catalog/product-image'
import { Button } from '@/components/ui/button'
import { EGP, pluralize } from '@/utils/format'
import { EXPRESS_SHIPPING, FREE_SHIPPING_THRESHOLD, GOVERNORATES, STANDARD_SHIPPING, SUPPORT_EMAIL } from '@/utils/constants'
import type { Address, PaymentMethod, ShippingMethod } from '@/types'

export function CheckoutPage() {
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const { items, subtotal, coupon, discount, clearCart, setDrawerOpen } = useCart()
  const addressesQuery = useQuery({ queryKey: ['addresses', user?.id], queryFn: () => fetchAddresses(user!.id), enabled: Boolean(user) })
  const [name, setName] = useState(profile?.full_name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [phone, setPhone] = useState(profile?.phone ?? '')
  const [governorate, setGovernorate] = useState('')
  const [city, setCity] = useState('')
  const [street, setStreet] = useState('')
  const [building, setBuilding] = useState('')
  const [notes, setNotes] = useState('')
  const [method, setMethod] = useState<ShippingMethod>('standard')
  const [payment, setPayment] = useState<PaymentMethod>('cod')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setDrawerOpen(false)
  }, [setDrawerOpen])
  useEffect(() => {
    if (profile?.full_name) setName((v) => v || profile.full_name || '')
    if (profile?.phone) setPhone((v) => v || profile.phone || '')
    if (user?.email) setEmail((v) => v || user.email || '')
  }, [profile, user])
  useEffect(() => {
    const def = addressesQuery.data?.find((a) => a.is_default) ?? addressesQuery.data?.[0]
    if (def && !governorate) applyAddress(def)
  }, [addressesQuery.data]) // eslint-disable-line react-hooks/exhaustive-deps

  const shipping = method === 'express' ? EXPRESS_SHIPPING : subtotal === 0 ? 0 : subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING
  const total = Math.max(0, subtotal - discount + shipping)
  const count = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items])

  function applyAddress(a: Address) {
    setName(a.full_name)
    setPhone(a.phone)
    setGovernorate(a.governorate)
    setCity(a.city)
    setStreet(a.street)
    setBuilding(a.building ?? '')
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    if (!items.length) return
    if (phone.replace(/\D/g, '').length < 10) {
      setError('اكتب رقم موبايل مصري صحيح.')
      return
    }
    setSubmitting(true)
    try {
      const result = await placeOrder({
        items: items.map((i) => ({ variant_id: i.variantId, quantity: i.quantity })),
        customer: { name, email, phone },
        shipping: { governorate, city, street, building, notes, method },
        paymentMethod: payment,
        couponCode: coupon?.code ?? null,
      })
      const snapshot = {
        ...result,
        payment_method: payment,
        shipping_method: method,
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
        governorate, city, street, building, notes,
        coupon_code: coupon?.code ?? null,
        items: items.map((i) => ({ product_name: i.productName, product_slug: i.productSlug, size_label: i.sizeLabel, unit_price: i.price, quantity: i.quantity, image_url: i.imageUrl })),
        created_at: new Date().toISOString(),
      }
      sessionStorage.setItem('nafas-last-order', JSON.stringify(snapshot))
      clearCart()
      navigate(`/order-confirmation/${result.order_number}`, { state: snapshot, replace: true })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر إتمام الطلب'
      setError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  if (!items.length) {
    return (
      <div className="wrap flex flex-col items-center py-24 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-surface-2 text-gold-deep"><Truck size={26} /></span>
        <h1 className="mt-5 font-display text-4xl font-bold">سلتك فاضية</h1>
        <p className="mt-2 max-w-[36ch] text-sm leading-7 text-muted">ضيف عطرك المفضل الأول وبعدين كمّل الطلب في خطوتين.</p>
        <Button asChild className="mt-6"><Link to="/shop">اكتشف العطور</Link></Button>
      </div>
    )
  }

  return (
    <div className="wrap py-8 md:py-12">
      <div className="mb-7">
        <Link to="/shop" className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"><ArrowLeft size={15} /> متابعة التسوق</Link>
        <h1 className="m-0 mt-2 font-display text-[36px] font-bold leading-tight md:text-[44px]">إتمام الطلب</h1>
        <p className="mt-2 text-sm text-muted">خطوة واحدة وطلبك يوصل لبابك. بياناتك محفوظة ومشفرة.</p>
      </div>

      <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        <div className="space-y-6">
          {error && <p role="alert" className="m-0 rounded-[10px] border border-danger/20 bg-[#f6e3e0] px-4 py-3 text-xs leading-6 text-danger">{error}</p>}

          <section className="rounded-[18px] border border-line bg-surface p-5 md:p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="grid size-7 place-items-center rounded-full bg-ink text-[11px] font-bold text-bg">١</span>
              <h2 className="m-0 font-display text-2xl font-bold">بيانات التواصل</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-name" className="field-label">الاسم الكامل *</label>
                <input id="co-name" required value={name} onChange={(e) => setName(e.target.value)} className="field" placeholder="اسمك الثلاثي" autoComplete="name" />
              </div>
              <div>
                <label htmlFor="co-phone" className="field-label">رقم الموبايل *</label>
                <input id="co-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} className="field" placeholder="01xxxxxxxxx" inputMode="tel" autoComplete="tel" dir="ltr" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-email" className="field-label">البريد الإلكتروني *</label>
                <input id="co-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" placeholder="name@example.com" autoComplete="email" dir="ltr" />
                <p className="mt-1.5 text-[11px] text-muted">هيبعتلك عليه تأكيد الطلب ورقم التتبع.</p>
              </div>
            </div>
          </section>

          <section className="rounded-[18px] border border-line bg-surface p-5 md:p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="grid size-7 place-items-center rounded-full bg-ink text-[11px] font-bold text-bg">٢</span>
              <h2 className="m-0 font-display text-2xl font-bold">عنوان الشحن</h2>
              <MapPin size={17} className="ms-auto text-gold-deep" />
            </div>
            {addressesQuery.data && addressesQuery.data.length > 0 && (
              <div className="mb-5">
                <p className="mb-2 text-[11px] font-semibold text-muted">عناوينك المحفوظة</p>
                <div className="flex flex-wrap gap-2">
                  {addressesQuery.data.map((a) => (
                    <button key={a.id} type="button" onClick={() => applyAddress(a)} className="min-h-10 rounded-full border border-line bg-bg px-3.5 text-[11px] font-medium text-ink hover:border-gold">
                      {a.label || 'المنزل'} — {a.city}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-gov" className="field-label">المحافظة *</label>
                <select id="co-gov" required value={governorate} onChange={(e) => setGovernorate(e.target.value)} className="field" autoComplete="address-level1">
                  <option value="" disabled>اختر المحافظة</option>
                  {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="co-city" className="field-label">المدينة / المركز *</label>
                <input id="co-city" required value={city} onChange={(e) => setCity(e.target.value)} className="field" placeholder="مثال: المعادي" autoComplete="address-level2" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-street" className="field-label">الشارع والعنوان *</label>
                <input id="co-street" required value={street} onChange={(e) => setStreet(e.target.value)} className="field" placeholder="اسم الشارع، رقم العمارة، الدور، الشقة" autoComplete="street-address" />
              </div>
              <div>
                <label htmlFor="co-building" className="field-label">علامة مميزة (اختياري)</label>
                <input id="co-building" value={building} onChange={(e) => setBuilding(e.target.value)} className="field" placeholder="بجوار مسجد… / الدور الثالث" />
              </div>
              <div>
                <label htmlFor="co-notes" className="field-label">ملاحظات الطلب (اختياري)</label>
                <input id="co-notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="field" placeholder="وقت التوصيل المناسب، هدية…" />
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { id: 'standard' as ShippingMethod, title: 'شحن قياسي', eta: '٢–٤ أيام عمل', price: subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 'مجاني' : EGP(STANDARD_SHIPPING) },
                { id: 'express' as ShippingMethod, title: 'شحن سريع', eta: 'خلال يوم عمل', price: EGP(EXPRESS_SHIPPING) },
              ].map((opt) => (
                <label key={opt.id} className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-[12px] border p-4 transition-colors ${method === opt.id ? 'border-gold-deep bg-[#fbf6ee]' : 'border-line hover:border-gold/50'}`}>
                  <input type="radio" name="shipping-method" checked={method === opt.id} onChange={() => setMethod(opt.id)} className="size-4 accent-[#8f6a3d]" />
                  <span className="flex-1">
                    <span className="block text-sm font-semibold">{opt.title}</span>
                    <span className="mt-0.5 block text-[11px] text-muted">{opt.eta}</span>
                  </span>
                  <span className="text-xs font-bold">{opt.price}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-[18px] border border-line bg-surface p-5 md:p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="grid size-7 place-items-center rounded-full bg-ink text-[11px] font-bold text-bg">٣</span>
              <h2 className="m-0 font-display text-2xl font-bold">طريقة الدفع</h2>
              <LockKeyhole size={16} className="ms-auto text-gold-deep" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={`flex min-h-16 cursor-pointer items-start gap-3 rounded-[12px] border p-4 transition-colors ${payment === 'cod' ? 'border-gold-deep bg-[#fbf6ee]' : 'border-line hover:border-gold/50'}`}>
                <input type="radio" name="payment" checked={payment === 'cod'} onChange={() => setPayment('cod')} className="mt-1 size-4 accent-[#8f6a3d]" />
                <span><span className="flex items-center gap-1.5 text-sm font-semibold"><Wallet size={16} /> الدفع عند الاستلام</span><span className="mt-1 block text-[11px] leading-6 text-muted">ادفع كاش للمندوب عند وصول الطلب.</span></span>
              </label>
              <label className={`flex min-h-16 cursor-pointer items-start gap-3 rounded-[12px] border p-4 transition-colors ${payment === 'instapay' ? 'border-gold-deep bg-[#fbf6ee]' : 'border-line hover:border-gold/50'}`}>
                <input type="radio" name="payment" checked={payment === 'instapay'} onChange={() => setPayment('instapay')} className="mt-1 size-4 accent-[#8f6a3d]" />
                <span><span className="flex items-center gap-1.5 text-sm font-semibold"><CreditCard size={16} /> إنستاباي / تحويل بنكي</span><span className="mt-1 block text-[11px] leading-6 text-muted">هنبعتلك بيانات التحويل، الطلب يتأكد بعد وصول المبلغ.</span></span>
              </label>
            </div>
            {payment === 'instapay' && (
              <p className="m-0 mt-3 rounded-lg bg-surface-2 px-3 py-2.5 text-[11px] leading-6 text-muted">بعد تأكيد الطلب حوّل على <b className="text-ink">nafas@instapay</b> وابعت رقم الطلب على {SUPPORT_EMAIL}.</p>
            )}
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[18px] border border-line bg-surface p-5 md:p-6">
            <h2 className="m-0 mb-5 font-display text-2xl font-bold">ملخص الطلب <span className="font-sans text-xs font-normal text-muted">({pluralize(count, { one: 'قطعة واحدة', two: 'قطعتان', few: '{n} قطع', many: '{n} قطعة' })})</span></h2>
            <ul className="m-0 list-none space-y-3.5 p-0">
              {items.map((item) => (
                <li key={item.variantId} className="flex gap-3">
                  <div className="aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-lg bg-surface-2"><ProductImage src={item.imageUrl} alt={item.productName} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="m-0 truncate font-display text-base font-bold">{item.productName}</p>
                    <p className="m-0 mt-0.5 text-[11px] text-muted">{item.sizeLabel} × {item.quantity}</p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold" dir="ltr">{EGP(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="m-0 mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted">المجموع الفرعي</dt><dd className="m-0" dir="ltr">{EGP(subtotal)}</dd></div>
              {discount > 0 && <div className="flex justify-between text-success"><dt>خصم {coupon?.code}</dt><dd className="m-0">- {EGP(discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">الشحن</dt><dd className="m-0">{shipping === 0 ? 'مجاني' : EGP(shipping)}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-lg font-bold"><dt>الإجمالي</dt><dd className="m-0 font-latin" dir="ltr">{EGP(total)}</dd></div>
            </dl>
            {coupon && <p className="m-0 mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-success"><Check size={13} /> كود {coupon.code} مطبق</p>}
            <Button type="submit" size="lg" className="mt-5 w-full" disabled={submitting}>
              {submitting ? 'جارٍ تأكيد الطلب…' : `${payment === 'cod' ? 'تأكيد الطلب' : 'تأكيد الطلب والتحويل'} · ${EGP(total)}`}
            </Button>
            <p className="m-0 mt-3 flex items-center justify-center gap-1.5 text-center text-[10px] text-muted"><LockKeyhole size={12} /> بياناتك محمية ومستخدمة للتوصيل فقط</p>
          </div>
        </aside>
      </form>
    </div>
  )
}
