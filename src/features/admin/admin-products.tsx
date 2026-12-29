import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Eye, EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { deleteProduct, fetchAdminProducts, updateProductStatus } from '@/services/api'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProductImage } from '@/components/catalog/product-image'
import { EGP, productPriceRange } from '@/utils/format'

export function AdminProducts() {
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: ['admin-products'], queryFn: fetchAdminProducts })
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const products = query.data ?? []

  const filtered = useMemo(() => products.filter((p) => {
    if (status !== 'all' && p.status !== status) return false
    if (q.trim() && !`${p.name} ${p.slug}`.toLowerCase().includes(q.trim().toLowerCase())) return false
    return true
  }), [products, q, status])

  async function toggle(p: { id: string; status: string; name: string }) {
    const next = p.status === 'published' ? 'draft' : 'published'
    try {
      await updateProductStatus(p.id, next)
      await queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success(next === 'published' ? `تم نشر ${p.name}` : `تم تحويل ${p.name} لمسودة`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر تحديث الحالة')
    }
  }

  async function remove(p: { id: string; name: string }) {
    if (!window.confirm(`متأكد إنك عايز تحذف «${p.name}»؟ مش هينفع ترجعه.`)) return
    try {
      await deleteProduct(p.id)
      await queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success('تم حذف المنتج')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر حذف المنتج')
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="m-0 font-display text-3xl font-bold">المنتجات</h2><p className="m-0 mt-1 text-xs text-muted">{products.length} منتج في الكتالوج</p></div>
        <Button asChild><Link to="/admin/products/new"><Plus size={16} /> إضافة منتج</Link></Button>
      </div>

      <div className="flex flex-wrap gap-2 rounded-[14px] border border-line bg-surface p-3">
        <div className="relative flex min-h-11 flex-1 items-center gap-2 rounded-lg border border-line bg-bg px-3 md:max-w-xs">
          <Search size={15} className="text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث باسم المنتج…" aria-label="بحث في المنتجات" className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none md:text-xs" />
        </div>
        {['all', 'published', 'draft'].map((s) => (
          <button key={s} type="button" onClick={() => setStatus(s)} className={`min-h-11 rounded-full px-4 text-xs font-semibold ${status === s ? 'bg-ink text-bg' : 'bg-bg text-muted hover:text-ink'}`}>
            {s === 'all' ? 'الكل' : s === 'published' ? 'منشور' : 'مسودة'}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-[16px] border border-line bg-surface">
        <table className="w-full min-w-[760px] text-start text-xs">
          <thead><tr className="border-b border-line text-[10px] text-muted">
            <th className="px-4 py-3 text-start font-medium">المنتج</th><th className="px-4 py-3 text-start font-medium">التصنيف</th><th className="px-4 py-3 text-start font-medium">السعر يبدأ من</th><th className="px-4 py-3 text-start font-medium">المخزون</th><th className="px-4 py-3 text-start font-medium">الحالة</th><th className="px-4 py-3 text-start font-medium">إجراءات</th>
          </tr></thead>
          <tbody className="divide-y divide-line">
            {query.isLoading ? Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-12 animate-pulse rounded bg-surface-2" /></td></tr>) : filtered.map((p) => {
              const stock = (p.product_variants ?? []).reduce((s, v) => s + v.stock, 0)
              const range = productPriceRange(p)
              return (
                <tr key={p.id} className="hover:bg-bg/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="aspect-[4/5] w-11 shrink-0 overflow-hidden rounded-md bg-surface-2"><ProductImage src={p.product_images?.[0]?.url} alt={p.name} /></div>
                      <div className="min-w-0"><Link to={`/admin/products/${p.id}/edit`} className="block truncate font-semibold hover:text-gold-deep">{p.name}</Link><p className="m-0 mt-0.5 truncate text-[10px] text-muted" dir="ltr">/{p.slug}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">{p.categories?.name || '—'}</td>
                  <td className="px-4 py-3 font-semibold" dir="ltr">{EGP(range.min)}</td>
                  <td className="px-4 py-3"><span className={stock === 0 ? 'text-danger font-semibold' : stock <= 5 ? 'text-[#a56b1f] font-semibold' : ''}>{stock} قطعة</span></td>
                  <td className="px-4 py-3"><Badge tone={p.status === 'published' ? 'success' : 'neutral'}>{p.status === 'published' ? 'منشور' : 'مسودة'}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => void toggle(p)} aria-label={p.status === 'published' ? 'تحويل لمسودة' : 'نشر'} title={p.status === 'published' ? 'تحويل لمسودة' : 'نشر'} className="grid size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink">{p.status === 'published' ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                      <Link to={`/admin/products/${p.id}/edit`} aria-label="تعديل" className="grid size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"><Pencil size={15} /></Link>
                      <button type="button" onClick={() => void remove(p)} aria-label="حذف" className="grid size-10 place-items-center rounded-full text-muted hover:bg-[#f6e3e0] hover:text-danger"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {!query.isLoading && filtered.length === 0 && <p className="m-0 p-10 text-center text-sm text-muted">مفيش منتجات مطابقة.</p>}
      </div>
    </div>
  )
}
