import { Helmet } from '@/lib/helmet-compat';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const AdminLogin = () => {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) { toast.error('Invalid credentials'); return; }
    navigate('/admin/dashboard');
  };

  return (
    <>
      <Helmet><title>Admin Login | HOMSOFADECOR</title></Helmet>
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <img src="/logo.png" alt="HOMSOFADECOR" className="h-16 w-auto object-contain mx-auto mb-2" />
            <h1 className="font-heading text-2xl font-bold text-primary">HOMSOFADECOR</h1>
            <p className="text-sm text-muted-foreground mt-1">Admin Panel</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
            <Input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
            <Button type="submit" className="w-full bg-primary text-primary-foreground" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
            <div className="text-center">
              <Link to="/admin/forgot-password" className="text-sm text-muted-foreground hover:text-primary">Forgot Password?</Link>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default AdminLogin;
