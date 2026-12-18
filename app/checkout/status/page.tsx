import { getOrder } from "@/lib/payments/orders";
import PaymentStatus from "@/components/checkout/PaymentStatus";
import { openPaidItem } from "@/app/checkout/status/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Payment Status | Jovanka Portfolio", robots: { index: false, follow: false } };

export default async function PaymentStatusPage({ searchParams }: { searchParams: Promise<{ order_id?: string; error?: string }> }) {
  const { order_id: orderId, error } = await searchParams;
  const order = orderId ? await getOrder(orderId).catch(() => undefined) : undefined;
  if (!order) return <main className="min-h-screen bg-neutral-950 p-8 text-white grid place-items-center"><p>Order tidak ditemukan.</p></main>;
  return <PaymentStatus initialOrder={order} openAction={openPaidItem} error={error} />;
}
