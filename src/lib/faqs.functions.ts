import { createServerFn } from "@tanstack/react-start";

/** Server-side FAQ fetch so the Q&A and FAQPage JSON-LD ship in the first HTML response. */
export const getFaqsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicReadSupabase } = await import("@/integrations/supabase/public-read.server");
  const supabase = await getPublicReadSupabase();
  const { data } = await supabase
    .from("faqs")
    .select("*")
    .eq("is_active", true)
    .order("display_order");
  return data ?? [];
});
