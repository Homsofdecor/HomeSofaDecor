import { useSearchParams } from '@/lib/router-compat';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, X, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';

const MATERIALS = ['Leather', 'Fabric', 'Velvet', 'Leatherette', 'Wood'];
const SEATING = ['2 Seater', '3 Seater', '4 Seater', '5+ Seater', 'L-Shape'];

interface ProductFiltersProps {
  hideCategoryFilter?: boolean;
}

const ProductFilters = ({ hideCategoryFilter = false }: ProductFiltersProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ['filter-categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('id, name').eq('is_active', true).order('display_order');
      return data || [];
    },
    enabled: !hideCategoryFilter,
  });

  const selectedCategories = searchParams.getAll('category');
  const selectedMaterials = searchParams.getAll('material');
  const selectedSeating = searchParams.getAll('seating');
  const priceMin = searchParams.get('price_min') || '';
  const priceMax = searchParams.get('price_max') || '';

  const toggleParam = (key: string, value: string) => {
    const current = searchParams.getAll(key);
    const next = new URLSearchParams(searchParams);
    next.delete(key);
    if (current.includes(value)) {
      current.filter(v => v !== value).forEach(v => next.append(key, v));
    } else {
      [...current, value].forEach(v => next.append(key, v));
    }
    next.delete('page');
    setSearchParams(next);
  };

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const clearAll = () => {
    const next = new URLSearchParams();
    const sort = searchParams.get('sort');
    if (sort) next.set('sort', sort);
    setSearchParams(next);
  };

  const hasFilters = selectedCategories.length > 0 || selectedMaterials.length > 0 || selectedSeating.length > 0 || priceMin || priceMax;
  const activeCount = selectedCategories.length + selectedMaterials.length + selectedSeating.length + (priceMin ? 1 : 0) + (priceMax ? 1 : 0);

  const filterContent = (
    <div className="space-y-6">
      {!hideCategoryFilter && categories && categories.length > 0 && (
        <FilterSection title="Category">
          {categories.map(c => (
            <label key={c.id} className="flex items-center gap-2.5 cursor-pointer group">
              <Checkbox checked={selectedCategories.includes(c.id)} onCheckedChange={() => toggleParam('category', c.id)} />
              <span className="text-sm text-foreground/85 group-hover:text-primary transition-colors">{c.name}</span>
            </label>
          ))}
        </FilterSection>
      )}

      <FilterSection title="Price Range">
        <div className="flex items-center gap-2">
          <Input type="number" placeholder="Min" value={priceMin} onChange={e => setParam('price_min', e.target.value)} className="h-9 rounded-lg" aria-label="Minimum price" />
          <span className="text-muted-foreground text-xs">-</span>
          <Input type="number" placeholder="Max" value={priceMax} onChange={e => setParam('price_max', e.target.value)} className="h-9 rounded-lg" aria-label="Maximum price" />
        </div>
      </FilterSection>

      <FilterSection title="Material">
        {MATERIALS.map(m => (
          <label key={m} className="flex items-center gap-2.5 cursor-pointer group">
            <Checkbox checked={selectedMaterials.includes(m)} onCheckedChange={() => toggleParam('material', m)} />
            <span className="text-sm text-foreground/85 group-hover:text-primary transition-colors">{m}</span>
          </label>
        ))}
      </FilterSection>

      <FilterSection title="Seating Capacity">
        {SEATING.map(s => (
          <label key={s} className="flex items-center gap-2.5 cursor-pointer group">
            <Checkbox checked={selectedSeating.includes(s)} onCheckedChange={() => toggleParam('seating', s)} />
            <span className="text-sm text-foreground/85 group-hover:text-primary transition-colors">{s}</span>
          </label>
        ))}
      </FilterSection>

      {hasFilters && (
        <Button variant="outline" size="sm" onClick={clearAll} className="w-full rounded-full">
          <X className="h-4 w-4 mr-1" /> Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden">
        <Collapsible open={mobileOpen} onOpenChange={setMobileOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full justify-between rounded-full h-10 bg-card">
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4" />
                Filters {activeCount > 0 && `(${activeCount})`}
              </span>
              <ChevronDown className={`h-4 w-4 transition-transform ${mobileOpen ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="mt-3 rounded-2xl border border-border/70 bg-card p-5 shadow-sm">{filterContent}</div>
          </CollapsibleContent>
        </Collapsible>
      </div>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-24 rounded-2xl border border-border/70 bg-card p-5 shadow-[0_18px_45px_-32px_rgba(24,46,36,0.45)]">
          {filterContent}
        </div>
      </aside>
    </>
  );
};

const FilterSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <Label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground mb-3 block">{title}</Label>
    <div className="space-y-2.5">{children}</div>
  </div>
);

export default ProductFilters;
