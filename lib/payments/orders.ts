import "server-only";

import { sql } from "@/lib/db";

export type OrderStatus = "pending" | "paid" | "expired" | "failed" | "refunded";

export async function createOrder(input: {
  id: string;
  sessionId: string;
  kind: string;
  itemSlug: string | null;
  itemName: string;
  originalAmount: number;
  amount: number;
  promoCode: string | null;
}) {
  const rows = await sql<[{ id: string }]>`
    insert into orders (id, session_id, kind, item_slug, item_name, original_amount, amount, promo_code)
    values (${input.id}, ${input.sessionId}, ${input.kind}, ${input.itemSlug}, ${input.itemName}, ${input.originalAmount}, ${input.amount}, ${input.promoCode})
    returning id
  `;
  return rows[0];
}

export async function getOrder(id: string) {
  const rows = await sql`
    select id, session_id, kind, item_slug, item_name, original_amount, amount, promo_code, status, provider_txn_id, payment_type, created_at, paid_at
    from orders where id = ${id} limit 1
  `;
  return rows[0] as {
    id: string;
    session_id: string;
    kind: string;
    item_slug: string | null;
    item_name: string;
    original_amount: number;
    amount: number;
    promo_code: string | null;
    status: OrderStatus;
    provider_txn_id: string | null;
    payment_type: string | null;
    created_at: string;
    paid_at: string | null;
  } | undefined;
}

export async function updateOrderStatus(input: {
  id: string;
  status: OrderStatus;
  providerTxnId?: string | null;
  paymentType?: string | null;
  payload?: unknown;
}) {
  const rows = await sql`
    update orders
    set status = ${input.status},
        provider_txn_id = coalesce(${input.providerTxnId ?? null}, provider_txn_id),
        payment_type = coalesce(${input.paymentType ?? null}, payment_type),
        raw_notification = coalesce(${input.payload ? JSON.stringify(input.payload) : null}::jsonb, raw_notification),
        paid_at = case when ${input.status} = 'paid' then coalesce(paid_at, now()) else paid_at end,
        updated_at = now()
    where id = ${input.id}
    returning id, status, kind, item_slug
  `;
  const order = rows[0] as { id: string; status: OrderStatus; kind: string; item_slug: string | null } | undefined;
  if (order?.status === "paid" && order.kind !== "donation" && order.item_slug) {
    await sql`
      insert into entitlements (order_id, kind, item_slug)
      values (${order.id}, ${order.kind}, ${order.item_slug})
      on conflict (order_id) do nothing
    `;
  }
  return order;
}

export async function recordPaymentEvent(orderId: string, eventType: string, payload: unknown) {
  await sql`
    insert into payment_events (order_id, event_type, payload)
    values (${orderId}, ${eventType}, ${JSON.stringify(payload)}::jsonb)
  `;
}
