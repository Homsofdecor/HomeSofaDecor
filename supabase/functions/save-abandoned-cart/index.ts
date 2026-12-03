import { createClient } from "https://esm.sh/@supabase/supabase-js@2.99.3";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    const { email, phone, customer_name, items, subtotal } = body || {};

    // Basic input validation
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
      return json({ error: "Invalid email" }, 400);
    }
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return json({ error: "Invalid items" }, 400);
    }
    if (typeof subtotal !== "number" || !Number.isFinite(subtotal) || subtotal < 0 || subtotal > 10_000_000) {
      return json({ error: "Invalid subtotal" }, 400);
    }
    if (phone && (typeof phone !== "string" || phone.length > 30)) {
      return json({ error: "Invalid phone" }, 400);
    }
    if (customer_name && (typeof customer_name !== "string" || customer_name.length > 200)) {
      return json({ error: "Invalid name" }, 400);
    }

    // Simple per-email rate limit: max 5 rows per email in the last hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await admin
      .from("abandoned_carts")
      .select("id", { count: "exact", head: true })
      .ilike("email", email)
      .gte("created_at", oneHourAgo);
    if ((count || 0) >= 5) {
      return json({ success: true, throttled: true });
    }

    const { error } = await admin.from("abandoned_carts").insert({
      email,
      phone: phone || null,
      customer_name: customer_name || null,
      items,
      subtotal,
    });
    if (error) throw error;

    return json({ success: true });
  } catch (e) {
    console.error("save-abandoned-cart error", e);
    return json({ error: "Could not save cart" }, 500);
  }
});