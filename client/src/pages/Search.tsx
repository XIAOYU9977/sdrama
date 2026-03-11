import { useLocation } from "wouter";
import { useSearchDramas } from "@/hooks/useDrama";
import { DramaCard } from "@/components/DramaCard";
import { Header } from "@/components/Header";
import { Loader2, AlertCircle } from "lucide-react";

export default function Search() {
  const [location] = useLocation();
  const params = new URLSearchParams(location.split("?")[1] || "");
  const query = params.get("q") || "";
  const page = parseInt(params.get("page") || "1");

  const {
    data: searchData,
    isLoading,
    error,
  } = useSearchDramas(query, page, 20);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Search Results
          </h1>
          <p className="text-lg text-muted-foreground">
            {query && `Results for "${query}"`}
            {searchData && ` (${searchData.meta.total} found)`}
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive mb-6">
            <AlertCircle className="h-5 w-5" />
            <p>Failed to search dramas. Please try again later.</p>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : searchData && searchData.data.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {searchData.data.map(drama => (
              <DramaCard key={drama.id} drama={drama} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground">
              No dramas found. Try searching with different keywords.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
