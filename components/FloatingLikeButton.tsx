"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import CommentsDrawer from "./CommentsDrawer";

const LIKE_STORAGE_KEY = "web_portfolio_liked";
const LIKE_COUNT_STORAGE_KEY = "web_portfolio_like_count";
const LIKE_SESSION_STORAGE_KEY = "web_portfolio_like_session";
const MAX_LIKES_PER_USER = 10;
const API_ROUTE = "/api/like";

type LikeApiResponse = { ok?: boolean; message?: string; error?: string; likes?: number; totalLikes?: number; total?: number; count?: number };

function readLikeCount(data: LikeApiResponse) {
  const value = data.totalLikes ?? data.likes ?? data.total ?? data.count ?? 0;
  return Number.isFinite(value) ? value : 0;
}

function getLikeSessionId() {
  const stored = localStorage.getItem(LIKE_SESSION_STORAGE_KEY);
  if (stored) return stored;
  const id = crypto.randomUUID();
  localStorage.setItem(LIKE_SESSION_STORAGE_KEY, id);
  return id;
}

export default function FloatingLikeButton() {
  const [totalLikes, setTotalLikes] = useState(0);
  const [userLikeCount, setUserLikeCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showFlyingNumber, setShowFlyingNumber] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const animationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    async function loadLikes() {
      const stored = Number(localStorage.getItem(LIKE_COUNT_STORAGE_KEY) || 0);
      if (mounted) setUserLikeCount(Number.isFinite(stored) ? Math.max(0, Math.min(MAX_LIKES_PER_USER, stored)) : 0);
      try {
        const response = await fetch(API_ROUTE);
        const data = await response.json() as LikeApiResponse;
        if (mounted) setTotalLikes(readLikeCount(data));
      } catch {
        if (mounted) setTotalLikes(0);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    loadLikes();
    return () => { mounted = false; if (animationTimerRef.current) clearTimeout(animationTimerRef.current); };
  }, []);

  async function handleLike() {
    if (userLikeCount >= MAX_LIKES_PER_USER || isLoading) return;
    setIsLoading(true);
    setTotalLikes((value) => value + 1);
    setUserLikeCount((value) => value + 1);
    setShowFlyingNumber(true);
    animationTimerRef.current = setTimeout(() => setShowFlyingNumber(false), 1000);
    try {
      const response = await fetch(API_ROUTE, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "like", page: document.title || "Portfolio", pathname: window.location.pathname, userAgent: navigator.userAgent, referrer: document.referrer, sessionId: getLikeSessionId() }) });
      const data = await response.json() as LikeApiResponse;
      if (!response.ok || data.ok === false) throw new Error(data.message || data.error || "Failed to save like");
      localStorage.setItem(LIKE_STORAGE_KEY, "true");
      localStorage.setItem(LIKE_COUNT_STORAGE_KEY, String(Math.min(MAX_LIKES_PER_USER, userLikeCount + 1)));
    } catch {
      setTotalLikes((value) => Math.max(0, value - 1));
      setUserLikeCount((value) => Math.max(0, value - 1));
      setShowFlyingNumber(false);
    } finally {
      setIsLoading(false);
    }
  }

  const isAtLimit = userLikeCount >= MAX_LIKES_PER_USER;
  return <>
    <div className="fixed bottom-5 right-5 z-50 flex flex-row items-center gap-3 sm:bottom-7 sm:right-7">
      <Link href="/support" aria-label="Support me" title="Support me" className="group grid h-[52px] w-[52px] place-items-center rounded-full border border-white/15 bg-white/10 text-2xl text-white shadow-2xl backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-amber-300/70 hover:bg-amber-500/20 hover:text-amber-100 sm:h-14 sm:w-14"><span aria-hidden="true" className="leading-none transition-transform duration-300 group-hover:scale-110">☕</span></Link>
      <button type="button" aria-label="Open comments" title="Open comments" onClick={() => setIsCommentsOpen(true)} className="group grid h-[52px] w-[52px] place-items-center rounded-full border border-white/15 bg-white/10 text-2xl text-white shadow-2xl backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-blue-300/70 hover:bg-blue-500/20 hover:text-blue-100 sm:h-14 sm:w-14">💬</button>
      <div className="relative">{showFlyingNumber && <span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 text-base font-bold text-rose-400 secret-like-float">+1</span>}<button type="button" aria-label={isAtLimit ? `Kuota apresiasi habis. Total likes ${totalLikes}` : `Kirim apresiasi. Sisa ${MAX_LIKES_PER_USER - userLikeCount} kali`} title={isAtLimit ? "Kuota apresiasi habis" : "Kirim apresiasi"} disabled={isAtLimit || isLoading} onClick={handleLike} className={`group grid h-[52px] w-[52px] place-items-center rounded-full border text-2xl shadow-2xl backdrop-blur-md transition-all duration-300 sm:h-14 sm:w-14 ${isAtLimit ? "border-rose-400 bg-rose-500/80" : "border-white/15 bg-white/10 hover:-translate-y-1 hover:border-rose-300/70 hover:bg-rose-500/20"}`}><Image src="/images/klik-me.png" alt="Like" aria-hidden="true" width={48} height={48} className="h-12 w-12 object-contain transition-transform duration-300 group-hover:scale-110 sm:h-9 sm:w-9" /></button></div>
    </div>
    <CommentsDrawer isOpen={isCommentsOpen} setIsOpen={setIsCommentsOpen} />
    <style jsx global>{`@keyframes secret-like-float-up{0%{opacity:0;transform:translate(-50%,0) scale(.85)}18%{opacity:1;transform:translate(-50%,-14px) scale(1)}100%{opacity:0;transform:translate(-50%,-58px) scale(1.1)}}.secret-like-float{animation:secret-like-float-up 1s ease-out forwards}`}</style>
  </>;
}
