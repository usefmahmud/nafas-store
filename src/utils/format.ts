export const arNumber = (value: number | string, fractionDigits?: number) =>
  new Intl.NumberFormat('ar-EG', fractionDigits === undefined ? {} : { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }).format(Number(value))

export const percentAr = (value: number) => `${arNumber(value)}٪`

export const EGP = (value: number) =>
  `${new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 }).format(Math.round(value))} ج.م`

export const formatDate = (value: string | null | undefined) => {
  if (!value) return '—'
  try {
    return new Intl.DateTimeFormat('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(value))
  } catch {
    return value
  }
}

export const formatDateTime = (value: string | null | undefined) => {
  if (!value) return '—'
  try {
    return new Intl.DateTimeFormat('ar-EG', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value))
  } catch {
    return value
  }
}

export const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')

export const genderLabel: Record<string, string> = { men: 'رجالي', women: 'نسائي', unisex: 'للجنسين' }
export const statusLabel: Record<string, string> = {
  pending: 'قيد الانتظار',
  confirmed: 'تم التأكيد',
  processing: 'قيد التجهيز',
  shipped: 'تم الشحن',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي',
}
export const paymentStatusLabel: Record<string, string> = { unpaid: 'غير مدفوع', paid: 'مدفوع', refunded: 'مسترد' }
export const paymentMethodLabel: Record<string, string> = { cod: 'الدفع عند الاستلام', instapay: 'إنستاباي / تحويل بنكي' }
export const shippingLabel: Record<string, string> = { standard: 'شحن قياسي (٢–٤ أيام عمل)', express: 'شحن سريع (يوم عمل واحد)' }
export const reviewStatusLabel: Record<string, string> = { pending: 'في انتظار المراجعة', approved: 'منشور', rejected: 'مرفوض' }

export const discountPercent = (price: number, compareAt?: number | null) => {
  if (!compareAt || compareAt <= price) return 0
  return Math.round(((compareAt - price) / compareAt) * 100)
}

export const pluralize = (count: number, forms: { one: string; two: string; few: string; many: string }) => {
  if (count === 1) return forms.one
  if (count === 2) return forms.two
  if (count >= 3 && count <= 10) return forms.few.replace('{n}', String(count))
  return forms.many.replace('{n}', String(count))
}

export const productPriceRange = (product: { product_variants?: { price: number }[]; base_price: number }) => {
  const prices = (product.product_variants ?? []).map((v) => Number(v.price)).filter((n) => Number.isFinite(n))
  if (!prices.length) return { min: product.base_price, max: product.base_price, hasRange: false }
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  return { min, max, hasRange: max > min }
}
