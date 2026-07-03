import { colorFromSeed } from "@/lib/colors";
import { Clapperboard } from "lucide-react";
import { tmdbPosterUrl } from "@/lib/tmdb";

export default function PosterThumb({
  seed,
  title,
  className = "",
  posterPath,
  size = "w154",
}: {
  seed: string;
  title: string;
  className?: string;
  posterPath?: string | null;
  size?: "w92" | "w154" | "w342";
}) {
  const posterUrl = tmdbPosterUrl(posterPath ?? null, size);

  if (posterUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={posterUrl}
        alt={title}
        className={`shrink-0 rounded-md object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex shrink-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-md text-white ${className}`}
      style={{
        background: `linear-gradient(160deg, ${colorFromSeed(seed)}, ${colorFromSeed(
          seed + "-b"
        )})`,
      }}
      title={title}
    >
      <Clapperboard className="opacity-80" size={20} />
    </div>
  );
}
