import { createClient } from "@supabase/supabase-js";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import { sendAdminEmail } from "./adminNotify.server";

export { supabaseAdmin };

/** Resolve the caller's user id from a bearer token, if one was sent. */
export async function getOptionalUserId(authHeader: string | undefined): Promise<string | null> {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["SUPABASE_ANON_KEY"];
  if (!url || !key) return null;
  try {
    const client = createClient<Database>(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
            headers.delete("Authorization");
          }
          headers.set("apikey", key);
          headers.set("Authorization", authHeader);
          return fetch(input, { ...init, headers });
        },
      },
    });
    const { data } = await client.auth.getUser(authHeader.slice(7));
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

export type CouponRow = Record<string, any>;

export async function loadActiveCoupon(code: string): Promise<CouponRow | null> {
  const { data } = await supabaseAdmin
    .from("coupons")
    .select("*")
    .ilike("code", code.trim().toUpperCase())
    .eq("is_active", true)
    .maybeSingle();
  return (data as CouponRow) ?? null;
}

export function computeCouponDiscount(coupon: CouponRow, subtotal: number): number {
  let discount =
    coupon.discount_type === "percentage"
      ? (subtotal * Number(coupon.discount_value)) / 100
      : Number(coupon.discount_value);
  if (coupon.discount_type === "percentage" && coupon.max_discount_amount) {
    discount = Math.min(discount, Number(coupon.max_discount_amount));
  }
  discount = Math.min(discount, subtotal);
  return Math.round(discount * 100) / 100;
}

/** Shared eligibility checks. Returns an error string when the coupon can't be used. */
export async function checkCouponEligibility(
  coupon: CouponRow,
  subtotal: number,
  userId: string | null,
  email: string | null,
): Promise<string | null> {
  const now = new Date();
  if (coupon.valid_from && new Date(coupon.valid_from) > now) return "Coupon not yet active";
  if (coupon.valid_until && new Date(coupon.valid_until) < now) return "Coupon expired";
  if (subtotal < Number(coupon.min_order_amount || 0)) {
    return `Minimum order ₹${coupon.min_order_amount} required`;
  }
  if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
    return "Coupon usage limit reached";
  }
  if (coupon.per_user_limit) {
    if (userId) {
      const { count } = await supabaseAdmin
        .from("coupon_redemptions")
        .select("id", { count: "exact", head: true })
        .eq("coupon_id", coupon.id)
        .eq("user_id", userId);
      if ((count || 0) >= coupon.per_user_limit) return "You have already used this coupon";
    } else {
      const emailNorm = (email || "").trim().toLowerCase();
      if (!emailNorm) return "Email required to apply this coupon";
      const { data: prior } = await supabaseAdmin
        .from("orders")
        .select("id")
        .eq("coupon_code", coupon.code)
        .ilike("customer_email", emailNorm);
      if ((prior?.length || 0) >= coupon.per_user_limit) return "You have already used this coupon";
    }
  }
  return null;
}

export async function notifyOrderPlaced(args: {
  orderNo: string;
  paymentMethod: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity?: string | null;
  shippingState?: string | null;
  shippingPincode: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  couponCode?: string | null;
  total: number;
}): Promise<void> {
  try {
    const itemsSummary = args.items
      .map((i) => `• ${i.name} × ${i.quantity} - ₹${i.price}`)
      .join("\n");
    const message = [
      `New order: ${args.orderNo}`,
      `Payment: ${args.paymentMethod.toUpperCase()} (${args.paymentMethod === "cod" ? "to be collected" : "awaiting verification"})`,
      ``,
      `Customer: ${args.customerName}`,
      `Email: ${args.customerEmail}`,
      `Phone: ${args.customerPhone}`,
      ``,
      `Ship to:`,
      `${args.shippingAddress}`,
      `${args.shippingCity || ""} ${args.shippingState || ""} ${args.shippingPincode}`.trim(),
      ``,
      `Items:`,
      itemsSummary,
      ``,
      `Subtotal: ₹${args.subtotal}`,
      `Shipping: ₹${args.shippingCost}`,
      `Discount: ₹${args.discountAmount}${args.couponCode ? ` (${args.couponCode})` : ""}`,
      `Total: ₹${args.total}`,
    ].join("\n");
    await sendAdminEmail({
      subject: `[HSD] New Order ${args.orderNo} - ${args.customerName} - ₹${args.total}`,
      name: args.customerName,
      email: args.customerEmail,
      phone: args.customerPhone,
      message,
      order_number: args.orderNo,
      total: args.total,
      payment_method: args.paymentMethod,
    });
  } catch (notifyErr) {
    console.error("order notify failed", notifyErr);
  }
}