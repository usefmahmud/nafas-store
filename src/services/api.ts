import { supabase } from '@/services/supabase'
import type {
  Address, Category, ContactMessage, Coupon, Order, OrderStatus, PaymentStatus, PaymentMethod, Product, ProductImage, ProductVariant, Profile, Review, ShippingMethod,
} from '@/types'

const PRODUCT_SELECT = '*, categories(*), product_variants(*), product_images(*)'

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from('categories').select('*').eq('is_active', true).order('sort_order')
  if (error) throw error
  return (data ?? []) as Category[]
}

export async function fetchProducts(opts: { all?: boolean } = {}): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .order('created_at', { ascending: false })
  if (error) throw error
  const rows = (data ?? []) as Product[]
  const withOrder = rows.map((p) => ({
    ...p,
    product_variants: [...(p.product_variants ?? [])].sort((a, b) => a.sort_order - b.sort_order || a.size_ml - b.size_ml),
    product_images: [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  }))
  return opts.all ? withOrder : withOrder.filter((p) => p.status === 'published')
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase.from('products').select(PRODUCT_SELECT).eq('slug', slug).maybeSingle()
  if (error) throw error
  if (!data) return null
  const p = data as Product
  return {
    ...p,
    product_variants: [...(p.product_variants ?? [])].sort((a, b) => a.sort_order - b.sort_order || a.size_ml - b.size_ml),
    product_images: [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  }
}

export async function fetchApprovedReviews(productId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('product_id', productId)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Review[]
}

export async function addReview(input: { productId: string; userId: string; authorName: string; rating: number; title?: string; body: string }) {
  const { error } = await supabase.from('reviews').insert({
    product_id: input.productId,
    user_id: input.userId,
    author_name: input.authorName || 'عميل',
    rating: input.rating,
    title: input.title?.trim() || null,
    body: input.body.trim(),
    status: 'pending',
  })
  if (error) throw error
}

export async function validateCoupon(code: string, subtotal: number): Promise<{ valid: boolean; discount: number; message: string; code?: string }> {
  const { data, error } = await supabase.rpc('validate_coupon', { p_code: code, p_subtotal: subtotal })
  if (error) throw error
  return data as { valid: boolean; discount: number; message: string; code?: string }
}

export async function fetchWishlist(userId: string): Promise<string[]> {
  const { data, error } = await supabase.from('wishlists').select('product_id').eq('user_id', userId)
  if (error) throw error
  return (data ?? []).map((r) => r.product_id as string)
}

export async function setWishlistItem(userId: string, productId: string, add: boolean) {
  if (add) {
    const { error } = await supabase.from('wishlists').upsert({ user_id: userId, product_id: productId }, { onConflict: 'user_id,product_id' })
    if (error) throw error
  } else {
    const { error } = await supabase.from('wishlists').delete().eq('user_id', userId).eq('product_id', productId)
    if (error) throw error
  }
}

export async function fetchAddresses(userId: string): Promise<Address[]> {
  const { data, error } = await supabase.from('addresses').select('*').eq('user_id', userId).order('is_default', { ascending: false }).order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Address[]
}

export async function saveAddress(userId: string, input: { id?: string; label?: string | null; full_name: string; phone: string; governorate: string; city: string; street: string; building?: string | null; notes?: string | null; is_default: boolean }) {
  if (input.is_default) {
    const { error: resetError } = await supabase.from('addresses').update({ is_default: false }).eq('user_id', userId).eq('is_default', true)
    if (resetError) throw resetError
  }
  const payload = {
    label: input.label || 'المنزل',
    full_name: input.full_name,
    phone: input.phone,
    governorate: input.governorate,
    city: input.city,
    street: input.street,
    building: input.building || null,
    notes: input.notes || null,
    is_default: input.is_default,
  }
  if (input.id) {
    const { error } = await supabase.from('addresses').update(payload).eq('id', input.id).eq('user_id', userId)
    if (error) throw error
  } else {
    const { error } = await supabase.from('addresses').insert({ ...payload, user_id: userId })
    if (error) throw error
  }
}

export async function deleteAddress(userId: string, id: string) {
  const { error } = await supabase.from('addresses').delete().eq('id', id).eq('user_id', userId)
  if (error) throw error
}

export async function fetchMyOrders(userId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Order[]
}

export async function fetchOrderById(id: string): Promise<Order | null> {
  const { data, error } = await supabase.from('orders').select('*, order_items(*)').eq('id', id).maybeSingle()
  if (error) throw error
  return (data as Order | null) ?? null
}

export type PlaceOrderResult = {
  id: string
  order_number: string
  subtotal: number
  discount: number
  shipping_fee: number
  total: number
  items_count: number
}

export async function placeOrder(input: {
  items: { variant_id: string; quantity: number }[]
  customer: { name: string; email: string; phone: string }
  shipping: { governorate: string; city: string; street: string; building?: string; notes?: string; method: ShippingMethod }
  paymentMethod: PaymentMethod
  couponCode?: string | null
}): Promise<PlaceOrderResult> {
  const { data, error } = await supabase.rpc('place_order', {
    p_items: input.items,
    p_customer: input.customer,
    p_shipping: input.shipping,
    p_payment_method: input.paymentMethod,
    p_coupon_code: input.couponCode || null,
  })
  if (error) throw error
  return data as PlaceOrderResult
}

export async function trackOrder(orderNumber: string, email: string): Promise<Order | null> {
  const { data, error } = await supabase.rpc('track_order', { p_order_number: orderNumber, p_email: email })
  if (error) throw error
  return (data as Order | null) ?? null
}

export async function subscribeNewsletter(email: string) {
  const { error } = await supabase.from('newsletter_subscribers').insert({ email: email.trim().toLowerCase() })
  if (error) {
    if (error.code === '23505') return
    throw error
  }
}

export async function sendContactMessage(input: { name: string; email: string; subject?: string; message: string }) {
  const { error } = await supabase.from('contact_messages').insert({
    name: input.name,
    email: input.email,
    subject: input.subject?.trim() || null,
    message: input.message,
  })
  if (error) throw error
}

// ---------- Admin ----------
export async function fetchAdminProducts(): Promise<Product[]> {
  return fetchProducts({ all: true })
}

export async function saveProduct(input: {
  id?: string
  product: Partial<Product> & { name: string; slug: string }
  variants: Partial<ProductVariant>[]
  images: ProductImage[]
}): Promise<Product> {
  const { id, product, variants, images } = input
  const fields = {
    name: product.name,
    slug: product.slug,
    tagline: product.tagline || null,
    description: product.description || null,
    story: product.story || null,
    category_id: product.category_id || null,
    gender: product.gender || 'unisex',
    family: product.family || null,
    concentration: product.concentration || 'EDP',
    notes_top: product.notes_top ?? [],
    notes_heart: product.notes_heart ?? [],
    notes_base: product.notes_base ?? [],
    base_price: Number(product.base_price ?? 0),
    compare_at_price: product.compare_at_price ? Number(product.compare_at_price) : null,
    is_featured: Boolean(product.is_featured),
    is_new: Boolean(product.is_new),
    is_best_seller: Boolean(product.is_best_seller),
    status: product.status === 'published' ? 'published' : 'draft',
  }
  let productId = id
  if (productId) {
    const { error } = await supabase.from('products').update(fields).eq('id', productId)
    if (error) throw error
  } else {
    const { data, error } = await supabase.from('products').insert(fields).select('id').single()
    if (error) throw error
    productId = data.id as string
  }
  const { error: delVariants } = await supabase.from('product_variants').delete().eq('product_id', productId)
  if (delVariants) throw delVariants
  const cleanVariants = variants
    .filter((v) => v.size_ml && v.price)
    .map((v, index) => ({
      product_id: productId,
      size_ml: Number(v.size_ml),
      label: v.label || `${v.size_ml} مل`,
      price: Number(v.price),
      compare_at_price: v.compare_at_price ? Number(v.compare_at_price) : null,
      stock: Number(v.stock ?? 0),
      sku: v.sku || null,
      is_default: Boolean(v.is_default) || index === 0,
      sort_order: index,
    }))
  if (cleanVariants.length) {
    const { error } = await supabase.from('product_variants').insert(cleanVariants)
    if (error) throw error
  }
  const { error: delImages } = await supabase.from('product_images').delete().eq('product_id', productId)
  if (delImages) throw delImages
  const cleanImages = images
    .filter((img) => img.url?.trim())
    .map((img, index) => ({ product_id: productId, url: img.url.trim(), alt: img.alt || product.name, sort_order: index }))
  if (cleanImages.length) {
    const { error } = await supabase.from('product_images').insert(cleanImages)
    if (error) throw error
  }
  const saved = await supabase.from('products').select(PRODUCT_SELECT).eq('id', productId).single()
  if (saved.error) throw saved.error
  return saved.data as Product
}

export async function deleteProduct(id: string) {
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw error
}

export async function updateProductStatus(id: string, status: 'published' | 'draft') {
  const { error } = await supabase.from('products').update({ status }).eq('id', id)
  if (error) throw error
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase.from('products').select(PRODUCT_SELECT).eq('id', id).maybeSingle()
  if (error) throw error
  if (!data) return null
  const p = data as Product
  return {
    ...p,
    product_variants: [...(p.product_variants ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    product_images: [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  }
}

export async function fetchNewsletterSubscribers(): Promise<{ id: string; email: string; created_at: string }[]> {
  const { data, error } = await supabase.from('newsletter_subscribers').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as { id: string; email: string; created_at: string }[]
}

export async function uploadProductImage(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const safe = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const path = `products/${safe}`
  const { error } = await supabase.storage.from('product-images').upload(path, file, { upsert: true, cacheControl: '31536000' })
  if (error) throw error
  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  return data.publicUrl
}

export async function fetchAdminOrders(): Promise<Order[]> {
  const { data, error } = await supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Order[]
}

export async function updateOrder(id: string, patch: { status?: OrderStatus; payment_status?: PaymentStatus }) {
  const { error } = await supabase.from('orders').update(patch).eq('id', id)
  if (error) throw error
}

export async function fetchCoupons(): Promise<Coupon[]> {
  const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Coupon[]
}

export async function saveCoupon(input: Partial<Coupon> & { code: string; discount_type: 'percent' | 'fixed'; discount_value: number }) {
  const payload = {
    code: input.code.trim().toUpperCase(),
    description: input.description?.trim() || null,
    discount_type: input.discount_type,
    discount_value: Number(input.discount_value),
    min_order: Number(input.min_order ?? 0),
    max_uses: input.max_uses ? Number(input.max_uses) : null,
    expires_at: input.expires_at || null,
    is_active: input.is_active ?? true,
  }
  if (input.id) {
    const { error } = await supabase.from('coupons').update(payload).eq('id', input.id)
    if (error) throw error
  } else {
    const { error } = await supabase.from('coupons').insert(payload)
    if (error) throw error
  }
}

export async function deleteCoupon(id: string) {
  const { error } = await supabase.from('coupons').delete().eq('id', id)
  if (error) throw error
}

export async function fetchAllReviews(): Promise<Review[]> {
  const { data, error } = await supabase.from('reviews').select('*, products(name, slug)').order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Review[]
}

export async function updateReviewStatus(id: string, status: Review['status']) {
  const { error } = await supabase.from('reviews').update({ status }).eq('id', id)
  if (error) throw error
}

export async function deleteReview(id: string) {
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  if (error) throw error
}

export async function fetchProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Profile[]
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const { data, error } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as ContactMessage[]
}

export async function updateContactMessage(id: string, status: ContactMessage['status']) {
  const { error } = await supabase.from('contact_messages').update({ status }).eq('id', id)
  if (error) throw error
}

export async function updateProfile(userId: string, patch: { full_name?: string; phone?: string }) {
  const { error } = await supabase.from('profiles').update(patch).eq('id', userId)
  if (error) throw error
}
