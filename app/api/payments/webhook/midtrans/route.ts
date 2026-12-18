import { NextResponse } from "next/server";

import { mapMidtransStatus, verifyNotificationSignature } from "@/lib/payments/midtrans";
import { getOrder, recordPaymentEvent, updateOrderStatus } from "@/lib/payments/orders";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const notification = await request.json().catch(() => null) as Record<string, string> | null;
  if (!notification) return NextResponse.json({ error: "Invalid payload." }, { status: 400 });

  const orderId = notification.order_id;
  const signatureKey = notification.signature_key;
  if (!orderId || !signatureKey || !notification.status_code || !notification.gross_amount) {
    return NextResponse.json({ error: "Incomplete notification." }, { status: 400 });
  }

  try {
    if (!verifyNotificationSignature({
      orderId,
      statusCode: notification.status_code,
      grossAmount: notification.gross_amount,
      signatureKey,
    })) {
      return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
    }

    const order = await getOrder(orderId);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    if (Number.parseFloat(notification.gross_amount) !== order.amount) {
      return NextResponse.json({ error: "Amount mismatch." }, { status: 400 });
    }

    const status = mapMidtransStatus(notification.transaction_status, notification.fraud_status);
    await recordPaymentEvent(orderId, `webhook:${notification.transaction_status}`, notification);
    await updateOrderStatus({
      id: orderId,
      status,
      providerTxnId: notification.transaction_id,
      paymentType: notification.payment_type,
      payload: notification,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
