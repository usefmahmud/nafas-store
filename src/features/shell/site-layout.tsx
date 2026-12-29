import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import { Header } from '@/features/shell/header'
import { Footer } from '@/features/shell/footer'
import { CartDrawer } from '@/features/cart/cart-drawer'

export function SiteLayout() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <Toaster position="top-center" richColors closeButton toastOptions={{ style: { fontFamily: 'IBM Plex Sans Arabic, sans-serif', direction: 'rtl' } }} />
    </div>
  )
}
