import { NextResponse } from "next/server";

import { getOrder } from "@/lib/payments/orders";
import { getClientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const limit = rateLimit(`status:${getClientKey(request)}`, 60, 60_000);
  if (!limit.allowed) return NextResponse.json({ error: "Terlalu banyak permintaan." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });
  const orderId = new URL(request.url).searchParams.get("order_id")?.trim();
  if (!orderId || !/^PORT-[A-Z0-9-]+$/.test(orderId)) return NextResponse.json({ error: "Order ID tidak valid." }, { status: 400 });
  try {
    const order = await getOrder(orderId);
    if (!order) return NextResponse.json({ error: "Order tidak ditemukan." }, { status: 404 });
    return NextResponse.json({
      ok: true,
      order: {
        id: order.id,
        kind: order.kind,
        itemName: order.item_name,
        amount: order.amount,
        status: order.status,
        paidAt: order.paid_at,
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Database belum tersedia." }, { status: 503 });
  }
}
