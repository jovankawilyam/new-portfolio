"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DonationPanel() {
  const router = useRouter();
  const [showThanks, setShowThanks] = useState(false);

  return (
    <main className="min-h-screen bg-[#0b0b0b] px-4 py-8 text-white sm:px-6 sm:py-12">
      <section className="mx-auto w-full max-w-5xl">
        <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#f4f3ef] shadow-2xl shadow-black/40 lg:grid lg:grid-cols-[minmax(280px,0.9fr)_1.1fr]">
          <div className="flex items-center justify-center bg-[#ffffff] p-6 sm:p-10 lg:p-12">
            <div className="w-full max-w-[360px] rounded-2xl bg-white p-3 sm:p-4">
              <Image src="/images/qris-jovanka.jpg" alt="QRIS DANA Jovanka Wilyam" width={433} height={531} className="h-auto w-full rounded-xl" priority />
            </div>
          </div>

          <div className="flex flex-col justify-center p-7 text-slate-900 sm:p-10 lg:p-14">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Support the work</p>
            </div>
            <h1 className="mt-5 max-w-md text-4xl font-black leading-[0.95] tracking-tight sm:text-6xl">Untuk beli kopi.</h1>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">Scan QRIS ini, lalu tentukan nominal donasi sesuai keinginanmu.</p>

            <div className="mt-8 border-t border-slate-200 pt-6">
              <div className="space-y-4 text-sm text-slate-600">
                <div className="flex gap-3"><span className="font-black text-amber-600">01</span><span>Scan QR dengan DANA atau aplikasi QRIS lainnya.</span></div>
                <div className="flex gap-3"><span className="font-black text-amber-600">02</span><span>Masukkan nominal donasi sendiri di aplikasi pembayaran.</span></div>
                <div className="flex gap-3"><span className="font-black text-amber-600">03</span><span>Selesaikan pembayaran.</span></div>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="/images/qris2.jpg" download="qris-dana-jovanka.jpg" className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-slate-900 hover:bg-slate-100">Unduh QRIS</a>
              <button type="button" onClick={() => setShowThanks(true)} className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-700">Saya sudah membayar</button>
              <button type="button" onClick={() => router.back()} className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-700">Kembali</button>
            </div>
          </div>
        </div>
      </section>

      {showThanks && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 px-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="thanks-title">
          <div className="thanks-card w-full max-w-sm rounded-3xl bg-white p-7 text-center text-slate-900 shadow-2xl">
            <div className="success-badge relative mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
              <span className="success-ring absolute inset-0 rounded-full border-2 border-emerald-300" />
              <svg viewBox="0 0 24 24" fill="none" className="h-9 w-9" stroke="currentColor" strokeWidth="3"><path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <p className="mt-6 text-xs font-black tracking-[0.25em] text-emerald-600">TERIMA KASIH</p>
            <h2 id="thanks-title" className="mt-2 text-3xl font-black">Dukunganmu berarti.</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">Semoga pengalaman di portfolio ini menyenangkan.</p>
            <button type="button" onClick={() => setShowThanks(false)} className="mt-3 w-full rounded-xl bg-slate-900 px-5 py-3 font-bold text-white transition hover:bg-slate-700">Tutup</button>
            <button type="button" onClick={() => router.back()} className="mt-3 w-full rounded-xl bg-slate-900 px-5 py-3 font-bold text-white transition hover:bg-slate-700">Kembali</button>
          </div>
        </div>
      )}

      <style jsx>{`@keyframes success-pop{0%{transform:scale(.4);opacity:0}70%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}}@keyframes success-ring{0%{transform:scale(.7);opacity:0}70%{transform:scale(1.2);opacity:.8}100%{transform:scale(1.45);opacity:0}}.success-badge{animation:success-pop .55s cubic-bezier(.34,1.56,.64,1) both}.success-ring{animation:success-ring 1.1s ease-out .2s both}`}</style>
    </main>
  );
}
