"use client";

import Script from "next/script";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import type { PaidProduct } from "@/lib/payments/products";

function formatRupiah(value: number) {
  return `Rp ${value.toLocaleString("id-ID")}`;
}

type Snap = { pay: (token: string, options: Record<string, () => void>) => void };

declare global {
  interface Window { snap?: Snap }
}

function getSessionId() {
  const key = "payment_session";
  const existing = window.localStorage.getItem(key);
  if (existing) return existing;
  const id = crypto.randomUUID();
  window.localStorage.setItem(key, id);
  return id;
}

export default function CheckoutFlow({ product }: { product: Omit<PaidProduct, "href"> }) {
  const router = useRouter();
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [quote, setQuote] = useState({ originalAmount: product.price, discount: 0, amount: product.price });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
  const scriptUrl = clientKey && !clientKey.startsWith("SB-") ? "https://app.midtrans.com/snap/snap.js" : "https://app.sandbox.midtrans.com/snap/snap.js";

  const payload = useMemo(() => ({ kind: product.kind, itemSlug: product.slug, promoCode: appliedPromo || undefined }), [appliedPromo, product.kind, product.slug]);

  async function refreshQuote(code = appliedPromo) {
    setError("");
    const response = await fetch("/api/payments/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, promoCode: code || undefined }) });
    const data = await response.json() as { quote?: typeof quote; error?: string };
    if (!response.ok || !data.quote) throw new Error(data.error || "Promo tidak valid.");
    setQuote(data.quote);
    setAppliedPromo(code);
    setMessage(code ? "Promo berhasil diterapkan." : "");
  }

  async function applyPromo(event: React.FormEvent) {
    event.preventDefault();
    try { await refreshQuote(promoCode.trim().toUpperCase()); } catch (value) { setError(value instanceof Error ? value.message : "Promo tidak valid."); }
  }

  async function pay() {
    setLoading(true);
    setError("");
    try {
      if (!clientKey) throw new Error("Midtrans belum dikonfigurasi. Isi NEXT_PUBLIC_MIDTRANS_CLIENT_KEY di .env.");
      const response = await fetch("/api/payments/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, sessionId: getSessionId() }) });
      const data = await response.json() as { orderId?: string; token?: string; redirectUrl?: string; free?: boolean; error?: string };
      if (!response.ok || !data.orderId) throw new Error(data.error || "Pembayaran gagal dibuat.");
      if (data.free) { router.push(`/checkout/status?order_id=${data.orderId}`); return; }
      if (data.token && window.snap && scriptReady) {
        window.snap.pay(data.token, {
          onSuccess: () => router.push(`/checkout/status?order_id=${data.orderId}`),
          onPending: () => router.push(`/checkout/status?order_id=${data.orderId}`),
          onError: () => { setError("Pembayaran gagal. Silakan coba lagi."); setLoading(false); },
          onClose: () => setLoading(false),
        });
      } else if (data.redirectUrl) {
        window.location.assign(data.redirectUrl);
      } else throw new Error("Midtrans belum siap.");
    } catch (value) { setError(value instanceof Error ? value.message : "Pembayaran gagal."); setLoading(false); }
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 py-12 text-slate-900 flex items-center justify-center">
      <Script src={scriptUrl} data-client-key={clientKey} onLoad={() => setScriptReady(true)} strategy="afterInteractive" />
      <section className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
        <header className="border-b border-slate-100 px-6 py-5"><p className="text-xs font-bold tracking-[0.25em] text-amber-600">PEMBAYARAN SANDBOX</p><h1 className="mt-2 text-2xl font-black">{product.title}</h1><p className="mt-2 text-sm text-slate-500">Akses diberikan setelah pembayaran terverifikasi.</p></header>
        <div className="space-y-5 p-6">
          <div className="flex justify-between rounded-2xl bg-slate-50 p-4"><span className="font-semibold">Harga</span><span className="font-black">{formatRupiah(quote.originalAmount)}</span></div>
          <form onSubmit={applyPromo} className="flex gap-2"><input value={promoCode} onChange={(event) => setPromoCode(event.target.value.toUpperCase())} placeholder="Kode promo" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-slate-900" /><button className="rounded-xl bg-slate-900 px-4 text-sm font-bold text-white">Gunakan</button></form>
          {message && <p className="text-sm font-semibold text-emerald-600">{message}</p>}
          {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
          <div className="space-y-2 border-t border-dashed border-slate-200 pt-4 text-sm"><div className="flex justify-between text-slate-500"><span>Diskon</span><span>-{formatRupiah(quote.discount)}</span></div><div className="flex justify-between text-lg font-black"><span>Total</span><span>{formatRupiah(quote.amount)}</span></div></div>
          <button onClick={pay} disabled={loading} className="w-full rounded-xl bg-amber-500 px-5 py-4 font-black text-black transition hover:bg-amber-400 disabled:cursor-wait disabled:opacity-60">{loading ? "Memproses..." : quote.amount === 0 ? "Dapatkan Akses" : "Bayar dengan Midtrans"}</button>
          <button onClick={() => router.back()} className="w-full text-sm font-semibold text-slate-500">Kembali</button>
        </div>
      </section>
    </main>
  );
}
