import { Header } from "@/components/Header";
import { Loader2, AlertCircle, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { 
  usePopularAnime, 
  useLatestAnime, 
  useSeasonAnime 
} from "@/hooks/useAnime";
import { AnimeCard } from "@/components/anime/AnimeCard";
import { AnimeSpotlightHero } from "@/components/anime/AnimeSpotlightHero";

// Helper to render anime lists
function AnimeSection({ 
  title, 
  linkUrl, 
  data, 
  isLoading, 
  error 
}: { 
  title: string;
  linkUrl: string;
  data: any[];
  isLoading: boolean;
  error: any;
}) {
  return (
    <section className="mb-12 md:mb-16">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">
          {title}
        </h2>
        <Link href={linkUrl}>
          <div className="flex items-center text-sm font-medium hover:text-primary transition-colors cursor-pointer text-muted-foreground">
            View All <ChevronRight className="w-4 h-4 ml-1" />
          </div>
        </Link>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive">
          <AlertCircle className="h-5 w-5" />
          <p>Failed to load {title.toLowerCase()}. Please try again later.</p>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-5 xl:grid-cols-6 md:grid-cols-4 sm:grid-cols-3 gap-4">
          {Array.isArray(data) && data.filter(Boolean).map(anime => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function AnimeHome() {
  const {
    data: popularData,
    isLoading: popularLoading,
    error: popularError,
  } = usePopularAnime({ page: 1, per_page: 12 });

  const {
    data: latestData,
    isLoading: latestLoading,
    error: latestError,
  } = useLatestAnime(1, 12);

  // Example: Seasonal Anime for WINTER 2026
  const {
    data: seasonData,
    isLoading: seasonLoading,
    error: seasonError,
  } = useSeasonAnime("WINTER", 2026, 1, 12);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Spotlight Hero takes full width above constraints */}
      <AnimeSpotlightHero />

      <main className="container pb-16">
        <AnimeSection 
          title="Trending Anime" 
          linkUrl="/anime/browse?sort_by=popularity"
          data={popularData?.data || []}
          isLoading={popularLoading}
          error={popularError}
        />

        <AnimeSection 
          title="Recently Updated" 
          linkUrl="/anime/browse?sort_by=latest"
          data={latestData?.data || []}
          isLoading={latestLoading}
          error={latestError}
        />

        <AnimeSection 
          title="Winter 2026 Anime" 
          linkUrl="/anime/browse?season=WINTER&year=2026"
          data={seasonData?.data || []}
          isLoading={seasonLoading}
          error={seasonError}
        />
      </main>

      {/* Basic Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container flex flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
          <p>StreamDL Anime © 2024. All rights reserved.</p>
          <p>Powered by stor.co.id</p>
        </div>
      </footer>
    </div>
  );
}
