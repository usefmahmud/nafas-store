import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, ImagePlus, Loader2, Plus, Save, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { fetchCategories, fetchProductById, saveProduct, uploadProductImage } from '@/services/api'
import { Button } from '@/components/ui/button'
import { ProductImage } from '@/components/catalog/product-image'
import { slugify } from '@/utils/format'

type VariantForm = { size_ml: number; label: string; price: number; compare_at_price: string; stock: number; sku: string; is_default: boolean }
type ImageForm = { url: string; alt: string }

const blankVariant = (def = false): VariantForm => ({ size_ml: 50, label: '٥٠ مل', price: 0, compare_at_price: '', stock: 0, sku: '', is_default: def })

export function AdminProductEditor() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const productQuery = useQuery({ queryKey: ['admin-product', id], queryFn: () => fetchProductById(id!), enabled: Boolean(id) })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
  const product = productQuery.data ?? null

  const [loaded, setLoaded] = useState(false)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [tagline, setTagline] = useState('')
  const [description, setDescription] = useState('')
  const [story, setStory] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [gender, setGender] = useState('unisex')
  const [family, setFamily] = useState('')
  const [concentration, setConcentration] = useState('EDP')
  const [notesTop, setNotesTop] = useState('')
  const [notesHeart, setNotesHeart] = useState('')
  const [notesBase, setNotesBase] = useState('')
  const [basePrice, setBasePrice] = useState('0')
  const [compareAt, setCompareAt] = useState('')
  const [featured, setFeatured] = useState(false)
  const [isNewFlag, setIsNewFlag] = useState(false)
  const [best, setBest] = useState(false)
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  const [variants, setVariants] = useState<VariantForm[]>([blankVariant(true)])
  const [images, setImages] = useState<ImageForm[]>([])
  const [imageUrlInput, setImageUrlInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!product || loaded) return
    setName(product.name); setSlug(product.slug); setSlugTouched(true)
    setTagline(product.tagline ?? ''); setDescription(product.description ?? ''); setStory(product.story ?? '')
    setCategoryId(product.category_id ?? ''); setGender(product.gender); setFamily(product.family ?? '')
    setConcentration(product.concentration ?? 'EDP')
    setNotesTop((product.notes_top ?? []).join('، ')); setNotesHeart((product.notes_heart ?? []).join('، ')); setNotesBase((product.notes_base ?? []).join('، '))
    setBasePrice(String(product.base_price ?? 0)); setCompareAt(product.compare_at_price ? String(product.compare_at_price) : '')
    setFeatured(product.is_featured); setIsNewFlag(product.is_new); setBest(product.is_best_seller); setStatus(product.status)
    setVariants((product.product_variants ?? []).map((v, i) => ({ size_ml: v.size_ml, label: v.label, price: Number(v.price), compare_at_price: v.compare_at_price ? String(v.compare_at_price) : '', stock: v.stock, sku: v.sku ?? '', is_default: v.is_default || i === 0 })))
    setImages((product.product_images ?? []).map((img) => ({ url: img.url, alt: img.alt ?? '' })))
    setLoaded(true)
  }, [product, loaded])

  function updateVariant(index: number, patch: Partial<VariantForm>) {
    setVariants((prev) => prev.map((v, i) => (i === index ? { ...v, ...patch } : patch.is_default ? { ...v, is_default: false } : v)))
  }

  function addImageUrl(url = '') {
    setImages((prev) => [...prev, { url, alt: name ? `غلاف ${name}` : '' }])
  }

  async function onUpload(files: FileList | null) {
    if (!files?.length) return
    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        const url = await uploadProductImage(file)
        setImages((prev) => [...prev, { url, alt: name ? `غلاف ${name}` : '' }])
      }
      toast.success('تم رفع الصور')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر رفع الصور')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const splitNotes = (value: string) => value.split(/[،,\n]/).map((s) => s.trim()).filter(Boolean)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!name.trim() || !slug.trim()) return setError('اسم المنتج والرابط مطلوبين.')
    const cleanVariants = variants.filter((v) => v.size_ml > 0 && Number(v.price) > 0)
    if (!cleanVariants.length) return setError('ضيف حجم واحد على الأقل بسعر صحيح.')
    setSaving(true)
    try {
      await saveProduct({
        id,
        product: {
          name, slug, tagline, description, story, category_id: categoryId || null, gender: gender as 'men' | 'women' | 'unisex',
          family, concentration, notes_top: splitNotes(notesTop), notes_heart: splitNotes(notesHeart), notes_base: splitNotes(notesBase),
          base_price: Number(basePrice) || Math.min(...cleanVariants.map((v) => Number(v.price))), compare_at_price: compareAt ? Number(compareAt) : null,
          is_featured: featured, is_new: isNewFlag, is_best_seller: best, status,
        },
        variants: cleanVariants.map((v) => ({
          size_ml: v.size_ml, label: v.label || `${v.size_ml} مل`, price: Number(v.price),
          compare_at_price: v.compare_at_price ? Number(v.compare_at_price) : null, stock: Number(v.stock) || 0,
          sku: v.sku || null, is_default: v.is_default,
        })),
        images: images.filter((img) => img.url.trim()).map((img, i) => ({ url: img.url.trim(), alt: img.alt || name, sort_order: i })),
      })
      await queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-product', id] })
      toast.success(isNew ? 'تم إضافة المنتج' : 'تم حفظ التعديلات')
      navigate('/admin/products')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر حفظ المنتج'
      setError(msg)
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  if (!isNew && productQuery.isLoading) return <div className="h-96 animate-pulse rounded-[16px] bg-surface-2" />
  if (!isNew && productQuery.isError) return <div className="rounded-[16px] border border-line bg-surface p-8 text-center text-sm text-muted">تعذر تحميل المنتج. <Link to="/admin/products" className="font-semibold text-gold-deep">رجوع للمنتجات</Link></div>

  const inputCls = 'field'
  const labelCls = 'field-label'

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin/products" className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"><ArrowRight size={14} /> كل المنتجات</Link>
          <h2 className="m-0 font-display text-3xl font-bold">{isNew ? 'إضافة منتج جديد' : `تعديل ${name || ''}`}</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline"><Link to="/admin/products">إلغاء</Link></Button>
          <Button type="submit" disabled={saving}>{saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} {saving ? 'جارٍ الحفظ…' : 'حفظ المنتج'}</Button>
        </div>
      </div>

      {error && <p role="alert" className="m-0 rounded-[10px] bg-[#f6e3e0] px-4 py-3 text-xs text-danger">{error}</p>}

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-5">
          <section className="rounded-[16px] border border-line bg-surface p-5">
            <h3 className="m-0 mb-4 font-display text-xl font-bold">البيانات الأساسية</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="p-name" className={labelCls}>اسم المنتج *</label><input id="p-name" required value={name} onChange={(e) => { setName(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)) }} className={inputCls} /></div>
              <div><label htmlFor="p-slug" className={labelCls}>الرابط (Slug) *</label><input id="p-slug" required value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true) }} className={inputCls} dir="ltr" /></div>
              <div className="sm:col-span-2"><label htmlFor="p-tagline" className={labelCls}>الجملة التعريفية</label><input id="p-tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} className={inputCls} placeholder="عودٌ داكنٌ يفتح كأنه بابٌ على الشرق القديم" /></div>
              <div className="sm:col-span-2"><label htmlFor="p-desc" className={labelCls}>الوصف</label><textarea id="p-desc" value={description} onChange={(e) => setDescription(e.target.value)} className={`${inputCls} min-h-24`} /></div>
              <div className="sm:col-span-2"><label htmlFor="p-story" className={labelCls}>حكاية العطر</label><textarea id="p-story" value={story} onChange={(e) => setStory(e.target.value)} className={`${inputCls} min-h-28`} /></div>
            </div>
          </section>

          <section className="rounded-[16px] border border-line bg-surface p-5">
            <h3 className="m-0 mb-4 font-display text-xl font-bold">التصنيف والمكونات</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div><label htmlFor="p-cat" className={labelCls}>الفئة</label><select id="p-cat" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputCls}><option value="">بدون فئة</option>{(categoriesQuery.data ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label htmlFor="p-gender" className={labelCls}>لمن؟</label><select id="p-gender" value={gender} onChange={(e) => setGender(e.target.value)} className={inputCls}><option value="unisex">للجنسين</option><option value="women">نسائي</option><option value="men">رجالي</option></select></div>
              <div><label htmlFor="p-conc" className={labelCls}>التركيز</label><input id="p-conc" value={concentration} onChange={(e) => setConcentration(e.target.value)} className={inputCls} placeholder="EDP / Extrait 30%" /></div>
              <div className="sm:col-span-3"><label htmlFor="p-family" className={labelCls}>العائلة العطرية</label><input id="p-family" value={family} onChange={(e) => setFamily(e.target.value)} className={inputCls} placeholder="عود • زعفران • جلد" /></div>
              <div><label htmlFor="p-top" className={labelCls}>المقدمة (مفصولة بفاصلة)</label><input id="p-top" value={notesTop} onChange={(e) => setNotesTop(e.target.value)} className={inputCls} placeholder="زعفران، برغموت" /></div>
              <div><label htmlFor="p-heart" className={labelCls}>القلب</label><input id="p-heart" value={notesHeart} onChange={(e) => setNotesHeart(e.target.value)} className={inputCls} /></div>
              <div><label htmlFor="p-base" className={labelCls}>القاعدة</label><input id="p-base" value={notesBase} onChange={(e) => setNotesBase(e.target.value)} className={inputCls} /></div>
            </div>
          </section>

          <section className="rounded-[16px] border border-line bg-surface p-5">
            <div className="mb-4 flex items-center justify-between"><h3 className="m-0 font-display text-xl font-bold">الأحجام والأسعار والمخزون</h3><Button type="button" size="sm" variant="outline" onClick={() => setVariants((v) => [...v, blankVariant(false)])}><Plus size={14} /> حجم جديد</Button></div>
            <div className="space-y-3">
              {variants.map((v, i) => (
                <div key={i} className="rounded-[12px] border border-line bg-bg p-3">
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
                    <div><label className={labelCls}>الحجم (مل)</label><input type="number" min={1} value={v.size_ml} onChange={(e) => updateVariant(i, { size_ml: Number(e.target.value) })} className={inputCls} /></div>
                    <div><label className={labelCls}>الاسم</label><input value={v.label} onChange={(e) => updateVariant(i, { label: e.target.value })} className={inputCls} /></div>
                    <div><label className={labelCls}>السعر *</label><input type="number" min={0} step="1" value={v.price} onChange={(e) => updateVariant(i, { price: Number(e.target.value) })} className={inputCls} /></div>
                    <div><label className={labelCls}>قبل الخصم</label><input type="number" min={0} value={v.compare_at_price} onChange={(e) => updateVariant(i, { compare_at_price: e.target.value })} className={inputCls} /></div>
                    <div><label className={labelCls}>المخزون</label><input type="number" min={0} value={v.stock} onChange={(e) => updateVariant(i, { stock: Number(e.target.value) })} className={inputCls} /></div>
                    <div><label className={labelCls}>SKU</label><input value={v.sku} onChange={(e) => updateVariant(i, { sku: e.target.value })} className={inputCls} dir="ltr" /></div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <label className="flex min-h-10 cursor-pointer items-center gap-2 text-xs"><input type="radio" name="default-variant" checked={v.is_default} onChange={() => updateVariant(i, { is_default: true })} className="size-4 accent-[#8f6a3d]" /> الحجم الافتراضي</label>
                    {variants.length > 1 && <button type="button" onClick={() => setVariants((prev) => prev.filter((_, idx) => idx !== i))} className="grid size-10 place-items-center rounded-full text-muted hover:bg-[#f6e3e0] hover:text-danger" aria-label="حذف الحجم"><Trash2 size={15} /></button>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-[16px] border border-line bg-surface p-5">
            <h3 className="m-0 mb-4 font-display text-xl font-bold">النشر والظهور</h3>
            <div className="space-y-3">
              <div><label htmlFor="p-status" className={labelCls}>حالة المنتج</label><select id="p-status" value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'published')} className={inputCls}><option value="draft">مسودة</option><option value="published">منشور</option></select></div>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-xs"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="size-4 accent-[#8f6a3d]" /> منتج مميز (يظهر في الرئيسية)</label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-xs"><input type="checkbox" checked={isNewFlag} onChange={(e) => setIsNewFlag(e.target.checked)} className="size-4 accent-[#8f6a3d]" /> وصل حديثًا</label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-xs"><input type="checkbox" checked={best} onChange={(e) => setBest(e.target.checked)} className="size-4 accent-[#8f6a3d]" /> الأكثر مبيعًا</label>
              <div className="grid grid-cols-2 gap-3 pt-2"><div><label htmlFor="p-base-price" className={labelCls}>السعر الأساسي</label><input id="p-base-price" type="number" min={0} value={basePrice} onChange={(e) => setBasePrice(e.target.value)} className={inputCls} /></div><div><label htmlFor="p-compare" className={labelCls}>قبل الخصم</label><input id="p-compare" type="number" min={0} value={compareAt} onChange={(e) => setCompareAt(e.target.value)} className={inputCls} /></div></div>
            </div>
          </section>

          <section className="rounded-[16px] border border-line bg-surface p-5">
            <div className="mb-4 flex items-center justify-between"><h3 className="m-0 font-display text-xl font-bold">صور المنتج</h3><ImagePlus size={17} className="text-gold-deep" /></div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => void onUpload(e.target.files)} />
            <Button type="button" variant="outline" className="w-full" disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} {uploading ? 'جارٍ الرفع…' : 'رفع صورة من جهازك'}</Button>
            <div className="mt-3 flex gap-2">
              <input
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="أو لصق رابط صورة واضغط +"
                className={`${inputCls} min-w-0 text-xs`}
                dir="ltr"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (imageUrlInput.trim()) { addImageUrl(imageUrlInput.trim()); setImageUrlInput('') } } }}
              />
              <Button type="button" variant="outline" size="icon" aria-label="إضافة رابط صورة" onClick={() => { if (imageUrlInput.trim()) { addImageUrl(imageUrlInput.trim()); setImageUrlInput('') } }}><Plus size={15} /></Button>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {images.map((img, i) => (
                <div key={i} className="group relative aspect-[4/5] overflow-hidden rounded-lg border border-line bg-surface-2">
                  <ProductImage src={img.url} alt={img.alt || name} />
                  <button type="button" onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))} aria-label="حذف الصورة" className="absolute end-1 top-1 grid size-8 place-items-center rounded-full bg-espresso/75 text-white opacity-100"><Trash2 size={13} /></button>
                  {i === 0 && <span className="absolute bottom-1 start-1 rounded bg-espresso/80 px-1.5 py-0.5 text-[9px] text-bg">الرئيسية</span>}
                </div>
              ))}
            </div>
            {images.length === 0 && <p className="m-0 mt-3 text-[11px] leading-6 text-muted">ارفع صورة واحدة على الأقل، أو الصق رابط صورة. الصورة الأولى هي غلاف المنتج.</p>}
          </section>
        </div>
      </div>

      <div className="sticky bottom-3 z-20 flex justify-end gap-2 rounded-[14px] border border-line bg-surface/95 p-3 shadow-card backdrop-blur">
        <Button asChild variant="outline"><Link to="/admin/products">إلغاء</Link></Button>
        <Button type="submit" disabled={saving}>{saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} {saving ? 'جارٍ الحفظ…' : 'حفظ المنتج'}</Button>
      </div>
    </form>
  )
}
