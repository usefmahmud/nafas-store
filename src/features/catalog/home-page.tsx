import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Award, Droplets, RefreshCcw, Sparkles, Star, Truck } from 'lucide-react'
import { fetchCategories, fetchProducts } from '@/services/api'
import { ProductGrid } from '@/components/catalog/product-card'
import { ProductImage } from '@/components/catalog/product-image'
import { Button } from '@/components/ui/button'
import { EGP } from '@/utils/format'

const trust = [
  { icon: Truck, title: 'شحن سريع', text: 'لكل محافظات مصر خلال ٢–٤ أيام' },
  { icon: Droplets, title: 'زيوت نادرة', text: 'تركيز عالي وثبات يدوم' },
  { icon: RefreshCcw, title: 'استبدال مجاني', text: 'خلال ١٤ يوم من الاستلام' },
  { icon: Award, title: 'أصلي ١٠٠٪', text: 'مصنوع ومعبأ في مصر' },
]

const testimonials = [
  { name: 'أحمد مصطفى', city: 'القاهرة', text: 'عود أسود بقى توقيعي الشخصي. رشة واحدة بتقعد معايا اليوم كله وكل الناس بتسألني عليه.', product: 'عود أسود' },
  { name: 'مريم حسن', city: 'الإسكندرية', text: 'زعفران وحرير فخم جدًا، استخدمته في فرح صاحبتي وكان أحلى من عطور عالمية.', product: 'زعفران وحرير' },
  { name: 'نور هشام', city: 'المنصورة', text: 'مسك أبيض نظيف وهادي، بقى عطري اليومي في الشغل. التغليف والتوصيل كانوا محترمين جدًا.', product: 'مسك أبيض' },
]

function SectionTitle({ eyebrow, title, link }: { eyebrow: string; title: string; link?: { to: string; label: string } }) {
  return (
    <div className="mb-7 flex items-end justify-between gap-4">
      <div>
        <p className="eyebrow mb-2.5">{eyebrow}</p>
        <h2 className="m-0 font-display text-[32px] font-bold leading-tight md:text-[42px]">{title}</h2>
      </div>
      {link && (
        <Link to={link.to} className="link-underline inline-flex min-h-11 shrink-0 items-center gap-1.5 text-xs font-semibold text-gold-deep">
          {link.label} <ArrowLeft size={14} />
        </Link>
      )}
    </div>
  )
}

export function HomePage() {
  const productsQuery = useQuery({ queryKey: ['products'], queryFn: () => fetchProducts() })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
  const products = productsQuery.data ?? []
  const categories = categoriesQuery.data ?? []
  const featured = products.find((p) => p.is_featured) ?? products[0]
  const best = products.filter((p) => p.is_best_seller).slice(0, 4)
  const fresh = products.filter((p) => p.is_new).slice(0, 4)
  const featuredVariant = featured?.product_variants?.[0]

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_70%_0%,#eadcc6_0%,transparent_62%)]" aria-hidden="true" />
        <div className="wrap relative grid items-center gap-8 pb-12 pt-7 md:gap-10 md:pb-14 md:pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:pb-20">
          <div className="animate-fade-up">
            <p className="eyebrow mb-5">دار عطور مصرية · منذ ٢٠١٨</p>
            <h1 className="m-0 font-display text-[42px] font-bold leading-[1.15] md:text-[64px] lg:text-[76px]">
              أثرٌ يبقى
              <br />
              بعد أن <span className="relative inline-block text-gold-deep">
                تمرّ
                <svg viewBox="0 0 180 12" className="absolute -bottom-1 right-0 h-2.5 w-full text-gold/70" fill="none" aria-hidden="true"><path d="M2 9C42 2 96 1 178 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
              </span>
            </h1>
            <p className="mt-4 max-w-[48ch] text-sm leading-8 text-muted md:mt-6 md:text-base md:leading-9">
              عطورٌ تُخلط يدويًا من زيوت نادرة وتركيز عالٍ، لتكون توقيعًا هادئًا لا يحتاج إلى رفع الصوت. اختر عطرك من مجموعة صغيرة، مصنوعة بعناية.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg"><Link to="/shop">اكتشف المجموعة <ArrowLeft size={16} /></Link></Button>
              <Button asChild variant="outline" size="lg"><Link to="/about">حكاية نَفَس</Link></Button>
            </div>
            <dl className="mt-10 hidden max-w-md grid-cols-3 gap-4 border-t border-line pt-6 md:grid">
              {[{ n: '١٠', l: 'عطور مختارة' }, { n: '٣٠٪', l: 'تركيز زيوت' }, { n: '١٢+', l: 'ساعة ثبات' }].map((s) => (
                <div key={s.l}>
                  <dt className="sr-only">{s.l}</dt>
                  <dd className="m-0 font-display text-3xl font-bold text-gold-deep">{s.n}</dd>
                  <dd className="mt-1 text-[11px] text-muted">{s.l}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-[520px] animate-fade-up [animation-delay:120ms]">
            <div className="relative mx-auto aspect-[4/4.6] w-full max-w-[460px] overflow-hidden rounded-t-[999px] rounded-b-[20px] border border-gold/20 bg-sand shadow-soft">
              {featured && <ProductImage src={featured.product_images?.[0]?.url} alt={featured.name} priority className="h-full w-full scale-[1.28] object-cover object-[50%_72%]" />}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/50 via-transparent to-transparent" aria-hidden="true" />
              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 rounded-[14px] border border-white/15 bg-espresso/55 p-4 text-bg backdrop-blur-md">
                {featured && (
                  <>
                    <div className="min-w-0">
                      <p className="m-0 text-[10px] font-semibold tracking-[0.18em] text-gold">اختيار الدار</p>
                      <h2 className="m-0 mt-1 truncate font-display text-2xl font-bold">{featured.name}</h2>
                      <p className="m-0 mt-1 truncate text-[11px] text-bg/70">{featured.family}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <span className="font-latin text-sm tracking-wide text-bg/90" dir="ltr">{featuredVariant ? EGP(featuredVariant.price) : ''}</span>
                      <Link to={`/product/${featured.slug}`} className="inline-flex h-11 items-center gap-1.5 rounded-full bg-bg px-4 text-[11px] font-semibold text-ink transition-colors hover:bg-white">
                        اكتشفه <ArrowLeft size={13} />
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="absolute -bottom-4 -start-2 hidden rounded-full border border-line bg-bg px-4 py-2 shadow-card md:flex md:items-center md:gap-2">
              <Sparkles size={14} className="text-gold-deep" />
              <span className="text-[11px] font-semibold">عيّنة مجانية مع كل طلب</span>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-line bg-surface/60">
        <div className="wrap grid grid-cols-2 gap-4 py-6 md:grid-cols-4 md:gap-6 md:py-7">
          {trust.map((t) => (
            <div key={t.title} className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/30 text-gold-deep"><t.icon size={19} /></span>
              <div className="min-w-0">
                <p className="m-0 text-xs font-semibold text-ink">{t.title}</p>
                <p className="m-0 mt-0.5 truncate text-[10px] text-muted">{t.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="wrap py-16 md:py-20">
        <SectionTitle eyebrow="توقيعاتنا" title="اختر عائلتك العطرية" link={{ to: '/shop', label: 'كل العطور' }} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {categories.map((cat, i) => (
            <Link key={cat.id} to={`/shop?category=${cat.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[16px] bg-surface-2 md:aspect-[3/4]">
              <ProductImage src={cat.image_url} alt={cat.name} priority={i < 2} className="transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/10 to-transparent" aria-hidden="true" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-bg md:p-5">
                <p className="m-0 text-[10px] font-semibold tracking-[0.16em] text-gold">COLLECTION</p>
                <h3 className="m-0 mt-1.5 font-display text-xl font-bold md:text-2xl">{cat.name}</h3>
                <p className="m-0 mt-1 line-clamp-1 hidden text-[11px] text-bg/70 sm:block">{cat.description}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-bg/90 transition-colors group-hover:text-gold">استكشف <ArrowLeft size={13} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Bestsellers */}
      <section className="wrap pb-16 md:pb-20">
        <SectionTitle eyebrow="الأكثر طلبًا" title="عطور يعود إليها أصحابها" link={{ to: '/shop?sort=best', label: 'كل الأكثر مبيعًا' }} />
        <ProductGrid products={best.length ? best : products.slice(0, 4)} />
      </section>

      {/* Editorial story */}
      <section className="bg-espresso py-16 text-bg md:py-20">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <div className="aspect-[4/3] overflow-hidden rounded-[20px] border border-bg/10">
              <ProductImage src="https://euiwelwayhyxbbvvozzl.supabase.co/storage/v1/object/public/product-images/editorial/nafas-still-life.jpg" alt="زجاجة عطر نَفَس على حرير" />
            </div>
            <div className="absolute -bottom-5 end-5 rounded-[14px] bg-bg px-5 py-4 text-ink shadow-soft md:end-8">
              <p className="m-0 font-display text-3xl font-bold text-gold-deep">٦ أسابيع</p>
              <p className="m-0 mt-1 text-[11px] text-muted">تحضير كل دفعة قبل التنقيط</p>
            </div>
          </div>
          <div>
            <p className="eyebrow mb-4 !text-gold">حكاية نَفَس</p>
            <h2 className="m-0 font-display text-[34px] font-bold leading-[1.25] md:text-[46px]">العطر ليس ما تشمه، بل ما يبقى في المكان بعدك.</h2>
            <p className="mt-5 max-w-[52ch] text-sm leading-8 text-bg/65 md:text-[15px]">
              بدأت نَفَس من طاولة صغيرة في القاهرة القديمة، من فكرة بسيطة: عطرٌ مصري بتركيز عالمي بلا مبالغة في السعر. نجلب زيوتنا من موردين ثابتين، نترك الخلطات تتعتنق أسابيع، ونعبّيها يدويًا في دفعات صغيرة.
            </p>
            <ul className="mt-6 grid gap-3 text-sm text-bg/75 sm:grid-cols-2">
              {['زيوت عطرية أصلية مستوردة', 'تركيز من ٢٥٪ إلى ٣٥٪', 'زجاجات داكنة تحفظ العطر', 'بدون تجارب على الحيوانات'].map((item) => (
                <li key={item} className="flex items-center gap-2.5"><span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />{item}</li>
              ))}
            </ul>
            <Button asChild variant="light" size="lg" className="mt-7"><Link to="/about">اقرأ عن الدار <ArrowLeft size={16} /></Link></Button>
          </div>
        </div>
      </section>

      {/* New */}
      {fresh.length > 0 && (
        <section className="wrap py-16 md:py-20">
          <SectionTitle eyebrow="وصل حديثًا" title="إصدارات هذا الموسم" link={{ to: '/shop?sort=new', label: 'كل الجديد' }} />
          <ProductGrid products={fresh} />
        </section>
      )}

      {/* Fragrance finder */}
      <section className="wrap pb-16 md:pb-20">
        <div className="relative overflow-hidden rounded-[22px] border border-line bg-surface p-6 md:p-10">
          <div className="pointer-events-none absolute -end-16 -top-20 size-64 rounded-full bg-sand/60 blur-2xl" aria-hidden="true" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div>
              <p className="eyebrow mb-3">ابحث عن توقيعك</p>
              <h2 className="m-0 font-display text-[30px] font-bold leading-tight md:text-[38px]">مزاجك اليوم… أي عطر يناسبك؟</h2>
              <p className="mt-3 max-w-[40ch] text-sm leading-7 text-muted">اختر العائلة اللي تشبه حالتك، وهنعرضلك أقرب العطور ليها.</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {[
                { label: 'شرقي دافئ', slug: 'oriental', emoji: '✦' },
                { label: 'زهري ناعم', slug: 'floral', emoji: '❀' },
                { label: 'خشبي هادئ', slug: 'woody', emoji: '❖' },
                { label: 'منعش للنهار', slug: 'fresh', emoji: '☼' },
              ].map((m) => (
                <Link key={m.slug} to={`/shop?category=${m.slug}`} className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-bg px-5 text-sm font-semibold text-ink transition-colors hover:border-gold hover:bg-white">
                  <span className="text-gold-deep" aria-hidden="true">{m.emoji}</span>{m.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="wrap pb-20">
        <SectionTitle eyebrow="من دفتر عملائنا" title="كلام يفرّح القلب" />
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="m-0 rounded-[16px] border border-line bg-surface p-5">
              <div className="flex gap-0.5 text-gold" aria-label="خمس نجوم">{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={14} fill="currentColor" />)}</div>
              <blockquote className="m-0 mt-4 text-[13px] leading-8 text-ink/85">“{t.text}”</blockquote>
              <figcaption className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                <div>
                  <strong className="block text-xs font-semibold">{t.name}</strong>
                  <span className="text-[11px] text-muted">{t.city}</span>
                </div>
                <span className="truncate rounded-full bg-surface-2 px-2.5 py-1 text-[10px] font-semibold text-gold-deep">{t.product}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  )
}
