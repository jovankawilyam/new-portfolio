import "server-only";

import crypto from "node:crypto";

const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";
const apiBase = isProduction ? "https://app.midtrans.com" : "https://app.sandbox.midtrans.com";

export function getSnapScriptUrl() {
  return `${apiBase}/snap/snap.js`;
}

function getServerKey() {
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key) throw new Error("MIDTRANS_SERVER_KEY is not configured.");
  return key;
}

function getSignatureSecret() {
  return process.env.MIDTRANS_SIGNATURE_SECRET || getServerKey();
}

function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}

export async function createSnapTransaction(input: {
  orderId: string;
  amount: number;
  itemName: string;
}) {
  const response = await fetch(`${apiBase}/snap/v1/transactions`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${getServerKey()}:`).toString("base64")}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: input.orderId,
        gross_amount: input.amount,
      },
      item_details: [{
        id: input.orderId,
        price: input.amount,
        quantity: 1,
        name: input.itemName.slice(0, 50),
      }],
      enabled_payments: ["qris"],
      callbacks: {
        finish: `${getSiteUrl()}/checkout/status`,
      },
    }),
  });

  const data = await response.json() as { token?: string; redirect_url?: string; error_messages?: string[] };
  if (!response.ok || !data.token || !data.redirect_url) {
    throw new Error(data.error_messages?.join(", ") || "Midtrans transaction creation failed.");
  }
  return { token: data.token, redirectUrl: data.redirect_url };
}

export function verifyNotificationSignature(input: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}) {
  const expected = crypto
    .createHash("sha512")
    .update(`${input.orderId}${input.statusCode}${input.grossAmount}${getSignatureSecret()}`)
    .digest("hex");
  const received = Buffer.from(input.signatureKey);
  const expectedBuffer = Buffer.from(expected);
  return received.length === expectedBuffer.length && crypto.timingSafeEqual(expectedBuffer, received);
}

export async function fetchMidtransStatus(orderId: string) {
  const response = await fetch(`${apiBase}/v2/${encodeURIComponent(orderId)}/status`, {
    headers: {
      Authorization: `Basic ${Buffer.from(`${getServerKey()}:`).toString("base64")}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });
  const data = await response.json() as Record<string, string>;
  if (!response.ok) throw new Error(data.status_message || "Midtrans status lookup failed.");
  return data;
}

export function mapMidtransStatus(status: string, fraudStatus?: string) {
  if (status === "settlement" || (status === "capture" && fraudStatus !== "challenge")) return "paid" as const;
  if (status === "expire") return "expired" as const;
  if (status === "deny" || status === "cancel" || status === "failure") return "failed" as const;
  return "pending" as const;
}
