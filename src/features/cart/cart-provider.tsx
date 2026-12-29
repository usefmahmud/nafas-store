import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { validateCoupon } from '@/services/api'
import { FREE_SHIPPING_THRESHOLD } from '@/utils/constants'
import type { CartItem, Product, ProductVariant } from '@/types'

const CART_KEY = 'nafas-cart-v1'

type CouponState = { code: string; discount: number; message: string } | null

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  coupon: CouponState
  discount: number
  totalAfterDiscount: number
  shippingEstimate: number
  totalEstimate: number
  freeShippingRemaining: number
  drawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  addItem: (product: Product, variant: ProductVariant, quantity?: number, openDrawer?: boolean) => void
  removeItem: (variantId: string) => void
  updateQuantity: (variantId: string, quantity: number) => void
  clearCart: () => void
  applyCoupon: (code: string) => Promise<void>
  removeCoupon: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as CartItem[]) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readCart)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [coupon, setCoupon] = useState<CouponState>(null)
  const revalidating = useRef(false)

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items))
  }, [items])

  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items])
  const count = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])
  const discount = coupon?.discount ?? 0
  const totalAfterDiscount = Math.max(0, subtotal - discount)
  const shippingEstimate = subtotal === 0 ? 0 : totalAfterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : 60
  const totalEstimate = totalAfterDiscount + shippingEstimate
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - totalAfterDiscount)

  // Keep the coupon discount in sync when cart contents change.
  useEffect(() => {
    if (!coupon || revalidating.current) return
    if (subtotal <= 0) {
      setCoupon(null)
      return
    }
    revalidating.current = true
    validateCoupon(coupon.code, subtotal)
      .then((res) => {
        if (res.valid) setCoupon({ code: coupon.code, discount: res.discount, message: res.message })
        else {
          setCoupon(null)
          toast.message(res.message)
        }
      })
      .catch(() => undefined)
      .finally(() => {
        revalidating.current = false
      })
  }, [subtotal]) // eslint-disable-line react-hooks/exhaustive-deps

  const addItem = useCallback(
    (product: Product, variant: ProductVariant, quantity = 1, openDrawer = true) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.variantId === variant.id)
        const maxStock = variant.stock
        if (maxStock <= 0) {
          toast.error('الحجم ده غير متوفر حاليًا')
          return prev
        }
        if (existing) {
          const nextQty = Math.min(maxStock, existing.quantity + quantity)
          if (nextQty === existing.quantity) toast.message('وصلت للكمية المتاحة')
          return prev.map((i) => (i.variantId === variant.id ? { ...i, quantity: nextQty, price: variant.price, stock: maxStock } : i))
        }
        const image = product.product_images?.[0]?.url ?? null
        return [
          ...prev,
          {
            variantId: variant.id,
            productId: product.id,
            productSlug: product.slug,
            productName: product.name,
            imageUrl: image,
            sizeLabel: variant.label,
            sizeMl: variant.size_ml,
            price: variant.price,
            compareAtPrice: variant.compare_at_price,
            quantity: Math.min(maxStock, Math.max(1, quantity)),
            stock: maxStock,
          },
        ]
      })
      toast.success('اتضاف للسلة')
      if (openDrawer) setDrawerOpen(true)
    },
    [],
  )

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId))
  }, [])

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(i.stock, Math.max(1, quantity)) } : i))
        .filter((i) => i.quantity > 0),
    )
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
    setCoupon(null)
  }, [])

  const applyCoupon = useCallback(
    async (code: string) => {
      if (!code.trim()) {
        toast.error('اكتب كود الخصم')
        return
      }
      try {
        const res = await validateCoupon(code, subtotal)
        if (!res.valid) {
          setCoupon(null)
          toast.error(res.message)
          return
        }
        setCoupon({ code: res.code || code.trim().toUpperCase(), discount: res.discount, message: res.message })
        toast.success(res.message)
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'تعذر التحقق من الكود')
      }
    },
    [subtotal],
  )

  const removeCoupon = useCallback(() => setCoupon(null), [])

  const value = useMemo<CartContextValue>(
    () => ({
      items, count, subtotal, coupon, discount, totalAfterDiscount, shippingEstimate, totalEstimate, freeShippingRemaining,
      drawerOpen, setDrawerOpen, addItem, removeItem, updateQuantity, clearCart, applyCoupon, removeCoupon,
    }),
    [items, count, subtotal, coupon, discount, totalAfterDiscount, shippingEstimate, totalEstimate, freeShippingRemaining, drawerOpen, addItem, removeItem, updateQuantity, clearCart, applyCoupon, removeCoupon],
  )
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
