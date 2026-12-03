import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const notifyPayloadSchema = z
  .object({
    subject: z.string().trim().min(1).max(200),
    name: z.string().trim().max(200).nullish(),
    email: z.string().trim().max(255).nullish(),
    phone: z.string().trim().max(20).nullish(),
    message: z.string().trim().max(2000).nullish(),
  })
  .passthrough();

/** Client-callable entry point for sendAdminEmail (src/lib/adminNotify.server.ts). */
export const notifyAdminFn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => notifyPayloadSchema.parse(input))
  .handler(async ({ data }) => {
    const { sendAdminEmail } = await import("./adminNotify.server");
    return sendAdminEmail(data);
  });
