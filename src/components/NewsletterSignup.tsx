import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Mail, Loader2 } from 'lucide-react';

const NewsletterSignup = ({ inline = false }: { inline?: boolean }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast.error('Enter a valid email');
    setLoading(true);
    const { error } = await supabase.from('subscribers').insert({ email });
    setLoading(false);
    if (error && !error.message.includes('duplicate')) return toast.error('Could not subscribe');
    toast.success('Subscribed! Watch your inbox for offers.');
    setEmail('');
  };

  return (
    <form onSubmit={submit} className={inline ? 'flex gap-2 max-w-sm' : 'flex flex-col sm:flex-row gap-2 max-w-md mx-auto'}>
      <div className="relative flex-1">
        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input type="email" placeholder="Your email address" value={email} onChange={e => setEmail(e.target.value)} required className="pl-9" />
      </div>
      <Button type="submit" disabled={loading} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Subscribe'}
      </Button>
    </form>
  );
};

export default NewsletterSignup;