import { useEffect, useState, useCallback } from 'react';

const KEY = 'hsd-recently-viewed';
const MAX = 8;

export interface RecentlyViewedItem {
  id: string;
  slug: string;
  name: string;
  thumbnail?: string | null;
  price: number;
  sale_price?: number | null;
  stock_status?: string;
}

const read = (): RecentlyViewedItem[] => {
  try {
    if (typeof window === 'undefined') return [];
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
};

export const useRecentlyViewed = () => {
  const [items, setItems] = useState<RecentlyViewedItem[]>([]);

  // Hydrate after mount so SSR markup matches the first client render.
  useEffect(() => { setItems(read()); }, []);

  const add = useCallback((item: RecentlyViewedItem) => {
    setItems(prev => {
      const filtered = prev.filter(p => p.id !== item.id);
      const next = [item, ...filtered].slice(0, MAX);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch {}
    setItems([]);
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) setItems(read()); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return { items, add, clear };
};
