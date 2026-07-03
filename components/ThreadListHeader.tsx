"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { AVAILABLE_GENRES } from "@/lib/threads";

export default function ThreadListHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const sort = searchParams.get("sort") ?? "newest";
  const genre = searchParams.get("genre") ?? "";

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
        Popular Threads
      </h1>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
          <span>Sort by</span>
          <select
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="rounded-md border border-neutral-200 bg-white px-3 py-1.5 font-medium text-neutral-700 outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
          >
            <option value="newest">Newest</option>
            <option value="comments">Most Commented</option>
            <option value="views">Most Viewed</option>
          </select>
          <select
            value={genre}
            onChange={(e) => updateParam("genre", e.target.value)}
            className="rounded-md border border-neutral-200 bg-white px-3 py-1.5 font-medium text-neutral-700 outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
          >
            <option value="">All Genres</option>
            {AVAILABLE_GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <a
          href="/threads/new"
          className="flex items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-orange-600"
        >
          <Plus size={16} />
          NEW THREAD
        </a>
      </div>
    </div>
  );
}
