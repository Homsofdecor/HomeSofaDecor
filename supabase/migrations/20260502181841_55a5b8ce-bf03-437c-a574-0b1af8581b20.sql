-- Audit log for admin actions
CREATE TABLE public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  user_email text,
  action text NOT NULL,
  entity_type text,
  entity_id text,
  details jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin reads audit log" ON public.admin_audit_log
  FOR SELECT TO authenticated USING (is_admin());

CREATE POLICY "Admin writes audit log" ON public.admin_audit_log
  FOR INSERT TO authenticated WITH CHECK (is_admin());

CREATE INDEX idx_audit_log_created_at ON public.admin_audit_log(created_at DESC);