function pageNumbers(current: number, total: number): (number | "ellipsis")[] {
  const pages: (number | "ellipsis")[] = [];
  const addPage = (p: number) => pages.push(p);

  addPage(1);
  if (current > 3) pages.push("ellipsis");

  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) {
    addPage(p);
  }

  if (current < total - 2) pages.push("ellipsis");
  if (total > 1) addPage(total);

  return pages;
}

export default function Pagination({
  basePath,
  currentPage,
  totalPages,
  extraParams,
}: {
  basePath: string;
  currentPage: number;
  totalPages: number;
  extraParams?: Record<string, string>;
}) {
  if (totalPages <= 1) return null;

  const pages = pageNumbers(currentPage, totalPages);

  function hrefFor(page: number) {
    const params = new URLSearchParams(extraParams);
    params.set("page", String(page));
    return `${basePath}?${params.toString()}`;
  }

  return (
    <nav className="flex items-center justify-center gap-1.5 text-sm">
      <a
        href={currentPage > 1 ? hrefFor(currentPage - 1) : undefined}
        aria-disabled={currentPage === 1}
        className={`rounded-md px-3 py-1.5 font-medium ${
          currentPage === 1
            ? "pointer-events-none text-neutral-300 dark:text-neutral-600"
            : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
        }`}
      >
        ‹ Prev
      </a>

      {pages.map((p, i) =>
        p === "ellipsis" ? (
          <span key={`ellipsis-${i}`} className="px-2 text-neutral-400">
            …
          </span>
        ) : (
          <a
            key={p}
            href={hrefFor(p)}
            className={`flex h-8 w-8 items-center justify-center rounded-md font-medium ${
              p === currentPage
                ? "bg-orange-500 text-white"
                : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
            }`}
          >
            {p}
          </a>
        )
      )}

      <a
        href={currentPage < totalPages ? hrefFor(currentPage + 1) : undefined}
        aria-disabled={currentPage === totalPages}
        className={`rounded-md px-3 py-1.5 font-medium ${
          currentPage === totalPages
            ? "pointer-events-none text-neutral-300 dark:text-neutral-600"
            : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
        }`}
      >
        Next ›
      </a>
    </nav>
  );
}
