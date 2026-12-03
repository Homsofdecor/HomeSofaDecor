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

/**
 * Cron-triggered function. Finds abandoned carts older than 1 hour
 * (and younger than 7 days) that haven't been recovered or reminded yet,
 * and marks them as reminded. Email send is logged for manual follow-up
 * since transactional email infra is not yet wired (default Lovable sender for now).
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const cronSecret = Deno.env.get("CRON_SECRET");
  const provided = req.headers.get("x-cron-secret");
  if (!cronSecret || provided !== cronSecret) {
    return json({ error: "Unauthorized" }, 401);
  }

  try {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data: carts, error } = await admin
      .from("abandoned_carts")
      .select("*")
      .eq("recovered", false)
      .is("reminder_sent_at", null)
      .lte("created_at", oneHourAgo)
      .gte("created_at", sevenDaysAgo)
      .limit(50);
    if (error) throw error;

    let processed = 0;
    for (const cart of carts || []) {
      // Mark as reminded immediately to prevent duplicate sends
      await admin
        .from("abandoned_carts")
        .update({ reminder_sent_at: new Date().toISOString() })
        .eq("id", cart.id);

      console.log(`[abandoned-cart] reminder for ${cart.email} subtotal=${cart.subtotal}`);
      processed++;
    }

    return json({ success: true, processed });
  } catch (e) {
    console.error("abandoned-cart-reminder error", e);
    return json({ error: (e as Error).message || "Failed" }, 500);
  }
});