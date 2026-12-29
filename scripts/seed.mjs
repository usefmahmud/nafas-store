import fs from 'node:fs'
import path from 'node:path'
import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !serviceKey) throw new Error('Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY')
const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
const root = process.cwd()
const assets = path.join(root, 'seed-assets')

const categories = [
  { name: 'عطور شرقية', slug: 'oriental', description: 'عود، عنبر، بخور وتوابل دافئة بأثر لا يُنسى.', sort_order: 1 },
  { name: 'عطور زهرية', slug: 'floral', description: 'ورود ورياحين بتوقيع أنثوي ناعم ومشرق.', sort_order: 2 },
  { name: 'عطور خشبية', slug: 'woody', description: 'أرز، فيتيفر وبخور برجولة هادئة ودافئة.', sort_order: 3 },
  { name: 'عطور منعشة', slug: 'fresh', description: 'حمضيات ومسك أبيض ونسمات صباحية خفيفة.', sort_order: 4 },
]

const products = [
  {
    name: 'عود أسود', slug: 'oud-noir', cat: 'oriental', gender: 'men', family: 'عود • زعفران • جلد', concentration: 'Eau de Parfum',
    tagline: 'عودٌ داكنٌ يفتح كأنه بابٌ على الشرق القديم.',
    description: 'بداية من زعفرانٍ مشتعل وبرغموتٍ مضيء، ثم قلبٌ من العود الكمبودي والورد الطائفي، وقاعدةٌ جلدية عنبرية تدوم على الملابس والبشرة لأكثر من ١٢ ساعة.',
    story: 'اخترنا أجود قطع العود الكمبودي وتركناه يتعتنق مع الورد الطائفي لمدة ستة أسابيع قبل الخلط النهائي. النتيجة عطرٌ كثيف بلا مبالغة، يفضل قريبًا من الجسم ويحكي عن صاحبه قبل أن يتكلم.',
    notes_top: ['زعفران', 'برغموت'], notes_heart: ['عود كمبودي', 'ورد طائفي'], notes_base: ['جلد', 'عنبر', 'مسك'],
    p50: 1450, c50: 1680, p100: 2350, c100: 2750, stock50: 24, stock100: 12, featured: true, best: true, isNew: false, ratingSeed: 12,
  },
  {
    name: 'ورد وذهـب', slug: 'rose-oud', cat: 'floral', gender: 'women', family: 'ورد دمشقي • ليتشي • عنبر', concentration: 'Eau de Parfum',
    tagline: 'وردٌ دمشقيّ يلمع كخيط ذهب.',
    description: 'ليمونٌ وليتشي في البداية، ثم وردٌ دمشقيّ نضر مع لمحة بيوني، وقاعدةٌ من المسك الأبيض والعنبر الدافئ. عطر يومي راقٍ للمناسبات والصباحات الهادئة.',
    story: 'نستورد الورد الدمشقي من مزارع محدودة في الوادي، ونستخلصه بطريقة التقطير البطيء للحفاظ على نضارته. أضفنا له لمسة عنبر خفيفة تجعله يدوم أطول دون أن يثقل.',
    notes_top: ['ليتشي', 'برغموت'], notes_heart: ['ورد دمشقي', 'بيوني'], notes_base: ['مسك أبيض', 'عنبر', 'صندل'],
    p50: 980, c50: 1150, p100: 1650, c100: 1950, stock50: 30, stock100: 15, featured: true, best: false, isNew: true, ratingSeed: 8,
  },
  {
    name: 'مسك أبيض', slug: 'musk-blanc', cat: 'fresh', gender: 'unisex', family: 'مسك أبيض • زنبق • صندل', concentration: 'Eau de Parfum',
    tagline: 'نظافةٌ بيضاء تلفّها دفءٌ خفيف.',
    description: 'برغموت وكمثرى منعشان، زنبق ومسك أبيض نقي، ثم صندل وفانيليا خفيفة. عطرٌ يشبه الملابس القطنية النظيفة في يوم شتوي مشمس.',
    story: 'المسك الأبيض هنا ليس صابونيًا؛ خلطناه مع الزنبق والصندل ليصبح ناعمًا دافئًا. مناسب للاستخدام اليومي وللعمل ولمن يحب العطور الهادئة.',
    notes_top: ['برغموت', 'كمثرى'], notes_heart: ['زنبق', 'مسك أبيض'], notes_base: ['صندل', 'فانيليا'],
    p50: 850, c50: 990, p100: 1390, c100: 1590, stock50: 40, stock100: 25, featured: false, best: true, isNew: false, ratingSeed: 15,
  },
  {
    name: 'ليالي العنبر', slug: 'amber-nights', cat: 'oriental', gender: 'unisex', family: 'عنبر • قرفة • فانيليا', concentration: 'Eau de Parfum',
    tagline: 'دفءُ العنبر في ليالي الشتاء الطويلة.',
    description: 'قرفة وهيل يفتحان العطر بحرارة لطيفة، ثم عنبر ولبان في القلب، وقاعدة فانيليا وبنزوين حلوة ودافئة. عطر سهراتٍ شتوية بامتياز.',
    story: 'تركيبة غنية بالراتنجات الطبيعية؛ العنبر واللبان والبنزوين يمنحون العطر إحساسًا حريريًا يدوم ساعات طويلة مع ثباتٍ عالٍ على الملابس.',
    notes_top: ['قرفة', 'هيل'], notes_heart: ['عنبر', 'لبان'], notes_base: ['فانيليا', 'بنزوين'],
    p50: 1100, c50: 1300, p100: 1790, c100: 2100, stock50: 20, stock100: 10, featured: true, best: false, isNew: false, ratingSeed: 10,
  },
  {
    name: 'ياسمين المساء', slug: 'jasmine', cat: 'floral', gender: 'women', family: 'ياسمين • نيرولي • مسك', concentration: 'Eau de Parfum',
    tagline: 'ياسمينُ المساء حين يهدأ العالم.',
    description: 'ماندرين ونيرولي مشرقان، قلب من الياسمين المصري وزهر البرتقال، وقاعدة مسكية صندلية هادئة. أنثوي وعصري دون مبالغة.',
    story: 'الياسمين المصري من أكثر الزيوت ثمنًا في العالم؛ قطفنا الأزهار ليلًا حين تكون رائحتها في ذروتها، ثم خلطناها مع النيرولي لمنح العطر إشراقة طبيعية.',
    notes_top: ['ماندرين', 'نيرولي'], notes_heart: ['ياسمين مصري', 'زهر البرتقال'], notes_base: ['مسك', 'صندل'],
    p50: 920, c50: 1080, p100: 1490, c100: 1750, stock50: 28, stock100: 14, featured: false, best: false, isNew: true, ratingSeed: 7,
  },
  {
    name: 'زعفران وحرير', slug: 'saffron-silk', cat: 'oriental', gender: 'unisex', family: 'زعفران • ورد • عود', concentration: 'Eau de Parfum',
    tagline: 'زعفرانٌ مشتعل يمشي على حرير.',
    description: 'زعفران فارسي وبرغموت في الافتتاحية، ورد وعود في القلب، وقاعدة من العنبر والمسك والحرير. عطرٌ استثنائي للمناسبات الخاصة.',
    story: 'نسبة الزعفران في هذه التركيبة مرتفعة قصدًا ليعطي وهجًا ذهبيًا في أول رشة، ثم يهدأ ببطء ليترك أثرًا من الورد والعود الناعم.',
    notes_top: ['زعفران', 'برغموت'], notes_heart: ['ورد', 'عود'], notes_base: ['عنبر', 'مسك', 'حرير'],
    p50: 1250, c50: 1490, p100: 1990, c100: 2390, stock50: 18, stock100: 9, featured: true, best: false, isNew: true, ratingSeed: 6,
  },
  {
    name: 'فانيليا دافئة', slug: 'vanilla', cat: 'oriental', gender: 'unisex', family: 'فانيليا • تونكا • صندل', concentration: 'Eau de Parfum',
    tagline: 'فانيليا مدغشقر بلمسةٍ خشبية أنيقة.',
    description: 'لوز وبرتقال في البداية، فانيليا مدغشقر وتونكا في القلب، وصندل وعنبر في القاعدة. حلو دافئ لكنه متزن وخشبي.',
    story: 'استخدمنا فانيليا مدغشقر الحقيقية وليس بدائل صناعية، مع التونكا والصندل ليكسر حلاوتها ويمنحها عمقًا يناسب الرجال والنساء.',
    notes_top: ['لوز', 'برتقال'], notes_heart: ['فانيليا مدغشقر', 'تونكا'], notes_base: ['صندل', 'عنبر'],
    p50: 950, c50: 1100, p100: 1550, c100: 1850, stock50: 35, stock100: 20, featured: false, best: true, isNew: false, ratingSeed: 14,
  },
  {
    name: 'حمضيات الصباح', slug: 'citrus-morning', cat: 'fresh', gender: 'unisex', family: 'برغموت • ليمون • نيرولي', concentration: 'Eau de Parfum',
    tagline: 'صباحٌ مشمس في زجاجة.',
    description: 'برغموت وليمون صقلي وجريب فروت، قلب من النيرولي والنعناع، وقاعدة مسك أبيض وأرز. خفيف ومنعش يصلح للصيف والاستخدام اليومي.',
    story: 'خلطة حمضية مشرقة بدون حموضة مزعجة؛ أضفنا النعناع بكمية دقيقة والنيرولي ليمنح العطر نعومة تدوم أكثر من العطور الحمضية التقليدية.',
    notes_top: ['برغموت', 'ليمون صقلي', 'جريب فروت'], notes_heart: ['نيرولي', 'نعناع'], notes_base: ['مسك أبيض', 'أرز'],
    p50: 720, c50: 850, p100: 1150, c100: 1350, stock50: 33, stock100: 18, featured: false, best: false, isNew: true, ratingSeed: 5,
  },
  {
    name: 'دخان المدينة', slug: 'incense', cat: 'woody', gender: 'men', family: 'بخور • جلد • أرز', concentration: 'Eau de Parfum',
    tagline: 'بخورٌ هادئ في شوارع المدينة بعد المطر.',
    description: 'فلفل أسود وبرغموت، قلب دخاني من البخور واللبان، وقاعدة جلد وأرز أطلسي وعنبر. عطر جريء غامض للشتاء والمساء.',
    story: 'البخور هنا مستوحى من مواعيد الذكر في القاهرة القديمة؛ خلطناه مع الجلد والأرز ليصبح حديثًا وأنيقًا مع بقاء روحه الشرقية.',
    notes_top: ['فلفل أسود', 'برغموت'], notes_heart: ['بخور', 'لبان'], notes_base: ['جلد', 'أرز أطلسي', 'عنبر'],
    p50: 1180, c50: 1390, p100: 1890, c100: 2200, stock50: 16, stock100: 8, featured: false, best: false, isNew: false, ratingSeed: 8,
  },
  {
    name: 'أرز الغابة', slug: 'cedar-forest', cat: 'woody', gender: 'unisex', family: 'أرز أطلسي • فيتيفر • مسك', concentration: 'Eau de Parfum',
    tagline: 'رائحةُ خشبٍ مبلل بعد أمطار الغابة.',
    description: 'ليمون وفلفل وردي، قلب من الأرز الأطلسي والعرعر، وقاعدة فيتيفر ومسك وخشب. نظيف، جاف، ورجولي عصري.',
    story: 'تركيبة خشبية كلاسيكية بلمسة حديثة؛ الأرز الأطلسي هو نجم العطر مع فيتيفر يزيده نظافة ويجعله مناسبًا للعمل طوال اليوم.',
    notes_top: ['ليمون', 'فلفل وردي'], notes_heart: ['أرز أطلسي', 'عرعر'], notes_base: ['فيتيفر', 'مسك', 'خشب'],
    p50: 990, c50: 1150, p100: 1590, c100: 1850, stock50: 25, stock100: 14, featured: false, best: true, isNew: false, ratingSeed: 11,
  },
]

const reviewsSeed = [
  { slug: 'oud-noir', name: 'أحمد مصطفى', rating: 5, title: 'أقوى عود جربته', body: 'الثبات ممتاز بجد، رشة واحدة على القميص بتفضل لغاية تاني يوم. ريحة العود حقيقية ومش صناعية.' },
  { slug: 'oud-noir', name: 'محمد الغريب', rating: 4, title: 'فخم جدًا', body: 'العطر تقيل شوية في أول ساعة بس بعدها بيبقى تحفة. مناسب للسهرات والشتاء.' },
  { slug: 'rose-oud', name: 'مريم حسن', rating: 5, title: 'ورد ناعم وأنيق', body: 'استخدمته في فرح صاحبتي وكل شوية حد يسألني عليا. مناسب جدًا للنهار.' },
  { slug: 'rose-oud', name: 'سارة ع.', rating: 4, title: 'جميل ولكن خفيف', body: 'الرائحة تحفة، بس بتحتاج رشة زيادة لو هتقعدي بره فترة طويلة.' },
  { slug: 'musk-blanc', name: 'نور هشام', rating: 5, title: 'نظافة في زجاجة', body: 'أحلى مسك استخدمته، هادي ومش مزعج وممكن أستخدمه كل يوم في الشغل.' },
  { slug: 'musk-blanc', name: 'يوسف طارق', rating: 5, title: 'مثالي للصيف', body: 'خفيف، نضيف، وثباته معقول جدًا بالنسبة لنوعه. هطلب الـ100 مل.' },
  { slug: 'amber-nights', name: 'كريم عادل', rating: 5, title: 'دفء الشتاء', body: 'القرفة والعنبر مزيج ممتاز، ثباته قعد معايا فوق 10 ساعات في ليلة ساقعة.' },
  { slug: 'amber-nights', name: 'هبة سمير', rating: 4, title: 'دافئ وحلو', body: 'حلو جدًا في البرد، يمكن حلو شوية في الحر فاستخدمه بالليل بس.' },
  { slug: 'jasmine', name: 'ليلى شريف', rating: 5, title: 'ياسمين حقيقي', body: 'ريحة الياسمين فريش مش كيمياوية أبدًا، بحس إني شايلة بستان صغير معايا.' },
  { slug: 'jasmine', name: 'ندى محمود', rating: 4, title: 'هادئ وراقي', body: 'مناسب جدًا للشغل، بس أتمنى الزجاجة تبقى أكبر.' },
  { slug: 'saffron-silk', name: 'مريم حسن', rating: 5, title: 'يستاهل السعر', body: 'حاجة فخمة جدًا، الزعفران واضح والورد بيظبطه. الـ50 مل بتقعد فترة طويلة.' },
  { slug: 'saffron-silk', name: 'أحمد مصطفى', rating: 5, title: 'توقيع مميز', body: 'عمري ما شممت حاجة شبهه، أثر قوي وناعم في نفس الوقت.' },
  { slug: 'vanilla', name: 'سارة ع.', rating: 5, title: 'فانيليا راقية', body: 'مش فانيليا سكري زيادة، فيها صندل وتونكا مخليينها أنيقة جدًا.' },
  { slug: 'vanilla', name: 'عمر خالد', rating: 4, title: 'حلو للشتاء', body: 'ثبات جيد وريحة مريحة، بحب أرشه قبل الخروج بالليل.' },
  { slug: 'citrus-morning', name: 'يوسف طارق', rating: 5, title: 'انعاش صباحي', body: 'مثالي قبل الشغل، ريحة الليمون طبيعية والنعناع لطيف جدًا.' },
  { slug: 'citrus-morning', name: 'هبة سمير', rating: 4, title: 'خفيف وجميل', body: 'ثباته متوسط زي العطور الحمضية عادة، بس الرائحة تستاهل.' },
  { slug: 'incense', name: 'كريم عادل', rating: 5, title: 'غامض ومختلف', body: 'البخور والجلد مزيج رجالي جدًا، مش لقيته عند حد تاني.' },
  { slug: 'incense', name: 'محمد الغريب', rating: 4, title: 'قوي شوية', body: 'رشة واحدة كافية جدًا، الريحة مميزة بس مش للاستخدام النهاري.' },
  { slug: 'cedar-forest', name: 'عمر خالد', rating: 5, title: 'خشب نظيف', body: 'أحلى عطر خشبي استخدمته، بحس إني في غابة بعد المطر بجد.' },
  { slug: 'cedar-forest', name: 'ندى محمود', rating: 4, title: 'أنيق وعصري', body: 'مناسب للشغل جدًا، هادي ونضيف وثباته محترم.' },
]

const coupons = [
  { code: 'WELCOME10', description: 'خصم 10% لأول طلب', discount_type: 'percent', discount_value: 10, min_order: 500, max_uses: 1000, is_active: true },
  { code: 'NAFAS200', description: 'خصم 200 ج.م على الطلبات من 1500', discount_type: 'fixed', discount_value: 200, min_order: 1500, max_uses: 200, is_active: true },
  { code: 'VIP15', description: 'خصم 15% للطلبات فوق 2500', discount_type: 'percent', discount_value: 15, min_order: 2500, max_uses: 50, is_active: true },
]

async function upload(file, key) {
  const buf = fs.readFileSync(file)
  const { error } = await supabase.storage.from('product-images').upload(key, buf, { contentType: 'image/jpeg', upsert: true, cacheControl: '31536000' })
  if (error) throw error
  return supabase.storage.from('product-images').getPublicUrl(key).data.publicUrl
}

async function main() {
  // categories
  for (const c of categories) {
    const { error } = await supabase.from('categories').upsert(c, { onConflict: 'slug' })
    if (error) throw error
  }
  const { data: catRows } = await supabase.from('categories').select('*')
  const catMap = Object.fromEntries((catRows ?? []).map((c) => [c.slug, c]))

  // images
  console.log('Uploading product images…')
  const editorialUrl = await upload(path.join(assets, 'editorial.jpg'), 'editorial/nafas-still-life.jpg')
  const pdfUrl = await upload(path.join(assets, 'cedar.jpg'), 'editorial/nafas-signature.jpg')
  const urlMap = {}
  for (const p of products) {
    urlMap[p.slug] = await upload(path.join(assets, 'products', `${p.slug}.jpg`), `products/${p.slug}.jpg`)
  }
  // category images
  const catImages = { oriental: urlMap['oud-noir'], floral: urlMap['rose-oud'], woody: urlMap['cedar-forest'], fresh: urlMap['citrus-morning'] }
  for (const c of categories) {
    await supabase.from('categories').update({ image_url: catImages[c.slug] }).eq('slug', c.slug)
  }

  // products
  console.log('Upserting products…')
  for (const p of products) {
    const base = {
      name: p.name, slug: p.slug, tagline: p.tagline, description: p.description, story: p.story,
      category_id: catMap[p.cat]?.id ?? null, gender: p.gender, family: p.family, concentration: p.concentration,
      notes_top: p.notes_top, notes_heart: p.notes_heart, notes_base: p.notes_base,
      base_price: p.p50, compare_at_price: p.c50, is_featured: p.featured, is_new: p.isNew, is_best_seller: p.best, status: 'published',
    }
    let productId
    const existing = await supabase.from('products').select('id').eq('slug', p.slug).maybeSingle()
    if (existing.data) {
      productId = existing.data.id
      const { error } = await supabase.from('products').update(base).eq('id', productId)
      if (error) throw error
    } else {
      const { data, error } = await supabase.from('products').insert(base).select('id').single()
      if (error) throw error
      productId = data.id
    }
    await supabase.from('product_variants').delete().eq('product_id', productId)
    const { error: vErr } = await supabase.from('product_variants').insert([
      { product_id: productId, size_ml: 50, label: '٥٠ مل', price: p.p50, compare_at_price: p.c50, stock: p.stock50, sku: `NF-${p.slug.toUpperCase()}-50`, is_default: true, sort_order: 0 },
      { product_id: productId, size_ml: 100, label: '١٠٠ مل', price: p.p100, compare_at_price: p.c100, stock: p.stock100, sku: `NF-${p.slug.toUpperCase()}-100`, is_default: false, sort_order: 1 },
    ])
    if (vErr) throw vErr
    await supabase.from('product_images').delete().eq('product_id', productId)
    const { error: iErr } = await supabase.from('product_images').insert([
      { product_id: productId, url: urlMap[p.slug], alt: `زجاجة عطر ${p.name} من نَفَس`, sort_order: 0 },
    ])
    if (iErr) throw iErr
    console.log('  ✓', p.name)
  }

  // reviews: clean seed authors and insert approved
  console.log('Seeding reviews…')
  const { data: prodRows } = await supabase.from('products').select('id, slug')
  const prodMap = Object.fromEntries((prodRows ?? []).map((p) => [p.slug, p.id]))
  for (const r of reviewsSeed) {
    const pid = prodMap[r.slug]
    if (!pid) continue
    const exists = await supabase.from('reviews').select('id').eq('product_id', pid).eq('author_name', r.name).eq('title', r.title).maybeSingle()
    if (!exists.data) {
      const { error } = await supabase.from('reviews').insert({ product_id: pid, author_name: r.name, rating: r.rating, title: r.title, body: r.body, status: 'approved' })
      if (error) throw error
    }
  }

  // coupons
  for (const c of coupons) {
    const { error } = await supabase.from('coupons').upsert(c, { onConflict: 'code' })
    if (error) throw error
  }

  // admin + demo users
  const adminEmail = 'admin@nafas.store'
  const customerEmail = 'salma@nafas.store'
  const adminPassword = process.env.NAFAS_ADMIN_PASSWORD
  const customerPassword = process.env.NAFAS_CUSTOMER_PASSWORD
  if (!adminPassword || !customerPassword) console.log('No user passwords provided, skipping user creation.')
  else {
    const { data: list } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 })
    const users = list?.users ?? []
    for (const [email, password, fullName, role] of [[adminEmail, adminPassword, 'إدارة نَفَس', 'admin'], [customerEmail, customerPassword, 'سلمى أحمد', 'customer']]) {
      let user = users.find((u) => u.email === email)
      if (!user) {
        const { data: created, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: fullName } })
        if (error) throw error
        user = created.user
      } else {
        await supabase.auth.admin.updateUserById(user.id, { password, email_confirm: true, user_metadata: { full_name: fullName } })
      }
      await supabase.from('profiles').upsert({ id: user.id, full_name: fullName, role }, { onConflict: 'id' })
      console.log('  ✓ user', email, role)
    }
  }
  console.log('Seed complete. Editorial:', editorialUrl, 'Signature:', pdfUrl)
}

main().catch((err) => { console.error(err); process.exit(1) })
