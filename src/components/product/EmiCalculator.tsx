import { useMemo, useState } from 'react';
import { CreditCard, ChevronDown } from 'lucide-react';

const TENURES = [3, 6, 9, 12];
const APR = 14; // approx average - for indication

const EmiCalculator = ({ price }: { price: number }) => {
  const [open, setOpen] = useState(false);

  const emis = useMemo(() => {
    const r = APR / 12 / 100;
    return TENURES.map(n => {
      const emi = (price * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      return { n, emi: Math.round(emi) };
    });
  }, [price]);

  return (
    <div className="border border-border rounded-lg overflow-hidden mb-4">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between px-4 py-3 bg-muted/40 text-sm font-medium">
        <span className="flex items-center gap-2 text-foreground">
          <CreditCard className="h-4 w-4 text-secondary" />
          EMI starts at ₹{emis[emis.length - 1].emi.toLocaleString('en-IN')}/mo
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="p-4 text-sm">
          <p className="text-xs text-muted-foreground mb-3">Indicative EMIs at ~{APR}% APR. Actual rate set by your bank/card issuer.</p>
          <div className="grid grid-cols-2 gap-2">
            {emis.map(e => (
              <div key={e.n} className="border border-border rounded p-2 text-center">
                <div className="text-xs text-muted-foreground">{e.n} months</div>
                <div className="font-semibold text-foreground">₹{e.emi.toLocaleString('en-IN')}/mo</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmiCalculator;
