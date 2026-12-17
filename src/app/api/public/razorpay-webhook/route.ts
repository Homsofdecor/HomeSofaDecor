export async function POST(request: Request): Promise<Response> {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  try {
    const { handleRazorpayWebhook } = await import("@/lib/payments.server");
    const result = await handleRazorpayWebhook(rawBody, signature);
    return new Response(result.body, { status: result.status });
  } catch (error) {
    console.error("razorpay-webhook error", error);
    return new Response("internal error", { status: 500 });
  }
}
