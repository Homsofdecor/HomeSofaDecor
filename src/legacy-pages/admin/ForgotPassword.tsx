import { Helmet } from '@/lib/helmet-compat';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Link } from '@/lib/router-compat';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setSent(true);
      toast.success('Password reset link sent! Check your email.');
    }
  };

  return (
    <>
      <Helmet><title>Forgot Password | HOMSOFADECOR</title></Helmet>
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <img src="/logo.png" alt="HOMSOFADECOR" className="h-16 w-auto object-contain mx-auto mb-4" />
            <h1 className="font-heading text-2xl font-bold text-primary">Forgot Password</h1>
            <p className="text-sm text-muted-foreground mt-1">Enter your email to receive a reset link</p>
          </div>
          {sent ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-muted-foreground">A password reset link has been sent to <strong>{email}</strong>. Please check your inbox.</p>
              <Link to="/admin/login" className="text-sm text-primary hover:underline">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
              <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={loading}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </Button>
              <div className="text-center">
                <Link to="/admin/login" className="text-sm text-muted-foreground hover:text-primary">Back to Login</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default ForgotPassword;
