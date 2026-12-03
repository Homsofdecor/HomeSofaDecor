
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.get_loyalty_balance(uuid) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.decrement_product_stock(jsonb) FROM authenticated;
