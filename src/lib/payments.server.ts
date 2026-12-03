import { supabaseAdmin } from "./commerce.server";
import { sendAdminEmail } from "./adminNotify.server";

async function hmacSha256(key: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function credentials() {
  const keyId = process.env["RAZORPAY_KEY_ID"];
  const keySecret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keyId || !keySecret) throw new Error("Razorpay credentials not configured");
  return { keyId, keySecret };
}

// Separate from the API key/secret above - this is the secret Razorpay signs
// webhook payloads with, generated when the webhook URL is registered in the
// Razorpay dashboard. Not configured yet; see CLIENT-INPUTS.md.
function webhookSecret(): string | null {
  return process.env["RAZORPAY_WEBHOOK_SECRET"] || null;
}

export type CreateOrderResult =
  | { razorpay_order_id: string; amount: number; currency: string; key_id: string }
  | { error: string };

export async function createRazorpayOrder(orderId: string): Promise<CreateOrderResult> {
  const { keyId, keySecret } = credentials();

  // Look up the order server-side; never trust a client-supplied amount.
  const { data: dbOrder } = await supabaseAdmin
    .from("orders")
    .select("id, total, payment_status, razorpay_order_id")
    .eq("id", orderId)
    .maybeSingle();
  if (!dbOrder) return { error: "Order not found" };
  if (dbOrder.payment_status === "paid") return { error: "Order already paid" };

  const amountPaise = Math.round(Number(dbOrder.total) * 100);
  const rpRes = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: orderId,
      notes: { order_id: orderId },
    }),
  });
  const rpData = (await rpRes.json()) as {
    id?: string;
    amount?: number;
    currency?: string;
    error?: { description?: string };
  };
  if (!rpRes.ok || !rpData.id) {
    console.error("Razorpay create order error", rpData);
    return { error: "Failed to initialize payment" };
  }

  await supabaseAdmin
    .from("orders")
    .update({ razorpay_order_id: rpData.id })
    .eq("id", orderId);

  return {
    razorpay_order_id: rpData.id,
    amount: rpData.amount ?? amountPaise,
    currency: rpData.currency ?? "INR",
    key_id: keyId,
  };
}

async function notifyPaidOrder(orderId: string, paymentId: string): Promise<void> {
  try {
    const { data: full } = await supabaseAdmin
      .from("orders")
      .select(
        "order_number, customer_name, customer_email, customer_phone, total, items, shipping_address, shipping_city, shipping_state, shipping_pincode",
      )
      .eq("id", orderId)
      .maybeSingle();
    if (!full) return;
    const items = ((full.items as Array<Record<string, unknown>>) || [])
      .map((i) => `• ${i["name"]} × ${i["quantity"]} - ₹${i["price"]}`)
      .join("\n");
    const message = [
      `Payment received for order ${full.order_number}`,
      `Payment ID: ${paymentId}`,
      ``,
      `Customer: ${full.customer_name}`,
      `Email: ${full.customer_email}`,
      `Phone: ${full.customer_phone}`,
      ``,
      `Ship to:`,
      `${full.shipping_address}`,
      `${full.shipping_city || ""} ${full.shipping_state || ""} ${full.shipping_pincode}`.trim(),
      ``,
      `Items:`,
      items,
      ``,
      `Total: ₹${full.total}`,
    ].join("\n");
    await sendAdminEmail({
      subject: `[HSD] Paid Order ${full.order_number} - ${full.customer_name} - ₹${full.total}`,
      name: full.customer_name,
      email: full.customer_email,
      phone: full.customer_phone,
      message,
    });
  } catch (e) {
    console.error("razorpay notify failed", e);
  }
}

/**
 * Applies the "payment received" side effects for an order exactly once -
 * stock decrement, coupon redemption, owner notification - regardless of
 * whether it's called from the browser's post-payment callback or the
 * Razorpay webhook (both call this; see CHANGELOG-CLIENT.md Batch 8 on why
 * relying on the browser callback alone is unsafe: it never fires at all if
 * the tab closes/network drops right after a successful charge). Checking
 * payment_status first, before doing anything, is what makes a duplicate
 * webhook delivery - or the webhook and the browser callback both landing
 * for the same payment - a safe no-op instead of double stock decrement or
 * a second notification email.
 */
async function markOrderPaidIfNeeded(
  orderId: string,
  paymentId: string,
): Promise<{ success: true } | { error: string }> {
  const { data: orderRow } = await supabaseAdmin
    .from("orders")
    .select("payment_status, payment_id")
    .eq("id", orderId)
    .maybeSingle();
  if (!orderRow) return { error: "Order not found" };

  if (orderRow.payment_status === "paid") {
    if (orderRow.payment_id && orderRow.payment_id !== paymentId) {
      // Two different Razorpay payment IDs both claim to have paid this
      // order - should never happen given the order/payment-id cross-check
      // upstream, but if it does, it needs a human, not a silent overwrite.
      console.error(
        `Order ${orderId} already marked paid with payment_id ${orderRow.payment_id}, ` +
          `but received a mark-paid call for a different payment_id ${paymentId}`,
      );
    }
    return { success: true };
  }

  const { error: updateError } = await supabaseAdmin
    .from("orders")
    .update({ payment_status: "paid", payment_id: paymentId, status: "confirmed" })
    .eq("id", orderId);
  if (updateError) {
    console.error("Order update error", updateError);
    return { error: "Failed to update order" };
  }

  const { data: order } = await supabaseAdmin
    .from("orders")
    .select("items, coupon_code, discount_amount, user_id")
    .eq("id", orderId)
    .maybeSingle();

  if (order?.items) {
    const items = (order.items as Array<Record<string, unknown>>).map((i) => ({
      product_id: i["product_id"],
      quantity: i["quantity"],
    }));
    const { data: stockRes, error: stockErr } = await supabaseAdmin.rpc(
      "decrement_product_stock",
      { _items: items as never },
    );
    if (stockErr) console.error("stock decrement error", stockErr);
    else if (!(stockRes as { success?: boolean } | null)?.success) {
      console.error("stock decrement failed", stockRes);
    }
  }

  if (order?.coupon_code) {
    const { data: coupon } = await supabaseAdmin
      .from("coupons")
      .select("id, used_count")
      .ilike("code", order.coupon_code)
      .maybeSingle();
    if (coupon) {
      await supabaseAdmin.from("coupon_redemptions").insert({
        coupon_id: coupon.id,
        user_id: order.user_id,
        order_id: orderId,
        discount_amount: Number(order.discount_amount || 0),
      });
      await supabaseAdmin
        .from("coupons")
        .update({ used_count: (coupon.used_count || 0) + 1 })
        .eq("id", coupon.id);
    }
  }

  await notifyPaidOrder(orderId, paymentId);
  return { success: true };
}

export async function verifyRazorpayPayment(input: {
  order_id: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<{ success: true; payment_id: string } | { error: string }> {
  const { keySecret } = credentials();

  // Cross-check the razorpay order we created for this order.
  const { data: orderRow } = await supabaseAdmin
    .from("orders")
    .select("razorpay_order_id")
    .eq("id", input.order_id)
    .maybeSingle();
  if (!orderRow || orderRow.razorpay_order_id !== input.razorpay_order_id) {
    return { error: "Order/payment mismatch" };
  }

  const expected = await hmacSha256(
    keySecret,
    `${input.razorpay_order_id}|${input.razorpay_payment_id}`,
  );
  if (expected !== input.razorpay_signature) {
    await supabaseAdmin
      .from("orders")
      .update({ payment_status: "failed" })
      .eq("id", input.order_id);
    return { error: "Payment verification failed" };
  }

  const result = await markOrderPaidIfNeeded(input.order_id, input.razorpay_payment_id);
  if ("error" in result) return result;
  return { success: true, payment_id: input.razorpay_payment_id };
}

/**
 * Server-to-server confirmation, independent of the customer's browser.
 * Registered in the Razorpay dashboard, not yet configured - see
 * CLIENT-INPUTS.md. Verifies the payload against RAZORPAY_WEBHOOK_SECRET
 * (distinct from the API key/secret) before trusting anything in it.
 */
export async function handleRazorpayWebhook(
  rawBody: string,
  signatureHeader: string | null,
): Promise<{ status: number; body: string }> {
  const secret = webhookSecret();
  if (!secret) {
    console.error("RAZORPAY_WEBHOOK_SECRET not configured - rejecting webhook delivery");
    return { status: 500, body: "webhook not configured" };
  }
  if (!signatureHeader) return { status: 400, body: "missing signature" };

  const expected = await hmacSha256(secret, rawBody);
  if (expected !== signatureHeader) {
    console.error("Razorpay webhook signature mismatch - possible spoofed request");
    return { status: 400, body: "invalid signature" };
  }

  let payload: any;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return { status: 400, body: "invalid JSON" };
  }

  const event = payload?.event;
  if (event !== "payment.captured") {
    // Acknowledge everything else (order.paid, payment.failed, refunds, ...)
    // without acting on it yet - only payment.captured is wired to the
    // order-paid flow so far.
    return { status: 200, body: "ignored" };
  }

  const payment = payload?.payload?.payment?.entity;
  const razorpayOrderId: string | undefined = payment?.order_id;
  const paymentId: string | undefined = payment?.id;
  if (!razorpayOrderId || !paymentId) {
    return { status: 400, body: "missing order_id/payment_id" };
  }

  const { data: orderRow } = await supabaseAdmin
    .from("orders")
    .select("id")
    .eq("razorpay_order_id", razorpayOrderId)
    .maybeSingle();
  if (!orderRow) {
    // Not something a retry would fix - acknowledge so Razorpay stops
    // redelivering, but log it since it means an order/payment we don't
    // recognize was charged.
    console.error("Razorpay webhook: no order found for razorpay_order_id", razorpayOrderId);
    return { status: 200, body: "no matching order" };
  }

  const result = await markOrderPaidIfNeeded(orderRow.id, paymentId);
  if ("error" in result) {
    console.error("Razorpay webhook: mark-paid failed", result.error);
    return { status: 500, body: "processing failed" };
  }
  return { status: 200, body: "ok" };
}
