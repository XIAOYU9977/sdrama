import { useWatchHistory } from "@/hooks/useHistory";
import { Header } from "@/components/Header";
import { DramaCard } from "@/components/DramaCard";
import { Loader2, AlertCircle, Clock } from "lucide-react";
import { Link } from "wouter";

export default function HistoryPage() {
  const { data, isLoading, error } = useWatchHistory(1, 40);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-8">
        <div className="mb-8 flex items-center gap-3">
          <Clock className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">Watch History</h1>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive mb-8">
            <AlertCircle className="h-5 w-5" />
            <p>Failed to load watch history. You might need to be logged in.</p>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !data || data.data.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Clock className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">No watch history yet.</p>
            <Link href="/">
              <div className="mt-4 text-primary hover:underline cursor-pointer">
                Discover content to watch
              </div>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {data.data.map(item => (
              <DramaCard 
                key={item.id} 
                drama={{
                  id: item.mediaId,
                  title: item.title,
                  cover_url: item.coverUrl || "",
                  provider_slug: item.mediaType === "drama" ? "short-drama" : `moviebox-${item.mediaType}`,
                } as any} 
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
