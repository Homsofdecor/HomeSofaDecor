export interface GalleryItem {
  id: string;
  url: string;
  alt_text: string | null;
  folder: string | null;
}

async function callAction<T>(action: string, input?: unknown): Promise<T> {
  const response = await fetch(`/api/actions/${action}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input ?? {}),
  });
  const body = (await response.json()) as T | { error?: string };
  if (!response.ok) throw new Error(typeof body === "object" && body && "error" in body ? body.error : "Request failed");
  return body as T;
}

export const notifyAdminFn = (input: Record<string, unknown>) => callAction<boolean>("notify-admin", input);
export const placeOrderFn = (input: Record<string, unknown>) => callAction<any>("place-order", input);
export const lookupOrderFn = (input: Record<string, string>) => callAction<{ order?: unknown; error?: string }>("lookup-order", input);
export const saveAbandonedCartFn = (input: Record<string, unknown>) => callAction<{ success?: boolean; error?: string }>("save-abandoned-cart", input);
export const validateCouponFn = (input: Record<string, unknown>) => callAction<any>("validate-coupon", input);
export const createRazorpayOrderFn = (input: Record<string, string>) => callAction<any>("create-razorpay-order", input);
export const verifyRazorpayPaymentFn = (input: Record<string, string>) => callAction<any>("verify-razorpay-payment", input);
export const getGalleryMediaFn = (_input?: unknown) => callAction<GalleryItem[]>("gallery");
export const getSearchConsoleReportFn = (input: { days: number }) => callAction<unknown>("search-console", input);
export const logClientIssueFn = (input: Record<string, unknown>) => callAction<{ ok: boolean }>("log-client-issue", input);
