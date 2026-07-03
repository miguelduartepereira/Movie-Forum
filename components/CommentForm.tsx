"use client";

import { useRef, useState } from "react";
import { createComment } from "@/lib/actions/comments";

export default function CommentForm({ threadId }: { threadId: string }) {
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await createComment(threadId, body);
    } catch (err) {
      // createComment always redirects on success, which throws NEXT_REDIRECT internally;
      // reset the form before rethrowing since the redirect may not remount this component.
      if (err instanceof Error && err.message.includes("NEXT_REDIRECT")) {
        setBody("");
        setSubmitting(false);
        throw err;
      }
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-2">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Add a reply..."
        rows={3}
        required
        minLength={1}
        maxLength={2000}
        className="w-full rounded-md border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-orange-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-500"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="self-end rounded-md bg-orange-500 px-4 py-1.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
      >
        {submitting ? "Posting..." : "Reply"}
      </button>
    </form>
  );
}
