import { useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { deleteCoupon, fetchCoupons, saveCoupon } from '@/services/api'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { EGP, formatDate } from '@/utils/format'
import type { Coupon } from '@/types'

type FormState = { id?: string; code: string; description: string; discount_type: 'percent' | 'fixed'; discount_value: string; min_order: string; max_uses: string; expires_at: string; is_active: boolean }
const blank: FormState = { code: '', description: '', discount_type: 'percent', discount_value: '10', min_order: '0', max_uses: '', expires_at: '', is_active: true }

export function AdminCoupons() {
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: ['admin-coupons'], queryFn: fetchCoupons })
  const [form, setForm] = useState<FormState | null>(null)
  const [saving, setSaving] = useState(false)
  const coupons = query.data ?? []

  function edit(c: Coupon) {
    setForm({ id: c.id, code: c.code, description: c.description ?? '', discount_type: c.discount_type, discount_value: String(c.discount_value), min_order: String(c.min_order), max_uses: c.max_uses ? String(c.max_uses) : '', expires_at: c.expires_at ? c.expires_at.slice(0, 10) : '', is_active: c.is_active })
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form || !form.code.trim() || Number(form.discount_value) <= 0) { toast.error('اكتب كود وقيمة خصم صحيحة'); return }
    setSaving(true)
    try {
      await saveCoupon({
        id: form.id, code: form.code, description: form.description, discount_type: form.discount_type,
        discount_value: Number(form.discount_value), min_order: Number(form.min_order) || 0,
        max_uses: form.max_uses ? Number(form.max_uses) : null, expires_at: form.expires_at ? new Date(form.expires_at + 'T23:59:59').toISOString() : null, is_active: form.is_active,
      })
      await queryClient.invalidateQueries({ queryKey: ['admin-coupons'] })
      toast.success(form.id ? 'تم تحديث الكوبون' : 'تم إنشاء الكوبون')
      setForm(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر حفظ الكوبون')
    } finally {
      setSaving(false)
    }
  }

  async function toggle(c: Coupon) {
    try {
      await saveCoupon({ ...c, code: c.code, discount_type: c.discount_type, discount_value: c.discount_value, min_order: c.min_order, max_uses: c.max_uses, expires_at: c.expires_at, is_active: !c.is_active })
      await queryClient.invalidateQueries({ queryKey: ['admin-coupons'] })
      toast.success(!c.is_active ? 'تم تفعيل الكوبون' : 'تم تعطيل الكوبون')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر تحديث الكوبون')
    }
  }

  async function remove(c: Coupon) {
    if (!window.confirm(`حذف الكوبون ${c.code}؟`)) return
    try { await deleteCoupon(c.id); await queryClient.invalidateQueries({ queryKey: ['admin-coupons'] }); toast.success('تم الحذف') } catch (err) { toast.error(err instanceof Error ? err.message : 'تعذر الحذف') }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="m-0 font-display text-3xl font-bold">كوبونات الخصم</h2><p className="m-0 mt-1 text-xs text-muted">{coupons.length} كوبون</p></div>
        <Button onClick={() => setForm(blank)}><Plus size={16} /> كوبون جديد</Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {query.isLoading ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-40 animate-pulse rounded-[16px] bg-surface-2" />) : coupons.map((c) => (
          <article key={c.id} className="rounded-[16px] border border-line bg-surface p-5">
            <div className="flex items-start justify-between gap-2">
              <div><p className="m-0 font-latin text-2xl font-semibold tracking-wider" dir="ltr">{c.code}</p><p className="m-0 mt-1 text-xs text-muted">{c.description || 'بدون وصف'}</p></div>
              <Badge tone={c.is_active ? 'success' : 'neutral'}>{c.is_active ? 'نشط' : 'معطل'}</Badge>
            </div>
            <div className="mt-4 rounded-[10px] bg-bg p-3 text-xs">
              <p className="m-0 font-semibold">{c.discount_type === 'percent' ? `خصم ${c.discount_value}%` : `خصم ${EGP(c.discount_value)}`}</p>
              <p className="m-0 mt-1 text-[11px] text-muted">الحد الأدنى: {c.min_order ? EGP(c.min_order) : 'بدون'} · الاستخدام: {c.used_count}/{c.max_uses ?? '∞'}</p>
              <p className="m-0 mt-1 text-[11px] text-muted">ينتهي: {c.expires_at ? formatDate(c.expires_at) : 'بدون تاريخ انتهاء'}</p>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <button type="button" onClick={() => void toggle(c)} className="min-h-10 text-xs font-semibold text-gold-deep hover:underline">{c.is_active ? 'تعطيل' : 'تفعيل'}</button>
              <div className="flex gap-1">
                <button type="button" onClick={() => edit(c)} aria-label="تعديل الكوبون" className="grid size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"><Pencil size={15} /></button>
                <button type="button" onClick={() => void remove(c)} aria-label="حذف الكوبون" className="grid size-10 place-items-center rounded-full text-muted hover:bg-[#f6e3e0] hover:text-danger"><Trash2 size={15} /></button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Dialog open={Boolean(form)} onOpenChange={(o) => { if (!o) setForm(null) }}>
        <DialogContent className="max-h-[92dvh] max-w-lg overflow-y-auto">
          <DialogTitle>{form?.id ? 'تعديل الكوبون' : 'كوبون جديد'}</DialogTitle>
          <DialogDescription>الكوبونات بتتحسب تلقائيًا وقت الطلب.</DialogDescription>
          {form && (
            <form onSubmit={onSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="c-code" className="field-label">الكود *</label><input id="c-code" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="field uppercase" dir="ltr" placeholder="WELCOME10" /></div>
              <div><label htmlFor="c-type" className="field-label">نوع الخصم</label><select id="c-type" value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value as 'percent' | 'fixed' })} className="field"><option value="percent">نسبة مئوية %</option><option value="fixed">مبلغ ثابت ج.م</option></select></div>
              <div><label htmlFor="c-value" className="field-label">القيمة *</label><input id="c-value" type="number" min={1} required value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} className="field" /></div>
              <div><label htmlFor="c-min" className="field-label">الحد الأدنى للطلب</label><input id="c-min" type="number" min={0} value={form.min_order} onChange={(e) => setForm({ ...form, min_order: e.target.value })} className="field" /></div>
              <div><label htmlFor="c-max" className="field-label">أقصى عدد استخدامات</label><input id="c-max" type="number" min={1} value={form.max_uses} onChange={(e) => setForm({ ...form, max_uses: e.target.value })} className="field" placeholder="بدون حد" /></div>
              <div><label htmlFor="c-exp" className="field-label">تاريخ الانتهاء</label><input id="c-exp" type="date" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} className="field" dir="ltr" /></div>
              <div className="sm:col-span-2"><label htmlFor="c-desc" className="field-label">الوصف</label><input id="c-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="field" /></div>
              <label className="flex min-h-11 items-center gap-2.5 text-xs sm:col-span-2"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="size-4 accent-[#8f6a3d]" /> الكوبون نشط</label>
              <div className="flex gap-2 sm:col-span-2 sm:justify-end"><Button type="button" variant="outline" onClick={() => setForm(null)}>إلغاء</Button><Button type="submit" disabled={saving}>{saving ? 'جارٍ الحفظ…' : 'حفظ الكوبون'}</Button></div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
