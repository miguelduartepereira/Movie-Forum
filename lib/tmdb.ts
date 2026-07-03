const TMDB_API_BASE_URL = process.env.TMDB_API_BASE_URL ?? "https://api.themoviedb.org/3";
const TMDB_API_KEY = process.env.TMDB_API_KEY;

export type TmdbMovieResult = {
  tmdbId: number;
  title: string;
  posterPath: string | null;
  releaseYear: number | null;
  genres: string[];
  director?: string | null;
  cast?: string[];
};

export type TmdbCredits = {
  director: string | null;
  cast: string[];
};

type TmdbGenre = { id: number; name: string };

let genreMapPromise: Promise<Map<number, string>> | null = null;

async function getGenreMap(): Promise<Map<number, string>> {
  if (!genreMapPromise) {
    genreMapPromise = fetch(
      `${TMDB_API_BASE_URL}/genre/movie/list?api_key=${TMDB_API_KEY}&language=en-US`
    )
      .then((res) => res.json())
      .then((data: { genres: TmdbGenre[] }) => new Map(data.genres.map((g) => [g.id, g.name])));
  }
  return genreMapPromise;
}

export async function searchMovies(query: string): Promise<TmdbMovieResult[]> {
  if (!TMDB_API_KEY) {
    throw new Error("TMDB_API_KEY is not configured");
  }
  if (!query.trim()) return [];

  const [searchRes, genreMap] = await Promise.all([
    fetch(
      `${TMDB_API_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(
        query
      )}&include_adult=false&language=en-US&page=1`
    ),
    getGenreMap(),
  ]);

  if (!searchRes.ok) {
    throw new Error(`TMDB search failed with status ${searchRes.status}`);
  }

  const data: {
    results: {
      id: number;
      title: string;
      poster_path: string | null;
      release_date: string | null;
      genre_ids: number[];
    }[];
  } = await searchRes.json();

  return data.results.slice(0, 8).map((movie) => ({
    tmdbId: movie.id,
    title: movie.title,
    posterPath: movie.poster_path,
    releaseYear: movie.release_date ? Number(movie.release_date.slice(0, 4)) : null,
    genres: movie.genre_ids.map((id) => genreMap.get(id)).filter((g): g is string => Boolean(g)),
  }));
}

export type TmdbNowShowingMovie = {
  tmdbId: number;
  title: string;
  posterPath: string | null;
  voteAverage: number;
};

type TmdbListResponse = {
  results: {
    id: number;
    title: string;
    poster_path: string | null;
    vote_average: number;
  }[];
};

/** Combines "now playing in theaters" with this week's trending movies, deduplicated. */
export async function getNowShowingMovies(): Promise<TmdbNowShowingMovie[]> {
  if (!TMDB_API_KEY) {
    throw new Error("TMDB_API_KEY is not configured");
  }

  const [nowPlayingRes, trendingRes] = await Promise.all([
    fetch(`${TMDB_API_BASE_URL}/movie/now_playing?api_key=${TMDB_API_KEY}&language=en-US&page=1`, {
      next: { revalidate: 3600 },
    }),
    fetch(`${TMDB_API_BASE_URL}/trending/movie/week?api_key=${TMDB_API_KEY}&language=en-US`, {
      next: { revalidate: 3600 },
    }),
  ]);

  if (!nowPlayingRes.ok || !trendingRes.ok) {
    throw new Error("TMDB now-showing fetch failed");
  }

  const [nowPlaying, trending]: [TmdbListResponse, TmdbListResponse] = await Promise.all([
    nowPlayingRes.json(),
    trendingRes.json(),
  ]);

  const seen = new Set<number>();
  const combined: TmdbNowShowingMovie[] = [];

  for (const movie of [...nowPlaying.results, ...trending.results]) {
    if (seen.has(movie.id)) continue;
    seen.add(movie.id);
    combined.push({
      tmdbId: movie.id,
      title: movie.title,
      posterPath: movie.poster_path,
      voteAverage: movie.vote_average,
    });
  }

  return combined.slice(0, 20);
}

export function tmdbPosterUrl(posterPath: string | null, size: "w92" | "w154" | "w342" = "w154") {
  if (!posterPath) return null;
  return `https://image.tmdb.org/t/p/${size}${posterPath}`;
}

export async function getMovieDetails(tmdbId: number): Promise<TmdbMovieResult> {
  if (!TMDB_API_KEY) {
    throw new Error("TMDB_API_KEY is not configured");
  }

  const res = await fetch(`${TMDB_API_BASE_URL}/movie/${tmdbId}?api_key=${TMDB_API_KEY}&language=en-US`);
  if (!res.ok) {
    throw new Error(`TMDB details fetch failed with status ${res.status}`);
  }

  const data: {
    id: number;
    title: string;
    poster_path: string | null;
    release_date: string | null;
    genres: TmdbGenre[];
  } = await res.json();

  return {
    tmdbId: data.id,
    title: data.title,
    posterPath: data.poster_path,
    releaseYear: data.release_date ? Number(data.release_date.slice(0, 4)) : null,
    genres: data.genres.map((g) => g.name),
  };
}

export async function getMovieCredits(tmdbId: number): Promise<TmdbCredits> {
  if (!TMDB_API_KEY) {
    throw new Error("TMDB_API_KEY is not configured");
  }

  const res = await fetch(
    `${TMDB_API_BASE_URL}/movie/${tmdbId}/credits?api_key=${TMDB_API_KEY}&language=en-US`
  );
  if (!res.ok) {
    throw new Error(`TMDB credits fetch failed with status ${res.status}`);
  }

  const data: {
    cast: { name: string; order: number }[];
    crew: { name: string; job: string }[];
  } = await res.json();

  const director = data.crew.find((member) => member.job === "Director")?.name ?? null;
  const cast = data.cast
    .slice()
    .sort((a, b) => a.order - b.order)
    .slice(0, 4)
    .map((member) => member.name);

  return { director, cast };
}
