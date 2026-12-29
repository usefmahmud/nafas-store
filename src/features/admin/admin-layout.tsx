import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ArrowLeft, LayoutDashboard, LogOut, Mail, Percent, ShoppingBag, Star, Tag, Users } from 'lucide-react'
import { useAuth } from '@/features/auth/auth-provider'
import { Logo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/utils/cn'

const nav = [
  { to: '/admin', label: 'لوحة التحكم', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'المنتجات', icon: Tag },
  { to: '/admin/orders', label: 'الطلبات', icon: ShoppingBag },
  { to: '/admin/coupons', label: 'الكوبونات', icon: Percent },
  { to: '/admin/reviews', label: 'التقييمات', icon: Star },
  { to: '/admin/customers', label: 'العملاء', icon: Users },
  { to: '/admin/messages', label: 'الرسائل', icon: Mail },
]

export function AdminLayout() {
  const { user, profile, loading, isAdmin, signOut } = useAuth()
  const { pathname } = useLocation()

  if (loading) return <div className="grid min-h-dvh place-items-center text-sm text-muted">جارٍ التحقق من الصلاحيات…</div>

  if (!user || !isAdmin) {
    return (
      <div className="grid min-h-dvh place-items-center bg-bg px-4">
        <div className="w-full max-w-md rounded-[20px] border border-line bg-surface p-8 text-center shadow-card">
          <Logo className="justify-center" />
          <h1 className="mt-6 font-display text-3xl font-bold">{!user ? 'تسجيل دخول الإدارة' : 'مش مسموح لك'}</h1>
          <p className="mx-auto mt-2 max-w-[36ch] text-sm leading-8 text-muted">
            {!user ? 'سجّل دخولك بحساب الإدارة عشان تقدر تدير المتجر والطلبات.' : 'الحساب ده مش حساب إدارة. لو ده غلط، تواصل مع مسؤول المتجر.'}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            {!user ? <Button asChild><Link to="/login?next=/admin">تسجيل الدخول</Link></Button> : null}
            <Button asChild variant="outline"><Link to="/">رجوع للمتجر</Link></Button>
          </div>
        </div>
      </div>
    )
  }

  const current = nav.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)))

  return (
    <div className="min-h-dvh bg-[#f7f3ec]" dir="rtl">
      <div className="mx-auto flex min-h-dvh max-w-[1600px] flex-col lg:flex-row">
        <aside className="hidden w-[236px] shrink-0 flex-col bg-espresso p-5 text-bg lg:flex">
          <Link to="/admin" className="inline-flex min-h-11 items-center"><Logo light /></Link>
          <nav className="mt-8 flex flex-col gap-1" aria-label="تنقل الإدارة">
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cn('flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[13px] font-medium transition-colors', isActive ? 'bg-gold-deep text-white' : 'text-bg/65 hover:bg-bg/10 hover:text-bg')}>
                <item.icon size={17} /> {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto border-t border-bg/10 pt-4">
            <p className="m-0 truncate text-xs font-semibold">{profile?.full_name || user.email}</p>
            <p className="m-0 mt-0.5 text-[10px] text-bg/50">صلاحية إدارة</p>
            <div className="mt-3 flex flex-col gap-1">
              <Link to="/" className="flex min-h-11 items-center gap-2.5 rounded-[10px] px-3 text-xs text-bg/70 hover:bg-bg/10 hover:text-bg"><ArrowLeft size={15} /> المتجر</Link>
              <button type="button" onClick={() => void signOut()} className="flex min-h-11 items-center gap-2.5 rounded-[10px] px-3 text-xs text-bg/70 hover:bg-bg/10 hover:text-bg"><LogOut size={15} /> خروج</button>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-line bg-[#f7f3ec]/92 backdrop-blur-lg">
            <div className="flex min-h-16 items-center gap-3 px-4 md:px-7">
              <Link to="/admin" className="lg:hidden"><Logo compact /></Link>
              <div className="min-w-0">
                <p className="m-0 text-[10px] text-muted">لوحة إدارة نَفَس</p>
                <h1 className="m-0 truncate font-display text-xl font-bold">{current?.label || 'الإدارة'}</h1>
              </div>
              <div className="ms-auto flex items-center gap-2">
                <Link to="/" className="hidden min-h-11 items-center gap-1.5 rounded-sm border border-line bg-surface px-3.5 text-xs font-semibold hover:border-gold sm:inline-flex"><ArrowLeft size={14} /> عرض المتجر</Link>
                <span className="grid size-10 place-items-center rounded-full bg-ink text-sm font-bold text-bg">{(profile?.full_name || 'أ').charAt(0)}</span>
              </div>
            </div>
            <nav className="flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden hide-scrollbar" aria-label="تنقل الإدارة للموبايل">
              {nav.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cn('inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-semibold', isActive ? 'bg-ink text-bg' : 'bg-surface text-muted')}>
                  <item.icon size={14} /> {item.label}
                </NavLink>
              ))}
            </nav>
          </header>
          <main className="p-4 pb-16 md:p-7">
            <Outlet />
          </main>
        </div>
      </div>
      <Toaster position="top-center" richColors toastOptions={{ style: { fontFamily: 'IBM Plex Sans Arabic, sans-serif', direction: 'rtl' } }} />
    </div>
  )
}
