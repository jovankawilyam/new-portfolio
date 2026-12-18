import { NextResponse } from "next/server";

import { fetchMidtransStatus, mapMidtransStatus } from "@/lib/payments/midtrans";
import { getOrder, recordPaymentEvent, updateOrderStatus } from "@/lib/payments/orders";
import { getClientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = rateLimit(`sync:${getClientKey(request)}`, 10, 60_000);
  if (!limit.allowed) return NextResponse.json({ error: "Terlalu banyak permintaan." }, { status: 429 });
  const orderId = (await request.json().catch(() => ({})) as { orderId?: string }).orderId?.trim();
  if (!orderId || !/^PORT-[A-Z0-9-]+$/.test(orderId)) return NextResponse.json({ error: "Order ID tidak valid." }, { status: 400 });
  try {
    const order = await getOrder(orderId);
    if (!order) return NextResponse.json({ error: "Order tidak ditemukan." }, { status: 404 });
    if (order.status !== "pending") return NextResponse.json({ ok: true, status: order.status });
    const notification = await fetchMidtransStatus(orderId);
    const status = mapMidtransStatus(notification.transaction_status, notification.fraud_status);
    await recordPaymentEvent(orderId, `sync:${notification.transaction_status}`, notification);
    await updateOrderStatus({ id: orderId, status, providerTxnId: notification.transaction_id, paymentType: notification.payment_type, payload: notification });
    return NextResponse.json({ ok: true, status });
  } catch {
    return NextResponse.json({ error: "Status Midtrans belum dapat disinkronkan." }, { status: 502 });
  }
}
