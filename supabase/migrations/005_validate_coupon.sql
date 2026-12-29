
create or replace function public.validate_coupon(p_code text, p_subtotal numeric)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare c public.coupons%rowtype; v_discount numeric := 0; v_code text := nullif(upper(trim(coalesce(p_code,''))), '');
begin
  if v_code is null then return jsonb_build_object('valid', false, 'discount', 0, 'message', 'اكتب كود الخصم.'); end if;
  select * into c from public.coupons where code = v_code;
  if not found then return jsonb_build_object('valid', false, 'discount', 0, 'message', 'كود الخصم غير صحيح.'); end if;
  if not c.is_active then return jsonb_build_object('valid', false, 'discount', 0, 'message', 'كود الخصم غير مفعّل حاليًا.'); end if;
  if c.starts_at > now() or (c.expires_at is not null and c.expires_at < now()) then
    return jsonb_build_object('valid', false, 'discount', 0, 'message', 'كود الخصم منتهي الصلاحية.');
  end if;
  if c.max_uses is not null and c.used_count >= c.max_uses then
    return jsonb_build_object('valid', false, 'discount', 0, 'message', 'تم الوصول للحد الأقصى لاستخدام الكود.');
  end if;
  if p_subtotal < c.min_order then
    return jsonb_build_object('valid', false, 'discount', 0, 'message', 'الكود متاح للطلبات من ' || c.min_order::text || ' ج.م.');
  end if;
  if c.discount_type = 'percent' then v_discount := round(p_subtotal * least(c.discount_value, 100) / 100, 2);
  else v_discount := least(p_subtotal, c.discount_value); end if;
  return jsonb_build_object('valid', true, 'discount', v_discount, 'code', c.code, 'message', 'تم تطبيق الكود.');
end $$;
grant execute on function public.validate_coupon(text, numeric) to anon, authenticated;
