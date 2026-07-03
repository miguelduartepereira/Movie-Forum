import { NextResponse } from "next/server";
import { getMovieDetails, getMovieCredits } from "@/lib/tmdb";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tmdbId = Number(searchParams.get("tmdbId"));

  if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
    return NextResponse.json({ error: "Invalid tmdbId" }, { status: 400 });
  }

  try {
    const [details, credits] = await Promise.all([
      getMovieDetails(tmdbId),
      getMovieCredits(tmdbId),
    ]);
    return NextResponse.json({ ...details, ...credits });
  } catch (err) {
    console.error("TMDB movie fetch failed", err);
    return NextResponse.json({ error: "Movie fetch failed" }, { status: 502 });
  }
}
