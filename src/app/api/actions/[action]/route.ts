import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? "";
const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "";

async function requestJson(request: NextRequest): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => ({}));
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Invalid JSON body");
  return body as Record<string, unknown>;
}

export async function GET(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  const { action } = await context.params;
  if (action !== "gallery") return NextResponse.json({ error: "Action not found" }, { status: 404 });
  return handleAction(action, {}, request);
}

export async function POST(request: NextRequest, context: { params: Promise<{ action: string }> }) {
  const { action } = await context.params;
  try {
    return await handleAction(action, await requestJson(request), request);
  } catch (error) {
    console.error("Next action failed", { action, error });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Request failed" }, { status: 400 });
  }
}

async function handleAction(action: string, data: Record<string, unknown>, request: NextRequest) {
  switch (action) {
    case "notify-admin": {
      const { sendAdminEmail } = await import("@/lib/adminNotify.server");
      return NextResponse.json(await sendAdminEmail(data as never));
    }
    case "place-order": {
      const { placeOrder } = await import("@/lib/orders.server");
      const { getOptionalUserId } = await import("@/lib/commerce.server");
      return NextResponse.json(await placeOrder(data as never, await getOptionalUserId(request.headers.get("authorization") ?? undefined)));
    }
    case "lookup-order": {
      const { lookupOrder } = await import("@/lib/orders.server");
      return NextResponse.json(await lookupOrder(String(data.orderNumber ?? ""), String(data.email ?? "")));
    }
    case "save-abandoned-cart": {
      const { saveAbandonedCart } = await import("@/lib/orders.server");
      return NextResponse.json(await saveAbandonedCart(data as never));
    }
    case "validate-coupon": {
      const { validateCoupon } = await import("@/lib/orders.server");
      const { getOptionalUserId } = await import("@/lib/commerce.server");
      return NextResponse.json(await validateCoupon({ ...data, userId: await getOptionalUserId(request.headers.get("authorization") ?? undefined) } as never));
    }
    case "create-razorpay-order": {
      const { createRazorpayOrder } = await import("@/lib/payments.server");
      return NextResponse.json(await createRazorpayOrder(String(data.order_id ?? "")));
    }
    case "verify-razorpay-payment": {
      const { verifyRazorpayPayment } = await import("@/lib/payments.server");
      return NextResponse.json(await verifyRazorpayPayment(data as never));
    }
    case "gallery": {
      const supabase = supabaseAdmin;
      const { data: media, error } = await supabase.from("media_library").select("id, url, alt_text, folder").order("uploaded_at", { ascending: false });
      if (error) throw error;
      return NextResponse.json(media ?? []);
    }
    case "log-client-issue": {
      await supabaseAdmin.from("admin_audit_log").insert({
        action: data.kind === "not_found" ? "client_404" : "client_runtime_error",
        entity_type: "route",
        entity_id: String(data.path ?? "unknown"),
        details: { message: data.message ?? null, referrer: data.referrer ?? null },
      } as never);
      return NextResponse.json({ ok: true });
    }
    case "search-console": {
      const authorization = request.headers.get("authorization") ?? "";
      const token = authorization.replace(/^Bearer\s+/i, "");
      if (!token || !supabaseUrl || !supabasePublishableKey) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      const userClient = createClient(supabaseUrl, supabasePublishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data: userResult } = await userClient.auth.getUser(token);
      const userId = userResult.user?.id;
      if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      const { data: isAdmin } = await supabaseAdmin.rpc("has_role", { _user_id: userId, _role: "admin" });
      if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      const { getSearchConsoleReport } = await import("@/lib/gsc.server");
      return NextResponse.json(await getSearchConsoleReport(Number(data.days ?? 30)));
    }
    default:
      return NextResponse.json({ error: "Action not found" }, { status: 404 });
  }
}
