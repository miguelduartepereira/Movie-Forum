import HomeFeed from "@/components/HomeFeed";

export default function AllPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; sort?: string; genre?: string }>;
}) {
  return <HomeFeed searchParams={searchParams} basePath="/all" />;
}
