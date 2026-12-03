import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";

const placeOrderSchema = z.object({
  items: z
    .array(
      z.object({
        product_id: z.string().min(1),
        quantity: z.number().int().min(1).max(100),
      }),
    )
    .min(1)
    .max(50),
  customer_name: z.string().trim().min(1).max(200),
  customer_email: z.string().trim().email().max(200),
  customer_phone: z.string().trim().min(1).max(30),
  shipping_address: z.string().trim().min(1).max(1000),
  shipping_city: z.string().trim().max(200).nullish(),
  shipping_state: z.string().trim().max(200).nullish(),
  shipping_pincode: z.string().trim().min(1).max(20),
  notes: z.string().max(2000).nullish(),
  payment_method: z.enum(["cod", "online"]),
  coupon_code: z.string().max(60).nullish(),
});

export const placeOrderFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => placeOrderSchema.parse(input))
  .handler(async ({ data }) => {
    const { placeOrder } = await import("./orders.server");
    const { getOptionalUserId } = await import("./commerce.server");
    try {
      const userId = await getOptionalUserId(getRequestHeader("authorization"));
      return await placeOrder(data, userId);
    } catch (e) {
      console.error("place-order error", e);
      return { error: "Order could not be processed. Please try again." };
    }
  });

export const lookupOrderFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        orderNumber: z.string().trim().min(1).max(60),
        email: z.string().trim().email().max(200),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { lookupOrder } = await import("./orders.server");
    try {
      return await lookupOrder(data.orderNumber, data.email);
    } catch (e) {
      console.error("lookup-order error", e);
      return { error: "Order lookup failed. Please try again." };
    }
  });

export const saveAbandonedCartFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        email: z.string().trim().email().max(200),
        phone: z.string().max(30).nullish(),
        customer_name: z.string().max(200).nullish(),
        items: z.array(z.unknown()).min(1).max(50),
        subtotal: z.number().finite().min(0).max(10_000_000),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { saveAbandonedCart } = await import("./orders.server");
    try {
      return await saveAbandonedCart(data);
    } catch (e) {
      console.error("save-abandoned-cart error", e);
      return { error: "Could not save cart" };
    }
  });

export const validateCouponFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        code: z.string().trim().min(1).max(60),
        subtotal: z.number().finite().min(0),
        email: z.string().trim().max(200).nullish(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { validateCoupon } = await import("./orders.server");
    const { getOptionalUserId } = await import("./commerce.server");
    try {
      const userId = await getOptionalUserId(getRequestHeader("authorization"));
      return await validateCoupon({ ...data, userId });
    } catch (e) {
      console.error("validate-coupon error", e);
      return { valid: false, error: "Could not validate coupon. Please try again." };
    }
  });