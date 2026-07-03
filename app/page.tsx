import Navbar from "@/components/Navbar";
import NowShowingRow from "@/components/NowShowingRow";
import SearchBar from "@/components/SearchBar";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-16">
        <div className="mb-8">
          <SearchBar />
        </div>
        <NowShowingRow size="lg" />
      </div>
    </div>
  );
}
