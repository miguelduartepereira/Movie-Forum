import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Avatar from "@/components/Avatar";
import ThreadCard from "@/components/ThreadCard";
import AvatarUrlForm from "@/components/AvatarUrlForm";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMostRecentActivity } from "@/lib/threads";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const session = await auth();
  const currentUserId = session?.user?.id ?? null;

  const user = await prisma.user.findUnique({
    where: { username },
    include: {
      threads: {
        orderBy: { createdAt: "desc" },
        include: {
          author: { select: { username: true, avatarUrl: true } },
          movie: true,
          _count: { select: { comments: true, favorites: true, views: true } },
          favorites: currentUserId ? { where: { userId: currentUserId }, select: { userId: true } } : false,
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

  if (!user) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <div className="mb-6 flex items-center gap-4 rounded-lg bg-white p-6 shadow-sm dark:bg-neutral-900">
          <Avatar name={user.username} seed={user.username} size={56} avatarUrl={user.avatarUrl} />
          <div>
            <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
              {user.username}
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              {user.threads.length} thread{user.threads.length === 1 ? "" : "s"} started
            </p>
            {currentUserId === user.id && (
              <div className="mt-1">
                <AvatarUrlForm initialUrl={user.avatarUrl} />
              </div>
            )}
          </div>
        </div>

        {user.threads.length === 0 ? (
          <div className="rounded-lg bg-white p-10 text-center text-sm text-neutral-500 shadow-sm dark:bg-neutral-900 dark:text-neutral-400">
            No threads yet.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {user.threads.map((thread) => {
              const activity = getMostRecentActivity(thread);
              return (
                <div key={thread.id} className="rounded-lg bg-white shadow-sm dark:bg-neutral-900">
                  <ThreadCard
                    loggedIn={Boolean(currentUserId)}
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
