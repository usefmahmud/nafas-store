import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowUpLeft, Droplets, FlaskConical, RefreshCcw, Star, Truck } from 'lucide-react'
import { fetchCategories, fetchProducts } from '@/services/api'
import { ProductGrid } from '@/components/catalog/product-card'
import { ProductImage } from '@/components/catalog/product-image'
import { Button } from '@/components/ui/button'
import { EGP, arNumber } from '@/utils/format'

const trust = [
  { icon: Truck, title: 'شحن لكل المحافظات', text: 'القياسي مجاني للطلبات فوق ١٥٠٠ ج.م' },
  { icon: FlaskConical, title: 'خلط في دفعات صغيرة', text: 'كل دفعة تتعتنق ستة أسابيع قبل التعبئة' },
  { icon: RefreshCcw, title: 'استبدال خلال ١٤ يوم', text: 'العبوة مغلقة وبحالتها الأصلية' },
  { icon: Droplets, title: 'زيوت مستوردة', text: 'عود وورد وياسمين من موردين ثابتين' },
]
const testimonials = [
  { name: 'أحمد مصطفى', city: 'القاهرة', text: 'عود أسود بقى توقيعي الشخصي. رشة واحدة بتقعد معايا اليوم كله وكل الناس بتسألني عليه.', product: 'عود أسود' },
  { name: 'مريم حسن', city: 'الإسكندرية', text: 'زعفران وحرير فخم جدًا، استخدمته في فرح صاحبتي وكان أحلى من عطور عالمية.', product: 'زعفران وحرير' },
  { name: 'نور هشام', city: 'المنصورة', text: 'مسك أبيض نظيف وهادي، بقى عطري اليومي في الشغل. التغليف والتوصيل كانوا محترمين جدًا.', product: 'مسك أبيض' },
]
function SectionHead({ index, label, title, link }: { index: string; label: string; title: string; link?: { to: string; label: string } }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6 border-b border-line pb-5 md:mb-10">
      <div>
        <p className="flex items-center gap-3 text-[13px] text-muted"><span className="font-latin tabular-nums text-gold-deep">{index}</span><span className="h-px w-7 bg-gold-deep/60" aria-hidden="true" />{label}</p>
        <h2 className="m-0 mt-3 font-display text-[32px] font-normal leading-[1.35] md:text-[44px]">{title}</h2>
      </div>
      {link && <Link to={link.to} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-[13px] font-medium text-ink transition-colors hover:text-gold-deep">{link.label} <ArrowLeft size={16} /></Link>}
    </div>
  )
}
export function HomePage() {
  const productsQuery = useQuery({ queryKey: ['products'], queryFn: () => fetchProducts() })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
  const products = productsQuery.data ?? []
  const categories = categoriesQuery.data ?? []
  const featured = products.find((p) => p.slug === 'cedar-forest') ?? products.find((p) => p.is_featured) ?? products[0]
  const best = products.filter((p) => p.is_best_seller).slice(0, 4)
  const fresh = products.filter((p) => p.is_new).slice(0, 4)
  const featuredVariant = featured?.product_variants?.[0]
  const heroImage = featured?.product_images?.[0]?.url
  const leadCategory = categories[0]
  const otherCategories = categories.slice(1)
  const leadCount = products.filter((p) => p.category_id === leadCategory?.id).length
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-[1500px] lg:grid-cols-[1.02fr_0.98fr]">
          <div className="flex flex-col justify-center px-5 py-10 md:px-10 md:py-16 lg:px-14 lg:py-24">
            <p className="flex items-center gap-3 text-[13px] text-muted"><span className="font-latin tabular-nums text-gold-deep">01</span><span className="h-px w-8 bg-gold-deep/60" aria-hidden="true" />دار عطور مصرية · القاهرة</p>
            <h1 className="m-0 mt-5 font-display text-[44px] font-normal leading-[1.3] md:text-[68px] lg:text-[82px]">أثرٌ يبقى<br />بعد أن تمرّ.</h1>
            <p className="mt-6 max-w-[44ch] text-[15px] leading-[1.9] text-muted md:text-[17px]">عشر تركيبات تُخلط يدويًا من زيوت نادرة، وتُترك شهرًا ونصف قبل التعبئة. توقيعٌ هادئ لا يحتاج إلى رفع الصوت.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg"><Link to="/shop">اكتشف المجموعة <ArrowLeft size={16} /></Link></Button>
              <Button asChild variant="outline" size="lg"><Link to="/about">حكاية الدار</Link></Button>
            </div>
            <dl className="mt-12 hidden max-w-xl grid-cols-3 gap-0 border-t border-line pt-6 md:grid">
              {[{ n: '١٠', l: 'تركيبات' }, { n: '٦ أسابيع', l: 'تعتيق قبل التعبئة' }, { n: '٣٠٪', l: 'أقصى تركيز' }].map((s) => (
                <div key={s.l} className="border-s border-line pe-5 ps-5 first:border-s-0 first:ps-0"><dt className="sr-only">{s.l}</dt><dd className="m-0 font-sans text-[22px] font-medium tabular-nums text-ink">{s.n}</dd><dd className="m-0 mt-1.5 text-[13px] leading-6 text-muted">{s.l}</dd></div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col bg-espresso lg:min-h-[720px]">
            <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-espresso-2 sm:aspect-[16/11] lg:aspect-auto lg:min-h-0 lg:flex-1">
              {featured && <ProductImage src={heroImage} alt={`${featured.name} من نَفَس`} priority className="absolute inset-0 h-full w-full object-cover object-[50%_62%]" />}
            </div>
            {featured && (
              <div className="flex flex-wrap items-end justify-between gap-4 border-t border-white/10 p-5 md:p-6">
                <div className="min-w-0">
                  <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-bg/60">اختيار الدار <span className="h-px w-5 bg-bg/25" aria-hidden="true" /> {featured.categories?.name ?? 'مجموعة نَفَس'} · <span dir="ltr" className="font-latin">{featured.concentration}</span></p>
                  <h2 className="m-0 mt-2 truncate font-display text-[28px] font-normal leading-tight text-bg md:text-[34px]">{featured.name}</h2>
                  <p className="m-0 mt-1.5 truncate text-[13px] text-bg/65">{featured.family}</p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  <span className="font-latin text-[17px] tabular-nums text-bg" dir="auto">{featuredVariant ? EGP(featuredVariant.price) : ''}</span>
                  <Link to={`/product/${featured.slug}`} className="inline-flex h-11 items-center gap-2 border border-bg/25 px-4 text-[13px] font-medium text-bg transition-colors hover:border-bg hover:bg-bg hover:text-ink">اكتشف العطر <ArrowLeft size={15} /></Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto grid max-w-[1500px] grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {trust.map((t, i) => (
            <div key={t.title} className="flex items-start gap-4 border-b border-line px-5 py-5 last:border-b-0 sm:border-b-0 sm:[&:nth-child(2)]:border-s lg:border-s lg:first:border-s-0 lg:px-8 lg:py-6 md:px-10">
              <span className="font-latin pt-0.5 text-[12px] tabular-nums text-gold-deep">0{i + 1}</span>
              <div className="min-w-0"><p className="m-0 flex items-center gap-2 text-[14px] font-medium text-ink"><t.icon size={16} strokeWidth={1.5} className="text-muted" /> {t.title}</p><p className="m-0 mt-1 text-[13px] leading-6 text-muted">{t.text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap py-20 md:py-28">
        <SectionHead index="02" label="توقيعاتنا" title="اختر عائلتك العطرية" link={{ to: '/shop', label: 'كل العطور' }} />
        <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
          {leadCategory && (
            <Link to={`/shop?category=${leadCategory.slug}`} className="group relative block aspect-[4/5] overflow-hidden border border-line bg-surface-2">
              <ProductImage src={leadCategory.image_url} alt={leadCategory.name} className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-90" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-espresso p-5 md:p-6">
                <div className="min-w-0"><p className="m-0 text-[12px] text-bg/60">العائلة الأولى · {arNumber(leadCount)} عطر</p><h3 className="m-0 mt-2 font-display text-[28px] font-normal leading-tight text-bg md:text-[34px]">{leadCategory.name}</h3><p className="m-0 mt-1.5 line-clamp-2 text-[13px] leading-6 text-bg/65">{leadCategory.description}</p></div>
                <ArrowUpLeft size={22} className="shrink-0 text-bg/70" />
              </div>
            </Link>
          )}
          <div className="flex flex-col justify-center border-y border-line">
            {otherCategories.map((cat, i) => (
              <Link key={cat.id} to={`/shop?category=${cat.slug}`} className="group flex min-h-[92px] items-center gap-4 border-b border-line px-1 py-5 last:border-b-0 md:gap-5">
                <span className="font-latin text-[12px] tabular-nums text-gold-deep">0{i + 2}</span>
                <span className="min-w-0 flex-1"><span className="block font-display text-[25px] font-normal leading-snug text-ink">{cat.name}</span><span className="mt-1 block truncate text-[13px] text-muted">{cat.description}</span></span>
                <span className="hidden shrink-0 text-[13px] tabular-nums text-muted sm:block">{arNumber(products.filter((p) => p.category_id === cat.id).length)} عطر</span>
                <ArrowLeft size={18} className="shrink-0 text-muted transition-colors group-hover:text-ink" />
              </Link>
            ))}
            <Link to="/shop" className="flex min-h-[64px] items-center justify-between gap-3 px-1 py-4 text-[13px] font-medium text-ink transition-colors hover:text-gold-deep"><span className="flex items-center gap-4"><span className="font-latin text-[12px] tabular-nums text-gold-deep">كل</span> استكشف المجموعة كاملة</span><ArrowLeft size={18} /></Link>
          </div>
        </div>
      </section>

      <section className="wrap pb-20 md:pb-28">
        <SectionHead index="03" label="الأكثر طلبًا" title="عطور يعود إليها أصحابها" link={{ to: '/shop?sort=best', label: 'كل الأكثر مبيعًا' }} />
        <ProductGrid products={best.length ? best : products.slice(0, 4)} />
      </section>

      <section className="bg-espresso py-20 text-bg md:py-28">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <p className="flex items-center gap-3 text-[13px] text-bg/55"><span className="font-latin tabular-nums text-gold">04</span><span className="h-px w-7 bg-gold/60" aria-hidden="true" />حكاية الدار</p>
            <h2 className="m-0 mt-5 font-display text-[36px] font-normal leading-[1.4] md:text-[50px]">العطر ليس ما تشمه،<br />بل ما يبقى في المكان بعدك.</h2>
            <p className="mt-6 max-w-[50ch] text-[15px] leading-[1.9] text-bg/65 md:text-[16px]">بدأت نَفَس من طاولة صغيرة في القاهرة القديمة. نجلب زيوتنا من موردين ثابتين، نترك الخلطات تتعتنق أسابيع، ونعبّيها يدويًا في دفعات صغيرة. لا وسطاء، ولا تغليف يخفي الحقيقة.</p>
            <dl className="mt-8 grid gap-0 border-y border-bg/10 sm:grid-cols-2">
              {[['الخلط', 'يدوي في دفعات لا تتجاوز ٢٠ لترًا'], ['التعتيق', 'ستة أسابيع قبل التعبئة والتنقيط'], ['التركيز', 'من ٢٥٪ إلى ٣٠٪ في الأساسيات'], ['المصدر', 'موردون ثابتون للعود والورد والياسمين']].map(([k, v]) => (
                <div key={k} className="flex gap-4 border-b border-bg/10 py-4 pe-4 sm:[&:nth-last-child(-n+2)]:border-b-0"><dt className="w-16 shrink-0 text-[13px] text-bg/45">{k}</dt><dd className="m-0 text-[13px] leading-6 text-bg/80">{v}</dd></div>
              ))}
            </dl>
            <Button asChild variant="light" size="lg" className="mt-8"><Link to="/about">اقرأ عن الدار <ArrowLeft size={16} /></Link></Button>
          </div>
          <figure className="m-0">
            <div className="aspect-[4/3] overflow-hidden border border-bg/10 bg-espresso-2"><ProductImage src="https://euiwelwayhyxbbvvozzl.supabase.co/storage/v1/object/public/product-images/editorial/nafas-still-life.jpg" alt="زجاجة عطر نَفَس على قماش حرير" className="h-full w-full object-cover" /></div>
            <figcaption className="mt-3 flex items-center justify-between gap-3 text-[12px] text-bg/45"><span>من طاولة الخلط — القاهرة</span><span className="font-latin tabular-nums">NF / 2018</span></figcaption>
          </figure>
        </div>
      </section>

      {fresh.length > 0 && (
        <section className="wrap py-20 md:py-28">
          <SectionHead index="05" label="وصل حديثًا" title="إصدارات هذا الموسم" link={{ to: '/shop?sort=new', label: 'كل الجديد' }} />
          <ProductGrid products={fresh} />
        </section>
      )}

      <section className="border-y border-line">
        <div className="wrap grid gap-8 py-12 md:grid-cols-[0.8fr_1.2fr] md:gap-14 md:py-16">
          <div>
            <p className="flex items-center gap-3 text-[13px] text-muted"><span className="font-latin tabular-nums text-gold-deep">06</span><span className="h-px w-7 bg-gold-deep/60" />ابحث عن توقيعك</p>
            <h2 className="m-0 mt-4 font-display text-[32px] font-normal leading-[1.35] md:text-[42px]">مزاجك اليوم… أي عائلة تناسبك؟</h2>
            <p className="mt-3 max-w-[38ch] text-[15px] leading-8 text-muted">اختر العائلة اللي تشبه حالتك، وهنعرضلك أقرب العطور ليها.</p>
          </div>
          <div className="grid sm:grid-cols-2">
            {[{ label: 'شرقي دافئ', note: 'عود، عنبر، بخور', slug: 'oriental' }, { label: 'زهري ناعم', note: 'ورد، ياسمين، مسك', slug: 'floral' }, { label: 'خشبي هادئ', note: 'أرز، فيتيفر، جلد', slug: 'woody' }, { label: 'منعش للنهار', note: 'حمضيات، نيرولي، مسك أبيض', slug: 'fresh' }].map((m, i) => (
              <Link key={m.slug} to={`/shop?category=${m.slug}`} className="group flex min-h-[84px] items-center justify-between gap-4 border-b border-line py-4 pe-5 sm:[&:nth-last-child(-n+2)]:border-b-0 sm:[&:nth-child(odd)]:border-e sm:[&:nth-child(odd)]:pe-6">
                <span><span className="block font-display text-[23px] font-normal leading-snug text-ink">{m.label}</span><span className="mt-1 block text-[13px] text-muted">{m.note}</span></span>
                <span className="flex items-center gap-3 text-muted transition-colors group-hover:text-ink"><span className="font-latin text-[12px] tabular-nums">0{i + 1}</span><ArrowLeft size={17} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-20 md:py-28">
        <SectionHead index="07" label="من دفتر العملاء" title="تجارب تفضل مع أصحابها" />
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <figure className="m-0 border-s-2 border-gold-deep ps-6 md:ps-8">
            <div className="flex items-center gap-2 text-[13px] text-muted"><span className="inline-flex items-center gap-1.5 text-gold-deep"><Star size={14} fill="currentColor" strokeWidth={1.5} /> ٥ من ٥</span><span>·</span><span>{testimonials[0].product}</span></div>
            <blockquote className="m-0 mt-5 font-display text-[28px] font-normal leading-[1.7] text-ink md:text-[34px]">«{testimonials[0].text}»</blockquote>
            <figcaption className="mt-5 text-[13px] text-muted">{testimonials[0].name} — {testimonials[0].city}</figcaption>
          </figure>
          <div className="flex flex-col justify-center divide-y divide-line border-t border-line">
            {testimonials.slice(1).map((t) => (
              <figure key={t.name} className="m-0 py-6 first:pt-6 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-[12px] text-muted"><span>{t.name} — {t.city}</span><span className="inline-flex items-center gap-1.5 text-gold-deep"><Star size={13} fill="currentColor" strokeWidth={1.5} /> ٥ من ٥</span></div>
                <blockquote className="m-0 mt-3 text-[14px] leading-[1.9] text-ink/85">«{t.text}»</blockquote>
                <figcaption className="mt-2 text-[12px] text-muted">{t.product}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
