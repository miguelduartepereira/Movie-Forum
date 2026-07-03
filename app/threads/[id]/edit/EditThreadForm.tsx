"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { updateThread } from "@/lib/actions/threads";

export default function EditThreadForm({
  threadId,
  initialTitle,
}: {
  threadId: string;
  initialTitle: string;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await updateThread(threadId, title);
    } catch (err) {
      if (err instanceof Error && !err.message.includes("NEXT_REDIRECT")) {
        setError(err.message);
        setSubmitting(false);
      } else {
        throw err;
      }
    }
  }

  return (
    <div className="mx-auto max-w-xl py-10">
      <div className="mb-6 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-white">
          <Pencil size={16} />
        </span>
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          Edit thread
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 rounded-lg bg-white p-6 shadow-sm dark:bg-neutral-900"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Thread title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={3}
            maxLength={140}
            className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-orange-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Save changes"}
          </button>
          <a
            href={`/threads/${threadId}`}
            className="rounded-md px-4 py-2 text-sm font-semibold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            Cancel
          </a>
        </div>
      </form>
    </div>
  );
}
