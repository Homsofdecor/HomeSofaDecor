import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Truck, MapPin, Check, X } from 'lucide-react';

const PincodeChecker = () => {
  const [pin, setPin] = useState('');
  const [result, setResult] = useState<{ ok: boolean; days: string; cost: string; place?: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const check = async () => {
    if (!/^\d{6}$/.test(pin)) { setResult({ ok: false, days: '', cost: '', place: 'Enter a valid 6-digit pincode' }); return; }
    setLoading(true);
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
      const json = await res.json();
      const office = json?.[0]?.PostOffice?.[0];
      const isBlr = pin.startsWith('560');
      setResult({
        ok: !!office,
        days: isBlr ? '3-5 working days' : '7-14 working days',
        cost: isBlr ? 'Free' : '₹500',
        place: office ? `${office.District}, ${office.State}` : 'Pincode not serviceable',
      });
    } catch {
      setResult({ ok: pin.startsWith('560'), days: pin.startsWith('560') ? '3-5 working days' : '7-14 working days', cost: pin.startsWith('560') ? 'Free' : '₹500' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-border rounded-lg p-4 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <MapPin className="h-4 w-4 text-secondary" />
        <span className="text-sm font-medium text-foreground">Check Delivery & Shipping</span>
      </div>
      <div className="flex gap-2">
        <Input value={pin} maxLength={6} onChange={e => setPin(e.target.value.replace(/\D/g, ''))} placeholder="Enter 6-digit pincode" className="h-9" />
        <Button onClick={check} disabled={loading} variant="outline" size="sm" className="h-9">{loading ? '...' : 'Check'}</Button>
      </div>
      {result && (
        <div className="mt-3 text-sm">
          {result.ok ? (
            <div className="space-y-1">
              {result.place && <p className="flex items-center gap-1 text-foreground"><Check className="h-3 w-3 text-green-600" />{result.place}</p>}
              <p className="flex items-center gap-1 text-muted-foreground"><Truck className="h-3 w-3" />Delivery in {result.days} · Shipping: <span className="font-semibold text-foreground">{result.cost}</span></p>
            </div>
          ) : (
            <p className="flex items-center gap-1 text-destructive"><X className="h-3 w-3" />{result.place || 'Not serviceable'}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default PincodeChecker;
