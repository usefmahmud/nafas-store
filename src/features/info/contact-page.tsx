import { useState, type FormEvent } from 'react'
import { Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import { toast } from 'sonner'
import { sendContactMessage } from '@/services/api'
import { Button } from '@/components/ui/button'
import { SUPPORT_EMAIL, SUPPORT_PHONE } from '@/utils/constants'

const faqs = [
  { q: 'إزاي أختار العطر المناسب؟', a: 'ابدأ من العائلة العطرية اللي بتحبها: شرقي دافئ للسهرات والشتاء، زهري ناعم للنهار، خشبي هادئ للعمل، ومنعش للصيف. لو لسه محتار، ابعتلنا رسالة وهنرشحلك.' },
  { q: 'العطر بيثبت قد إيه؟', a: 'التركيزات العالية (Extrait) بتدوم من ١٠ لـ ١٤ ساعة على البشرة، وEDP من ٦ لـ ٨ ساعات. الثبات بيختلف حسب نوع البشرة والجو.' },
  { q: 'في عينات أقدر أجربها؟', a: 'أيوه، بنبعت عيّنة ٢ مل مجانية مع كل طلب. قريبًا هنطلق Discover Set فيه عينات من كل المجموعة.' },
  { q: 'أقدر أعدّل أو ألغي طلبي؟', a: 'تواصل معنا خلال ساعة من الطلب وهنظبط الطلب. بعد ما يتشحن، تقدر ترفض الاستلام أو تطلب استبدال خلال ١٤ يوم.' },
  { q: 'بتوصلوا لكل المحافظات؟', a: 'أيوه، بنشحن لكل محافظات مصر. مدة التوصيل ٢–٤ أيام عمل، ويوم عمل واحد للشحن السريع.' },
]

export function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      await sendContactMessage({ name, email, subject, message })
      toast.success('وصلتنا رسالتك! هنرد عليك خلال ٢٤ ساعة.')
      setName(''); setEmail(''); setSubject(''); setMessage('')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'تعذر إرسال الرسالة')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <section className="border-b border-line bg-surface/50">
        <div className="wrap py-10 text-center md:py-14">
          <p className="eyebrow justify-center">نحن هنا من أجلك</p>
          <h1 className="m-0 mt-3 font-display text-[40px] font-bold leading-tight md:text-[50px]">تواصل معنا</h1>
          <p className="mx-auto mt-3 max-w-[48ch] text-sm leading-8 text-muted">سؤال عن عطر، طلب، أو تعاون؟ ابعتلنا وهنرد عليك خلال ٢٤ ساعة من أيام العمل.</p>
        </div>
      </section>

      <section className="wrap grid gap-8 py-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 md:py-14">
        <div className="space-y-3">
          {[
            { icon: MessageCircle, title: 'واتساب', value: SUPPORT_PHONE, note: 'من ١٠ ص لـ ١٠ م، الاثنين للسبت', href: '#' },
            { icon: Mail, title: 'البريد الإلكتروني', value: SUPPORT_EMAIL, note: 'هتلاقي رد في خلال ٢٤ ساعة', href: `mailto:${SUPPORT_EMAIL}` },
            { icon: Phone, title: 'خدمة العملاء', value: SUPPORT_PHONE, note: 'للاستفسار عن الطلبات والشحن', href: `tel:${SUPPORT_PHONE.replace(/\s/g, '')}` },
            { icon: MapPin, title: 'استوديو نَفَس', value: 'القاهرة القديمة، مصر', note: 'الزيارة بموعد مسبق فقط', href: '#' },
          ].map((c) => (
            <a key={c.title} href={c.href} className="flex items-start gap-4 rounded-[16px] border border-line bg-surface p-4 transition-colors hover:border-gold/50">
              <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/30 text-gold-deep"><c.icon size={18} /></span>
              <span className="min-w-0">
                <span className="block text-[11px] text-muted">{c.title}</span>
                <strong className="mt-0.5 block truncate text-sm font-semibold" dir="auto">{c.value}</strong>
                <span className="mt-1 block text-[11px] text-muted">{c.note}</span>
              </span>
            </a>
          ))}
        </div>

        <form onSubmit={onSubmit} className="rounded-[18px] border border-line bg-surface p-5 md:p-7">
          <h2 className="m-0 font-display text-2xl font-bold">ابعتلنا رسالة</h2>
          <p className="mt-1 text-xs leading-6 text-muted">املأ البيانات وهنرجعلك في أقرب وقت.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="ct-name" className="field-label">الاسم *</label><input id="ct-name" required value={name} onChange={(e) => setName(e.target.value)} className="field" autoComplete="name" /></div>
            <div><label htmlFor="ct-email" className="field-label">البريد الإلكتروني *</label><input id="ct-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" dir="ltr" autoComplete="email" /></div>
            <div className="sm:col-span-2"><label htmlFor="ct-subject" className="field-label">الموضوع</label><input id="ct-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="field" placeholder="استفسار عن طلب، اقتراح عطر…" /></div>
            <div className="sm:col-span-2"><label htmlFor="ct-message" className="field-label">رسالتك *</label><textarea id="ct-message" required minLength={10} value={message} onChange={(e) => setMessage(e.target.value)} className="field min-h-32" placeholder="اكتب تفاصيل رسالتك هنا…" /></div>
          </div>
          <Button type="submit" size="lg" className="mt-5" disabled={busy}><Send size={16} /> {busy ? 'جارٍ الإرسال…' : 'إرسال الرسالة'}</Button>
        </form>
      </section>

      <section id="faq" className="wrap pb-16 md:pb-20">
        <div className="max-w-3xl">
          <p className="eyebrow mb-2.5">الأسئلة الشائعة</p>
          <h2 className="m-0 mb-5 font-display text-[32px] font-bold md:text-[40px]">عندك سؤال؟ يمكن يكون موجود هنا</h2>
          <div className="rounded-[18px] border border-line bg-surface p-2 md:p-4">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-line last:border-b-0">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-3 py-4 text-sm font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-xl font-light leading-none text-gold-deep transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="m-0 px-3 pb-4 text-[13px] leading-8 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
