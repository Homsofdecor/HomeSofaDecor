import { supabaseAdmin } from "@/integrations/supabase/client.server";

/** Marks stale abandoned carts as reminded. Returns how many were processed. */
export async function runAbandonedCartReminders(): Promise<number> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data: carts, error } = await supabaseAdmin
    .from("abandoned_carts")
    .select("id, email, subtotal")
    .eq("recovered", false)
    .is("reminder_sent_at", null)
    .lte("created_at", oneHourAgo)
    .gte("created_at", sevenDaysAgo)
    .limit(50);
  if (error) throw error;

  let processed = 0;
  for (const cart of carts || []) {
    // Mark as reminded immediately to prevent duplicate sends.
    await supabaseAdmin
      .from("abandoned_carts")
      .update({ reminder_sent_at: new Date().toISOString() })
      .eq("id", cart.id);
    console.log(`[abandoned-cart] reminder for ${cart.email} subtotal=${cart.subtotal}`);
    processed++;
  }
  return processed;
}
