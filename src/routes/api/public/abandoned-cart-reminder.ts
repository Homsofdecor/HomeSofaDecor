import { createFileRoute } from "@tanstack/react-router";

function authorized(request: Request): boolean {
  const expected =
    process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["SUPABASE_ANON_KEY"] ?? "";
  const provided =
    request.headers.get("apikey") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    "";
  return expected.length > 0 && provided === expected;
}

export const Route = createFileRoute("/api/public/abandoned-cart-reminder")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!authorized(request)) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }
        try {
          const { runAbandonedCartReminders } = await import("@/lib/abandoned-cart.server");
          const processed = await runAbandonedCartReminders();
          return Response.json({ success: true, processed });
        } catch (e) {
          console.error("abandoned-cart-reminder error", e);
          return Response.json({ error: "Failed" }, { status: 500 });
        }
      },
    },
  },
});
