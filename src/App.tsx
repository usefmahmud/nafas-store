import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/features/auth/auth-provider'
import { CartProvider } from '@/features/cart/cart-provider'
import { WishlistProvider } from '@/features/wishlist/wishlist-provider'
import { SiteLayout } from '@/features/shell/site-layout'
import { HomePage } from '@/features/catalog/home-page'
import { ShopPage } from '@/features/catalog/shop-page'
import { ProductPage } from '@/features/catalog/product-page'
import { AboutPage } from '@/features/info/about-page'
import { ContactPage } from '@/features/info/contact-page'
import { NotFoundPage } from '@/features/info/not-found-page'
import { WishlistPage } from '@/features/wishlist/wishlist-page'
import { CheckoutPage } from '@/features/checkout/checkout-page'
import { OrderConfirmationPage } from '@/features/checkout/order-confirmation-page'
import { TrackPage } from '@/features/checkout/track-page'
import { AuthPage, ResetPasswordPage } from '@/features/auth/auth-page'
import { AccountPage } from '@/features/account/account-page'
import { AccountOrderPage } from '@/features/account/account-order-page'
import { AdminLayout } from '@/features/admin/admin-layout'
import { AdminDashboard } from '@/features/admin/admin-dashboard'
import { AdminProducts } from '@/features/admin/admin-products'
import { AdminProductEditor } from '@/features/admin/admin-product-editor'
import { AdminOrders } from '@/features/admin/admin-orders'
import { AdminOrderDetail } from '@/features/admin/admin-order-detail'
import { AdminCoupons } from '@/features/admin/admin-coupons'
import { AdminReviews } from '@/features/admin/admin-reviews'
import { AdminCustomers } from '@/features/admin/admin-customers'
import { AdminMessages } from '@/features/admin/admin-messages'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Routes>
                <Route element={<SiteLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="shop" element={<ShopPage />} />
                  <Route path="product/:slug" element={<ProductPage />} />
                  <Route path="about" element={<AboutPage />} />
                  <Route path="contact" element={<ContactPage />} />
                  <Route path="wishlist" element={<WishlistPage />} />
                  <Route path="checkout" element={<CheckoutPage />} />
                  <Route path="order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
                  <Route path="track" element={<TrackPage />} />
                  <Route path="login" element={<AuthPage mode="login" />} />
                  <Route path="register" element={<AuthPage mode="register" />} />
                  <Route path="reset-password" element={<ResetPasswordPage />} />
                  <Route path="account" element={<AccountPage />} />
                  <Route path="account/orders/:id" element={<AccountOrderPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="products/new" element={<AdminProductEditor />} />
                  <Route path="products/:id/edit" element={<AdminProductEditor />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="orders/:id" element={<AdminOrderDetail />} />
                  <Route path="coupons" element={<AdminCoupons />} />
                  <Route path="reviews" element={<AdminReviews />} />
                  <Route path="customers" element={<AdminCustomers />} />
                  <Route path="messages" element={<AdminMessages />} />
                </Route>
              </Routes>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
