import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// admin_audit_log already exists (schema + the /admin/audit-log page) but had
// zero writers anywhere in the app - nothing ever recorded a broken link or a
// runtime error, so bugs like a dead internal link only surfaced when a real
// visitor hit them and happened to report it. RLS requires is_admin() to
// write, correctly, since a page a random visitor loads can't hold an admin
// session - so this goes through supabaseAdmin server-side instead, exactly
// like every other privileged write in this codebase.
const logSchema = z.object({
  kind: z.enum(["not_found", "runtime_error"]),
  path: z.string().trim().min(1).max(500),
  message: z.string().trim().max(1000).optional(),
  referrer: z.string().trim().max(500).optional(),
});

export const logClientIssueFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => logSchema.parse(input))
  .handler(async ({ data }) => {
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("admin_audit_log").insert({
        action: data.kind === "not_found" ? "client_404" : "client_runtime_error",
        entity_type: "route",
        entity_id: data.path,
        details: {
          message: data.message ?? null,
          referrer: data.referrer ?? null,
        },
      } as never);
    } catch (e) {
      // Logging must never break the page it's logging from.
      console.error("logClientIssueFn failed", e);
    }
    return { ok: true };
  });
