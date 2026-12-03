const COURIER_URLS: Record<string, (n: string) => string> = {
  shiprocket: (n) => `https://shiprocket.co/tracking/${encodeURIComponent(n)}`,
  delhivery: (n) => `https://www.delhivery.com/track/package/${encodeURIComponent(n)}`,
  bluedart: (n) => `https://www.bluedart.com/tracking?trackFor=0&trackNo=${encodeURIComponent(n)}`,
  dtdc: (n) => `https://www.dtdc.in/tracking.asp?action=track&strCnno=${encodeURIComponent(n)}`,
  ekart: (n) => `https://ekartlogistics.com/shipmenttrack/${encodeURIComponent(n)}`,
  fedex: (n) => `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(n)}`,
  indiapost: (n) => `https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx?CNo=${encodeURIComponent(n)}`,
};

export const COURIER_OPTIONS = Object.keys(COURIER_URLS);

export const getCourierTrackingUrl = (courier: string | null, trackingNumber: string | null): string | null => {
  if (!courier || !trackingNumber) return null;
  const fn = COURIER_URLS[courier.toLowerCase().replace(/\s+/g, '')];
  return fn ? fn(trackingNumber) : null;
};