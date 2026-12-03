/**
 * Lightweight analytics helper. Fires events to GA4 (window.gtag) and
 * Meta Pixel (window.fbq) when those scripts are loaded via the admin
 * Scripts panel. No-ops gracefully if not present.
 */
type AnyObj = Record<string, unknown>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export const track = {
  pageView(path: string) {
    window.gtag?.('event', 'page_view', { page_path: path });
    window.fbq?.('track', 'PageView');
  },
  viewItem(item: { id: string; name: string; price: number; category?: string }) {
    window.gtag?.('event', 'view_item', {
      currency: 'INR', value: item.price,
      items: [{ item_id: item.id, item_name: item.name, price: item.price, item_category: item.category }],
    });
    window.fbq?.('track', 'ViewContent', { content_ids: [item.id], content_name: item.name, content_type: 'product', value: item.price, currency: 'INR' });
  },
  addToCart(item: { id: string; name: string; price: number; quantity: number }) {
    window.gtag?.('event', 'add_to_cart', {
      currency: 'INR', value: item.price * item.quantity,
      items: [{ item_id: item.id, item_name: item.name, price: item.price, quantity: item.quantity }],
    });
    window.fbq?.('track', 'AddToCart', { content_ids: [item.id], content_name: item.name, value: item.price * item.quantity, currency: 'INR' });
  },
  beginCheckout(value: number, items: AnyObj[]) {
    window.gtag?.('event', 'begin_checkout', { currency: 'INR', value, items });
    window.fbq?.('track', 'InitiateCheckout', { value, currency: 'INR', num_items: items.length });
  },
  purchase(orderId: string, value: number, items: AnyObj[]) {
    window.gtag?.('event', 'purchase', { transaction_id: orderId, currency: 'INR', value, items });
    window.fbq?.('track', 'Purchase', { value, currency: 'INR', content_ids: items.map(i => i.item_id || i.id) });
  },
  search(term: string) {
    window.gtag?.('event', 'search', { search_term: term });
    window.fbq?.('track', 'Search', { search_string: term });
  },
  signUp() { window.gtag?.('event', 'sign_up'); window.fbq?.('track', 'CompleteRegistration'); },
  lead() { window.gtag?.('event', 'generate_lead'); window.fbq?.('track', 'Lead'); },
};