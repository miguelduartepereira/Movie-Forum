import { getNowShowingMovies, tmdbPosterUrl } from "@/lib/tmdb";
import { getThreadIdsByTmdbIds } from "@/lib/threads";
import MovieCarousel from "./MovieCarousel";

export default async function NowShowingRow({ size = "md" }: { size?: "md" | "lg" }) {
  let movies;
  try {
    movies = await getNowShowingMovies();
  } catch {
    return null;
  }

  const threadIdByTmdbId = await getThreadIdsByTmdbIds(movies.map((m) => m.tmdbId));

  const items = movies.map((movie) => {
    const threadId = threadIdByTmdbId.get(movie.tmdbId);
    return {
      tmdbId: movie.tmdbId,
      title: movie.title,
      posterUrl: tmdbPosterUrl(movie.posterPath, size === "lg" ? "w342" : "w154"),
      voteAverage: movie.voteAverage,
      href: threadId ? `/search?tmdbId=${movie.tmdbId}&title=${encodeURIComponent(movie.title)}` : null,
    };
  });

  const isLarge = size === "lg";

  return (
    <div
      className={`rounded-lg bg-white shadow-sm dark:bg-neutral-900 ${
        isLarge ? "p-8 text-center" : "mb-6 p-5"
      }`}
    >
      <h2
        className={`font-semibold text-neutral-900 dark:text-neutral-100 ${
          isLarge ? "mb-2 text-3xl" : "mb-1 text-lg"
        }`}
      >
        In Theaters &amp; Streaming Now
      </h2>
      <p
        className={`text-neutral-500 dark:text-neutral-400 ${
          isLarge ? "mb-8 text-base" : "mb-4 text-sm"
        }`}
      >
        New releases and what&apos;s trending this week
      </p>

      <div className={isLarge ? "text-left" : ""}>
        <MovieCarousel items={items} size={size} />
      </div>
    </div>
  );
}
