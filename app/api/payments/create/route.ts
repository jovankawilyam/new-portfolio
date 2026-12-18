import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "node:crypto";

import { createSnapTransaction } from "@/lib/payments/midtrans";
import { createOrder, updateOrderStatus } from "@/lib/payments/orders";
import { getQuote } from "@/lib/payments/pricing";
import { createPaymentSchema } from "@/lib/payments/schemas";
import { getClientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = rateLimit(`create:${getClientKey(request)}`, 8, 60_000);
  if (!limit.allowed) return NextResponse.json({ error: "Terlalu banyak permintaan." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });

  try {
    const input = createPaymentSchema.parse(await request.json());
    const quote = getQuote(input);
    const orderId = `PORT-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("payment_session")?.value || input.sessionId;

    await createOrder({
      id: orderId,
      sessionId,
      kind: quote.kind,
      itemSlug: quote.itemSlug,
      itemName: quote.itemName,
      originalAmount: quote.originalAmount,
      amount: quote.amount,
      promoCode: quote.promoCode,
    });

    if (quote.amount === 0) {
      await updateOrderStatus({ id: orderId, status: "paid", paymentType: "free_promo" });
      return NextResponse.json({ ok: true, orderId, free: true });
    }

    try {
      const transaction = await createSnapTransaction({ orderId, amount: quote.amount, itemName: quote.itemName });
      return NextResponse.json({ ok: true, orderId, ...transaction });
    } catch (error) {
      await updateOrderStatus({ id: orderId, status: "failed" });
      throw error;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Pembayaran gagal dibuat.";
    const status = message.includes("MIDTRANS_SERVER_KEY") ? 503 : 400;
    return NextResponse.json({ error: status === 503 ? "Midtrans Sandbox belum dikonfigurasi." : message }, { status });
  }
}
