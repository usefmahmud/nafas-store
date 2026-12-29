import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Check, ChevronLeft, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Sparkles, Star, Truck } from 'lucide-react'
import { toast } from 'sonner'
import { addReview, fetchApprovedReviews, fetchProductBySlug, fetchProducts } from '@/services/api'
import { useAuth } from '@/features/auth/auth-provider'
import { useCart } from '@/features/cart/cart-provider'
import { useWishlist } from '@/features/wishlist/wishlist-provider'
import { ProductImage } from '@/components/catalog/product-image'
import { ProductCard } from '@/components/catalog/product-card'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { EGP, arNumber, discountPercent, formatDate, genderLabel, percentAr } from '@/utils/format'
import { cn } from '@/utils/cn'

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-gold" aria-label={`${value} من 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} fill={i <= Math.round(value) ? 'currentColor' : 'none'} strokeWidth={1.5} />
      ))}
    </span>
  )
}

export function ProductPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const { addItem } = useCart()
  const { isWishlisted, toggle } = useWishlist()
  const productQuery = useQuery({ queryKey: ['product', slug], queryFn: () => fetchProductBySlug(slug) })
  const productsQuery = useQuery({ queryKey: ['products'], queryFn: () => fetchProducts() })
  const product = productQuery.data ?? null
  const reviewsQuery = useQuery({ queryKey: ['reviews', product?.id], queryFn: () => fetchApprovedReviews(product!.id), enabled: Boolean(product?.id) })
  const reviews = reviewsQuery.data ?? []
  const variants = product?.product_variants ?? []
  const [variantId, setVariantId] = useState('')
  const [qty, setQty] = useState(1)
  const [imageIndex, setImageIndex] = useState(0)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewBody, setReviewBody] = useState('')
  const [reviewBusy, setReviewBusy] = useState(false)
  const [reviewDone, setReviewDone] = useState(false)

  useEffect(() => {
    if (!variants.length) return
    const def = variants.find((v) => v.is_default) ?? variants.find((v) => v.stock > 0) ?? variants[0]
    setVariantId(def.id)
    setQty(1)
    setImageIndex(0)
    setReviewDone(false)
    setReviewTitle('')
    setReviewBody('')
    setReviewRating(5)
  }, [product?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const variant = variants.find((v) => v.id === variantId) ?? variants[0]
  const images = (product?.product_images ?? []).filter((img) => !img.alt?.startsWith('صورة تحريرية'))
  const currentImage = images[imageIndex] ?? images[0] ?? product?.product_images?.[0]
  const related = useMemo(
    () => (productsQuery.data ?? []).filter((p) => p.id !== product?.id && p.category_id === product?.category_id).slice(0, 4),
    [productsQuery.data, product],
  )
  const avgRating = product?.rating_avg ?? 0
  const ratingCount = product?.rating_count ?? 0
  const distribution = useMemo(() => [5, 4, 3, 2, 1].map((star) => ({ star, count: reviews.filter((r) => r.rating === star).length })), [reviews])

  if (productQuery.isLoading) {
    return (
      <div className="wrap grid gap-10 py-10 lg:grid-cols-2" aria-busy="true" aria-label="جارٍ تحميل المنتج">
        <div className="aspect-[4/5] animate-pulse rounded-[20px] bg-surface-2" />
        <div className="space-y-4 pt-4">
          <div className="h-4 w-24 animate-pulse rounded bg-surface-2" />
          <div className="h-12 w-2/3 animate-pulse rounded bg-surface-2" />
          <div className="h-5 w-1/2 animate-pulse rounded bg-surface-2" />
          <div className="h-24 animate-pulse rounded bg-surface-2" />
          <div className="h-12 w-full animate-pulse rounded bg-surface-2" />
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="wrap py-24 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-surface-2 text-gold-deep"><Sparkles size={26} /></span>
        <h1 className="mt-4 font-display text-3xl font-bold">العطر مش موجود</h1>
        <p className="mx-auto mt-2 max-w-[38ch] text-sm leading-7 text-muted">يمكن الرابط اتغير أو الإصدار ده خلص. تعالَ شوف باقي المجموعة.</p>
        <Button asChild className="mt-6"><Link to="/shop">تصفح المتجر</Link></Button>
      </div>
    )
  }

  const compareAt = variant?.compare_at_price ?? product.compare_at_price
  const off = variant ? discountPercent(variant.price, compareAt) : 0
  const liked = isWishlisted(product.id)
  const inStock = Boolean(variant && variant.stock > 0)
  const maxQty = Math.max(1, Math.min(10, variant?.stock ?? 1))

  function onAdd(buyNow = false) {
    if (!product || !variant) return
    if (!inStock) {
      toast.error('الحجم ده غير متوفر حاليًا')
      return
    }
    addItem(product, variant, qty, !buyNow)
    if (buyNow) navigate('/checkout')
  }

  async function onSubmitReview(event: FormEvent) {
    event.preventDefault()
    if (!user || !product) return
    if (reviewBody.trim().length < 8) {
      toast.error('اكتب رأيك في سطرين على الأقل')
      return
    }
    setReviewBusy(true)
    try {
      await addReview({
        productId: product.id,
        userId: user.id,
        authorName: profile?.full_name || user.email?.split('@')[0] || 'عميل',
        rating: reviewRating,
        title: reviewTitle,
        body: reviewBody,
      })
      setReviewDone(true)
      setReviewTitle('')
      setReviewBody('')
      toast.success('شكرًا لرأيك! هيظهر بعد مراجعة فريقنا.')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر إرسال التقييم')
    } finally {
      setReviewBusy(false)
    }
  }

  return (
    <div className="pb-24 lg:pb-0">
      <div className="wrap py-5 md:py-7">
        <nav className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted" aria-label="مسار الصفحة">
          <Link to="/" className="hover:text-ink">الرئيسية</Link><ChevronLeft size={12} />
          <Link to="/shop" className="hover:text-ink">المتجر</Link><ChevronLeft size={12} />
          {product.categories && <><Link to={`/shop?category=${product.categories.slug}`} className="hover:text-ink">{product.categories.name}</Link><ChevronLeft size={12} /></>}
          <span className="text-ink">{product.name}</span>
        </nav>
      </div>

      <section className="wrap grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
        {/* Gallery */}
        <div className="min-w-0">
          <div className="relative aspect-[4/5] overflow-hidden border border-line bg-surface-2">
            <ProductImage src={currentImage?.url} alt={currentImage?.alt || product.name} priority className="h-full w-full" />
            <div className="absolute start-4 top-4 flex items-center gap-1.5">
              {product.is_best_seller && <span className="bg-bg/95 px-2 py-1 text-[12px] font-medium leading-none text-ink">الأكثر مبيعًا</span>}
              {product.is_new && <span className="bg-ink px-2 py-1 text-[12px] font-medium leading-none text-bg">جديد</span>}
              {off > 0 && <span className="bg-ink px-2 py-1 text-[12px] font-medium leading-none tabular-nums text-bg">خصم {percentAr(off)}</span>}
            </div>
            <button
              type="button"
              onClick={() => void toggle(product.id, product.name)}
              aria-label={liked ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
              aria-pressed={liked}
              className="absolute end-4 top-4 z-[2] grid size-11 place-items-center rounded-[8px] border border-line bg-bg/90 text-ink transition-colors hover:bg-bg"
            >
              <Heart size={18} strokeWidth={1.5} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-gold-deep' : ''} />
            </button>
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2.5">
              {images.map((img, i) => (
                <button
                  key={img.id ?? i}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  aria-label={`عرض الصورة ${i + 1}`}
                  aria-current={imageIndex === i}
                  className={cn('aspect-[4/5] w-[72px] overflow-hidden border bg-surface-2 transition-opacity', imageIndex === i ? 'border-ink' : 'border-line opacity-70 hover:opacity-100')}
                >
                  <ProductImage src={img.url} alt={img.alt || product.name} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="min-w-0 lg:pt-2">
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
            <span className="font-medium text-gold-deep">{product.categories?.name || 'مجموعة نَفَس'}</span>
            <span>·</span><span>{genderLabel[product.gender]}</span>
            {product.concentration && <><span>·</span><span dir="ltr">{product.concentration}</span></>}
          </div>
          <h1 className="m-0 mt-2 font-display text-[38px] font-normal leading-[1.3] md:text-[50px]">{product.name}</h1>
          <p className="mt-3 font-display text-[20px] leading-[1.7] text-muted md:text-[22px]">{product.tagline}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {ratingCount > 0 ? (
              <a href="#reviews" className="inline-flex min-h-11 items-center gap-2 text-xs text-muted hover:text-ink">
                <Stars value={avgRating} /> <span className="font-semibold text-ink">{avgRating}</span> ({ratingCount} تقييم)
              </a>
            ) : (
              <span className="text-xs text-muted">لسه مفيش تقييمات — كن أول واحد</span>
            )}
            {inStock ? <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-success"><span className="size-1.5 rounded-full bg-success" /> متوفر للشحن</span> : <span className="text-[11px] font-semibold text-danger">نفدت الكمية</span>}
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-line py-5">
            <span className="font-latin text-[36px] font-medium leading-none tabular-nums text-ink" dir="ltr">{EGP(variant?.price ?? product.base_price)}</span>
            {compareAt && compareAt > (variant?.price ?? 0) && <span className="font-latin text-[15px] tabular-nums text-muted line-through" dir="ltr">{EGP(compareAt)}</span>}
            {off > 0 && <span className="border border-line px-2.5 py-1 text-[12px] text-muted">وفّر {EGP((compareAt ?? 0) - (variant?.price ?? 0))}</span>}
          </div>

          <p className="mt-5 text-[15px] leading-[1.9] text-muted">{product.description}</p>

          {/* Variant picker */}
          <div className="mt-6">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[13px] font-medium text-ink">اختر الحجم</span>
              <span className="text-[13px] tabular-nums text-muted">متوفر: {arNumber(variant?.stock ?? 0)} قطعة</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {variants.map((v) => {
                const selected = v.id === variant?.id
                const out = v.stock <= 0
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => { setVariantId(v.id); setQty(1) }}
                    disabled={out}
                    aria-pressed={selected}
                    className={cn(
                      'flex min-h-14 items-center justify-between gap-2 rounded-[8px] border px-4 text-start transition-colors',
                      selected ? 'border-ink bg-surface' : 'border-line bg-surface hover:border-ink/40',
                      out && 'cursor-not-allowed opacity-45',
                    )}
                  >
                    <span>
                      <span className="block text-[14px] font-medium">{v.label}</span>
                      <span className="mt-1 block text-[12px] text-muted">{out ? 'غير متوفر' : `SKU ${v.sku?.slice(-8) || 'NAFAS'}`}</span>
                    </span>
                    <span className="font-latin text-sm font-semibold" dir="ltr">{EGP(v.price)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Qty + actions */}
          <div className="mt-5 flex flex-wrap gap-2.5">
            <div className="flex h-12 items-center rounded-[8px] border border-line bg-surface">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1 || !inStock} aria-label="تقليل الكمية" className="grid size-12 place-items-center text-ink disabled:opacity-30"><Minus size={15} /></button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums">{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} disabled={qty >= maxQty || !inStock} aria-label="زيادة الكمية" className="grid size-12 place-items-center text-ink disabled:opacity-30"><Plus size={15} /></button>
            </div>
            <Button type="button" size="lg" className="h-12 min-w-[180px] flex-1" disabled={!inStock} onClick={() => onAdd(false)}>
              <ShoppingBag size={18} /> أضف للسلة
            </Button>
            <Button type="button" variant="gold" size="lg" className="h-12 min-w-[140px] flex-1" disabled={!inStock} onClick={() => onAdd(true)}>
              اشترِ الآن
            </Button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 border-y border-line py-4 text-[13px] text-muted sm:grid-cols-3">
            <span className="flex items-center gap-2"><Truck size={16} className="text-gold-deep" /> شحن مجاني فوق ١٥٠٠ ج.م</span>
            <span className="flex items-center gap-2"><Sparkles size={16} className="text-gold-deep" /> عيّنة ٢ مل مجانية</span>
            <span className="flex items-center gap-2"><ShieldCheck size={16} className="text-gold-deep" /> استبدال خلال ١٤ يوم</span>
          </div>

          {/* Notes */}
          <div className="mt-7 border border-line bg-surface p-5">
            <h2 className="m-0 mb-4 font-display text-[22px] font-normal">هرم المكونات</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: 'المقدمة', notes: product.notes_top },
                { label: 'القلب', notes: product.notes_heart },
                { label: 'القاعدة', notes: product.notes_base },
              ].map((n) => (
                <div key={n.label}>
                  <p className="m-0 mb-2.5 text-[12px] font-medium text-muted">{n.label}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(n.notes ?? []).map((note) => <span key={note} className="border border-line px-2.5 py-1 text-[13px] text-ink">{note}</span>)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Accordion type="single" collapsible className="mt-6 border-t border-line">
            <AccordionItem value="story">
              <AccordionTrigger>حكاية العطر</AccordionTrigger>
              <AccordionContent>{product.story || product.description}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="how">
              <AccordionTrigger>طريقة الاستخدام والثبات</AccordionTrigger>
              <AccordionContent>
                رشّتان على الرقبة أو خلف الأذن ورشة على الملابس من مسافة ١٥ سم. لتثبيت أطول ضعه على بشرة مرطبة بعد الاستحمام، وتجنّب فركه. يحفظ في مكان بارد وجاف بعيدًا عن الشمس.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="shipping">
              <AccordionTrigger>الشحن والاستبدال</AccordionTrigger>
              <AccordionContent>
                الشحن القياسي ٦٠ ج.م خلال ٢–٤ أيام عمل، والسريع ١٢٠ ج.م خلال يوم عمل. مجاني للطلبات فوق ١٥٠٠ ج.م. يمكن الاستبدال خلال ١٤ يوم بشرط بقاء العبوة مغلقة وبحيازة الفاتورة.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="wrap mt-16 border-t border-line pt-12 md:mt-20 md:pt-16">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow mb-2.5">آراء العملاء</p>
            <h2 className="m-0 font-display text-[32px] font-normal leading-[1.4]">تجارب حقيقية مع {product.name}</h2>
            <div className="mt-5 flex items-center gap-4">
              <span className="font-latin text-5xl font-semibold">{avgRating || '—'}</span>
              <div>
                <Stars value={avgRating} size={16} />
                <p className="m-0 mt-1 text-[11px] text-muted">بناءً على {ratingCount} تقييم</p>
              </div>
            </div>
            <div className="mt-5 space-y-2">
              {distribution.map(({ star, count }) => (
                <div key={star} className="flex items-center gap-2 text-[11px] text-muted">
                  <span className="w-3 tabular-nums">{star}</span><Star size={11} fill="currentColor" className="text-gold" />
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"><span className="block h-full rounded-full bg-gold" style={{ width: `${ratingCount ? (count / ratingCount) * 100 : 0}%` }} /></div>
                  <span className="w-5 tabular-nums text-end">{count}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 border border-line bg-surface p-5">
              <h3 className="m-0 font-display text-[22px] font-normal">شاركنا تجربتك</h3>
              {!user ? (
                <p className="m-0 mt-2 text-xs leading-7 text-muted">
                  <Link to="/login" className="font-semibold text-gold-deep underline underline-offset-4">سجّل دخولك</Link> عشان تضيف تقييمك.
                </p>
              ) : reviewDone ? (
                <p className="m-0 mt-2 rounded-lg bg-[#e4efe6] px-3 py-2.5 text-xs leading-7 text-success">شكرًا لك! تقييمك في انتظار المراجعة وهينشر قريبًا.</p>
              ) : (
                <form onSubmit={onSubmitReview} className="mt-4 flex flex-col gap-3">
                  <div>
                    <span className="field-label">تقييمك</span>
                    <div className="flex gap-0.5 text-gold">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} type="button" onClick={() => setReviewRating(n)} aria-label={`${n} من 5 نجوم`} aria-pressed={reviewRating === n} className="grid size-11 place-items-center rounded-full transition-colors hover:bg-surface-2">
                          <Star size={22} fill={n <= reviewRating ? 'currentColor' : 'none'} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <input value={reviewTitle} onChange={(e) => setReviewTitle(e.target.value)} placeholder="عنوان قصير للتقييم (اختياري)" aria-label="عنوان التقييم" className="field" />
                  <textarea value={reviewBody} onChange={(e) => setReviewBody(e.target.value)} required placeholder="إيه رأيك في الرائحة والثبات؟…" aria-label="نص التقييم" className="field min-h-24" />
                  <Button type="submit" disabled={reviewBusy} className="self-start">{reviewBusy ? 'جارٍ الإرسال…' : 'إرسال التقييم'}</Button>
                </form>
              )}
            </div>
          </div>

          <div>
            {reviewsQuery.isLoading ? (
              <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-[14px] bg-surface-2" />)}</div>
            ) : reviews.length === 0 ? (
              <div className="border border-dashed border-line p-10 text-center text-sm text-muted">لسه مفيش تقييمات منشورة لهذا العطر. كن أول من يجرب ويحكي.</div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {reviews.map((r) => (
                  <article key={r.id} className="border border-line bg-surface p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Stars value={r.rating} />
                      <span className="text-[10px] text-muted">{formatDate(r.created_at)}</span>
                    </div>
                    {r.title && <h3 className="m-0 mt-3 font-display text-[19px] font-normal">{r.title}</h3>}
                    <p className="m-0 mt-1.5 text-[13px] leading-7 text-muted">{r.body}</p>
                    <p className="m-0 mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-ink"><Check size={13} className="text-success" /> {r.author_name}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="wrap mt-16 md:mt-20">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="eyebrow mb-2">قد يعجبك أيضًا</p><h2 className="m-0 font-display text-[30px] font-normal md:text-[38px]">من نفس العائلة</h2></div>
            <Link to={`/shop?category=${product.categories?.slug ?? ''}`} className="link-underline hidden min-h-11 items-center gap-1.5 text-xs font-semibold text-gold-deep sm:inline-flex">كل {product.categories?.name || 'المجموعة'} <ArrowLeft size={14} /></Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4 lg:gap-x-6">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Sticky mobile bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0">
            <p className="m-0 truncate font-display text-base font-bold">{product.name}</p>
            <p className="m-0 flex items-baseline gap-2 font-latin text-lg font-semibold" dir="ltr">{EGP(variant?.price ?? product.base_price)}{compareAt && compareAt > (variant?.price ?? 0) && <span className="text-[11px] font-normal text-muted line-through">{EGP(compareAt)}</span>}</p>
          </div>
          <Button type="button" className="ms-auto h-12 shrink-0" disabled={!inStock} onClick={() => onAdd(false)}>
            <ShoppingBag size={17} /> أضف للسلة
          </Button>
        </div>
      </div>
    </div>
  )
}
