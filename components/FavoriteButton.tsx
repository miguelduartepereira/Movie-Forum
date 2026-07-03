"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toggleFavorite } from "@/lib/actions/favorites";

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

const VARIANT_CLASS = {
  rail: "flex w-20 shrink-0 flex-col items-center justify-center gap-1 border-l border-black/5 dark:border-white/10",
  inline: "flex items-center gap-1.5 rounded-md border border-neutral-200 px-3 py-1.5 dark:border-neutral-700",
};

export default function FavoriteButton({
  threadId,
  initialFavorited,
  initialCount,
  loggedIn,
  variant = "rail",
}: {
  threadId: string;
  initialFavorited: boolean;
  initialCount: number;
  loggedIn: boolean;
  variant?: "rail" | "inline";
}) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);

  const baseClass = VARIANT_CLASS[variant];
  const iconSize = variant === "rail" ? 22 : 16;

  if (!loggedIn) {
    return (
      <a
        href="/login"
        title="Log in to favorite this thread"
        className={`${baseClass} text-neutral-300 hover:bg-neutral-50 dark:text-neutral-600 dark:hover:bg-neutral-800`}
      >
        <Heart size={iconSize} />
        <span className="text-sm font-semibold">{formatCount(count)}</span>
      </a>
    );
  }

  async function handleClick() {
    const next = !favorited;
    setFavorited(next);
    setCount((c) => (next ? c + 1 : c - 1));
    setPending(true);
    try {
      const result = await toggleFavorite(threadId);
      setFavorited(result.favorited);
    } catch {
      setFavorited(!next);
      setCount((c) => (next ? c - 1 : c + 1));
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={pending}
      aria-pressed={favorited}
      aria-label="Toggle favorite"
      className={`${baseClass} text-neutral-400 transition hover:bg-neutral-50 disabled:opacity-60 dark:hover:bg-neutral-800`}
    >
      <Heart size={iconSize} className={favorited ? "fill-orange-500 text-orange-500" : ""} />
      <span
        className={`text-sm font-semibold ${
          favorited ? "text-orange-500" : "text-neutral-500 dark:text-neutral-400"
        }`}
      >
        {formatCount(count)}
      </span>
    </button>
  );
}
