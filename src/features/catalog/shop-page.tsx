import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import { fetchCategories, fetchProducts } from '@/services/api'
import { ProductGrid } from '@/components/catalog/product-card'
import { Button } from '@/components/ui/button'
import { EGP, arNumber, genderLabel, productPriceRange } from '@/utils/format'
import { cn } from '@/utils/cn'
import type { Product } from '@/types'

const sortOptions = [
  { value: 'newest', label: 'الأحدث أولًا' },
  { value: 'best', label: 'الأكثر مبيعًا' },
  { value: 'new', label: 'وصل حديثًا' },
  { value: 'discount', label: 'أعلى خصم' },
  { value: 'price-asc', label: 'السعر: الأقل أولًا' },
  { value: 'price-desc', label: 'السعر: الأعلى أولًا' },
]

const normalize = (s: string) =>
  s.toLowerCase().replace(/[\u064B-\u065F\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').trim()

function discountOf(p: Product) {
  const v = p.product_variants?.[0]
  const c = v?.compare_at_price ?? p.compare_at_price
  if (!c || !v || c <= v.price) return 0
  return Math.round(((c - v.price) / c) * 100)
}

export function ShopPage() {
  const [params, setParams] = useSearchParams()
  const productsQuery = useQuery({ queryKey: ['products'], queryFn: () => fetchProducts() })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
  const products = productsQuery.data ?? []
  const categories = categoriesQuery.data ?? []

  const urlQ = params.get('q') ?? ''
  const urlCat = params.get('category') ?? ''
  const urlSort = params.get('sort') ?? 'newest'
  const [q, setQ] = useState(urlQ)
  const [category, setCategory] = useState(urlCat)
  const [gender, setGender] = useState('')
  const [maxPrice, setMaxPrice] = useState(3000)
  const [inStock, setInStock] = useState(false)
  const [sort, setSort] = useState(sortOptions.some((s) => s.value === urlSort) ? urlSort : 'newest')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    setQ(urlQ)
  }, [urlQ])
  useEffect(() => {
    setCategory(urlCat)
  }, [urlCat])
  useEffect(() => {
    if (sortOptions.some((s) => s.value === urlSort)) setSort(urlSort)
  }, [urlSort])

  function updateParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    let list = [...products]
    const nq = normalize(q)
    if (nq) {
      list = list.filter((p) =>
        normalize([p.name, p.tagline ?? '', p.description ?? '', p.family ?? '', p.categories?.name ?? '', ...(p.notes_top ?? []), ...(p.notes_heart ?? []), ...(p.notes_base ?? [])].join(' ')).includes(nq),
      )
    }
    if (category) list = list.filter((p) => p.categories?.slug === category)
    if (gender) list = list.filter((p) => p.gender === gender)
    if (inStock) list = list.filter((p) => (p.product_variants ?? []).some((v) => v.stock > 0))
    list = list.filter((p) => productPriceRange(p).min <= maxPrice)
    if (sort === 'price-asc') list.sort((a, b) => productPriceRange(a).min - productPriceRange(b).min)
    else if (sort === 'price-desc') list.sort((a, b) => productPriceRange(b).min - productPriceRange(a).min)
    else if (sort === 'best') list.sort((a, b) => Number(b.is_best_seller) - Number(a.is_best_seller) || b.rating_avg - a.rating_avg)
    else if (sort === 'new') list.sort((a, b) => Number(b.is_new) - Number(a.is_new) || b.created_at.localeCompare(a.created_at))
    else if (sort === 'discount') list.sort((a, b) => discountOf(b) - discountOf(a))
    else if (sort === 'oldest') list.sort((a, b) => a.created_at.localeCompare(b.created_at))
    else list.sort((a, b) => b.created_at.localeCompare(a.created_at))
    return list
  }, [products, q, category, gender, inStock, maxPrice, sort])

  const activeCategory = categories.find((c) => c.slug === category)
  const hasFilters = Boolean(q || category || gender || maxPrice < 3000 || inStock)
  const clearAll = () => {
    setQ(''); setCategory(''); setGender(''); setMaxPrice(3000); setInStock(false)
    updateParams({ q: null, category: null })
  }

  const filtersBody = (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 text-[13px] font-medium text-ink">الفئة</h3>
        <div className="flex flex-col gap-1">
          <button type="button" onClick={() => { setCategory(''); updateParams({ category: null }) }} className={cn('flex min-h-11 items-center justify-between rounded-[6px] px-2.5 text-start text-[13px] transition-colors', !category ? 'bg-surface-2 font-medium text-ink' : 'text-muted hover:text-ink')}>
            كل العطور <span className="text-[10px] tabular-nums">{products.length}</span>
          </button>
          {categories.map((c) => (
            <button key={c.id} type="button" onClick={() => { setCategory(c.slug); updateParams({ category: c.slug }) }} className={cn('flex min-h-11 items-center justify-between rounded-[6px] px-2.5 text-start text-[13px] transition-colors', category === c.slug ? 'bg-surface-2 font-medium text-ink' : 'text-muted hover:text-ink')}>
              {c.name} <span className="text-[10px] tabular-nums">{products.filter((p) => p.category_id === c.id).length}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="border-t border-line pt-5">
        <h3 className="mb-3 text-[13px] font-medium text-ink">لمن؟</h3>
        <div className="flex flex-wrap gap-2">
          {[['', 'الكل'], ['women', 'نسائي'], ['men', 'رجالي'], ['unisex', 'للجنسين']].map(([v, l]) => (
            <button key={v} type="button" onClick={() => setGender(v)} className={cn('min-h-11 rounded-[8px] border px-3.5 text-[13px] font-normal transition-colors', gender === v ? 'border-ink bg-ink text-bg' : 'border-line text-muted hover:border-gold')}>{l}</button>
          ))}
        </div>
      </div>
      <div className="border-t border-line pt-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="m-0 text-[13px] font-medium text-ink">السعر</h3>
          <span className="text-[13px] tabular-nums text-muted">حتى {EGP(maxPrice)}</span>
        </div>
        <input type="range" min={500} max={3000} step={50} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-[#8f6a3d]" aria-label="أقصى سعر" />
        <div className="mt-1 flex justify-between text-[12px] tabular-nums text-muted"><span>{EGP(500)}</span><span>{EGP(3000)}</span></div>
      </div>
      <div className="border-t border-line pt-5">
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[13px]">
          <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="size-4 accent-[#8f6a3d]" />
          المتوفر فقط
        </label>
      </div>
      {hasFilters && (
        <button type="button" onClick={clearAll} className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-danger hover:underline">
          <X size={14} /> مسح كل الفلاتر
        </button>
      )}
    </div>
  )

  return (
    <div>
      <section className="border-b border-line bg-surface/50">
        <div className="wrap py-7 md:py-11">
          <nav className="mb-4 flex items-center gap-1.5 text-[11px] text-muted" aria-label="مسار الصفحة">
            <Link to="/" className="hover:text-ink">الرئيسية</Link><span>/</span><span className="text-ink">المتجر</span>
          </nav>
          <p className="eyebrow mb-3">مجموعة نَفَس</p>
          <h1 className="m-0 font-display text-[32px] font-normal leading-[1.3] md:text-[48px]">
            {activeCategory ? activeCategory.name : q ? `نتائج البحث عن «${q}»` : 'كل العطور'}
          </h1>
          <p className="mt-2 hidden max-w-[55ch] text-[15px] leading-8 text-muted sm:block">
            {activeCategory?.description || 'عطور شرقية وفرنسية بتركيز عالٍ وزيوت مختارة بعناية. جرّب عيّنة ٢ مل مع أي طلب لتكتشف توقيعك.'}
          </p>
        </div>
      </section>

      <div className="wrap grid gap-8 py-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 lg:py-10">
        <aside className="hidden lg:block">
          <div className="sticky top-28 border border-line bg-surface p-5">
            <div className="mb-5 flex items-center gap-2 border-b border-line pb-4">
              <SlidersHorizontal size={15} className="text-gold-deep" />
              <h2 className="m-0 font-display text-[22px] font-normal leading-tight">تصفية النتائج</h2>
            </div>
            {filtersBody}
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <div className="relative flex min-h-11 w-full items-center gap-2 rounded-[8px] border border-line bg-surface px-3.5 sm:w-64">
              <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input
                type="search"
                value={q}
                onChange={(e) => { setQ(e.target.value); updateParams({ q: e.target.value || null }) }}
                placeholder="ابحث في المجموعة…"
                aria-label="بحث في المتجر"
                className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted/65 md:text-sm"
              />
              {q && <button type="button" onClick={() => { setQ(''); updateParams({ q: null }) }} aria-label="مسح البحث" className="grid size-8 place-items-center text-muted"><X size={15} /></button>}
            </div>
            <button type="button" onClick={() => setShowFilters((v) => !v)} className="inline-flex h-11 items-center gap-2 rounded-[8px] border border-line bg-surface px-4 text-[13px] font-medium lg:hidden">
              <SlidersHorizontal size={15} /> الفلاتر
            </button>
            <div className="relative ms-auto inline-flex h-11 items-center rounded-[8px] border border-line bg-surface">
              <select
                value={sort}
                onChange={(e) => { setSort(e.target.value); updateParams({ sort: e.target.value === 'newest' ? null : e.target.value }) }}
                aria-label="ترتيب النتائج"
                className="h-11 appearance-none bg-transparent pe-3 ps-4 text-[13px] font-normal text-ink outline-none"
              >
                {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown size={14} className="pointer-events-none me-3 text-muted" />
            </div>
          </div>

          {showFilters && (
            <div className="mb-6 border border-line bg-surface p-5 lg:hidden">
              {filtersBody}
              <Button type="button" className="mt-4 w-full" onClick={() => setShowFilters(false)}>عرض {filtered.length} منتج</Button>
            </div>
          )}

          <div className="mb-6 flex flex-wrap items-center gap-2 text-[13px] text-muted">
            <span>عدد النتائج: <span className="font-medium tabular-nums text-ink">{arNumber(filtered.length)}</span></span>
            {category && (
              <button type="button" onClick={() => { setCategory(''); updateParams({ category: null }) }} className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-line bg-surface px-3 text-[12px] text-ink">
                {activeCategory?.name ?? category} <X size={12} />
              </button>
            )}
            {gender && (
              <button type="button" onClick={() => setGender('')} className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-line bg-surface px-3 text-[12px] text-ink">
                {genderLabel[gender]} <X size={12} />
              </button>
            )}
          </div>

          {productsQuery.isLoading ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:gap-x-6" aria-busy="true" aria-label="جارٍ تحميل المنتجات">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[4/5] rounded-[14px] bg-surface-2" />
                  <div className="mt-3 h-5 w-2/3 rounded bg-surface-2" />
                  <div className="mt-2 h-4 w-1/3 rounded bg-surface-2" />
                  <div className="mt-2 h-5 w-1/4 rounded bg-surface-2" />
                </div>
              ))}
            </div>
          ) : productsQuery.isError ? (
            <div className="border border-line bg-surface p-10 text-center">
              <p className="m-0 text-sm text-muted">تعذر تحميل المنتجات.</p>
              <Button type="button" variant="outline" className="mt-4" onClick={() => void productsQuery.refetch()}>حاول تاني</Button>
            </div>
          ) : filtered.length ? (
            <ProductGrid products={filtered} />
          ) : (
            <div className="border border-dashed border-line bg-surface p-12 text-center">
              <p className="m-0 font-display text-[28px] font-normal">مفيش نتائج مطابقة</p>
              <p className="mx-auto mt-2 max-w-[36ch] text-sm leading-7 text-muted">جرّب تقلل الفلاتر أو تبحث بكلمة تانية، أو اكتشف كل العطور.</p>
              <Button type="button" variant="outline" className="mt-5" onClick={clearAll}>مسح الفلاتر</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
