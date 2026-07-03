import { NextResponse } from "next/server";
import { getMovieCredits } from "@/lib/tmdb";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tmdbId = Number(searchParams.get("tmdbId"));

  if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
    return NextResponse.json({ error: "Invalid tmdbId" }, { status: 400 });
  }

  try {
    const credits = await getMovieCredits(tmdbId);
    return NextResponse.json(credits);
  } catch (err) {
    console.error("TMDB credits fetch failed", err);
    return NextResponse.json({ error: "Credits fetch failed" }, { status: 502 });
  }
}
