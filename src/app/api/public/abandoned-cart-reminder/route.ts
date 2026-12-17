function authorized(request: Request): boolean {
  const expected =
    process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["SUPABASE_ANON_KEY"] ?? "";
  const provided =
    request.headers.get("apikey") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    "";
  return expected.length > 0 && provided === expected;
}

export async function POST(request: Request): Promise<Response> {
  if (!authorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { runAbandonedCartReminders } = await import("@/lib/abandoned-cart.server");
    const processed = await runAbandonedCartReminders();
    return Response.json({ success: true, processed });
  } catch (error) {
    console.error("abandoned-cart-reminder error", error);
    return Response.json({ error: "Failed" }, { status: 500 });
  }
}
