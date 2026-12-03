import {
  checkCouponEligibility,
  computeCouponDiscount,
  loadActiveCoupon,
  notifyOrderPlaced,
  supabaseAdmin,
} from "./commerce.server";

export interface PlaceOrderInput {
  items: Array<{ product_id: string; quantity: number }>;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_city?: string | null;
  shipping_state?: string | null;
  shipping_pincode: string;
  notes?: string | null;
  payment_method: "cod" | "online";
  coupon_code?: string | null;
}

export interface PlaceOrderResult {
  success?: boolean;
  error?: string;
  order_id?: string;
  subtotal?: number;
  shipping_cost?: number;
  discount_amount?: number;
  total?: number;
}

export async function placeOrder(
  input: PlaceOrderInput,
  userId: string | null,
): Promise<PlaceOrderResult> {
  const productIds = input.items.map((i) => i.product_id);
  const { data: products, error: pErr } = await supabaseAdmin
    .from("products")
    .select("id, name, price, sale_price, thumbnail, stock_status, stock_quantity, is_active")
    .in("id", productIds);
  if (pErr) throw pErr;

  const productMap = new Map((products ?? []).map((p) => [p.id, p]));
  let subtotal = 0;
  const orderItems: Array<{
    product_id: string;
    name: string;
    quantity: number;
    price: number;
    thumbnail: string | null;
  }> = [];

  for (const ci of input.items) {
    const p = productMap.get(ci.product_id);
    if (!p || !p.is_active) return { error: `Product unavailable: ${ci.product_id}` };
    if (p.stock_status === "out_of_stock") return { error: `Out of stock: ${p.name}` };
    const unit = Number(p.sale_price || p.price);
    subtotal += unit * ci.quantity;
    orderItems.push({
      product_id: p.id,
      name: p.name,
      quantity: ci.quantity,
      price: unit,
      thumbnail: p.thumbnail ?? null,
    });
  }

  const shipping_cost = String(input.shipping_pincode).startsWith("560") ? 0 : 500;

  let discount_amount = 0;
  let appliedCoupon: Record<string, any> | null = null;
  if (input.coupon_code) {
    const coupon = await loadActiveCoupon(String(input.coupon_code));
    if (coupon) {
      const problem = await checkCouponEligibility(
        coupon,
        subtotal,
        userId,
        input.customer_email,
      );
      if (!problem) {
        discount_amount = computeCouponDiscount(coupon, subtotal);
        appliedCoupon = coupon;
      }
    }
  }

  const total = Math.max(0, subtotal - discount_amount + shipping_cost);
  const order_id = crypto.randomUUID();

  // COD deducts stock now; online orders deduct after payment verification.
  if (input.payment_method === "cod") {
    const { data: stockRes, error: stockErr } = await supabaseAdmin.rpc("decrement_product_stock", {
      _items: orderItems.map((i) => ({ product_id: i.product_id, quantity: i.quantity })) as never,
    });
    if (stockErr) throw stockErr;
    if (!(stockRes as any)?.success) {
      return { error: "Some items are no longer in stock" };
    }
  }

  const { error: insertErr } = await supabaseAdmin.from("orders").insert({
    id: order_id,
    user_id: userId,
    customer_name: input.customer_name,
    customer_email: input.customer_email,
    customer_phone: input.customer_phone,
    shipping_address: input.shipping_address,
    shipping_city: input.shipping_city ?? null,
    shipping_state: input.shipping_state ?? null,
    shipping_pincode: input.shipping_pincode,
    notes: input.notes ?? null,
    items: orderItems as never,
    subtotal,
    shipping_cost,
    discount_amount,
    coupon_code: appliedCoupon?.code || null,
    total,
    payment_method: input.payment_method,
    payment_status: "pending",
    status: "pending",
  } as never);
  if (insertErr) throw insertErr;

  if (appliedCoupon && input.payment_method === "cod") {
    await supabaseAdmin.from("coupon_redemptions").insert({
      coupon_id: appliedCoupon.id,
      user_id: userId,
      order_id,
      discount_amount,
    } as never);
    await supabaseAdmin
      .from("coupons")
      .update({ used_count: (appliedCoupon.used_count || 0) + 1 } as never)
      .eq("id", appliedCoupon.id);
  }

  await supabaseAdmin
    .from("abandoned_carts")
    .update({ recovered: true } as never)
    .eq("email", input.customer_email)
    .eq("recovered", false);

  const { data: ord } = await supabaseAdmin
    .from("orders")
    .select("order_number")
    .eq("id", order_id)
    .maybeSingle();

  await notifyOrderPlaced({
    orderNo: ord?.order_number || order_id,
    paymentMethod: input.payment_method,
    customerName: input.customer_name,
    customerEmail: input.customer_email,
    customerPhone: input.customer_phone,
    shippingAddress: input.shipping_address,
    shippingCity: input.shipping_city ?? null,
    shippingState: input.shipping_state ?? null,
    shippingPincode: input.shipping_pincode,
    items: orderItems,
    subtotal,
    shippingCost: shipping_cost,
    discountAmount: discount_amount,
    couponCode: appliedCoupon?.code ?? null,
    total,
  });

  return { success: true, order_id, subtotal, shipping_cost, discount_amount, total };
}

export async function lookupOrder(orderNumber: string, email: string) {
  const { data: order } = await supabaseAdmin
    .from("orders")
    .select(
      "id, order_number, status, payment_status, total, tracking_number, courier, created_at, customer_email",
    )
    .eq("order_number", orderNumber.trim())
    .maybeSingle();

  if (
    !order ||
    String(order.customer_email).toLowerCase() !== email.trim().toLowerCase()
  ) {
    return { error: "Order not found" as const };
  }

  const { customer_email: _omit, ...safe } = order;
  return { order: safe };
}

export async function saveAbandonedCart(input: {
  email: string;
  phone?: string | null;
  customer_name?: string | null;
  items: unknown[];
  subtotal: number;
}) {
  // Simple per-email rate limit: max 5 rows per email in the last hour.
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await supabaseAdmin
    .from("abandoned_carts")
    .select("id", { count: "exact", head: true })
    .ilike("email", input.email)
    .gte("created_at", oneHourAgo);
  if ((count || 0) >= 5) return { success: true, throttled: true };

  const { error } = await supabaseAdmin.from("abandoned_carts").insert({
    email: input.email,
    phone: input.phone || null,
    customer_name: input.customer_name || null,
    items: input.items,
    subtotal: input.subtotal,
  } as never);
  if (error) throw error;
  return { success: true };
}

export async function validateCoupon(input: {
  code: string;
  subtotal: number;
  email?: string | null;
  userId: string | null;
}) {
  const coupon = await loadActiveCoupon(input.code);
  if (!coupon) return { valid: false, error: "Invalid coupon code" };

  const problem = await checkCouponEligibility(
    coupon,
    input.subtotal,
    input.userId,
    input.email ?? null,
  );
  if (problem) return { valid: false, error: problem };

  return {
    valid: true,
    coupon: {
      id: coupon.id,
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: Number(coupon.discount_value),
      description: coupon.description,
    },
    discount_amount: computeCouponDiscount(coupon, input.subtotal),
  };
}