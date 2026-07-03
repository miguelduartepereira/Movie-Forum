"use client";

import { useState } from "react";
import { Calendar, Flag, MessageSquare, Quote } from "lucide-react";
import Avatar from "./Avatar";
import { formatJoinDate, formatRelativeTime } from "@/lib/utils";
import { updateComment, deleteComment } from "@/lib/actions/comments";

export type CommentItemData = {
  id: string;
  body: string;
  createdAt: Date;
  author: {
    id: string;
    username: string;
    avatarUrl?: string | null;
    createdAt: Date;
    _count: { comments: number };
  };
};

export default function CommentItem({
  comment,
  currentUserId,
}: {
  comment: CommentItemData;
  currentUserId: string | null;
}) {
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(comment.body);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isOwner = currentUserId === comment.author.id;

  async function handleSave() {
    setError(null);
    setBusy(true);
    try {
      await updateComment(comment.id, body);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    try {
      await deleteComment(comment.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setBusy(false);
    }
  }

  return (
    <div className="flex overflow-hidden rounded-lg bg-white shadow-sm dark:bg-neutral-900">
      <div className="flex w-32 shrink-0 flex-col items-center gap-1.5 border-r border-black/5 bg-neutral-50 px-3 py-5 text-center dark:border-white/10 dark:bg-neutral-800/50 sm:w-40">
        <Avatar
          name={comment.author.username}
          seed={comment.author.username}
          size={56}
          avatarUrl={comment.author.avatarUrl}
        />
        <a
          href={`/profile/${comment.author.username}`}
          className="mt-1 text-sm font-semibold text-neutral-800 hover:underline dark:text-neutral-200"
        >
          {comment.author.username}
        </a>
        <div className="mt-1 flex flex-col gap-1 text-xs text-neutral-400 dark:text-neutral-500">
          <span className="flex items-center justify-center gap-1">
            <Calendar size={12} />
            {formatJoinDate(comment.author.createdAt)}
          </span>
          <span className="flex items-center justify-center gap-1">
            <MessageSquare size={12} />
            {comment.author._count.comments}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-xs text-neutral-400">{formatRelativeTime(comment.createdAt)}</span>

        {editing ? (
          <div className="mt-2 flex flex-col gap-2">
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-neutral-200 px-2 py-1.5 text-sm outline-none focus:border-orange-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
            />
            {error && <p className="text-xs text-red-600">{error}</p>}
            <div className="flex gap-2 text-xs font-medium">
              <button
                onClick={handleSave}
                disabled={busy}
                className="rounded bg-orange-500 px-2.5 py-1 text-white hover:bg-orange-600 disabled:opacity-60"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setEditing(false);
                  setBody(comment.body);
                  setError(null);
                }}
                className="rounded px-2.5 py-1 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-2 flex-1 text-sm text-neutral-700 dark:text-neutral-300">
              {comment.body}
            </p>
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}

            <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-3 text-xs font-medium text-neutral-400 dark:border-white/10">
              <button className="flex items-center gap-1 hover:text-neutral-600 dark:hover:text-neutral-300">
                <Flag size={12} />
                Report
              </button>
              <div className="flex items-center gap-3">
                <button className="flex items-center gap-1 hover:text-neutral-600 dark:hover:text-neutral-300">
                  <Quote size={12} />
                  Quote
                </button>
                {isOwner && (
                  <>
                    <button
                      onClick={() => setEditing(true)}
                      className="hover:text-neutral-700 dark:hover:text-neutral-200"
                    >
                      Edit
                    </button>
                    <button
                      onClick={handleDelete}
                      disabled={busy}
                      className="hover:text-red-600"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
