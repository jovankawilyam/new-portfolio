import { notFound } from "next/navigation";

import CheckoutFlow from "@/components/checkout/CheckoutFlow";
import { getPublicProduct } from "@/lib/payments/products";

export const metadata = {
  title: "Checkout | Jovanka Portfolio",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ item?: string }> }) {
  const { item } = await searchParams;
  const product = item ? getPublicProduct(item) : null;
  if (!product) notFound();
  return <CheckoutFlow product={product} />;
}
