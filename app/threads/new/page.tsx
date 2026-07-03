import Navbar from "@/components/Navbar";
import NewThreadForm from "./NewThreadForm";

export default async function NewThreadPage({
  searchParams,
}: {
  searchParams: Promise<{ tmdbId?: string; title?: string }>;
}) {
  const { tmdbId, title } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <NewThreadForm
        initialTmdbId={tmdbId ? Number(tmdbId) : undefined}
        initialTitle={title}
      />
    </div>
  );
}
