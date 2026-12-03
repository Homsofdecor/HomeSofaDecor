import { createClient } from "https://esm.sh/@supabase/supabase-js@2.99.3";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPABASE_ANON = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function jsonRes(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { code, subtotal, email } = await req.json();
    if (!code || typeof subtotal !== "number") {
      return jsonRes({ error: "code and subtotal are required" }, 400);
    }

    // Derive user_id from JWT (never trust client-supplied user_id)
    let user_id: string | null = null;
    const authHeader = req.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      try {
        const userClient = createClient(SUPABASE_URL, SUPABASE_ANON, {
          global: { headers: { Authorization: authHeader } },
        });
        const { data: { user } } = await userClient.auth.getUser();
        user_id = user?.id ?? null;
      } catch (_) { /* ignore */ }
    }

    const codeUp = String(code).trim().toUpperCase();

    const { data: coupon } = await supabase
      .from("coupons")
      .select("*")
      .ilike("code", codeUp)
      .eq("is_active", true)
      .maybeSingle();

    if (!coupon) return jsonRes({ valid: false, error: "Invalid coupon code" }, 200);

    const now = new Date();
    if (coupon.valid_from && new Date(coupon.valid_from) > now) {
      return jsonRes({ valid: false, error: "Coupon not yet active" }, 200);
    }
    if (coupon.valid_until && new Date(coupon.valid_until) < now) {
      return jsonRes({ valid: false, error: "Coupon expired" }, 200);
    }
    if (subtotal < Number(coupon.min_order_amount || 0)) {
      return jsonRes({
        valid: false,
        error: `Minimum order ₹${coupon.min_order_amount} required`,
      }, 200);
    }
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      return jsonRes({ valid: false, error: "Coupon usage limit reached" }, 200);
    }

    if (coupon.per_user_limit) {
      if (user_id) {
        const { count } = await supabase
          .from("coupon_redemptions")
          .select("id", { count: "exact", head: true })
          .eq("coupon_id", coupon.id)
          .eq("user_id", user_id);
        if ((count || 0) >= coupon.per_user_limit) {
          return jsonRes({ valid: false, error: "You have already used this coupon" }, 200);
        }
      } else {
        const emailNorm = String(email || "").trim().toLowerCase();
        if (!emailNorm) {
          return jsonRes({ valid: false, error: "Email required to apply this coupon" }, 200);
        }
        const { data: prior } = await supabase
          .from("orders")
          .select("id")
          .eq("coupon_code", coupon.code)
          .ilike("customer_email", emailNorm);
        if ((prior?.length || 0) >= coupon.per_user_limit) {
          return jsonRes({ valid: false, error: "You have already used this coupon" }, 200);
        }
      }
    }

    let discount = 0;
    if (coupon.discount_type === "percentage") {
      discount = (subtotal * Number(coupon.discount_value)) / 100;
      if (coupon.max_discount_amount) {
        discount = Math.min(discount, Number(coupon.max_discount_amount));
      }
    } else {
      discount = Number(coupon.discount_value);
    }
    discount = Math.min(discount, subtotal);
    discount = Math.round(discount * 100) / 100;

    return jsonRes({
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: Number(coupon.discount_value),
        description: coupon.description,
      },
      discount_amount: discount,
    });
  } catch (e) {
    console.error("validate-coupon error", e);
    return jsonRes({ error: "Could not validate coupon. Please try again." }, 500);
  }
});