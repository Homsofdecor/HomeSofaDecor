import { CheckCircle2, Circle, Truck, PackageCheck, PackageOpen, Home } from 'lucide-react';

const STAGES = [
  { key: 'pending', label: 'Order Placed', Icon: Circle },
  { key: 'confirmed', label: 'Confirmed', Icon: CheckCircle2 },
  { key: 'packed', label: 'Packed', Icon: PackageOpen },
  { key: 'shipped', label: 'Shipped', Icon: PackageCheck },
  { key: 'out_for_delivery', label: 'Out for Delivery', Icon: Truck },
  { key: 'delivered', label: 'Delivered', Icon: Home },
] as const;

const ORDER = STAGES.map(s => s.key);

const OrderStatusTimeline = ({ status }: { status: string }) => {
  if (status === 'cancelled') {
    return (
      <div className="bg-destructive/10 text-destructive border border-destructive/20 rounded-lg p-4 text-sm">
        This order was cancelled.
      </div>
    );
  }
  const currentIdx = Math.max(0, ORDER.indexOf(status as any));
  return (
    <div className="bg-card border border-border rounded-lg p-4 md:p-6">
      <div className="flex items-start justify-between gap-2 overflow-x-auto">
        {STAGES.map((s, i) => {
          const done = i <= currentIdx;
          const Icon = s.Icon;
          return (
            <div key={s.key} className="flex flex-col items-center text-center min-w-[70px] flex-1 relative">
              {i > 0 && (
                <div className={`absolute top-3 right-1/2 w-full h-0.5 ${i <= currentIdx ? 'bg-primary' : 'bg-muted'}`} style={{ zIndex: 0 }} />
              )}
              <div className={`relative z-10 h-7 w-7 rounded-full flex items-center justify-center ${done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className={`text-[11px] mt-1.5 ${done ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>{s.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderStatusTimeline;