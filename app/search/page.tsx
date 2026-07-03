import Navbar from "@/components/Navbar";
import SearchBar from "@/components/SearchBar";
import ThreadCard from "@/components/ThreadCard";
import { auth } from "@/lib/auth";
import { searchThreadsByTmdbId, getMostRecentActivity } from "@/lib/threads";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ tmdbId?: string; title?: string }>;
}) {
  const { tmdbId: tmdbIdParam, title } = await searchParams;
  const tmdbId = tmdbIdParam ? Number(tmdbIdParam) : null;
  const movieTitle = title ?? "";

  const session = await auth();
  const userId = session?.user?.id ?? null;

  const threads = tmdbId ? await searchThreadsByTmdbId(tmdbId, userId) : [];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <SearchBar initialValue={movieTitle} />

        <div className="mt-6">
          {!tmdbId ? (
            <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
              Search for a movie above and pick one to find threads about it.
            </p>
          ) : threads.length === 0 ? (
            <div className="rounded-lg bg-white p-10 text-center text-sm text-neutral-500 shadow-sm dark:bg-neutral-900 dark:text-neutral-400">
              No threads for that movie.{" "}
              <a
                href={`/threads/new?tmdbId=${tmdbId}&title=${encodeURIComponent(movieTitle)}`}
                className="font-medium text-orange-500"
              >
                Start one
              </a>
              .
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {threads.map((thread) => {
                const activity = getMostRecentActivity(thread);
                return (
                  <div key={thread.id} className="rounded-lg bg-white shadow-sm dark:bg-neutral-900">
                    <ThreadCard
                      loggedIn={Boolean(userId)}
                      thread={{
                        id: thread.id,
                        title: thread.title,
                        createdAt: activity.at,
                        author: activity.user,
                        movie: thread.movie,
                        commentCount: thread._count.comments,
                        viewCount: thread._count.views,
                        favoriteCount: thread._count.favorites,
                        favorited: Array.isArray(thread.favorites) && thread.favorites.length > 0,
                      }}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
