ALTER TABLE public.referrals ALTER COLUMN reward_points SET DEFAULT 500;
ALTER TABLE public.referrals ALTER COLUMN status SET DEFAULT 'pending';

DROP POLICY IF EXISTS "Users create referrals" ON public.referrals;
CREATE POLICY "Users create referrals"
ON public.referrals
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = referrer_user_id
  AND status = 'pending'
  AND reward_points = 500
  AND completed_at IS NULL
  AND referee_user_id IS NULL
);