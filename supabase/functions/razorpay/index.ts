import { createClient } from "https://esm.sh/@supabase/supabase-js@2.99.3";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RAZORPAY_KEY_ID = Deno.env.get("RAZORPAY_KEY_ID");
const RAZORPAY_KEY_SECRET = Deno.env.get("RAZORPAY_KEY_SECRET");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function hmacSha256(key: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, enc.encode(message));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      throw new Error("Razorpay credentials not configured");
    }

    const url = new URL(req.url);
    const action = url.pathname.split("/").pop();

    if (action === "create-order" && req.method === "POST") {
      const { order_id } = await req.json();

      if (!order_id) {
        return new Response(JSON.stringify({ error: "order_id is required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Look up order server-side; never trust client-supplied amount
      const { data: dbOrder, error: lookupErr } = await supabase
        .from("orders")
        .select("id, total, payment_status, razorpay_order_id")
        .eq("id", order_id)
        .maybeSingle();
      if (lookupErr || !dbOrder) {
        return new Response(JSON.stringify({ error: "Order not found" }), {
          status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (dbOrder.payment_status === "paid") {
        return new Response(JSON.stringify({ error: "Order already paid" }), {
          status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const amountPaise = Math.round(Number(dbOrder.total) * 100);
      const authHeader = btoa(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`);

      const rpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Basic ${authHeader}`,
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt: order_id,
          notes: { order_id },
        }),
      });

      const rpData = await rpRes.json();

      if (!rpRes.ok) {
        console.error("Razorpay create order error:", rpData);
        throw new Error(`Razorpay error: ${rpData.error?.description || "Failed to create order"}`);
      }

      // Persist the razorpay_order_id on the order so verify-payment can cross-check
      await supabase
        .from("orders")
        .update({ razorpay_order_id: rpData.id })
        .eq("id", order_id);

      return new Response(JSON.stringify({
        razorpay_order_id: rpData.id,
        amount: rpData.amount,
        currency: rpData.currency,
        key_id: RAZORPAY_KEY_ID,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "verify-payment" && req.method === "POST") {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = await req.json();

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !order_id) {
        return new Response(JSON.stringify({ error: "Missing payment verification fields" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Cross-check that the razorpay_order_id matches the one we created for this order
      const { data: orderRow } = await supabase
        .from("orders")
        .select("razorpay_order_id")
        .eq("id", order_id)
        .maybeSingle();
      if (!orderRow || orderRow.razorpay_order_id !== razorpay_order_id) {
        return new Response(JSON.stringify({ error: "Order/payment mismatch" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Verify signature
      const body = `${razorpay_order_id}|${razorpay_payment_id}`;
      const expectedSignature = await hmacSha256(RAZORPAY_KEY_SECRET, body);

      if (expectedSignature !== razorpay_signature) {
        // Update order as failed
        await supabase.from("orders").update({
          payment_status: "failed",
        }).eq("id", order_id);

        return new Response(JSON.stringify({ error: "Payment verification failed" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Update order with payment info
      const { error: updateError } = await supabase.from("orders").update({
        payment_status: "paid",
        payment_id: razorpay_payment_id,
        status: "confirmed",
      }).eq("id", order_id);

      if (updateError) {
        console.error("Order update error:", updateError);
        throw new Error("Failed to update order");
      }

      // Fetch order to deduct stock & record coupon redemption
      const { data: order } = await supabase
        .from("orders")
        .select("items, coupon_code, discount_amount, user_id")
        .eq("id", order_id)
        .single();

      if (order?.items) {
        const items = (order.items as any[]).map((i) => ({ product_id: i.product_id, quantity: i.quantity }));
        const { data: stockRes, error: stockErr } = await supabase.rpc("decrement_product_stock", { _items: items });
        if (stockErr) console.error("stock decrement error", stockErr);
        else if (!(stockRes as any)?.success) console.error("stock decrement failed", stockRes);
      }

      if (order?.coupon_code) {
        const { data: coupon } = await supabase
          .from("coupons")
          .select("id, used_count")
          .ilike("code", order.coupon_code)
          .maybeSingle();
        if (coupon) {
          await supabase.from("coupon_redemptions").insert({
            coupon_id: coupon.id,
            user_id: order.user_id,
            order_id,
            discount_amount: Number(order.discount_amount || 0),
          });
          await supabase.from("coupons").update({ used_count: (coupon.used_count || 0) + 1 }).eq("id", coupon.id);
        }
      }

      // Notify admin about successful payment
      try {
        const { data: full } = await supabase
          .from("orders")
          .select("order_number, customer_name, customer_email, customer_phone, total, items, shipping_address, shipping_city, shipping_state, shipping_pincode")
          .eq("id", order_id)
          .single();
        if (full) {
          const items = (full.items as any[] || [])
            .map((i: any) => `• ${i.name} × ${i.quantity} — ₹${i.price}`)
            .join("\n");
          const message = [
            `Payment received for order ${full.order_number}`,
            `Payment ID: ${razorpay_payment_id}`,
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
          await fetch("https://formspree.io/f/xbdeblvg", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              _subject: `[HSD] Paid Order ${full.order_number} — ${full.customer_name} — ₹${full.total}`,
              name: full.customer_name,
              email: full.customer_email,
              phone: full.customer_phone,
              message,
            }),
          });
        }
      } catch (notifyErr) {
        console.error("razorpay notify failed", notifyErr);
      }

      return new Response(JSON.stringify({ success: true, payment_id: razorpay_payment_id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Razorpay function error:", error);
    return new Response(JSON.stringify({ error: "Payment request failed. Please try again." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
