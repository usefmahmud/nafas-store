
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.reviews enable row level security;
alter table public.wishlists enable row level security;
alter table public.addresses enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;

-- profiles
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update using (id = auth.uid() or public.is_admin())
with check ((id = auth.uid() and role = coalesce(public.current_user_role(), 'customer')) or public.is_admin());

-- catalogue public read / admin write
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select using (is_active or public.is_admin());
drop policy if exists categories_admin on public.categories;
create policy categories_admin on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_read on public.products;
create policy products_read on public.products for select using (status = 'published' or public.is_admin());
drop policy if exists products_admin on public.products;
create policy products_admin on public.products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists variants_read on public.product_variants;
create policy variants_read on public.product_variants for select using (
  exists (select 1 from public.products p where p.id = product_id and (p.status = 'published' or public.is_admin()))
);
drop policy if exists variants_admin on public.product_variants;
create policy variants_admin on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists images_read on public.product_images;
create policy images_read on public.product_images for select using (
  exists (select 1 from public.products p where p.id = product_id and (p.status = 'published' or public.is_admin()))
);
drop policy if exists images_admin on public.product_images;
create policy images_admin on public.product_images for all using (public.is_admin()) with check (public.is_admin());

-- reviews
drop policy if exists reviews_read on public.reviews;
create policy reviews_read on public.reviews for select using (status = 'approved' or user_id = auth.uid() or public.is_admin());
drop policy if exists reviews_insert on public.reviews;
create policy reviews_insert on public.reviews for insert to authenticated with check (user_id = auth.uid() and status = 'pending');
drop policy if exists reviews_admin on public.reviews;
create policy reviews_admin on public.reviews for all using (public.is_admin()) with check (public.is_admin());

-- wishlists
drop policy if exists wishlists_own on public.wishlists;
create policy wishlists_own on public.wishlists for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- addresses
drop policy if exists addresses_own on public.addresses;
create policy addresses_own on public.addresses for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- coupons
drop policy if exists coupons_read on public.coupons;
create policy coupons_read on public.coupons for select using (is_active or public.is_admin());
drop policy if exists coupons_admin on public.coupons;
create policy coupons_admin on public.coupons for all using (public.is_admin()) with check (public.is_admin());

-- orders
drop policy if exists orders_read on public.orders;
create policy orders_read on public.orders for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists orders_admin on public.orders;
create policy orders_admin on public.orders for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists order_items_read on public.order_items;
create policy order_items_read on public.order_items for select using (
  public.is_admin() or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
);
drop policy if exists order_items_admin on public.order_items;
create policy order_items_admin on public.order_items for all using (public.is_admin()) with check (public.is_admin());

-- newsletter / contact: public inserts, admin reads
drop policy if exists newsletter_insert on public.newsletter_subscribers;
create policy newsletter_insert on public.newsletter_subscribers for insert to anon, authenticated with check (true);
drop policy if exists newsletter_admin on public.newsletter_subscribers;
create policy newsletter_admin on public.newsletter_subscribers for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists contact_insert on public.contact_messages;
create policy contact_insert on public.contact_messages for insert to anon, authenticated with check (true);
drop policy if exists contact_admin on public.contact_messages;
create policy contact_admin on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());

-- grants
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.product_variants, public.product_images, public.coupons to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.wishlists, public.addresses to authenticated;
grant select, insert on public.reviews to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant insert on public.newsletter_subscribers, public.contact_messages to anon, authenticated;
grant all on public.categories, public.products, public.product_variants, public.product_images, public.reviews, public.wishlists, public.addresses, public.coupons, public.orders, public.order_items, public.newsletter_subscribers, public.contact_messages, public.profiles to service_role;
