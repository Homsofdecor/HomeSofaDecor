import { createClient } from "https://esm.sh/@supabase/supabase-js@2.99.3";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPABASE_ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;
const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

interface CartItem {
  product_id: string;
  quantity: number;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    const {
      items,
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      shipping_city,
      shipping_state,
      shipping_pincode,
      notes,
      payment_method,
      coupon_code,
    } = body || {};

    if (!Array.isArray(items) || items.length === 0) return json({ error: "Cart is empty" }, 400);
    if (items.length > 50) return json({ error: "Too many items" }, 400);
    for (const ci of items as CartItem[]) {
      if (!ci || typeof ci.product_id !== "string" || !Number.isInteger(ci.quantity) || ci.quantity < 1 || ci.quantity > 100) {
        return json({ error: "Invalid item quantity" }, 400);
      }
    }
    if (!customer_name || !customer_email || !customer_phone || !shipping_address || !shipping_pincode)
      return json({ error: "Missing required customer fields" }, 400);
    if (!["cod", "online"].includes(payment_method)) return json({ error: "Invalid payment method" }, 400);

    // Identify user (optional)
    const authHeader = req.headers.get("Authorization");
    let user_id: string | null = null;
    if (authHeader?.startsWith("Bearer ")) {
      const userClient = createClient(SUPABASE_URL, SUPABASE_ANON, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: { user } } = await userClient.auth.getUser();
      user_id = user?.id ?? null;
    }

    // Re-price items from DB (server-side trust)
    const productIds = items.map((i: CartItem) => i.product_id);
    const { data: products, error: pErr } = await admin
      .from("products")
      .select("id, name, price, sale_price, thumbnail, stock_status, stock_quantity, is_active")
      .in("id", productIds);
    if (pErr) throw pErr;

    const productMap = new Map(products!.map((p) => [p.id, p]));
    let subtotal = 0;
    const orderItems = [] as any[];

    for (const ci of items as CartItem[]) {
      const p = productMap.get(ci.product_id);
      if (!p || !p.is_active) return json({ error: `Product unavailable: ${ci.product_id}` }, 400);
      if (p.stock_status === "out_of_stock") return json({ error: `Out of stock: ${p.name}` }, 400);
      const unit = Number(p.sale_price || p.price);
      subtotal += unit * ci.quantity;
      orderItems.push({
        product_id: p.id,
        name: p.name,
        quantity: ci.quantity,
        price: unit,
        thumbnail: p.thumbnail,
      });
    }

    const shipping_cost = String(shipping_pincode).startsWith("560") ? 0 : 500;

    // Coupon
    let discount_amount = 0;
    let appliedCoupon: any = null;
    if (coupon_code) {
      const { data: coupon } = await admin
        .from("coupons")
        .select("*")
        .ilike("code", String(coupon_code).trim().toUpperCase())
        .eq("is_active", true)
        .maybeSingle();
      if (coupon) {
        const now = new Date();
        const validFrom = !coupon.valid_from || new Date(coupon.valid_from) <= now;
        const validUntil = !coupon.valid_until || new Date(coupon.valid_until) >= now;
        const minOk = subtotal >= Number(coupon.min_order_amount || 0);
        const usageOk = !coupon.usage_limit || coupon.used_count < coupon.usage_limit;
        let perUserOk = true;
        if (coupon.per_user_limit) {
          if (user_id) {
            const { count } = await admin
              .from("coupon_redemptions")
              .select("id", { count: "exact", head: true })
              .eq("coupon_id", coupon.id)
              .eq("user_id", user_id);
            perUserOk = (count || 0) < coupon.per_user_limit;
          } else {
            // Guest: enforce per-user limit by customer_email via orders join
            const emailNorm = String(customer_email || "").trim().toLowerCase();
            if (emailNorm) {
              const { data: prior } = await admin
                .from("orders")
                .select("id")
                .eq("coupon_code", coupon.code)
                .ilike("customer_email", emailNorm);
              perUserOk = (prior?.length || 0) < coupon.per_user_limit;
            } else {
              perUserOk = false;
            }
          }
        }
        if (validFrom && validUntil && minOk && usageOk && perUserOk) {
          if (coupon.discount_type === "percentage") {
            discount_amount = (subtotal * Number(coupon.discount_value)) / 100;
            if (coupon.max_discount_amount) discount_amount = Math.min(discount_amount, Number(coupon.max_discount_amount));
          } else {
            discount_amount = Number(coupon.discount_value);
          }
          discount_amount = Math.min(discount_amount, subtotal);
          discount_amount = Math.round(discount_amount * 100) / 100;
          appliedCoupon = coupon;
        }
      }
    }

    const total = Math.max(0, subtotal - discount_amount + shipping_cost);
    const order_id = crypto.randomUUID();

    // For COD: deduct stock now. For online: stock is deducted after payment verification.
    if (payment_method === "cod") {
      const { data: stockRes, error: stockErr } = await admin.rpc("decrement_product_stock", {
        _items: orderItems.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      });
      if (stockErr) throw stockErr;
      if (!(stockRes as any)?.success) {
        return json({ error: "Some items are no longer in stock", details: stockRes }, 409);
      }
    }

    const { error: insertErr } = await admin.from("orders").insert({
      id: order_id,
      user_id,
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      shipping_city,
      shipping_state,
      shipping_pincode,
      notes,
      items: orderItems,
      subtotal,
      shipping_cost,
      discount_amount,
      coupon_code: appliedCoupon?.code || null,
      total,
      payment_method,
      payment_status: "pending",
      status: "pending",
    });
    if (insertErr) throw insertErr;

    if (appliedCoupon && payment_method === "cod") {
      await admin.from("coupon_redemptions").insert({
        coupon_id: appliedCoupon.id,
        user_id,
        order_id,
        discount_amount,
      });
      await admin.from("coupons").update({ used_count: (appliedCoupon.used_count || 0) + 1 }).eq("id", appliedCoupon.id);
    }

    // Mark abandoned carts as recovered
    await admin.from("abandoned_carts").update({ recovered: true }).eq("email", customer_email).eq("recovered", false);

    // Fire-and-forget admin notification via Formspree (recipient set in the
    // Formspree dashboard for form xbdeblvg, not in this code)
    try {
      const { data: ord } = await admin.from("orders").select("order_number").eq("id", order_id).maybeSingle();
      const orderNo = ord?.order_number || order_id;
      const itemsSummary = orderItems
        .map((i: any) => `• ${i.name} × ${i.quantity} — ₹${i.price}`)
        .join("\n");
      const message = [
        `New order: ${orderNo}`,
        `Payment: ${payment_method.toUpperCase()} (${payment_method === "cod" ? "to be collected" : "awaiting verification"})`,
        ``,
        `Customer: ${customer_name}`,
        `Email: ${customer_email}`,
        `Phone: ${customer_phone}`,
        ``,
        `Ship to:`,
        `${shipping_address}`,
        `${shipping_city || ""} ${shipping_state || ""} ${shipping_pincode}`.trim(),
        ``,
        `Items:`,
        itemsSummary,
        ``,
        `Subtotal: ₹${subtotal}`,
        `Shipping: ₹${shipping_cost}`,
        `Discount: ₹${discount_amount}${appliedCoupon ? ` (${appliedCoupon.code})` : ""}`,
        `Total: ₹${total}`,
      ].join("\n");
      await fetch("https://formspree.io/f/xbdeblvg", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `[HSD] New Order ${orderNo} — ${customer_name} — ₹${total}`,
          name: customer_name,
          email: customer_email,
          phone: customer_phone,
          message,
          order_number: orderNo,
          total,
          payment_method,
        }),
      });
    } catch (notifyErr) {
      console.error("order notify failed", notifyErr);
    }

    return json({ success: true, order_id, subtotal, shipping_cost, discount_amount, total });
  } catch (e) {
    console.error("place-order error", e);
    return json({ error: "Order could not be processed. Please try again." }, 500);
  }
});