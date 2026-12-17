import { useState, useEffect, useRef } from 'react';
import { useNavigate } from '@/lib/router-compat';
import { Search, X, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Link } from '@/lib/router-compat';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

interface Result {
  id: string;
  name: string;
  slug: string;
  price: number;
  sale_price: number | null;
  thumbnail: string | null;
}

const SearchBar = ({ onClose }: { onClose?: () => void }) => {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    if (!q.trim() || q.trim().length < 2) { setResults([]); return; }
    const id = setTimeout(async () => {
      setLoading(true);
      const { data } = await supabase
        .from('products')
        .select('id, name, slug, price, sale_price, thumbnail')
        .eq('is_active', true)
        .ilike('name', `%${q.trim()}%`)
        .limit(8);
      setResults((data || []) as Result[]);
      setLoading(false);
    }, 250);
    return () => clearTimeout(id);
  }, [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
    onClose?.();
  };

  return (
    <div className="w-full">
      <form onSubmit={submit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Search sofas, collections, materials..." className="pl-9 pr-9 h-11" />
          {q && (
            <button type="button" onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="h-4 w-4 text-muted-foreground" /></button>
          )}
        </div>
        <Button type="submit" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">Search</Button>
      </form>

      {q.trim().length >= 2 && (
        <div className="mt-3 max-h-96 overflow-y-auto border border-border rounded-lg bg-card divide-y divide-border">
          {loading && <div className="p-4 flex justify-center"><Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /></div>}
          {!loading && results.length === 0 && <p className="p-4 text-sm text-muted-foreground text-center">No products found.</p>}
          {results.map(r => (
            <Link key={r.id} to={`/products/${r.slug}`} onClick={onClose} className="flex gap-3 p-3 hover:bg-muted transition-colors">
              <OptimizedImage src={r.thumbnail || PLACEHOLDER_IMAGES.productDefault} fallback={PLACEHOLDER_IMAGES.productDefault} alt="" className="w-14 h-14 object-cover rounded" loading="lazy" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{r.name}</p>
                <p className="text-sm text-secondary font-semibold">₹{Number(r.sale_price || r.price).toLocaleString('en-IN')}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
