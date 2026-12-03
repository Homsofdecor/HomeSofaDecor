import { ShieldCheck, Truck, RotateCcw, Lock } from 'lucide-react';

const badges = [
  { icon: Lock, label: '100% Secure Payment', sub: 'SSL encrypted via Razorpay' },
  { icon: Truck, label: 'Free Bengaluru Delivery', sub: 'Across 560xxx pincodes' },
  { icon: RotateCcw, label: '7-Day Easy Returns', sub: 'For manufacturing defects' },
  { icon: ShieldCheck, label: '2-Year Warranty', sub: 'On frame & structure' },
];

const TrustBadges = () => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 my-6">
    {badges.map(b => (
      <div key={b.label} className="flex items-start gap-2 p-3 border border-border rounded-lg bg-muted/30">
        <b.icon className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-foreground leading-tight">{b.label}</p>
          <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{b.sub}</p>
        </div>
      </div>
    ))}
  </div>
);

export default TrustBadges;
