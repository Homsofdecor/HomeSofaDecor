import { createFileRoute } from "@tanstack/react-router";

// Server-to-server payment confirmation from Razorpay, independent of the
// customer's browser - see CHANGELOG-CLIENT.md Batch 8 and payments.server.ts
// for why the browser-only callback path isn't sufficient on its own. Not yet
// registered with Razorpay (needs a webhook secret from their dashboard,
// tracked in CLIENT-INPUTS.md), but the endpoint is ready.
export const Route = createFileRoute("/api/public/razorpay-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Signature verification needs the exact raw bytes Razorpay signed -
        // read as text, not json, so nothing gets re-serialized first.
        const rawBody = await request.text();
        const signature = request.headers.get("x-razorpay-signature");
        try {
          const { handleRazorpayWebhook } = await import("@/lib/payments.server");
          const result = await handleRazorpayWebhook(rawBody, signature);
          return new Response(result.body, { status: result.status });
        } catch (e) {
          console.error("razorpay-webhook error", e);
          return new Response("internal error", { status: 500 });
        }
      },
    },
  },
});
