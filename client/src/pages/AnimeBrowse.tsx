import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Header } from "@/components/Header";
import { AnimeCard } from "@/components/anime/AnimeCard";
import { useAnimeList, useAnimeGenres } from "@/hooks/useAnime";
import { Loader2, Filter, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AnimeBrowse() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const [page, setPage] = useState(1);
  const [genre, setGenre] = useState(searchParams.get("genre") || "");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [origin, setOrigin] = useState(searchParams.get("origin") || "");
  const [season, setSeason] = useState(searchParams.get("season") || "");
  const [sortBy, setSortBy] = useState(searchParams.get("sort_by") || "popularity");
  const [allAnime, setAllAnime] = useState<any[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data: genresData } = useAnimeGenres();
  
  const { data, isLoading, error, isFetching } = useAnimeList({
    page,
    per_page: 24,
    genre: genre || undefined,
    status: status || undefined,
    origin: origin || undefined,
    season: season || undefined,
    sort_by: sortBy,
  });

  // Reset page and data when filters change
  useEffect(() => {
    setPage(1);
    setAllAnime([]);
  }, [genre, status, origin, season, sortBy]);

  // Append data on page load
  useEffect(() => {
    if (data?.data && Array.isArray(data.data) && page === 1) {
      setAllAnime(data.data.filter(Boolean));
    } else if (data?.data && Array.isArray(data.data) && page > 1) {
      setAllAnime((prev) => [...prev, ...data.data.filter(Boolean)]);
    }
  }, [data, page]);
  // Infinite Scroll Observer
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop 
        >= document.documentElement.offsetHeight - 500
      ) {
        if (!isFetching && data?.meta && page < data.meta.total_pages) {
          setPage((p) => p + 1);
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isFetching, data, page]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8 flex flex-col md:flex-row gap-6">
        {/* Mobile Filter Toggle */}
        <div className="md:hidden mb-4">
          <Button 
            variant="outline" 
            className="w-full flex justify-between items-center"
            onClick={() => setIsFilterOpen(!isFilterOpen)}
          >
            <span>Filters</span>
            <Filter className="w-4 h-4" />
          </Button>
        </div>

        {/* Sidebar Filters */}
        <aside className={`w-full md:w-64 flex-shrink-0 space-y-6 ${isFilterOpen ? 'block' : 'hidden md:block'}`}>
          <div className="bg-card rounded-lg p-4 border border-border">
            <h3 className="font-semibold text-lg mb-4 text-foreground">Sort By</h3>
            <select
              className="w-full bg-secondary text-secondary-foreground rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popularity">Popularity</option>
              <option value="rating">Rating</option>
              <option value="latest">Latest Updates</option>
            </select>
          </div>

          <div className="bg-card rounded-lg p-4 border border-border">
            <h3 className="font-semibold text-lg mb-4 text-foreground">Status</h3>
            <select
              className="w-full bg-secondary text-secondary-foreground rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="RELEASING">Releasing</option>
              <option value="FINISHED">Finished</option>
              <option value="NOT_YET_RELEASED">Upcoming</option>
            </select>
          </div>

          <div className="bg-card rounded-lg p-4 border border-border">
            <h3 className="font-semibold text-lg mb-4 text-foreground">Origin</h3>
            <select
              className="w-full bg-secondary text-secondary-foreground rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
            >
              <option value="">All Origins</option>
              <option value="JP">Japan (Anime)</option>
              <option value="CN">China (Donghua)</option>
              <option value="KR">Korea (Aeni)</option>
            </select>
          </div>

          <div className="bg-card rounded-lg p-4 border border-border">
             <h3 className="font-semibold text-lg mb-4 text-foreground">Season</h3>
             <select
               className="w-full bg-secondary text-secondary-foreground rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
               value={season}
               onChange={(e) => setSeason(e.target.value)}
             >
               <option value="">All Seasons</option>
               <option value="WINTER">Winter</option>
               <option value="SPRING">Spring</option>
               <option value="SUMMER">Summer</option>
               <option value="FALL">Fall</option>
             </select>
          </div>

          <div className="bg-card rounded-lg p-4 border border-border">
            <h3 className="font-semibold text-lg mb-4 text-foreground">Genres</h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setGenre("")}
                className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                  genre === ""
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-transparent"
                }`}
              >
                All
              </button>
              {genresData?.data?.map((g: string) => (
                <button
                  key={g}
                  onClick={() => setGenre(g)}
                  className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                    genre === g
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-transparent"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Grid */}
        <section className="flex-1">
          {error && (
            <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive mb-6">
              <AlertCircle className="h-5 w-5" />
              <p>Failed to load anime list. Please try again later.</p>
            </div>
          )}

          {allAnime.length === 0 && !isLoading && !error && (
             <div className="flex flex-col items-center justify-center py-20 text-muted-foreground text-center">
               <div className="bg-secondary p-4 rounded-full mb-4">
                 <Filter className="w-8 h-8" />
               </div>
               <h2 className="text-xl font-semibold text-foreground mb-2">No Anime Found</h2>
               <p>Try adjusting your filters to find what you're looking for.</p>
               <Button className="mt-4" onClick={() => {
                 setGenre(""); setStatus(""); setOrigin(""); setSeason(""); setSortBy("popularity");
               }}>Reset Filters</Button>
             </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {allAnime.map((anime, i) => (
              <AnimeCard key={`${anime.id}-${i}`} anime={anime} />
            ))}
          </div>

          {/* Infinite Scroll Loader */}
          {isFetching && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
