"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

function scoreColor(percent: number) {
  if (percent >= 60) return "text-green-600 dark:text-green-400";
  return "text-red-600 dark:text-red-400";
}

export type CarouselItem = {
  tmdbId: number;
  title: string;
  posterUrl: string | null;
  voteAverage: number;
  href: string | null;
};

const SIZE_CLASSES = {
  md: {
    arrow: "h-36 w-10",
    poster: "h-36 w-24",
    item: "w-24",
    title: "text-xs",
    score: "text-xs",
  },
  lg: {
    arrow: "h-72 w-14",
    poster: "h-72 w-48",
    item: "w-48",
    title: "text-base",
    score: "text-sm",
  },
};

export default function MovieCarousel({
  items,
  size = "md",
}: {
  items: CarouselItem[];
  size?: "md" | "lg";
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const classes = SIZE_CLASSES[size];

  function updateArrows() {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }

  useEffect(() => {
    updateArrows();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateArrows);
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, []);

  function scrollByPage(direction: 1 | -1) {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
  }

  return (
    <div className="group relative">
      {canScrollLeft && (
        <button
          aria-label="Scroll left"
          onClick={() => scrollByPage(-1)}
          className={`absolute left-0 top-0 z-10 flex items-center justify-center bg-gradient-to-r from-white to-transparent opacity-0 transition-opacity group-hover:opacity-100 dark:from-neutral-900 ${classes.arrow}`}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-700 shadow-md dark:bg-neutral-800 dark:text-neutral-200">
            <ChevronLeft size={18} />
          </span>
        </button>
      )}

      <div
        ref={scrollerRef}
        className="no-scrollbar flex gap-4 overflow-x-auto scroll-smooth pb-2"
      >
        {items.map((item) => {
          const percent = Math.round(item.voteAverage * 10);

          const poster = (
            <div
              className={`relative shrink-0 overflow-hidden rounded-md bg-neutral-200 dark:bg-neutral-700 ${classes.poster} ${
                !item.href ? "group/poster" : ""
              }`}
            >
              {item.posterUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.posterUrl} alt={item.title} className="h-full w-full object-cover" />
              )}
              {!item.href && (
                <a
                  href={`/threads/new?tmdbId=${item.tmdbId}&title=${encodeURIComponent(item.title)}`}
                  className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover/poster:bg-black/60 group-hover/poster:opacity-100"
                >
                  <span className="flex items-center gap-1 rounded-md bg-orange-500 px-2.5 py-1.5 text-xs font-semibold text-white shadow-md">
                    <Plus size={14} />
                    Create a thread
                  </span>
                </a>
              )}
            </div>
          );

          const caption = (
            <>
              <p
                className={`mt-1.5 line-clamp-2 font-medium text-neutral-800 dark:text-neutral-200 ${classes.item} ${classes.title}`}
              >
                {item.title}
              </p>
              {item.voteAverage > 0 && (
                <p className={`font-semibold ${scoreColor(percent)} ${classes.score}`}>
                  {percent}%
                </p>
              )}
            </>
          );

          return item.href ? (
            <a
              key={item.tmdbId}
              href={item.href}
              className={`flex shrink-0 flex-col ${classes.item}`}
            >
              {poster}
              {caption}
            </a>
          ) : (
            <div
              key={item.tmdbId}
              className={`flex shrink-0 flex-col cursor-default ${classes.item}`}
            >
              {poster}
              {caption}
            </div>
          );
        })}
      </div>

      {canScrollRight && (
        <button
          aria-label="Scroll right"
          onClick={() => scrollByPage(1)}
          className={`absolute right-0 top-0 z-10 flex items-center justify-end bg-gradient-to-l from-white to-transparent opacity-0 transition-opacity group-hover:opacity-100 dark:from-neutral-900 ${classes.arrow}`}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-neutral-700 shadow-md dark:bg-neutral-800 dark:text-neutral-200">
            <ChevronRight size={18} />
          </span>
        </button>
      )}
    </div>
  );
}
