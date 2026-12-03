import { Helmet } from '@/lib/helmet-compat';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useNavigate } from '@/lib/router-compat';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for recovery session from URL hash
    const hash = window.location.hash;
    if (hash && hash.includes('type=recovery')) {
      setReady(true);
    } else {
      // Also listen for auth state change with recovery event
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
        if (event === 'PASSWORD_RECOVERY') {
          setReady(true);
        }
      });
      // Check if already in a session
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) setReady(true);
      });
      return () => subscription.unsubscribe();
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (password !== confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Password updated successfully!');
      navigate('/admin/dashboard');
    }
  };

  return (
    <>
      <Helmet><title>Reset Password | HOMSOFADECOR</title></Helmet>
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <img src="/logo.png" alt="HOMSOFADECOR" className="h-16 w-auto object-contain mx-auto mb-4" />
            <h1 className="font-heading text-2xl font-bold text-primary">Reset Password</h1>
            <p className="text-sm text-muted-foreground mt-1">Enter your new password</p>
          </div>
          {!ready ? (
            <p className="text-center text-sm text-muted-foreground">Invalid or expired reset link. Please request a new one from the <a href="/admin/forgot-password" className="text-primary hover:underline">forgot password</a> page.</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input type="password" placeholder="New Password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
              <Input type="password" placeholder="Confirm Password" value={confirm} onChange={e => setConfirm(e.target.value)} required minLength={6} />
              <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={loading}>
                {loading ? 'Updating...' : 'Update Password'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default ResetPassword;
