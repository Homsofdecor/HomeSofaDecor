import { Helmet } from '@/lib/helmet-compat';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, Link, useSearchParams } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { z } from 'zod';

const signupSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(100),
  email: z.string().trim().email('Invalid email').max(255),
  phone: z.string().trim().min(10, 'Enter a valid phone').max(15),
  password: z.string().min(6, 'Password must be at least 6 characters').max(72),
});

const Auth = () => {
  const { user, signIn, signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '/account';
  const initialTab = params.get('tab') === 'signup' ? 'signup' : 'signin';

  const [tab, setTab] = useState<string>(initialTab);
  const [loading, setLoading] = useState(false);

  // Sign in fields
  const [siEmail, setSiEmail] = useState('');
  const [siPassword, setSiPassword] = useState('');

  // Sign up fields
  const [suName, setSuName] = useState('');
  const [suEmail, setSuEmail] = useState('');
  const [suPhone, setSuPhone] = useState('');
  const [suPassword, setSuPassword] = useState('');

  useEffect(() => {
    if (user) navigate(redirect, { replace: true });
  }, [user, navigate, redirect]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(siEmail, siPassword);
    setLoading(false);
    if (error) { toast.error(error.message || 'Invalid credentials'); return; }
    toast.success('Signed in');
    navigate(redirect, { replace: true });
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = signupSchema.safeParse({
      fullName: suName, email: suEmail, phone: suPhone, password: suPassword,
    });
    if (!parsed.success) {
      toast.error(parsed.error.errors[0].message);
      return;
    }
    setLoading(true);
    const { error } = await signUp(parsed.data.email, parsed.data.password, parsed.data.fullName, parsed.data.phone);
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Account created - check your inbox to confirm your email');
    setTab('signin');
  };

  const handleGoogle = async () => {
    setLoading(true);
    const { error } = await signInWithGoogle();
    setLoading(false);
    if (error) toast.error(error.message || 'Google sign-in failed');
  };

  const handleForgot = async () => {
    if (!siEmail) { toast.error('Enter your email first'); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(siEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast.error(error.message);
    else toast.success('Password reset link sent - check your email');
  };

  return (
    <>
      <Helmet><title>Sign In or Sign Up | HOMSOFADECOR</title>
        <meta name="description" content="Sign in to your HOMSOFADECOR account to track orders, save your wishlist, and check out faster." />
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <div className="container mx-auto px-4 py-12 flex justify-center">
        <div className="w-full max-w-md bg-card border border-border rounded-lg p-6 md:p-8 shadow-xs">
          <div className="text-center mb-6">
            <h1 className="font-heading text-2xl font-bold text-primary">Welcome to HOMSOFADECOR</h1>
            <p className="text-sm text-muted-foreground mt-1">Sign in or create an account to continue</p>
          </div>

          <Button variant="outline" onClick={handleGoogle} disabled={loading} className="w-full mb-4 h-11">
            <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Continue with Google
          </Button>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs"><span className="bg-card px-2 text-muted-foreground">Or with email</span></div>
          </div>

          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={handleSignIn} className="space-y-3 mt-4">
                <div><Label>Email</Label><Input type="email" value={siEmail} onChange={e => setSiEmail(e.target.value)} required /></div>
                <div><Label>Password</Label><Input type="password" value={siPassword} onChange={e => setSiPassword(e.target.value)} required /></div>
                <Button type="submit" disabled={loading} className="w-full h-11 bg-primary text-primary-foreground">
                  {loading ? 'Signing in…' : 'Sign In'}
                </Button>
                <button type="button" onClick={handleForgot} className="text-xs text-muted-foreground hover:text-primary block mx-auto">
                  Forgot password?
                </button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-3 mt-4">
                <div><Label>Full Name</Label><Input value={suName} onChange={e => setSuName(e.target.value)} required /></div>
                <div><Label>Email</Label><Input type="email" value={suEmail} onChange={e => setSuEmail(e.target.value)} required /></div>
                <div><Label>Phone</Label><Input type="tel" value={suPhone} onChange={e => setSuPhone(e.target.value)} required /></div>
                <div><Label>Password</Label><Input type="password" value={suPassword} onChange={e => setSuPassword(e.target.value)} required minLength={6} /></div>
                <Button type="submit" disabled={loading} className="w-full h-11 bg-primary text-primary-foreground">
                  {loading ? 'Creating account…' : 'Create Account'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <p className="text-xs text-center text-muted-foreground mt-6">
            By continuing you agree to our <Link to="/terms" className="underline">Terms</Link> and <Link to="/privacy-policy" className="underline">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </>
  );
};

export default Auth;