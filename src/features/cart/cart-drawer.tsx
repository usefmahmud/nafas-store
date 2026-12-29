import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useCart } from '@/features/cart/cart-provider'
import { EGP } from '@/utils/format'
import { FREE_SHIPPING_THRESHOLD } from '@/utils/constants'
import { ProductImage } from '@/components/catalog/product-image'

export function CartDrawer() {
  const {
    items, count, subtotal, coupon, discount, shippingEstimate, totalEstimate, freeShippingRemaining,
    drawerOpen, setDrawerOpen, removeItem, updateQuantity, applyCoupon, removeCoupon,
  } = useCart()
  const [code, setCode] = useState('')
  const [applying, setApplying] = useState(false)

  async function onApply(event: FormEvent) {
    event.preventDefault()
    setApplying(true)
    try {
      await applyCoupon(code)
      setCode('')
    } finally {
      setApplying(false)
    }
  }

  const progress = Math.min(100, Math.round(((FREE_SHIPPING_THRESHOLD - freeShippingRemaining) / FREE_SHIPPING_THRESHOLD) * 100))

  return (
    <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
      <DialogContent
        hideClose
        className="left-0 top-0 h-dvh max-h-dvh w-full max-w-md translate-x-0 translate-y-0 rounded-none border-0 border-e border-line bg-bg p-0 data-[state=open]:animate-[drawer-in-left_320ms_cubic-bezier(0.2,0.7,0.2,1)]"
      >
        <DialogTitle className="sr-only">سلة التسوق</DialogTitle>
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div className="flex items-center gap-2">
              <ShoppingBag size={19} className="text-gold-deep" />
              <h2 className="m-0 font-display text-[26px] font-normal">سلة التسوق</h2>
              <span className="rounded-[4px] border border-line px-2 py-0.5 text-[12px] font-medium tabular-nums text-muted">{count}</span>
            </div>
            <button type="button" onClick={() => setDrawerOpen(false)} aria-label="إغلاق السلة" className="grid size-11 place-items-center rounded-[8px] border border-line text-ink hover:bg-surface">
              <X size={18} />
            </button>
          </div>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-surface-2 text-gold-deep"><ShoppingBag size={26} /></span>
              <h3 className="m-0 font-display text-[26px] font-normal">سلتك فاضية</h3>
              <p className="m-0 text-sm leading-relaxed text-muted">ابدأ رحلتك العطرية واختار العطر اللي يشبهك.</p>
              <Button asChild className="mt-2"><Link to="/shop" onClick={() => setDrawerOpen(false)}>اكتشف المجموعة</Link></Button>
            </div>
          ) : (
            <>
              <div className="border-b border-line px-5 py-3">
                {freeShippingRemaining > 0 ? (
                  <p className="m-0 mb-2 text-[11px] text-muted">أضف <b className="text-ink">{EGP(freeShippingRemaining)}</b> للحصول على شحن مجاني</p>
                ) : (
                  <p className="m-0 mb-2 text-[12px] font-medium text-success">شحنك مجاني</p>
                )}
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <span className="block h-full rounded-full bg-gold transition-[width] duration-500" style={{ width: `${progress}%` }} />
                </div>
              </div>
              <ul className="m-0 flex-1 list-none space-y-3 overflow-y-auto p-5">
                {items.map((item) => (
                  <li key={item.variantId} className="flex gap-3 rounded-[14px] border border-line bg-surface p-3">
                    <Link to={`/product/${item.productSlug}`} onClick={() => setDrawerOpen(false)} className="block aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                      <ProductImage src={item.imageUrl} alt={item.productName} />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link to={`/product/${item.productSlug}`} onClick={() => setDrawerOpen(false)} className="min-w-0 truncate font-display text-base font-bold leading-snug">
                          {item.productName}
                        </Link>
                        <button type="button" onClick={() => removeItem(item.variantId)} aria-label={`حذف ${item.productName} من السلة`} className="grid size-8 shrink-0 place-items-center rounded-[6px] text-muted hover:bg-surface-2 hover:text-danger">
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <p className="m-0 mt-0.5 text-[11px] text-muted">{item.sizeLabel}</p>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                        <div className="flex h-11 items-center rounded-[8px] border border-line bg-bg">
                          <button type="button" onClick={() => updateQuantity(item.variantId, item.quantity - 1)} disabled={item.quantity <= 1} aria-label="تقليل الكمية" className="grid size-11 place-items-center text-ink disabled:opacity-30">
                            <Minus size={14} />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold tabular-nums">{item.quantity}</span>
                          <button type="button" onClick={() => updateQuantity(item.variantId, item.quantity + 1)} disabled={item.quantity >= item.stock} aria-label="زيادة الكمية" className="grid size-11 place-items-center text-ink disabled:opacity-30">
                            <Plus size={14} />
                          </button>
                        </div>
                        <span className="font-latin text-base font-semibold" dir="ltr">{EGP(item.price * item.quantity)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-line bg-surface px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-4">
                {coupon ? (
                  <div className="mb-3 flex items-center justify-between rounded-lg border border-dashed border-gold/60 bg-[#fbf6ee] px-3 py-2 text-xs">
                    <span className="font-semibold text-gold-deep">كود {coupon.code} مفعّل</span>
                    <button type="button" onClick={() => { removeCoupon(); toast.message('اتشال كود الخصم') }} className="min-h-8 px-2 text-[11px] font-semibold text-danger">إلغاء</button>
                  </div>
                ) : (
                  <form onSubmit={onApply} className="mb-3 flex gap-2">
                    <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="كود الخصم" aria-label="كود الخصم" className="field h-11 min-h-11 flex-1" />
                    <Button type="submit" variant="outline" className="shrink-0" disabled={applying || !code.trim()}>{applying ? '...' : 'تطبيق'}</Button>
                  </form>
                )}
                <dl className="m-0 space-y-1.5 text-sm">
                  <div className="flex justify-between"><dt className="text-muted">المجموع الفرعي</dt><dd className="m-0 font-medium" dir="ltr">{EGP(subtotal)}</dd></div>
                  {discount > 0 && <div className="flex justify-between text-success"><dt>الخصم</dt><dd className="m-0">- {EGP(discount)}</dd></div>}
                  <div className="flex justify-between"><dt className="text-muted">الشحن (تقديري)</dt><dd className="m-0">{shippingEstimate === 0 ? 'مجاني' : EGP(shippingEstimate)}</dd></div>
                  <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>الإجمالي</dt><dd className="m-0" dir="ltr">{EGP(totalEstimate)}</dd></div>
                </dl>
                <Button asChild size="lg" className="mt-4 w-full">
                  <Link to="/checkout" onClick={() => setDrawerOpen(false)}>إتمام الطلب</Link>
                </Button>
                <button type="button" onClick={() => setDrawerOpen(false)} className="mt-2 min-h-11 w-full text-xs font-semibold text-muted hover:text-ink">متابعة التسوق</button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
