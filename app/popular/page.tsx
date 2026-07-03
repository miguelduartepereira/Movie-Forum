import { Flame } from "lucide-react";
import Navbar from "@/components/Navbar";
import ThreadCard from "@/components/ThreadCard";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMostRecentActivity } from "@/lib/threads";

export default async function PopularPage() {
  const session = await auth();
  const userId = session?.user?.id ?? null;

  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  const threads = await prisma.thread.findMany({
    where: { lastActivityAt: { gte: oneHourAgo } },
    orderBy: { lastActivityAt: "desc" },
    take: 5,
    include: {
      author: { select: { username: true, avatarUrl: true } },
      movie: true,
      _count: { select: { comments: true, favorites: true, views: true } },
      favorites: userId ? { where: { userId }, select: { userId: true } } : false,
      comments: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          createdAt: true,
          author: { select: { username: true, avatarUrl: true } },
        },
      },
    },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <div className="mb-6 flex items-center gap-2">
          <Flame size={20} className="text-orange-500" />
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            Popular right now
          </h1>
          <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
            Last hour
          </span>
        </div>

        {threads.length === 0 ? (
          <div className="rounded-lg bg-white p-12 text-center shadow-sm dark:bg-neutral-900">
            <Flame size={32} className="mx-auto mb-3 text-neutral-300 dark:text-neutral-600" />
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
              No threads have been replied to in the last hour.
            </p>
            <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">
              Check back soon or{" "}
              <a href="/all" className="font-medium text-orange-500 hover:underline">
                browse all threads
              </a>
              .
            </p>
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
  );
}
