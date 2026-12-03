import { Link } from '@/lib/router-compat';
import { ChevronRight } from 'lucide-react';

export interface Crumb {
  name: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: Crumb[];
  className?: string;
}

/**
 * Compact visible breadcrumb row: Home > Category > Product.
 * Pair with <BreadcrumbSchema items=... /> for matching JSON-LD.
 */
const Breadcrumbs = ({ items, className = '' }: BreadcrumbsProps) => (
  <nav aria-label="Breadcrumb" className={`flex items-center gap-1 text-sm text-muted-foreground flex-wrap ${className}`}>
    {items.map((c, i) => {
      const isLast = i === items.length - 1;
      return (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="h-3 w-3" aria-hidden="true" />}
          {isLast || !c.href ? (
            <span className="text-foreground font-medium line-clamp-1">{c.name}</span>
          ) : (
            <Link to={c.href} className="hover:text-foreground">{c.name}</Link>
          )}
        </span>
      );
    })}
  </nav>
);

export default Breadcrumbs;