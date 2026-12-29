import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Heart, LayoutDashboard, Menu, Search, ShoppingBag, UserRound } from 'lucide-react'
import { useAuth } from '@/features/auth/auth-provider'
import { useCart } from '@/features/cart/cart-provider'
import { useWishlist } from '@/features/wishlist/wishlist-provider'
import { Logo } from '@/components/brand/logo'
import { SearchDialog } from '@/features/shell/search-dialog'
import { MobileMenu } from '@/features/shell/mobile-menu'
import { cn } from '@/utils/cn'

const navLinks = [
  { to: '/', label: 'الرئيسية', end: true },
  { to: '/shop', label: 'المتجر' },
  { to: '/shop?sort=best', label: 'الأكثر مبيعًا' },
  { to: '/about', label: 'عن الدار' },
  { to: '/contact', label: 'تواصل معنا' },
]

export function Header() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, isAdmin } = useAuth()
  const { count, setDrawerOpen } = useCart()
  const { ids } = useWishlist()

  return (
    <>
      <div className="bg-espresso text-bg">
        <div className="wrap flex h-9 items-center justify-center gap-2 text-center text-[11px] font-medium tracking-wide">
          <span className="hidden sm:inline text-gold">✦</span>
          <span>شحن مجاني للطلبات فوق ١٥٠٠ ج.م</span>
          <span className="hidden text-gold sm:inline">·</span>
          <span className="hidden sm:inline text-bg/75">عيّنة مجانية مع كل طلب</span>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/88 backdrop-blur-xl">
        <div className="wrap flex h-[68px] items-center gap-2 md:h-[76px]">
          <Link to="/" aria-label="نَفَس — الصفحة الرئيسية" className="inline-flex min-h-11 shrink-0 items-center pe-2">
            <Logo />
          </Link>
          <nav className="mx-auto hidden items-center gap-7 lg:flex" aria-label="التنقل الرئيسي">
            {navLinks.map((l) => (
              <NavLink
                key={l.to + l.label}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  cn('relative inline-flex min-h-11 items-center text-[13px] font-medium transition-colors hover:text-gold-deep', isActive && l.to !== '/shop?sort=best' ? 'text-ink after:absolute after:bottom-2 after:left-0 after:right-0 after:h-px after:bg-gold' : 'text-muted')
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-0.5 lg:ms-0 lg:gap-1">
            <button type="button" onClick={() => setSearchOpen(true)} aria-label="بحث" className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-surface-2">
              <Search size={19} />
            </button>
            <Link to="/wishlist" aria-label={`المفضلة (${ids.length})`} className="relative hidden size-11 place-items-center rounded-full text-ink transition-colors hover:bg-surface-2 sm:grid">
              <Heart size={19} />
              {ids.length > 0 && <span className="absolute end-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-gold-deep text-[9px] font-bold text-white">{ids.length}</span>}
            </Link>
            <button type="button" onClick={() => setDrawerOpen(true)} aria-label={`سلة التسوق (${count})`} className="relative grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-surface-2">
              <ShoppingBag size={19} />
              {count > 0 && <span className="absolute end-1 top-1 grid min-w-4 place-items-center rounded-full bg-gold-deep px-1 text-[9px] font-bold leading-4 text-white">{count}</span>}
            </button>
            {user ? (
              <Link to="/account" aria-label="حسابي" className="hidden size-11 place-items-center rounded-full text-ink transition-colors hover:bg-surface-2 sm:grid">
                <UserRound size={19} />
              </Link>
            ) : (
              <Link to="/login" className="hidden min-h-11 items-center px-3 text-xs font-semibold text-ink hover:text-gold-deep sm:inline-flex">
                دخول
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin" aria-label="لوحة الإدارة" title="لوحة الإدارة" className="hidden size-11 place-items-center rounded-full text-gold-deep transition-colors hover:bg-surface-2 lg:grid">
                <LayoutDashboard size={18} />
              </Link>
            )}
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="فتح القائمة" className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-surface-2 lg:hidden">
              <Menu size={21} />
            </button>
          </div>
        </div>
      </header>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <MobileMenu open={menuOpen} onOpenChange={setMenuOpen} />
    </>
  )
}
