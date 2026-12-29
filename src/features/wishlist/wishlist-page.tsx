import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Heart } from 'lucide-react'
import { fetchProducts } from '@/services/api'
import { useWishlist } from '@/features/wishlist/wishlist-provider'
import { ProductGrid } from '@/components/catalog/product-card'
import { Button } from '@/components/ui/button'

export function WishlistPage() {
  const { ids } = useWishlist()
  const query = useQuery({ queryKey: ['products'], queryFn: () => fetchProducts() })
  const products = (query.data ?? []).filter((p) => ids.includes(p.id))
  return (
    <div className="wrap py-9 md:py-12">
      <p className="eyebrow mb-2.5">محفوظاتك</p>
      <h1 className="m-0 font-display text-[36px] font-bold leading-tight md:text-[44px]">المفضلة</h1>
      <p className="mt-2 text-sm text-muted">العطور اللي وقعت في قلبك، محفوظة عشان ترجع لها في أي وقت.</p>
      <div className="mt-8">
        {query.isLoading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4" aria-busy="true">{[1, 2, 3, 4].map((i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-[14px] bg-surface-2" />)}</div>
        ) : products.length === 0 ? (
          <div className="rounded-[18px] border border-dashed border-line bg-surface py-16 text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-surface-2 text-gold-deep"><Heart size={26} /></span>
            <h2 className="mt-4 font-display text-2xl font-bold">{ids.length ? 'المفضلة بتتحمّل…' : 'المفضلة فاضية'}</h2>
            <p className="mx-auto mt-2 max-w-[38ch] text-sm leading-7 text-muted">دوس على القلب في أي عطر وهتلاقيه هنا في ثانية.</p>
            <Button asChild className="mt-5"><Link to="/shop">اكتشف العطور</Link></Button>
          </div>
        ) : (
          <ProductGrid products={products} />
        )}
      </div>
    </div>
  )
}
