import "server-only";

import { getPaidProduct } from "@/lib/payments/products";

export const DONATION_MINIMUM = 1000;
export const DONATION_MAXIMUM = 10000000;

export const promoCodes = {
  JOJOGG: { discount: 70000, message: "Kupon JOJOGG aktif!" },
  WLYM01: { discount: 50000, message: "Kupon WLYM01 aktif!" },
  VIPJWM: { discount: "full", message: "Kupon VIPJWM aktif!" },
} as const;

export type PaymentInput = {
  kind: "game" | "photobooth" | "donation";
  itemSlug?: string;
  donationAmount?: number;
  promoCode?: string;
};

export type Quote = {
  originalAmount: number;
  discount: number;
  amount: number;
  promoCode: string | null;
  itemName: string;
  itemSlug: string | null;
  kind: PaymentInput["kind"];
};

function normalizePromoCode(value?: string) {
  const code = value?.trim().toUpperCase();
  return code && code in promoCodes ? code as keyof typeof promoCodes : null;
}

export function getQuote(input: PaymentInput): Quote {
  if (input.kind === "donation") {
    const amount = Number(input.donationAmount);
    if (!Number.isInteger(amount) || amount < DONATION_MINIMUM || amount > DONATION_MAXIMUM) {
      throw new Error(`Nominal donasi harus antara Rp ${DONATION_MINIMUM.toLocaleString("id-ID")} dan Rp ${DONATION_MAXIMUM.toLocaleString("id-ID")}.`);
    }
    return {
      originalAmount: amount,
      discount: 0,
      amount,
      promoCode: null,
      itemName: "Donasi",
      itemSlug: null,
      kind: input.kind,
    };
  }

  if (!input.itemSlug) throw new Error("Produk pembayaran tidak ditemukan.");
  const product = getPaidProduct(input.itemSlug);
  if (!product || product.kind !== input.kind) throw new Error("Produk pembayaran tidak valid.");

  const code = normalizePromoCode(input.promoCode);
  const promo = code ? promoCodes[code] : null;
  const discount = promo?.discount === "full" ? product.price : Math.min(promo?.discount ?? 0, product.price);

  return {
    originalAmount: product.price,
    discount,
    amount: product.price - discount,
    promoCode: code,
    itemName: product.title,
    itemSlug: product.slug,
    kind: input.kind,
  };
}
