"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Search, X } from "lucide-react";
import type { TmdbMovieResult } from "@/lib/tmdb";

function posterUrl(posterPath: string | null) {
  return posterPath ? `https://image.tmdb.org/t/p/w92${posterPath}` : null;
}

export default function MovieAutocomplete({
  selected,
  onSelect,
  onClear,
}: {
  selected: TmdbMovieResult | null;
  onSelect: (movie: TmdbMovieResult) => void;
  onClear: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TmdbMovieResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectingId, setSelectingId] = useState<number | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function handleSelect(movie: TmdbMovieResult) {
    setSelectingId(movie.tmdbId);
    try {
      const res = await fetch(`/api/tmdb/credits?tmdbId=${movie.tmdbId}`);
      const credits = res.ok ? await res.json() : { director: null, cast: [] };
      onSelect({ ...movie, director: credits.director, cast: credits.cast });
    } catch {
      onSelect(movie);
    } finally {
      setSelectingId(null);
      setQuery("");
      setResults([]);
      setOpen(false);
    }
  }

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

  if (selected) {
    const poster = posterUrl(selected.posterPath);
    return (
      <div className="flex items-center gap-3 rounded-md border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-800">
        {poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={poster} alt={selected.title} className="h-16 w-11 rounded object-cover" />
        ) : (
          <div className="flex h-16 w-11 items-center justify-center rounded bg-neutral-200 text-xs text-neutral-400 dark:bg-neutral-700">
            N/A
          </div>
        )}
        <div className="flex-1">
          <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            {selected.title}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {selected.releaseYear ?? "Unknown year"}
            {selected.genres.length > 0 ? ` · ${selected.genres.join(", ")}` : ""}
          </p>
          {selected.director && (
            <p className="text-xs text-neutral-400 dark:text-neutral-500">
              Dir. {selected.director}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClear}
          className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
          aria-label="Change movie"
        >
          <X size={18} />
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-2 rounded-md border border-neutral-200 px-3 py-2 dark:border-neutral-700">
        <Search size={16} className="text-neutral-400" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search for a movie..."
          className="w-full text-sm outline-none dark:bg-transparent dark:text-neutral-100 dark:placeholder:text-neutral-500"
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
                disabled={selectingId !== null}
                onClick={() => handleSelect(movie)}
                className="flex w-full items-center gap-3 p-2.5 text-left hover:bg-neutral-50 disabled:opacity-60 dark:hover:bg-neutral-700"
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
                {selectingId === movie.tmdbId && (
                  <Loader2 size={14} className="animate-spin text-neutral-400" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
