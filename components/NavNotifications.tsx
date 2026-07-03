"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Heart, Clapperboard } from "lucide-react";

type FavoriteThread = {
  id: string;
  title: string;
  lastActivityAt: Date;
  movie: { title: string; posterPath: string | null } | null;
  _count: { comments: number };
};

function posterUrl(posterPath: string | null) {
  return posterPath ? `https://image.tmdb.org/t/p/w92${posterPath}` : null;
}

function timeAgo(date: Date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

import { seenKey } from "./MarkThreadSeen";

// Stores { [threadId]: ISO timestamp } — lastActivityAt when the user last checked each thread
function readSeen(userId: string): Record<string, string> {
  try {
    const raw = localStorage.getItem(seenKey(userId));
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function writeSeen(userId: string, seen: Record<string, string>) {
  try {
    localStorage.setItem(seenKey(userId), JSON.stringify(seen));
  } catch {}
}

export default function NavNotifications({
  favorites,
  userId,
}: {
  favorites: FavoriteThread[];
  userId: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [seen, setSeen] = useState<Record<string, string>>({});
  // syncedFavorites tracks which prop reference has been synced from localStorage.
  // Badge is hidden until this matches the current prop — prevents stale-state flash.
  const [syncedFavorites, setSyncedFavorites] = useState<FavoriteThread[] | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // On mount and whenever favorites change (soft navigation), re-sync from localStorage.
  // MarkThreadSeen updates localStorage when visiting a thread; re-reading here picks that up.
  useEffect(() => {
    if (userId) setSeen(readSeen(userId));
    setSyncedFavorites(favorites);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [favorites]);

  const isSynced = syncedFavorites === favorites;

  // A thread is unread if it has activity newer than the last time the user checked it
  const unreadIds = new Set(
    favorites
      .filter((f) => {
        const seenAt = seen[f.id];
        if (!seenAt) return true;
        return new Date(f.lastActivityAt) > new Date(seenAt);
      })
      .map((f) => f.id)
  );
  const unreadCount = unreadIds.size;
  // After clearing, only show threads with new activity since the clear
  const displayFavorites = cleared ? favorites.filter((f) => unreadIds.has(f.id)) : favorites;

  function markAllSeen() {
    if (!userId) return;
    const next: Record<string, string> = { ...seen };
    for (const f of favorites) {
      next[f.id] = new Date(f.lastActivityAt).toISOString();
    }
    setSeen(next);
    writeSeen(userId, next);
  }

  function handleOpen() {
    const opening = !open;
    setOpen(opening);
    if (!opening) markAllSeen(); // mark seen when closing, not when opening
  }

  function clearAll() {
    markAllSeen();
    setCleared(true);
  }

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        markAllSeen();
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        markAllSeen();
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        aria-label="Favorites"
        onClick={handleOpen}
        className="relative text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
      >
        <Bell size={20} />
        {userId && isSynced && unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-30 mt-3 w-80 overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-lg dark:border-neutral-700 dark:bg-neutral-800">
          <div className="flex items-center gap-2 border-b border-neutral-100 px-4 py-3 dark:border-neutral-700">
            <Heart size={14} className="text-orange-500" />
            <span className="flex-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Favorited Threads
            </span>
            {userId && displayFavorites.length > 0 && (
              <button
                onClick={clearAll}
                className="text-xs text-neutral-400 hover:text-orange-500 dark:text-neutral-500 dark:hover:text-orange-400"
              >
                Clear all
              </button>
            )}
          </div>

          {!userId ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                <a href="/login" className="font-medium text-orange-500 hover:underline">
                  Log in
                </a>{" "}
                to see your favorites here.
              </p>
            </div>
          ) : displayFavorites.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <Clapperboard size={24} className="mx-auto mb-2 text-neutral-300 dark:text-neutral-600" />
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                No favorites yet. Star a thread to find it here.
              </p>
            </div>
          ) : (
            <>
              <ul>
                {displayFavorites.map((thread) => {
                  const poster = posterUrl(thread.movie?.posterPath ?? null);
                  const isUnread = unreadIds.has(thread.id);
                  return (
                    <li key={thread.id}>
                      <a
                        href={`/threads/${thread.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          setOpen(false);
                          router.push(`/threads/${thread.id}`);
                        }}
                        className={`flex items-center gap-3 px-4 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-700 ${
                          isUnread ? "bg-orange-50 dark:bg-orange-950/20" : ""
                        }`}
                      >
                        {poster ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={poster}
                            alt={thread.movie?.title ?? ""}
                            className="h-10 w-7 flex-shrink-0 rounded object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-7 flex-shrink-0 items-center justify-center rounded bg-neutral-200 text-[9px] text-neutral-400 dark:bg-neutral-700">
                            N/A
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className={`truncate text-sm font-medium ${isUnread ? "text-neutral-900 dark:text-neutral-100" : "text-neutral-600 dark:text-neutral-300"}`}>
                            {thread.title}
                          </p>
                          <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                            {thread.movie?.title} · {thread._count.comments} replies
                          </p>
                        </div>
                        <div className="flex flex-shrink-0 flex-col items-end gap-1">
                          <span className="text-xs text-neutral-400 dark:text-neutral-500">
                            {timeAgo(thread.lastActivityAt)}
                          </span>
                          {isUnread && (
                            <span className="h-2 w-2 rounded-full bg-orange-500" />
                          )}
                        </div>
                      </a>
                    </li>
                  );
                })}
              </ul>
              <div className="border-t border-neutral-100 px-4 py-2 dark:border-neutral-700">
                <a
                  href="/favorites"
                  onClick={() => setOpen(false)}
                  className="block text-center text-xs font-medium text-orange-500 hover:underline"
                >
                  View all favorites
                </a>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
