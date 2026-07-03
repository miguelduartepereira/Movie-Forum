import { Eye, MessageSquare, MoreHorizontal, Share2 } from "lucide-react";
import Avatar from "./Avatar";
import PosterThumb from "./PosterThumb";
import FavoriteButton from "./FavoriteButton";
import { formatRelativeTime } from "@/lib/utils";

export type ThreadCardData = {
  id: string;
  title: string;
  createdAt: Date;
  author: { username: string; avatarUrl?: string | null };
  movie: {
    title: string;
    releaseYear: number | null;
    genres: string[];
    director?: string | null;
    cast?: string[];
    posterPath?: string | null;
  };
  commentCount: number;
  viewCount: number;
  favoriteCount: number;
  favorited: boolean;
};

export default function ThreadCard({
  thread,
  loggedIn,
}: {
  thread: ThreadCardData;
  loggedIn: boolean;
}) {
  return (
    <article className="flex border-b border-black/5 last:border-b-0 dark:border-white/10">
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Avatar
              name={thread.author.username}
              seed={thread.author.username}
              size={28}
              avatarUrl={thread.author.avatarUrl}
            />
            <a
              href={`/profile/${thread.author.username}`}
              className="text-sm font-medium text-neutral-800 hover:underline dark:text-neutral-200"
            >
              {thread.author.username}
            </a>
            <span className="text-sm text-neutral-400">
              · {formatRelativeTime(thread.createdAt)}
            </span>
          </div>
          <button
            aria-label="More options"
            className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
          >
            <MoreHorizontal size={18} />
          </button>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div>
            <a
              href={`/threads/${thread.id}`}
              className="text-base font-semibold text-neutral-900 hover:underline dark:text-neutral-100"
            >
              {thread.title}
            </a>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {thread.movie.title}
              {thread.movie.releaseYear ? ` (${thread.movie.releaseYear})` : ""}
              {thread.movie.genres.length > 0 && (
                <>
                  {" · "}
                  <span className="font-medium text-orange-500">{thread.movie.genres[0]}</span>
                </>
              )}
            </p>
            {(thread.movie.director || (thread.movie.cast?.length ?? 0) > 0) && (
              <p className="mt-0.5 text-xs text-neutral-400 dark:text-neutral-500">
                {thread.movie.director && <>Dir. {thread.movie.director}</>}
                {thread.movie.director && (thread.movie.cast?.length ?? 0) > 0 && " · "}
                {thread.movie.cast && thread.movie.cast.length > 0 && (
                  <>Starring {thread.movie.cast.join(", ")}</>
                )}
              </p>
            )}
          </div>
          <PosterThumb
            seed={thread.movie.title}
            title={thread.movie.title}
            posterPath={thread.movie.posterPath}
            className="h-24 w-16 sm:h-28 sm:w-[76px]"
          />
        </div>

        <div className="flex items-center gap-5 text-sm font-medium text-neutral-500 dark:text-neutral-400">
          <a
            href={`/threads/${thread.id}`}
            className="flex items-center gap-1.5 hover:text-neutral-800 dark:hover:text-neutral-200"
          >
            <MessageSquare size={16} />
            {thread.commentCount} Comments
          </a>
          <span className="flex items-center gap-1.5">
            <Eye size={16} />
            {thread.viewCount} {thread.viewCount === 1 ? "View" : "Views"}
          </span>
          <button className="flex items-center gap-1.5 hover:text-neutral-800 dark:hover:text-neutral-200">
            <Share2 size={16} />
            Share
          </button>
        </div>
      </div>

      <FavoriteButton
        threadId={thread.id}
        initialFavorited={thread.favorited}
        initialCount={thread.favoriteCount}
        loggedIn={loggedIn}
      />
    </article>
  );
}
