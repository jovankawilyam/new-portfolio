import "server-only";

export type ProductKind = "game" | "photobooth";

export type PaidProduct = {
  slug: string;
  kind: ProductKind;
  title: string;
  description: string;
  image: string;
  href: string;
  price: number;
  active?: boolean;
};

export const paidProducts: PaidProduct[] = [
  {
    slug: "pic-game-puzzle",
    kind: "game",
    title: "Pic Game Puzzle",
    description: "Play with puzzle and camera, fun to play with friends.",
    image: "/images/puzzle-cam.png",
    href: "https://pic-puzzle-cam.vercel.app/",
    price: 100000,
  },
  {
    slug: "cyber-connect",
    kind: "game",
    title: "Cyber Connect",
    description: "Connect nodes to create secure pathways across a futuristic network grid.",
    image: "/images/cyber.png",
    href: "https://cyber-connect-cam.vercel.app/",
    price: 100000,
  },
  {
    slug: "mounth-battle",
    kind: "game",
    title: "Mounth Battle",
    description: "Aim your mouth at the target.",
    image: "/images/mounth-battle.png",
    href: "https://mounth-battle.vercel.app/",
    price: 100000,
  },
  {
    slug: "gesture-rush",
    kind: "game",
    title: "Gesture Rush",
    description: "Test your finger rhythm and speed.",
    image: "/images/gesture-rush.png",
    href: "https://gesture-rush.vercel.app/",
    price: 100000,
  },
  {
    slug: "adu-jari",
    kind: "game",
    title: "Adu Jari",
    description: "Test your finger rhythm and speed.",
    image: "/images/adu-jari.png",
    href: "https://adu-jari.vercel.app/",
    price: 100000,
  },
  {
    slug: "duel-kata",
    kind: "game",
    title: "Duel Kata",
    description: "Test your vocabulary and speed.",
    image: "/images/adu-kata.png",
    href: "https://adu-kata.vercel.app/",
    price: 100000,
  },
  {
    slug: "photobooth-ibik",
    kind: "photobooth",
    title: "Photobooth IBIK",
    description: "Retro-styled photobooth with classic framing.",
    image: "/images/vintage.png",
    href: "https://photobooth-vintage.vercel.app/",
    price: 100000,
  },
  {
    slug: "photobooth-bounty",
    kind: "photobooth",
    title: "Photobooth Bounty",
    description: "Browser-based photobooth with themed output.",
    image: "/images/bounty.png",
    href: "https://photobooth-bounty.vercel.app/",
    price: 100000,
  },
  {
    slug: "photobooth-birthday",
    kind: "photobooth",
    title: "Photobooth Birthday",
    description: "Browser-based photobooth with themed output.",
    image: "/images/photobooth-birthday.png",
    href: "https://birthday-nayla.vercel.app/",
    price: 100000,
  },
  {
    slug: "photobooth-rindubooth",
    kind: "photobooth",
    title: "Photobooth RinduBooth",
    description: "Browser-based photobooth for LDR couples with shared room codes, turn-based camera capture, filters, and downloadable 6-shot strips.",
    image: "/images/rindubooth.png",
    href: "https://rindubooth.vercel.app/",
    price: 100000,
  },
];

export function getPaidProduct(slug: string) {
  return paidProducts.find((product) => product.slug === slug && product.active !== false);
}

export function getPlayUrl(kind: string, slug: string | null) {
  if (!slug) return null;
  const product = getPaidProduct(slug);
  return product?.kind === kind ? product.href : null;
}

export function getPublicProduct(slug: string) {
  const product = getPaidProduct(slug);
  if (!product) return null;
  return Object.fromEntries(
    Object.entries(product).filter(([key]) => key !== "href"),
  ) as Omit<PaidProduct, "href">;
}
