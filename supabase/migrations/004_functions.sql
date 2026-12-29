
create or replace function public.place_order(
  p_items jsonb,
  p_customer jsonb,
  p_shipping jsonb,
  p_payment_method text default 'cod',
  p_coupon_code text default null
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_order_id uuid := gen_random_uuid();
  v_order_number text;
  v_subtotal numeric := 0;
  v_discount numeric := 0;
  v_shipping numeric := 0;
  v_total numeric := 0;
  v_item jsonb;
  v_variant record;
  v_qty int;
  v_coupon public.coupons%rowtype;
  v_coupon_code text := nullif(upper(trim(coalesce(p_coupon_code,''))), '');
  v_item_count int := 0;
  v_shipping_method text := coalesce(p_shipping->>'method','standard');
  v_free_shipping numeric := 1500;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'السلة فاضية.';
  end if;
  if coalesce(trim(p_customer->>'name'),'') = '' or coalesce(trim(p_customer->>'phone'),'') = '' or coalesce(trim(p_customer->>'email'),'') = '' then
    raise exception 'من فضلك اكتب بيانات التواصل كاملة.';
  end if;
  if coalesce(trim(p_shipping->>'governorate'),'') = '' or coalesce(trim(p_shipping->>'city'),'') = '' or coalesce(trim(p_shipping->>'street'),'') = '' then
    raise exception 'من فضلك اكتب عنوان الشحن كامل.';
  end if;
  if p_payment_method not in ('cod','instapay') then raise exception 'طريقة الدفع غير مدعومة.'; end if;
  if v_shipping_method not in ('standard','express') then raise exception 'طريقة الشحن غير مدعومة.'; end if;

  v_order_number := 'NF-' || to_char(now(),'YYMMDD') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text),1,6));
  insert into public.orders (id, order_number, user_id, customer_name, customer_email, customer_phone, governorate, city, street, building, notes, shipping_method, payment_method, payment_status, status, subtotal, discount, shipping_fee, total)
  values (v_order_id, v_order_number, v_uid, trim(p_customer->>'name'), lower(trim(p_customer->>'email')), trim(p_customer->>'phone'), trim(p_shipping->>'governorate'), trim(p_shipping->>'city'), trim(p_shipping->>'street'), nullif(trim(coalesce(p_shipping->>'building','')),''), nullif(trim(coalesce(p_shipping->>'notes','')),''), v_shipping_method, p_payment_method, 'unpaid', 'pending', 0, 0, 0, 0);

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, least(20, coalesce((v_item->>'quantity')::int, 1)));
    select v.id, v.product_id, v.size_ml, v.label, v.price, v.stock, p.name, p.slug, p.status,
           (select url from public.product_images pi where pi.product_id = p.id order by pi.sort_order limit 1) as image_url
      into v_variant
      from public.product_variants v join public.products p on p.id = v.product_id
      where v.id = (v_item->>'variant_id')::uuid
      for update of v;
    if not found then raise exception 'أحد المنتجات غير متاح.'; end if;
    if v_variant.status <> 'published' then raise exception 'أحد المنتجات غير متاح.'; end if;
    if v_variant.stock < v_qty then raise exception 'الكمية المطلوبة من % غير متوفرة.', v_variant.name; end if;
    v_subtotal := v_subtotal + (v_variant.price * v_qty);
    insert into public.order_items (order_id, product_id, variant_id, product_name, product_slug, size_label, unit_price, quantity, image_url)
    values (v_order_id, v_variant.product_id, v_variant.id, v_variant.name, v_variant.slug, v_variant.label, v_variant.price, v_qty, v_variant.image_url);
    update public.product_variants set stock = stock - v_qty where id = v_variant.id;
    v_item_count := v_item_count + v_qty;
  end loop;

  if v_coupon_code is not null then
    select * into v_coupon from public.coupons where code = v_coupon_code and is_active = true for update;
    if found and (v_coupon.expires_at is null or v_coupon.expires_at > now()) and v_coupon.starts_at <= now()
       and v_subtotal >= v_coupon.min_order and (v_coupon.max_uses is null or v_coupon.used_count < v_coupon.max_uses) then
      if v_coupon.discount_type = 'percent' then
        v_discount := round(v_subtotal * least(v_coupon.discount_value, 100) / 100, 2);
      else
        v_discount := least(v_subtotal, v_coupon.discount_value);
      end if;
      update public.coupons set used_count = used_count + 1 where id = v_coupon.id;
    else
      v_coupon_code := null;
    end if;
  end if;

  if v_shipping_method = 'express' then
    v_shipping := 120;
  else
    v_shipping := case when (v_subtotal - v_discount) >= v_free_shipping then 0 else 60 end;
  end if;
  v_total := greatest(0, v_subtotal - v_discount + v_shipping);
  update public.orders set subtotal = v_subtotal, discount = v_discount, shipping_fee = v_shipping, total = v_total, coupon_code = v_coupon_code where id = v_order_id;

  return jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'discount', v_discount,
    'shipping_fee', v_shipping,
    'total', v_total,
    'items_count', v_item_count
  );
end $$;

create or replace function public.track_order(p_order_number text, p_email text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_order public.orders%rowtype; v_result jsonb;
begin
  select * into v_order from public.orders
  where upper(order_number) = upper(trim(p_order_number)) and lower(customer_email) = lower(trim(p_email));
  if not found then return null; end if;
  select jsonb_build_object(
    'id', o.id, 'order_number', o.order_number, 'status', o.status, 'payment_method', o.payment_method,
    'payment_status', o.payment_status, 'shipping_method', o.shipping_method,
    'customer_name', o.customer_name, 'customer_email', o.customer_email, 'customer_phone', o.customer_phone,
    'governorate', o.governorate, 'city', o.city, 'street', o.street, 'building', o.building, 'notes', o.notes,
    'subtotal', o.subtotal, 'discount', o.discount, 'shipping_fee', o.shipping_fee, 'total', o.total,
    'coupon_code', o.coupon_code, 'created_at', o.created_at,
    'items', coalesce((select jsonb_agg(jsonb_build_object('product_name', i.product_name, 'product_slug', i.product_slug, 'size_label', i.size_label, 'unit_price', i.unit_price, 'quantity', i.quantity, 'image_url', i.image_url)) from public.order_items i where i.order_id = o.id), '[]'::jsonb)
  ) into v_result from public.orders o where o.id = v_order.id;
  return v_result;
end $$;

grant execute on function public.place_order(jsonb, jsonb, jsonb, text, text) to anon, authenticated;
grant execute on function public.track_order(text, text) to anon, authenticated;
