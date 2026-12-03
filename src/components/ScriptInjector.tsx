import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useEffect } from 'react';

const ScriptInjector = () => {
  const { data: scripts } = useQuery({
    queryKey: ['public-scripts'],
    queryFn: async () => {
      const { data } = await supabase.from('custom_scripts').select('*').eq('is_active', true);
      return data || [];
    },
    staleTime: 10 * 60 * 1000,
  });

  useEffect(() => {
    if (!scripts?.length) return;
    const wrappers: HTMLElement[] = [];

    const inject = (code: string, target: HTMLElement, position: 'afterbegin' | 'beforeend') => {
      const wrapper = document.createElement('div');
      wrapper.setAttribute('data-custom-script', 'true');
      wrapper.style.display = 'none';
      wrapper.innerHTML = code;
      // Re-create script tags so they execute
      wrapper.querySelectorAll('script').forEach(old => {
        const s = document.createElement('script');
        Array.from(old.attributes).forEach(a => s.setAttribute(a.name, a.value));
        if (old.textContent) s.textContent = old.textContent;
        old.replaceWith(s);
      });
      target.insertAdjacentElement(position, wrapper);
      wrappers.push(wrapper);
    };

    scripts.forEach(s => {
      if (!s.script_code) return;
      if (s.placement === 'head') inject(s.script_code, document.head, 'beforeend');
      else if (s.placement === 'body_start') inject(s.script_code, document.body, 'afterbegin');
      else inject(s.script_code, document.body, 'beforeend');
    });

    return () => { wrappers.forEach(w => w.remove()); };
  }, [scripts]);

  return null;
};

export default ScriptInjector;
