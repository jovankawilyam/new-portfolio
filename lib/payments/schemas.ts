import { z } from "zod";

export const paymentInputSchema = z.object({
  kind: z.enum(["game", "photobooth", "donation"]),
  itemSlug: z.string().trim().min(1).max(80).optional(),
  donationAmount: z.number().int().optional(),
  promoCode: z.string().trim().max(30).optional(),
});

export const createPaymentSchema = paymentInputSchema.extend({
  sessionId: z.string().uuid(),
});
