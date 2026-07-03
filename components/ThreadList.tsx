import { getThreadsPage, getMostRecentActivity, type ThreadSort } from "@/lib/threads";
import { auth } from "@/lib/auth";
import ThreadCard from "./ThreadCard";
import Pagination from "./Pagination";

export default async function ThreadList({
  page,
  sort,
  genre,
  basePath = "/",
}: {
  page: number;
  sort: ThreadSort;
  genre?: string;
  basePath?: string;
}) {
  const session = await auth();
  const userId = session?.user?.id ?? null;

  const { threads, totalPages, currentPage } = await getThreadsPage({ page, sort, genre, userId });

  if (threads.length === 0) {
    return (
      <div className="rounded-lg bg-white p-10 text-center text-sm text-neutral-500 shadow-sm dark:bg-neutral-900 dark:text-neutral-400">
        No threads yet.{" "}
        <a href="/threads/new" className="font-medium text-orange-500">
          Start the first one
        </a>
        .
      </div>
    );
  }

  return (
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

      <div className="mt-2">
        <Pagination
          basePath={basePath}
          currentPage={currentPage}
          totalPages={totalPages}
          extraParams={{ sort, ...(genre ? { genre } : {}) }}
        />
      </div>
    </div>
  );
}
