import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/brand/logo'

export function NotFoundPage() {
  return (
    <div className="wrap flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <Logo />
      <p className="mt-8 font-latin text-7xl font-semibold text-gold-deep">404</p>
      <h1 className="mt-3 font-display text-3xl font-bold">الصفحة دي ضاعت في الزحمة</h1>
      <p className="mt-2 max-w-[38ch] text-sm leading-7 text-muted">الرابط اللي فتحته مش موجود. تعالَ نرجعك للمجموعة.</p>
      <div className="mt-6 flex gap-3">
        <Button asChild><Link to="/shop">المتجر</Link></Button>
        <Button asChild variant="outline"><Link to="/">الرئيسية</Link></Button>
      </div>
    </div>
  )
}
