"use client";

import { useEffect, useState } from "react";

function formatRupiah(value: number) { return `Rp ${value.toLocaleString("id-ID")}`; }

type Order = { id: string; kind: string; item_name: string; amount: number; status: string; paid_at: string | null };

export default function PaymentStatus({ initialOrder, openAction, error }: { initialOrder: Order; openAction: (id: string) => Promise<void>; error?: string }) {
  const [order, setOrder] = useState(initialOrder);
  const [syncing, setSyncing] = useState(false);
  const final = ["paid", "failed", "expired", "refunded"].includes(order.status);

  useEffect(() => {
    if (final) return;
    const interval = window.setInterval(async () => {
      const response = await fetch(`/api/payments/status?order_id=${encodeURIComponent(order.id)}`, { cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json() as { order?: Order };
      if (data.order) setOrder(data.order);
    }, 3000);
    return () => window.clearInterval(interval);
  }, [final, order.id]);

  async function sync() {
    setSyncing(true);
    await fetch("/api/payments/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: order.id }) });
    const response = await fetch(`/api/payments/status?order_id=${encodeURIComponent(order.id)}`, { cache: "no-store" });
    if (response.ok) { const data = await response.json() as { order?: Order }; if (data.order) setOrder(data.order); }
    setSyncing(false);
  }

  return <main className="min-h-screen bg-neutral-950 px-4 py-12 text-white grid place-items-center"><section className="w-full max-w-md rounded-3xl border border-white/10 bg-neutral-900 p-7 text-center"><p className="text-xs font-bold tracking-[0.25em] text-amber-500">STATUS PEMBAYARAN</p><h1 className="mt-4 text-2xl font-black">{order.item_name}</h1><p className="mt-2 text-neutral-400">{formatRupiah(order.amount)}</p><div className="my-8 rounded-2xl bg-white/5 p-5"><p className="text-lg font-bold">{order.status === "paid" ? "Pembayaran berhasil" : order.status === "pending" ? "Menunggu pembayaran" : order.status === "expired" ? "Pembayaran kedaluwarsa" : "Pembayaran gagal"}</p><p className="mt-2 text-sm text-neutral-400">Order {order.id}</p></div>{error === "unpaid" && <p className="mb-4 text-sm text-red-400">Pembayaran belum terverifikasi.</p>}{order.status === "paid" && order.kind !== "donation" ? <form action={() => openAction(order.id)}><button className="w-full rounded-xl bg-amber-500 px-5 py-4 font-black text-black hover:bg-amber-400">Buka sekarang</button></form> : order.status === "paid" ? <p className="font-semibold text-emerald-400">Terima kasih atas dukungannya.</p> : <button onClick={sync} disabled={syncing} className="rounded-xl border border-white/15 px-5 py-3 text-sm font-bold hover:bg-white/10">{syncing ? "Mengecek..." : "Cek status pembayaran"}</button>}</section></main>;
}
