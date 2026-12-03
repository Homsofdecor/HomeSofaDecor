-- Restore EXECUTE on role-check functions; required because RLS policies invoke them.
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_loyalty_balance(uuid) TO authenticated;