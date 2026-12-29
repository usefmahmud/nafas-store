import { Link } from 'react-router-dom'
import { Heart, Plus, Star } from 'lucide-react'
import type { Product } from '@/types'
import { cn } from '@/utils/cn'
import { discountPercent, EGP, productPriceRange } from '@/utils/format'
import { useCart } from '@/features/cart/cart-provider'
import { useWishlist } from '@/features/wishlist/wishlist-provider'
import { Badge } from '@/components/ui/badge'
import { ProductImage } from '@/components/catalog/product-image'

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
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

  return (
    <article className="group relative flex min-w-0 flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-surface-2">
        <ProductImage src={cover} alt={`${product.name} — ${product.tagline ?? 'عطر فاخر'}`} priority={priority} className="transition-transform duration-700 ease-out group-hover:scale-[1.045]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/35 via-transparent to-transparent opacity-70" aria-hidden="true" />
        <div className="absolute start-3 top-3 flex flex-col items-start gap-1.5">
          {product.is_best_seller && <Badge tone="gold">الأكثر مبيعًا</Badge>}
          {product.is_new && <Badge tone="dark">جديد</Badge>}
          {off > 0 && <Badge tone="danger">خصم {off}%</Badge>}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            void toggle(product.id, product.name)
          }}
          aria-label={liked ? `إزالة ${product.name} من المفضلة` : `إضافة ${product.name} إلى المفضلة`}
          aria-pressed={liked}
          className="absolute end-3 top-3 z-[2] grid size-11 place-items-center rounded-full border border-white/25 bg-espresso/35 text-white backdrop-blur-md transition-colors hover:bg-espresso/60"
        >
          <Heart size={17} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-[#f3b2a2]' : ''} />
        </button>
        {defaultVariant && inStock && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              addItem(product, defaultVariant, 1)
            }}
            aria-label={`أضف ${product.name} — ${defaultVariant.label} للسلة`}
            className="absolute bottom-3 end-3 z-[2] inline-flex size-11 items-center justify-center gap-2 rounded-full bg-bg/95 p-0 text-xs font-semibold text-ink shadow-card backdrop-blur transition-[background-color,transform] hover:bg-white active:scale-95 md:w-auto md:px-4 md:translate-y-2 md:opacity-0 md:transition-all md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
          >
            <Plus size={16} />
            <span className="hidden md:inline">أضف للسلة</span>
          </button>
        )}
        {!inStock && (
          <div className="absolute bottom-3 start-3 rounded-full bg-espresso/85 px-3 py-1.5 text-[11px] font-semibold text-bg backdrop-blur">نفدت الكمية</div>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-3.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 truncate font-display text-[19px] font-bold leading-snug text-ink">
            <Link to={`/product/${product.slug}`} className="block truncate after:absolute after:inset-0 after:z-[1] focus-visible:outline-none">
              {product.name}
            </Link>
          </h3>
          {product.rating_count > 0 && (
            <span className="flex flex-none items-center gap-1 pt-1 text-[11px] text-muted">
              <Star size={12} fill="currentColor" className="text-gold" />
              <span className="tabular-nums">{Number(product.rating_avg).toFixed(1)}</span>
            </span>
          )}
        </div>
        <p className="mt-1 truncate text-xs text-muted">{product.family || product.categories?.name || product.concentration}</p>
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="font-latin text-[19px] font-semibold tracking-wide text-ink" dir="ltr">
            {range.hasRange ? `يبدأ من ${EGP(range.min)}` : EGP(range.min)}
          </span>
          {off > 0 && compareAt && (
            <span className="text-xs text-muted line-through" dir="ltr">{EGP(compareAt)}</span>
          )}
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ products, className }: { products: Product[]; className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6', className)}>
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} priority={i < 4} />
      ))}
    </div>
  )
}
