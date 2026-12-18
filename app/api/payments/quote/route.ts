import { NextResponse } from "next/server";

import { getQuote } from "@/lib/payments/pricing";
import { paymentInputSchema } from "@/lib/payments/schemas";
import { getClientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = rateLimit(`quote:${getClientKey(request)}`, 30, 60_000);
  if (!limit.allowed) return NextResponse.json({ error: "Terlalu banyak permintaan." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });
  try {
    const input = paymentInputSchema.parse(await request.json());
    const quote = getQuote(input);
    return NextResponse.json({ ok: true, quote });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Data pembayaran tidak valid." }, { status: 400 });
  }
}
