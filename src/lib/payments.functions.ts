import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const createRazorpayOrderFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z.object({ order_id: z.string().trim().min(1).max(100) }).parse(input),
  )
  .handler(async ({ data }) => {
    const { createRazorpayOrder } = await import("./payments.server");
    try {
      return await createRazorpayOrder(data.order_id);
    } catch (e) {
      console.error("razorpay create-order error", e);
      return { error: "Payment request failed. Please try again." };
    }
  });

export const verifyRazorpayPaymentFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        order_id: z.string().trim().min(1).max(100),
        razorpay_order_id: z.string().trim().min(1).max(100),
        razorpay_payment_id: z.string().trim().min(1).max(100),
        razorpay_signature: z.string().trim().min(1).max(200),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { verifyRazorpayPayment } = await import("./payments.server");
    try {
      return await verifyRazorpayPayment(data);
    } catch (e) {
      console.error("razorpay verify-payment error", e);
      return { error: "Payment verification failed. Please contact support." };
    }
  });
