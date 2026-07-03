"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { updateAvatarUrl } from "@/lib/actions/profile";

export default function AvatarUrlForm({ initialUrl }: { initialUrl: string | null }) {
  const [editing, setEditing] = useState(false);
  const [url, setUrl] = useState(initialUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await updateAvatarUrl(url);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="flex items-center gap-1 text-xs font-medium text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
      >
        <Pencil size={12} />
        {initialUrl ? "Change avatar" : "Set avatar"}
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://example.com/avatar.jpg"
        className="rounded-md border border-neutral-200 px-2 py-1 text-xs outline-none focus:border-orange-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      <div className="flex gap-2 text-xs font-medium">
        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-orange-500 px-2.5 py-1 text-white hover:bg-orange-600 disabled:opacity-60"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => {
            setEditing(false);
            setUrl(initialUrl ?? "");
            setError(null);
          }}
          className="rounded px-2.5 py-1 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
