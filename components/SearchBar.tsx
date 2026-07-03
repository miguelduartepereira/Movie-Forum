"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import type { TmdbMovieResult } from "@/lib/tmdb";

function posterUrl(posterPath: string | null) {
  return posterPath ? `https://image.tmdb.org/t/p/w92${posterPath}` : null;
}

export default function SearchBar({
  initialValue = "",
  autoFocus = false,
}: {
  initialValue?: string;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialValue);
  const [results, setResults] = useState<TmdbMovieResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/tmdb/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results ?? []);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelect(movie: TmdbMovieResult) {
    setQuery(movie.title);
    setOpen(false);
    setResults([]);
    router.push(`/search?tmdbId=${movie.tmdbId}&title=${encodeURIComponent(movie.title)}`);
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2.5 shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
        <Search size={18} className="text-neutral-400" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          autoFocus={autoFocus}
          placeholder="Search for a movie to find its threads..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500"
        />
        {loading && <Loader2 size={16} className="animate-spin text-neutral-400" />}
      </div>

      {open && query.trim() && (
        <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-md border border-neutral-200 bg-white shadow-lg dark:border-neutral-700 dark:bg-neutral-800">
          {results.length === 0 && !loading && (
            <p className="p-3 text-sm text-neutral-400">No movies found</p>
          )}
          {results.map((movie) => {
            const poster = posterUrl(movie.posterPath);
            return (
              <button
                key={movie.tmdbId}
                type="button"
                onClick={() => handleSelect(movie)}
                className="flex w-full items-center gap-3 p-2.5 text-left hover:bg-neutral-50 dark:hover:bg-neutral-700"
              >
                {poster ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={poster} alt={movie.title} className="h-12 w-8 rounded object-cover" />
                ) : (
                  <div className="flex h-12 w-8 items-center justify-center rounded bg-neutral-200 text-[10px] text-neutral-400 dark:bg-neutral-700">
                    N/A
                  </div>
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {movie.title}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {movie.releaseYear ?? "Unknown year"}
                    {movie.genres.length > 0 ? ` · ${movie.genres.join(", ")}` : ""}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
