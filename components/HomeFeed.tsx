import Navbar from "@/components/Navbar";
import ThreadList from "@/components/ThreadList";
import ThreadListHeader from "@/components/ThreadListHeader";
import type { ThreadSort } from "@/lib/threads";

export default async function HomeFeed({
  searchParams,
  basePath = "/",
}: {
  searchParams: Promise<{ page?: string; sort?: string; genre?: string }>;
  basePath?: string;
}) {
  const { page, sort, genre } = await searchParams;
  const pageNumber = Math.max(1, Number(page) || 1);
  const sortValue: ThreadSort =
    sort === "comments" ? "comments" : sort === "views" ? "views" : "newest";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <ThreadListHeader />
        <ThreadList page={pageNumber} sort={sortValue} genre={genre} basePath={basePath} />
      </div>
    </div>
  );
}
