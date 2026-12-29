import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { fetchWishlist, setWishlistItem } from '@/services/api'
import { useAuth } from '@/features/auth/auth-provider'

const WISHLIST_KEY = 'nafas-wishlist-v1'

type WishlistContextValue = {
  ids: string[]
  isWishlisted: (productId: string) => boolean
  toggle: (productId: string, name?: string) => Promise<void>
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

function readLocal(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]')
    return Array.isArray(parsed) ? (parsed as string[]) : []
  } catch {
    return []
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [ids, setIds] = useState<string[]>(readLocal)

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids))
  }, [ids])

  useEffect(() => {
    if (!user) return
    let alive = true
    void (async () => {
      try {
        const remote = await fetchWishlist(user.id)
        const local = readLocal()
        const merged = Array.from(new Set([...remote, ...local]))
        for (const id of local) {
          if (!remote.includes(id)) await setWishlistItem(user.id, id, true)
        }
        if (alive) setIds(merged)
      } catch {
        // keep local list if network fails
      }
    })()
    return () => {
      alive = false
    }
  }, [user])

  const toggle = useCallback(
    async (productId: string, name?: string) => {
      const exists = ids.includes(productId)
      const next = exists ? ids.filter((i) => i !== productId) : [...ids, productId]
      setIds(next)
      toast.success(exists ? 'اتشال من المفضلة' : `اتضاف ${name ? `«${name}»` : 'المنتج'} للمفضلة`)
      if (user) {
        try {
          await setWishlistItem(user.id, productId, !exists)
        } catch (err) {
          setIds(ids)
          toast.error(err instanceof Error ? err.message : 'تعذر تحديث المفضلة')
        }
      }
    },
    [ids, user],
  )

  const value = useMemo(
    () => ({ ids, isWishlisted: (id: string) => ids.includes(id), toggle }),
    [ids, toggle],
  )
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider')
  return ctx
}
