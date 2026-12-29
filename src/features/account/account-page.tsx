import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { LogOut, MapPin, Package, Pencil, Plus, Trash2, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/features/auth/auth-provider'
import { deleteAddress, fetchAddresses, fetchMyOrders, saveAddress, updateProfile } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { EGP, formatDate, pluralize, statusLabel } from '@/utils/format'
import { GOVERNORATES } from '@/utils/constants'
import type { Address, Order } from '@/types'

const statusTone: Record<string, 'neutral' | 'gold' | 'success' | 'danger'> = {
  pending: 'neutral', confirmed: 'gold', processing: 'gold', shipped: 'gold', delivered: 'success', cancelled: 'danger',
}

const emptyAddress = { label: 'المنزل', full_name: '', phone: '', governorate: '', city: '', street: '', building: '', notes: '', is_default: false }

export function AccountPage() {
  const { user, profile, loading, signOut, refreshProfile } = useAuth()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'orders'
  const queryClient = useQueryClient()
  const [name, setName] = useState(profile?.full_name ?? '')
  const [phone, setPhone] = useState(profile?.phone ?? '')
  const [savingProfile, setSavingProfile] = useState(false)
  const [editing, setEditing] = useState<(typeof emptyAddress & { id?: string }) | null>(null)
  const [savingAddress, setSavingAddress] = useState(false)

  useEffect(() => { setName(profile?.full_name ?? ''); setPhone(profile?.phone ?? '') }, [profile])

  const ordersQuery = useQuery({ queryKey: ['my-orders', user?.id], queryFn: () => fetchMyOrders(user!.id), enabled: Boolean(user) })
  const addressesQuery = useQuery({ queryKey: ['addresses', user?.id], queryFn: () => fetchAddresses(user!.id), enabled: Boolean(user) })

  if (loading) return <div className="wrap py-20 text-center text-sm text-muted">جارٍ التحميل…</div>
  if (!user) return <Navigate to="/login?next=/account" replace />

  function setTab(next: string) {
    const p = new URLSearchParams(params)
    if (next === 'orders') p.delete('tab'); else p.set('tab', next)
    setParams(p, { replace: true })
  }

  async function onSaveProfile(e: FormEvent) {
    e.preventDefault()
    if (!user) return
    setSavingProfile(true)
    try {
      await updateProfile(user.id, { full_name: name.trim(), phone: phone.trim() || undefined })
      await refreshProfile()
      toast.success('اتحفظت بياناتك')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر حفظ البيانات')
    } finally {
      setSavingProfile(false)
    }
  }

  async function onSaveAddress(e: FormEvent) {
    e.preventDefault()
    if (!user || !editing) return
    if (!editing.full_name.trim() || !editing.phone.trim() || !editing.governorate || !editing.city.trim() || !editing.street.trim()) {
      toast.error('املأ الحقول المطلوبة')
      return
    }
    setSavingAddress(true)
    try {
      await saveAddress(user.id, { ...editing, id: editing.id, label: editing.label || 'المنزل', full_name: editing.full_name.trim(), phone: editing.phone.trim(), city: editing.city.trim(), street: editing.street.trim() })
      await queryClient.invalidateQueries({ queryKey: ['addresses', user.id] })
      toast.success(editing.id ? 'اتحدث العنوان' : 'اتضاف العنوان')
      setEditing(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر حفظ العنوان')
    } finally {
      setSavingAddress(false)
    }
  }

  async function onDeleteAddress(id: string) {
    if (!user) return
    try {
      await deleteAddress(user.id, id)
      await queryClient.invalidateQueries({ queryKey: ['addresses', user.id] })
      toast.success('اتحذف العنوان')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر حذف العنوان')
    }
  }

  const orders = ordersQuery.data ?? []
  const addresses = addressesQuery.data ?? []
  const tabs = [
    { id: 'orders', label: 'طلباتي', icon: Package, count: orders.length },
    { id: 'addresses', label: 'عناويني', icon: MapPin, count: addresses.length },
    { id: 'profile', label: 'بياناتي', icon: UserRound },
  ]

  return (
    <div className="wrap py-8 md:py-12">
      <div className="rounded-[18px] border border-line bg-surface p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="grid size-14 place-items-center rounded-full bg-espresso font-display text-2xl font-bold text-gold">{(profile?.full_name || user.email || 'ن').charAt(0)}</span>
            <div className="min-w-0">
              <p className="eyebrow mb-1">حسابي</p>
              <h1 className="m-0 truncate font-display text-[28px] font-bold leading-tight md:text-[34px]">أهلًا، {profile?.full_name || user.email?.split('@')[0]}</h1>
              <p className="m-0 mt-1 truncate text-xs text-muted" dir="ltr">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/wishlist" className="min-h-11 inline-flex items-center rounded-sm border border-line px-4 text-xs font-semibold text-ink hover:border-gold">المفضلة</Link>
            <Button type="button" variant="outline" className="gap-2" onClick={() => void signOut().then(() => { toast.success('تم تسجيل الخروج') })}><LogOut size={15} /> خروج</Button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
          {tabs.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`inline-flex min-h-12 shrink-0 items-center gap-2.5 rounded-[12px] px-4 text-xs font-semibold transition-colors lg:w-full ${tab === t.id ? 'bg-ink text-bg' : 'bg-surface text-muted hover:text-ink'}`}>
              <t.icon size={16} /> {t.label}
              {t.count !== undefined && <span className={`ms-auto grid min-w-5 place-items-center rounded-full px-1.5 text-[10px] ${tab === t.id ? 'bg-bg/20' : 'bg-surface-2'}`}>{t.count}</span>}
            </button>
          ))}
        </aside>

        <div className="min-w-0">
          {tab === 'orders' && (
            <section className="rounded-[16px] border border-line bg-surface p-5">
              <h2 className="m-0 mb-4 font-display text-2xl font-bold">طلباتي</h2>
              {ordersQuery.isLoading ? (
                <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-[12px] bg-surface-2" />)}</div>
              ) : orders.length === 0 ? (
                <div className="py-10 text-center">
                  <span className="mx-auto grid size-14 place-items-center rounded-full bg-surface-2 text-gold-deep"><Package size={22} /></span>
                  <p className="mt-3 font-display text-xl font-bold">لسه مفيش طلبات</p>
                  <p className="mt-1 text-xs text-muted">أول ما تطلب عطرك هيظهر هنا وتقدر تتابعه خطوة بخطوة.</p>
                  <Button asChild className="mt-4"><Link to="/shop">اكتشف العطور</Link></Button>
                </div>
              ) : (
                <ul className="m-0 flex list-none flex-col gap-3 p-0">
                  {orders.map((order: Order) => (
                    <li key={order.id} className="rounded-[12px] border border-line p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="m-0 font-latin text-sm font-semibold tracking-wider" dir="ltr">{order.order_number}</p>
                          <p className="m-0 mt-1 text-[11px] text-muted">{formatDate(order.created_at)} · {pluralize(order.order_items?.length ?? 0, { one: 'منتج واحد', two: 'منتجان', few: '{n} منتجات', many: '{n} منتجًا' })}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge tone={statusTone[order.status] ?? 'neutral'}>{statusLabel[order.status]}</Badge>
                          <span className="text-sm font-bold" dir="ltr">{EGP(order.total)}</span>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                        <div className="flex -space-x-1.5 rtl:space-x-reverse">
                          {(order.order_items ?? []).slice(0, 4).map((it, i) => <img key={i} src={it.image_url || ''} alt={it.product_name} className="size-9 rounded-full border border-surface object-cover" />)}
                        </div>
                        <Link to={`/account/orders/${order.id}`} className="inline-flex min-h-11 items-center text-xs font-semibold text-gold-deep hover:underline">تفاصيل الطلب ←</Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {tab === 'addresses' && (
            <section className="rounded-[16px] border border-line bg-surface p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="m-0 font-display text-2xl font-bold">عناوين الشحن</h2>
                <Button type="button" size="sm" onClick={() => setEditing({ ...emptyAddress, full_name: profile?.full_name ?? '', phone: profile?.phone ?? '' })}><Plus size={15} /> عنوان جديد</Button>
              </div>
              {addressesQuery.isLoading ? <div className="h-28 animate-pulse rounded-[12px] bg-surface-2" /> : addresses.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted">مفيش عناوين محفوظة. ضيف عنوانك عشان تطلب أسرع.</div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {addresses.map((a: Address) => (
                    <article key={a.id} className="flex flex-col rounded-[12px] border border-line p-4">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="flex items-center gap-2 text-sm">{a.label || 'المنزل'} {a.is_default && <Badge tone="gold">افتراضي</Badge>}</strong>
                        <div className="flex gap-1">
                          <button type="button" onClick={() => setEditing({ ...emptyAddress, ...a, label: a.label ?? 'المنزل', building: a.building ?? '', notes: a.notes ?? '' })} aria-label="تعديل العنوان" className="grid size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"><Pencil size={14} /></button>
                          <button type="button" onClick={() => void onDeleteAddress(a.id)} aria-label="حذف العنوان" className="grid size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-danger"><Trash2 size={14} /></button>
                        </div>
                      </div>
                      <p className="m-0 mt-2 text-xs font-semibold">{a.full_name} · <span dir="ltr">{a.phone}</span></p>
                      <p className="m-0 mt-1 text-xs leading-7 text-muted">{a.governorate}، {a.city} — {a.street}{a.building ? ` — ${a.building}` : ''}{a.notes ? ` · ${a.notes}` : ''}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === 'profile' && (
            <section className="rounded-[16px] border border-line bg-surface p-5">
              <h2 className="m-0 mb-4 font-display text-2xl font-bold">بياناتي</h2>
              <form onSubmit={onSaveProfile} className="grid max-w-md gap-4">
                <div><label htmlFor="acc-name" className="field-label">الاسم الكامل</label><input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} className="field" autoComplete="name" /></div>
                <div><label htmlFor="acc-phone" className="field-label">رقم الموبايل</label><input id="acc-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="field" dir="ltr" inputMode="tel" autoComplete="tel" placeholder="01xxxxxxxxx" /></div>
                <div><label className="field-label">البريد الإلكتروني</label><input value={user.email ?? ''} disabled className="field opacity-60" dir="ltr" /></div>
                <Button type="submit" className="justify-self-start" disabled={savingProfile}>{savingProfile ? 'جارٍ الحفظ…' : 'حفظ التعديلات'}</Button>
              </form>
            </section>
          )}
        </div>
      </div>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => { if (!o) setEditing(null) }}>
        <DialogContent className="max-h-[92dvh] max-w-xl overflow-y-auto">
          <DialogTitle>{editing?.id ? 'تعديل العنوان' : 'عنوان شحن جديد'}</DialogTitle>
          <DialogDescription>هنستخدم العنوان ده لتوصيل طلباتك.</DialogDescription>
          {editing && (
            <form onSubmit={onSaveAddress} className="mt-5 grid gap-3.5 sm:grid-cols-2">
              <div><label htmlFor="addr-label" className="field-label">اسم العنوان</label><input id="addr-label" value={editing.label ?? ''} onChange={(e) => setEditing({ ...editing, label: e.target.value })} className="field" placeholder="المنزل / العمل" /></div>
              <div><label htmlFor="addr-name" className="field-label">الاسم الكامل *</label><input id="addr-name" required value={editing.full_name} onChange={(e) => setEditing({ ...editing, full_name: e.target.value })} className="field" /></div>
              <div><label htmlFor="addr-phone" className="field-label">الموبايل *</label><input id="addr-phone" required value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} className="field" dir="ltr" inputMode="tel" /></div>
              <div><label htmlFor="addr-gov" className="field-label">المحافظة *</label><select id="addr-gov" required value={editing.governorate} onChange={(e) => setEditing({ ...editing, governorate: e.target.value })} className="field"><option value="" disabled>اختر المحافظة</option>{GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}</select></div>
              <div><label htmlFor="addr-city" className="field-label">المدينة / المركز *</label><input id="addr-city" required value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} className="field" /></div>
              <div><label htmlFor="addr-street" className="field-label">الشارع والعنوان *</label><input id="addr-street" required value={editing.street} onChange={(e) => setEditing({ ...editing, street: e.target.value })} className="field" /></div>
              <div><label htmlFor="addr-building" className="field-label">علامة مميزة</label><input id="addr-building" value={editing.building ?? ''} onChange={(e) => setEditing({ ...editing, building: e.target.value })} className="field" /></div>
              <label className="flex min-h-11 items-center gap-2.5 self-end text-xs"><input type="checkbox" checked={editing.is_default} onChange={(e) => setEditing({ ...editing, is_default: e.target.checked })} className="size-4 accent-[#8f6a3d]" /> اجعله العنوان الافتراضي</label>
              <div className="flex gap-2 sm:col-span-2 sm:justify-end">
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>إلغاء</Button>
                <Button type="submit" disabled={savingAddress}>{savingAddress ? 'جارٍ الحفظ…' : 'حفظ العنوان'}</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
