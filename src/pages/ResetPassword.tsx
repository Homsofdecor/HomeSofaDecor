import { Helmet } from '@/lib/helmet-compat';
import { useState, useEffect } from 'react';
import { useNavigate } from '@/lib/router-compat';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Supabase parses the recovery hash automatically and emits PASSWORD_RECOVERY
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => { if (data.session) setReady(true); });
    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (password !== confirm) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Password updated');
    navigate('/account', { replace: true });
  };

  return (
    <>
      <Helmet><title>Reset Password | HOMSOFADECOR</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <div className="w-full max-w-md bg-card border border-border rounded-lg p-6 md:p-8">
          <h1 className="font-heading text-2xl font-bold text-primary mb-2">Set a new password</h1>
          {!ready ? (
            <p className="text-sm text-muted-foreground">Validating link…</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 mt-4">
              <div><Label>New password</Label><Input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} /></div>
              <div><Label>Confirm password</Label><Input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required minLength={6} /></div>
              <Button type="submit" disabled={loading} className="w-full h-11 bg-primary text-primary-foreground">
                {loading ? 'Updating…' : 'Update Password'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default ResetPassword;