import { Link } from 'react-router-dom'
import { Heart, Plus, Star } from 'lucide-react'
import type { Product } from '@/types'
import { cn } from '@/utils/cn'
import { arNumber, discountPercent, EGP, percentAr, productPriceRange } from '@/utils/format'
import { useCart } from '@/features/cart/cart-provider'
import { useWishlist } from '@/features/wishlist/wishlist-provider'
import { ProductImage } from '@/components/catalog/product-image'

export function ProductCard({ product, priority, index }: { product: Product; priority?: boolean; index?: number }) {
  const { addItem } = useCart()
  const { isWishlisted, toggle } = useWishlist()
  const variants = product.product_variants ?? []
  const defaultVariant = variants.find((v) => v.is_default) ?? variants[0]
  const range = productPriceRange(product)
  const compareAt = defaultVariant?.compare_at_price ?? product.compare_at_price
  const off = discountPercent(range.min, compareAt)
  const inStock = variants.some((v) => v.stock > 0)
  const liked = isWishlisted(product.id)
  const cover = product.product_images?.[0]?.url ?? null
  const serial = index === undefined ? null : arNumber(index + 1).padStart(2, '٠')

  return (
    <article className="group relative flex min-w-0 flex-col">
      <div className="relative aspect-[4/5] overflow-hidden border border-line bg-surface-2">
        <ProductImage
          src={cover}
          alt={`${product.name} — ${product.tagline ?? 'عطر من نَفَس'}`}
          priority={priority}
          className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-90"
        />
        <div className="absolute start-3 top-3 flex flex-col items-start gap-1">
          {product.is_best_seller && <span className="bg-bg/95 px-2 py-1 text-[12px] font-medium leading-none text-ink">الأكثر مبيعًا</span>}
          {product.is_new && <span className="bg-ink px-2 py-1 text-[12px] font-medium leading-none text-bg">جديد</span>}
          {off > 0 && <span className="bg-ink px-2 py-1 text-[12px] font-medium leading-none tabular-nums text-bg">{percentAr(off)}−</span>}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            void toggle(product.id, product.name)
          }}
          aria-label={liked ? `إزالة ${product.name} من المفضلة` : `إضافة ${product.name} إلى المفضلة`}
          aria-pressed={liked}
          className="absolute end-3 top-3 z-[2] grid size-11 place-items-center rounded-[8px] border border-line bg-bg/90 text-ink transition-colors hover:bg-bg"
        >
          <Heart size={18} strokeWidth={1.5} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-gold-deep' : ''} />
        </button>
        {defaultVariant && inStock && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              addItem(product, defaultVariant, 1)
            }}
            aria-label={`أضف ${product.name} — ${defaultVariant.label} للسلة`}
            className="absolute bottom-3 end-3 z-[2] grid size-11 place-items-center rounded-[8px] border border-line bg-bg text-ink shadow-card transition-colors hover:bg-ink hover:text-bg active:scale-[0.97]"
          >
            <Plus size={18} strokeWidth={1.5} />
          </button>
        )}
        {!inStock && (
          <div className="absolute bottom-3 start-3 bg-espresso px-2 py-1.5 text-[12px] font-medium text-bg">نفدت الكمية</div>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-3.5">
        <p className="m-0 flex items-center gap-2 text-[13px] text-muted">
          {serial && <span className="font-latin tabular-nums text-gold-deep">{serial}</span>}
          <span className="truncate">{product.categories?.name ?? product.family}</span>
        </p>
        <h3 className="m-0 mt-1.5 min-w-0 truncate font-display text-[22px] font-normal leading-snug text-ink">
          <Link to={`/product/${product.slug}`} className="block truncate after:absolute after:inset-0 after:z-[1] focus-visible:outline-none">
            {product.name}
          </Link>
        </h3>
        <p className="m-0 mt-1 truncate text-[13px] text-muted">{product.family || product.concentration}</p>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="font-latin text-[18px] font-medium tabular-nums text-ink" dir="auto">
              {range.hasRange ? `من ${EGP(range.min)}` : EGP(range.min)}
            </span>
            {off > 0 && compareAt && <span className="text-[13px] tabular-nums text-muted line-through" dir="ltr">{EGP(compareAt)}</span>}
          </div>
          {product.rating_count > 0 && (
            <span className="flex shrink-0 items-center gap-1 text-[13px] tabular-nums text-muted">
              <Star size={13} fill="currentColor" strokeWidth={1.5} className="text-gold-deep" />
              {arNumber(Number(product.rating_avg).toFixed(1))}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ products, className }: { products: Product[]; className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6', className)}>
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} priority={i < 4} index={i} />
      ))}
    </div>
  )
}
