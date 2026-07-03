import Navbar from "@/components/Navbar";
import Avatar from "@/components/Avatar";
import { prisma } from "@/lib/prisma";

export default async function UsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      username: true,
      avatarUrl: true,
      createdAt: true,
      _count: { select: { threads: true, comments: true } },
    },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <h1 className="mb-4 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          Users
        </h1>

        <div className="flex flex-col gap-px overflow-hidden rounded-lg bg-white shadow-sm dark:bg-neutral-900">
          {users.map((user) => (
            <a
              key={user.username}
              href={`/profile/${user.username}`}
              className="flex items-center gap-3 border-b border-black/5 p-4 last:border-b-0 hover:bg-neutral-50 dark:border-white/10 dark:hover:bg-neutral-800"
            >
              <Avatar name={user.username} seed={user.username} size={36} avatarUrl={user.avatarUrl} />
              <div className="flex-1">
                <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                  {user.username}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {user._count.threads} threads · {user._count.comments} comments
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
