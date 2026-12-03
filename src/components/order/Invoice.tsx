import { format } from 'date-fns';
import { ADDRESS_FULL, EMAIL, PHONE_PRIMARY } from '@/config/business';

interface InvoiceProps {
  order: any;
}

// The business GSTIN, printed on customer invoices.
//
// This was hardcoded to "29ABCDE1234F1Z5" - the sample GSTIN used in Indian
// government documentation, i.e. a placeholder that was never replaced. Showing
// a fabricated tax registration number on a GST invoice is worse than showing
// none, so it now renders only when a real value is set here.
const GSTIN = '';

/** Print-ready GST invoice. Uses simple HTML so window.print() produces a clean PDF. */
const Invoice = ({ order }: InvoiceProps) => {
  const items = (order.items || []) as Array<{ name: string; quantity: number; price: number }>;
  const subtotal = Number(order.subtotal || items.reduce((s, i) => s + i.price * i.quantity, 0));
  const discount = Number(order.discount_amount || 0);
  const shipping = Number(order.shipping_cost || 0);
  const taxableValue = Math.max(0, subtotal - discount);
  // Reverse-calculate GST inclusive (assume 18% included in displayed prices)
  const gstRate = 0.18;
  const baseValue = taxableValue / (1 + gstRate);
  const cgst = (taxableValue - baseValue) / 2;
  const sgst = cgst;
  const total = Number(order.total);

  return (
    <div className="bg-white text-black p-8 max-w-3xl mx-auto print:p-0" id="invoice-printable">
      <style>{`@media print { body { background:white } .no-print { display:none } }`}</style>
      <div className="flex items-start justify-between border-b-2 border-black pb-4 mb-4">
        <div>
          <img src="/logo.png" alt="HOMSOFADECOR" className="h-14 w-auto mb-2" />
          <h1 className="font-bold text-xl">HOMSOFADECOR</h1>
          <p className="text-xs">{ADDRESS_FULL}</p>
          <p className="text-xs">{PHONE_PRIMARY} · {EMAIL}</p>
          {/* TODO: replace with the real GSTIN. 29ABCDE1234F1Z5 is the sample
              number from government documentation, not this business's. */}
          {GSTIN ? <p className="text-xs">GSTIN: {GSTIN}</p> : null}
        </div>
        <div className="text-right">
          <h2 className="font-bold text-2xl">TAX INVOICE</h2>
          <p className="text-sm mt-1"><strong>#</strong> {order.order_number}</p>
          <p className="text-xs">Date: {format(new Date(order.created_at), 'dd MMM yyyy')}</p>
          <p className="text-xs">Payment: {order.payment_method?.toUpperCase()} · {order.payment_status}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
        <div>
          <p className="font-semibold mb-1">Bill To:</p>
          <p>{order.customer_name}</p>
          <p className="text-xs">{order.customer_email}</p>
          <p className="text-xs">{order.customer_phone}</p>
        </div>
        <div>
          <p className="font-semibold mb-1">Ship To:</p>
          <p className="text-xs">{order.shipping_address}</p>
          <p className="text-xs">{order.shipping_city}, {order.shipping_state} {order.shipping_pincode}</p>
        </div>
      </div>

      <table className="w-full text-sm border-collapse mb-4">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2 text-left">#</th>
            <th className="border p-2 text-left">Item</th>
            <th className="border p-2 text-center">HSN</th>
            <th className="border p-2 text-center">Qty</th>
            <th className="border p-2 text-right">Rate</th>
            <th className="border p-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, i) => (
            <tr key={i}>
              <td className="border p-2">{i + 1}</td>
              <td className="border p-2">{it.name}</td>
              <td className="border p-2 text-center">9401</td>
              <td className="border p-2 text-center">{it.quantity}</td>
              <td className="border p-2 text-right">₹{it.price.toLocaleString('en-IN')}</td>
              <td className="border p-2 text-right">₹{(it.price * it.quantity).toLocaleString('en-IN')}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end">
        <table className="text-sm w-72">
          <tbody>
            <tr><td className="py-1">Subtotal</td><td className="text-right">₹{subtotal.toLocaleString('en-IN')}</td></tr>
            {discount > 0 && <tr><td className="py-1">Discount {order.coupon_code ? `(${order.coupon_code})` : ''}</td><td className="text-right">-₹{discount.toLocaleString('en-IN')}</td></tr>}
            <tr><td className="py-1">Taxable Value</td><td className="text-right">₹{baseValue.toFixed(2)}</td></tr>
            <tr><td className="py-1">CGST @ 9%</td><td className="text-right">₹{cgst.toFixed(2)}</td></tr>
            <tr><td className="py-1">SGST @ 9%</td><td className="text-right">₹{sgst.toFixed(2)}</td></tr>
            <tr><td className="py-1">Shipping</td><td className="text-right">₹{shipping.toLocaleString('en-IN')}</td></tr>
            <tr className="font-bold border-t border-black"><td className="py-2">Grand Total</td><td className="text-right">₹{total.toLocaleString('en-IN')}</td></tr>
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-600 mt-6 border-t pt-4">This is a computer-generated invoice and does not require a signature. For any queries, contact {EMAIL} or {PHONE_PRIMARY}.</p>
    </div>
  );
};

export default Invoice;
