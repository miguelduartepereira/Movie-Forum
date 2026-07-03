import Navbar from "@/components/Navbar";
import ThreadCard from "@/components/ThreadCard";
import Pagination from "@/components/Pagination";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMostRecentActivity, THREADS_PAGE_SIZE } from "@/lib/threads";

export default async function FavoritesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const session = await auth();
  const userId = session!.user.id;

  const totalCount = await prisma.favorite.count({ where: { userId } });
  const totalPages = Math.max(1, Math.ceil(totalCount / THREADS_PAGE_SIZE));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const skip = (currentPage - 1) * THREADS_PAGE_SIZE;

  const favorites = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { thread: { lastActivityAt: "desc" } },
    skip,
    take: THREADS_PAGE_SIZE,
    include: {
      thread: {
        include: {
          author: { select: { username: true, avatarUrl: true } },
          movie: true,
          _count: { select: { comments: true, favorites: true, views: true } },
          comments: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: {
              createdAt: true,
              author: { select: { username: true, avatarUrl: true } },
            },
          },
        },
      },
    },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <h1 className="mb-4 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          My Favorites
        </h1>

        {totalCount === 0 ? (
          <div className="rounded-lg bg-white p-10 text-center text-sm text-neutral-500 shadow-sm dark:bg-neutral-900 dark:text-neutral-400">
            You haven&apos;t favorited any threads yet.{" "}
            <a href="/" className="font-medium text-orange-500">
              Browse threads
            </a>
            .
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4">
              {favorites.map(({ thread }) => {
                const activity = getMostRecentActivity(thread);
                return (
                  <div key={thread.id} className="rounded-lg bg-white shadow-sm dark:bg-neutral-900">
                    <ThreadCard
                      loggedIn
                      thread={{
                        id: thread.id,
                        title: thread.title,
                        createdAt: activity.at,
                        author: activity.user,
                        movie: thread.movie,
                        commentCount: thread._count.comments,
                        viewCount: thread._count.views,
                        favoriteCount: thread._count.favorites,
                        favorited: true,
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              <Pagination
                basePath="/favorites"
                currentPage={currentPage}
                totalPages={totalPages}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
