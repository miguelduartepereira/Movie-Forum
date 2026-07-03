import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { REPLIES_PAGE_SIZE } from "@/lib/threads";
import { Eye, Pencil, Trash2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Avatar from "@/components/Avatar";
import PosterThumb from "@/components/PosterThumb";
import CommentForm from "@/components/CommentForm";
import CommentItem from "@/components/CommentItem";
import FavoriteButton from "@/components/FavoriteButton";
import Pagination from "@/components/Pagination";
import { getThreadById, getThreadReplies } from "@/lib/threads";
import { auth } from "@/lib/auth";
import MarkThreadSeen from "@/components/MarkThreadSeen";
import { formatRelativeTime } from "@/lib/utils";
import { deleteThread } from "@/lib/actions/threads";
import { recordThreadView } from "@/lib/actions/views";

export default async function ThreadDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { page } = await searchParams;

  // If no page param, redirect to the last page
  if (!page) {
    const totalCount = await prisma.comment.count({ where: { threadId: id } });
    const lastPage = Math.max(1, Math.ceil(totalCount / REPLIES_PAGE_SIZE));
    redirect(`/threads/${id}?page=${lastPage}`);
  }

  const pageNumber = Math.max(1, Number(page) || 1);

  const session = await auth();
  const currentUserId = session?.user?.id ?? null;
  let thread = await getThreadById(id, currentUserId);

  if (!thread) {
    notFound();
  }

  await recordThreadView(id);
  thread = (await getThreadById(id, currentUserId))!;

  const replies = await getThreadReplies(id, pageNumber);

  const isOwner = currentUserId === thread.authorId;

  return (
    <div className="flex min-h-screen flex-col">
      {currentUserId && <MarkThreadSeen threadId={thread.id} lastActivityAt={thread.lastActivityAt} userId={currentUserId} />}
      <Navbar />
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <div className="rounded-lg bg-white p-6 shadow-sm dark:bg-neutral-900">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Avatar
                name={thread.author.username}
                seed={thread.author.username}
                size={32}
                avatarUrl={thread.author.avatarUrl}
              />
              <div>
                <a
                  href={`/profile/${thread.author.username}`}
                  className="text-sm font-medium text-neutral-800 hover:underline dark:text-neutral-200"
                >
                  {thread.author.username}
                </a>
                <p className="text-xs text-neutral-400">{formatRelativeTime(thread.createdAt)}</p>
              </div>
            </div>

            {isOwner && (
              <div className="flex items-center gap-3 text-neutral-400">
                <a
                  href={`/threads/${thread.id}/edit`}
                  aria-label="Edit thread"
                  className="hover:text-neutral-700 dark:hover:text-neutral-200"
                >
                  <Pencil size={16} />
                </a>
                <form
                  action={async () => {
                    "use server";
                    await deleteThread(thread.id);
                  }}
                >
                  <button type="submit" aria-label="Delete thread" className="hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                </form>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
                {thread.title}
              </h1>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                {thread.movie.title}
                {thread.movie.releaseYear ? ` (${thread.movie.releaseYear})` : ""}
                {thread.movie.genres.length > 0 && (
                  <>
                    {" · "}
                    <span className="font-medium text-orange-500">
                      {thread.movie.genres.join(", ")}
                    </span>
                  </>
                )}
              </p>
              {thread.movie.director && (
                <p className="mt-0.5 text-sm text-neutral-400">
                  Directed by {thread.movie.director}
                </p>
              )}
              {thread.movie.cast.length > 0 && (
                <p className="text-sm text-neutral-400">Starring {thread.movie.cast.join(", ")}</p>
              )}
            </div>
            <PosterThumb
              seed={thread.movie.title}
              title={thread.movie.title}
              posterPath={thread.movie.posterPath}
              size="w342"
              className="h-36 w-24 shrink-0"
            />
          </div>

          <div className="mt-4 flex items-center gap-4 border-t border-black/5 pt-4 dark:border-white/10">
            <span className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">
              <Eye size={16} />
              {thread._count.views} {thread._count.views === 1 ? "view" : "views"}
            </span>
            <FavoriteButton
              threadId={thread.id}
              initialFavorited={Array.isArray(thread.favorites) && thread.favorites.length > 0}
              initialCount={thread._count.favorites}
              loggedIn={Boolean(currentUserId)}
              variant="inline"
            />
            <span className="text-sm text-neutral-500 dark:text-neutral-400">
              {thread._count.favorites === 1 ? "person has" : "people have"} favorited this thread
            </span>
          </div>
        </div>

        <h2 className="mb-4 mt-8 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          {replies.totalCount} {replies.totalCount === 1 ? "Reply" : "Replies"}
        </h2>

        <div className="mb-6 rounded-lg bg-white p-4 shadow-sm dark:bg-neutral-900">
          {currentUserId ? (
            <CommentForm threadId={thread.id} />
          ) : (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              <a href="/login" className="font-medium text-orange-500">
                Log in
              </a>{" "}
              to join the discussion.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-4">
          {replies.comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} currentUserId={currentUserId} />
          ))}
        </div>

        <div className="mt-6">
          <Pagination
            basePath={`/threads/${thread.id}`}
            currentPage={replies.currentPage}
            totalPages={replies.totalPages}
          />
        </div>
      </div>
    </div>
  );
}
