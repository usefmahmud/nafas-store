import { Link } from 'react-router-dom'
import { ArrowUpLeft, Heart, LogIn, LayoutDashboard, UserRound } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useAuth } from '@/features/auth/auth-provider'
import { useWishlist } from '@/features/wishlist/wishlist-provider'

const links = [
  { to: '/', label: 'الرئيسية' },
  { to: '/shop', label: 'كل العطور' },
  { to: '/shop?sort=best', label: 'الأكثر مبيعًا' },
  { to: '/about', label: 'عن نَفَس' },
  { to: '/contact', label: 'تواصل معنا' },
  { to: '/track', label: 'تتبع طلبك' },
]
const cats = [
  { slug: 'oriental', label: 'عطور شرقية' },
  { slug: 'floral', label: 'عطور زهرية' },
  { slug: 'woody', label: 'عطور خشبية' },
  { slug: 'fresh', label: 'عطور منعشة' },
]

export function MobileMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { user, isAdmin } = useAuth()
  const { ids } = useWishlist()
  const close = () => onOpenChange(false)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        className="left-auto right-0 top-0 h-dvh max-h-dvh w-[86%] max-w-sm translate-x-0 translate-y-0 rounded-none border-0 border-s border-line bg-bg p-0 data-[state=open]:animate-[drawer-in-right_320ms_cubic-bezier(0.2,0.7,0.2,1)] sm:w-[380px]"
      >
        <DialogTitle className="sr-only">القائمة</DialogTitle>
        <div className="flex h-full flex-col overflow-y-auto p-5">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <Link to="/" onClick={close} className="inline-flex min-h-11 items-center gap-2 font-display text-2xl font-bold">
              نَفَس <span className="font-latin text-xs tracking-[0.28em] text-gold-deep">NAFAS</span>
            </Link>
            <button type="button" onClick={close} className="grid size-11 place-items-center rounded-full border border-line text-ink" aria-label="إغلاق القائمة">
              ✕
            </button>
          </div>
          <nav className="mt-4 flex flex-col" aria-label="قائمة الموبايل">
            {links.map((l) => (
              <Link key={l.to} to={l.to} onClick={close} className="flex min-h-12 items-center justify-between border-b border-line/60 text-[15px] font-medium text-ink">
                {l.label}
                <ArrowUpLeft size={15} className="text-gold-deep" aria-hidden="true" />
              </Link>
            ))}
          </nav>
          <div className="mt-6">
            <p className="mb-2 text-[11px] font-semibold tracking-[0.18em] text-muted">المجموعات</p>
            <div className="grid grid-cols-2 gap-2">
              {cats.map((c) => (
                <Link key={c.slug} to={`/shop?category=${c.slug}`} onClick={close} className="flex min-h-11 items-center justify-center rounded-full border border-line bg-surface text-xs font-semibold text-ink">
                  {c.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-2 border-t border-line pt-5">
            <Link to="/wishlist" onClick={close} className="flex min-h-11 items-center gap-2 text-sm font-medium">
              <Heart size={17} className="text-gold-deep" /> المفضلة {ids.length > 0 && <span className="text-muted">({ids.length})</span>}
            </Link>
            {user ? (
              <>
                <Link to="/account" onClick={close} className="flex min-h-11 items-center gap-2 text-sm font-medium">
                  <UserRound size={17} className="text-gold-deep" /> حسابي
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={close} className="flex min-h-11 items-center gap-2 text-sm font-medium">
                    <LayoutDashboard size={17} className="text-gold-deep" /> لوحة الإدارة
                  </Link>
                )}
              </>
            ) : (
              <Link to="/login" onClick={close} className="flex min-h-11 items-center gap-2 text-sm font-medium">
                <LogIn size={17} className="text-gold-deep" /> تسجيل الدخول
              </Link>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
