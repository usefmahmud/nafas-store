import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, Facebook, Instagram, Mail, MapPin, Phone } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/services/supabase'
import { Logo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { SUPPORT_EMAIL, SUPPORT_PHONE } from '@/utils/constants'
import { arNumber } from '@/utils/format'

const columns = [
  {
    title: 'المتجر',
    links: [
      { label: 'كل العطور', to: '/shop' },
      { label: 'الأكثر مبيعًا', to: '/shop?sort=best' },
      { label: 'وصل حديثًا', to: '/shop?sort=new' },
      { label: 'العروض', to: '/shop?sort=discount' },
    ],
  },
  {
    title: 'خدمة العملاء',
    links: [
      { label: 'تتبع طلبك', to: '/track' },
      { label: 'حسابي وطلباتي', to: '/account' },
      { label: 'الشحن والاستبدال', to: '/about#shipping' },
      { label: 'الأسئلة الشائعة', to: '/contact#faq' },
    ],
  },
  {
    title: 'عن نَفَس',
    links: [
      { label: 'قصتنا', to: '/about' },
      { label: 'تواصل معنا', to: '/contact' },
      { label: 'المفضلة', to: '/wishlist' },
    ],
  },
]

export function Footer() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [showTop, setShowTop] = useState(false)
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 520)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  async function onSubscribe(e: FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setBusy(true)
    try {
      const { error } = await supabase.from('newsletter_subscribers').insert({ email: email.trim().toLowerCase() })
      if (error && error.code !== '23505') throw error
      toast.success('تم اشتراكك — أول من يعرف عن الإصدارات الخاصة.')
      setEmail('')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر الاشتراك، حاول تاني')
    } finally {
      setBusy(false)
    }
  }
  return (
    <footer className="mt-20 bg-espresso text-bg/80">
      <div className="wrap grid gap-10 py-14 lg:grid-cols-[1.25fr_repeat(3,0.7fr)] lg:gap-8">
        <div>
          <Logo light />
          <p className="mt-5 max-w-[34ch] text-sm leading-8 text-bg/65">
            دار عطور مصرية بتخلط زيوت نادرة بتركيز عالي لتصنع توقيعًا يفضل معاك بعد ما يمشي اللي حواليك.
          </p>
          <div className="mt-5 flex gap-2">
            <a href="#" aria-label="إنستجرام" className="grid size-11 place-items-center rounded-[8px] border border-bg/15 text-bg/75 hover:border-gold hover:text-gold"><Instagram size={17} /></a>
            <a href="#" aria-label="فيسبوك" className="grid size-11 place-items-center rounded-[8px] border border-bg/15 text-bg/75 hover:border-gold hover:text-gold"><Facebook size={17} /></a>
            <a href={`mailto:${SUPPORT_EMAIL}`} aria-label="راسلنا" className="grid size-11 place-items-center rounded-[8px] border border-bg/15 text-bg/75 hover:border-gold hover:text-gold"><Mail size={17} /></a>
          </div>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="mb-4 font-display text-lg font-bold text-bg">{col.title}</h3>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="inline-flex min-h-11 items-center text-[13px] text-bg/65 transition-colors hover:text-gold">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-bg/10">
        <div className="wrap grid gap-6 py-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <h3 className="m-0 font-display text-2xl font-bold text-bg">انضم لدائرة نَفَس</h3>
            <p className="mt-1 text-xs leading-6 text-bg/60">إصدارات محدودة، دعوات خاصة، وخصم ١٠٪ على أول طلب.</p>
          </div>
          <form onSubmit={onSubscribe} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="بريدك الإلكتروني"
              aria-label="البريد الإلكتروني للاشتراك"
              className="h-12 min-w-0 flex-1 rounded-[8px] border border-bg/20 bg-bg/5 px-4 text-sm text-bg placeholder:text-bg/40 focus:border-gold focus:outline-none"
            />
            <Button type="submit" variant="gold" size="lg" disabled={busy} className="shrink-0">
              {busy ? 'جارٍ الاشتراك…' : 'اشترك'}
            </Button>
          </form>
        </div>
      </div>
      <div className="border-t border-bg/10">
        <div className="wrap flex flex-col gap-3 py-5 text-[11px] text-bg/50 md:flex-row md:items-center md:justify-between">
          <p className="m-0">© {arNumber(new Date().getFullYear())} نَفَس NAFAS. جميع الحقوق محفوظة.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-1.5"><Phone size={13} /> <span dir="ltr">{SUPPORT_PHONE}</span></span>
            <span className="inline-flex items-center gap-1.5"><MapPin size={13} /> القاهرة، مصر</span>
            <span className="inline-flex items-center gap-1.5">الدفع: كاش · إنستاباي</span>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="العودة لأعلى الصفحة"
        className={`fixed bottom-5 end-5 z-30 grid size-11 place-items-center rounded-[8px] bg-bg text-ink shadow-soft transition-[opacity,transform] duration-300 hover:-translate-y-0.5 ${showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
      >
        <ArrowUp size={17} />
      </button>
    </footer>
  )
}
