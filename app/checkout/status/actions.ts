"use server";

import { redirect } from "next/navigation";

import { getOrder } from "@/lib/payments/orders";
import { getPlayUrl } from "@/lib/payments/products";

export async function openPaidItem(orderId: string) {
  const order = await getOrder(orderId);
  if (!order || order.status !== "paid") redirect(`/checkout/status?order_id=${encodeURIComponent(orderId)}&error=unpaid`);
  const href = getPlayUrl(order.kind, order.item_slug);
  redirect(href || "/");
}
