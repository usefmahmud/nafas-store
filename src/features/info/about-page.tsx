import { Link } from 'react-router-dom'
import { SUPPORT_EMAIL } from '@/utils/constants'
import { ArrowLeft, Droplets, FlaskConical, HeartHandshake, Leaf, PackageCheck, RefreshCcw, ShieldCheck, Truck } from 'lucide-react'
import { ProductImage } from '@/components/catalog/product-image'
import { Button } from '@/components/ui/button'

const values = [
  { icon: FlaskConical, title: 'تركيب في دفعات صغيرة', text: 'كل عطر يتخلط ويتعتنق أسابيع قبل التعبئة، عشان النوتات تندمج وتثبت.' },
  { icon: Droplets, title: 'زيوت مختارة', text: 'موردين ثابتين للعود والورد والياسمين، بتركيز يبدأ من ٢٥٪ في الأساسيات.' },
  { icon: Leaf, title: 'بدون قسوة', text: 'مفيش تجارب على الحيوانات، ومكوناتنا متوافقة مع معايير السلامة.' },
  { icon: HeartHandshake, title: 'سعر عادل', text: 'بنبيع مباشرة من الدار ليك، فبتاخد جودة عالية بسعر من غير وسطاء.' },
]

const faqShipping = [
  { q: 'الشحن بياخد قد إيه؟', a: 'الشحن القياسي من ٢ لـ ٤ أيام عمل لكل محافظات مصر، والشحن السريع خلال يوم عمل واحد للمناطق الرئيسية في القاهرة الكبرى والإسكندرية.' },
  { q: 'الشحن مجاني إمتى؟', a: 'الشحن القياسي مجاني للطلبات فوق ١٥٠٠ ج.م بعد الخصم. تحت المبلغ ده تكلفة الشحن ٦٠ ج.م، والشحن السريع ١٢٠ ج.م.' },
  { q: 'أقدر أستبدل أو أرجع العطر؟', a: 'تقدر تطلب استبدال أو استرجاع خلال ١٤ يوم من الاستلام بشرط إن العبوة مغلقة وبحالتها الأصلية ومعاها الفاتورة. العطور المفتوحة مش ممكن استرجاعها لأسباب صحية، لكن لو وصلت تالفة بنستبدلها فورًا.' },
  { q: 'الدفع بيتم إزاي؟', a: 'الدفع عند الاستلام كاش للمندوب، أو تحويل إنستاباي/بنكي مع تأكيد الطلب بعد وصول المبلغ.' },
]

export function AboutPage() {
  return (
    <div>
      <section className="border-b border-line bg-surface/50">
        <div className="wrap grid items-center gap-10 py-12 md:py-16 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow mb-4">عن الدار</p>
            <h1 className="m-0 font-display text-[44px] font-bold leading-[1.15] md:text-[58px]">بدأت برشة… وبقت توقيع.</h1>
            <p className="mt-5 max-w-[50ch] text-sm leading-9 text-muted md:text-[15px]">
              نَفَس دار عطور مصرية اتأسست في القاهرة القديمة سنة ٢٠١٨، من طاولة خلط صغيرة وشغف بالروائح اللي ليها حكاية. قررنا نعمل عطور بتركيز عالي وجودة زيوت حقيقية، من غير سعر مبالغ فيه ولا تغليف يخفي الحقيقة.
            </p>
            <p className="mt-3 max-w-[50ch] text-sm leading-9 text-muted md:text-[15px]">
              النهارده عندنا عشر تركيبات، كل واحدة ليها عالمها: من عود أسود الكثيف للسهرات، لحمضيات الصباح الخفيفة. كل عطر بنمزج مكوناته ونسيبها تعتنق ستة أسابيع على الأقل قبل التعبئة اليدوية.
            </p>
            <Button asChild size="lg" className="mt-7"><Link to="/shop">اكتشف المجموعة <ArrowLeft size={16} /></Link></Button>
          </div>
          <div className="relative">
            <div className="aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[20px] border border-line bg-sand">
              <ProductImage src="https://euiwelwayhyxbbvvozzl.supabase.co/storage/v1/object/public/product-images/editorial/nafas-signature.jpg" alt="زجاجة عطر من نَفَس" priority />
            </div>
            <div className="absolute bottom-5 start-5 rounded-[14px] border border-line bg-bg/95 px-5 py-3 shadow-card">
              <p className="m-0 font-latin text-[10px] font-semibold tracking-[0.24em] text-gold-deep">EST. 2018</p>
              <p className="m-0 mt-1 font-display text-xl font-bold">القاهرة، مصر</p>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-16">
        <div className="mb-8 max-w-[48ch]">
          <p className="eyebrow mb-2.5">كيف نعمل</p>
          <h2 className="m-0 font-display text-[34px] font-bold leading-tight md:text-[42px]">التفاصيل الصغيرة هي الفرق</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <article key={v.title} className="rounded-[16px] border border-line bg-surface p-5">
              <span className="grid size-11 place-items-center rounded-full border border-gold/30 text-gold-deep"><v.icon size={19} /></span>
              <h3 className="m-0 mt-4 font-display text-xl font-bold">{v.title}</h3>
              <p className="m-0 mt-2 text-xs leading-7 text-muted">{v.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-espresso py-16 text-bg">
        <div className="wrap grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="eyebrow mb-3 !text-gold">وعد نَفَس</p>
            <h2 className="m-0 font-display text-[34px] font-bold leading-tight md:text-[42px]">رحتنا معاك مش بتخلص باستلام الطلب.</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, t: 'أصلي ١٠٠٪', s: 'كل عبوة برقم تشغيلة وختام سلامة' },
              { icon: Truck, t: 'تتبع واضح', s: 'حالة الطلب خطوة بخطوة برقم وبريدك' },
              { icon: RefreshCcw, t: 'استبدال ١٤ يوم', s: 'بدون أسئلة معقدة' },
            ].map((x) => (
              <div key={x.t} className="rounded-[14px] border border-bg/10 bg-bg/5 p-4">
                <x.icon size={20} className="text-gold" />
                <h3 className="m-0 mt-3 font-display text-lg font-bold">{x.t}</h3>
                <p className="m-0 mt-1.5 text-[11px] leading-6 text-bg/60">{x.s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="shipping" className="wrap py-16 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-2.5">خدمة العملاء</p>
            <h2 className="m-0 font-display text-[34px] font-bold leading-tight md:text-[42px]">الشحن والاستبدال والأسئلة الشائعة</h2>
            <p className="mt-3 max-w-[38ch] text-sm leading-8 text-muted">لو عندك سؤال مش موجود هنا، فريق نَفَس بيرد عليك خلال ٢٤ ساعة من {SUPPORT_EMAIL} أو من صفحة التواصل.</p>
            <Link to="/contact" className="link-underline mt-4 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-gold-deep">تواصل معنا <ArrowLeft size={14} /></Link>
          </div>
          <div className="rounded-[18px] border border-line bg-surface p-2 md:p-4">
            {faqShipping.map((f) => (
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
        <div className="mt-12 flex flex-wrap items-center gap-3 rounded-[16px] border border-line bg-surface p-5">
          <PackageCheck size={22} className="text-gold-deep" />
          <p className="m-0 flex-1 min-w-[220px] text-xs leading-7 text-muted">كل الطلبات بتتغلف في علبة هدايا أنيقة، وتقدر تضيف كارت إهداء مجاني مع أي طلب من صفحة إتمام الشراء في خانة الملاحظات.</p>
        </div>
      </section>
    </div>
  )
}
