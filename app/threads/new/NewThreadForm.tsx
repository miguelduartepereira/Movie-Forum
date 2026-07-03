"use client";

import { useEffect, useState } from "react";
import { Clapperboard, Loader2 } from "lucide-react";
import MovieAutocomplete from "@/components/MovieAutocomplete";
import { createThread } from "@/lib/actions/threads";
import type { TmdbMovieResult } from "@/lib/tmdb";

export default function NewThreadForm({
  initialTmdbId,
  initialTitle,
}: {
  initialTmdbId?: number;
  initialTitle?: string;
}) {
  const [title, setTitle] = useState("");
  const [movie, setMovie] = useState<TmdbMovieResult | null>(null);
  const [loadingMovie, setLoadingMovie] = useState(Boolean(initialTmdbId));
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initialTmdbId) return;

    let cancelled = false;
    setLoadingMovie(true);

    fetch(`/api/tmdb/movie?tmdbId=${initialTmdbId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: TmdbMovieResult | null) => {
        if (!cancelled && data) setMovie(data);
      })
      .finally(() => {
        if (!cancelled) setLoadingMovie(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialTmdbId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!movie) {
      setError("Pick a movie first");
      return;
    }

    setSubmitting(true);
    try {
      await createThread({
        title,
        tmdbId: movie.tmdbId,
        movieTitle: movie.title,
        posterPath: movie.posterPath,
        releaseYear: movie.releaseYear,
        genres: movie.genres,
        director: movie.director,
        cast: movie.cast,
      });
    } catch (err) {
      // Server Actions throw NEXT_REDIRECT internally on success; rethrow anything else.
      if (err instanceof Error && !err.message.includes("NEXT_REDIRECT")) {
        setError(err.message);
        setSubmitting(false);
      } else {
        throw err;
      }
    }
  }

  return (
    <div className="mx-auto max-w-xl py-10">
      <div className="mb-6 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-white">
          <Clapperboard size={18} />
        </span>
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          Start a new thread
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 rounded-lg bg-white p-6 shadow-sm dark:bg-neutral-900"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Movie
          </label>
          {loadingMovie ? (
            <div className="flex items-center gap-2 rounded-md border border-neutral-200 px-3 py-2 text-sm text-neutral-500 dark:border-neutral-700 dark:text-neutral-400">
              <Loader2 size={16} className="animate-spin" />
              Loading {initialTitle ?? "movie"}...
            </div>
          ) : (
            <MovieAutocomplete selected={movie} onSelect={setMovie} onClear={() => setMovie(null)} />
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Thread title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={3}
            maxLength={140}
            placeholder="What do you want to discuss?"
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-orange-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting || loadingMovie}
          className="rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
        >
          {submitting ? "Creating..." : "Create thread"}
        </button>
      </form>
    </div>
  );
}
