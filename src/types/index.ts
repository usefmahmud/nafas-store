export type Category = {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  is_active: boolean
  sort_order: number
  created_at?: string
}

export type ProductVariant = {
  id: string
  product_id: string
  size_ml: number
  label: string
  price: number
  compare_at_price: number | null
  stock: number
  sku: string | null
  is_default: boolean
  sort_order: number
}

export type ProductImage = {
  id?: string
  product_id?: string
  url: string
  alt: string | null
  sort_order: number
}

export type Product = {
  id: string
  name: string
  slug: string
  tagline: string | null
  description: string | null
  story: string | null
  category_id: string | null
  gender: 'men' | 'women' | 'unisex'
  family: string | null
  concentration: string | null
  notes_top: string[]
  notes_heart: string[]
  notes_base: string[]
  base_price: number
  compare_at_price: number | null
  is_featured: boolean
  is_new: boolean
  is_best_seller: boolean
  status: 'draft' | 'published'
  rating_avg: number
  rating_count: number
  created_at: string
  updated_at?: string
  categories?: Category | null
  product_variants?: ProductVariant[]
  product_images?: ProductImage[]
}

export type Review = {
  id: string
  product_id: string
  user_id: string | null
  author_name: string
  rating: number
  title: string | null
  body: string | null
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  products?: { name: string; slug: string } | null
}

export type Coupon = {
  id: string
  code: string
  description: string | null
  discount_type: 'percent' | 'fixed'
  discount_value: number
  min_order: number
  max_uses: number | null
  used_count: number
  starts_at: string
  expires_at: string | null
  is_active: boolean
  created_at?: string
}

export type Address = {
  id: string
  user_id: string
  label: string | null
  full_name: string
  phone: string
  governorate: string
  city: string
  street: string
  building: string | null
  notes: string | null
  is_default: boolean
  created_at?: string
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded'
export type PaymentMethod = 'cod' | 'instapay'
export type ShippingMethod = 'standard' | 'express'

export type OrderItem = {
  id?: string
  order_id?: string
  product_id?: string | null
  variant_id?: string | null
  product_name: string
  product_slug: string | null
  size_label: string | null
  unit_price: number
  quantity: number
  image_url: string | null
}

export type Order = {
  id: string
  order_number: string
  user_id: string | null
  customer_name: string
  customer_email: string
  customer_phone: string
  governorate: string
  city: string
  street: string
  building: string | null
  notes: string | null
  shipping_method: ShippingMethod
  payment_method: PaymentMethod
  payment_status: PaymentStatus
  status: OrderStatus
  subtotal: number
  discount: number
  shipping_fee: number
  total: number
  coupon_code: string | null
  created_at: string
  updated_at?: string
  order_items?: OrderItem[]
  items?: OrderItem[]
}

export type Profile = {
  id: string
  full_name: string | null
  phone: string | null
  role: 'customer' | 'admin'
  created_at: string
}

export type ContactMessage = {
  id: string
  name: string
  email: string
  subject: string | null
  message: string
  status: 'new' | 'replied' | 'archived'
  created_at: string
}

export type CartItem = {
  variantId: string
  productId: string
  productSlug: string
  productName: string
  imageUrl: string | null
  sizeLabel: string
  sizeMl: number
  price: number
  compareAtPrice: number | null
  quantity: number
  stock: number
}
