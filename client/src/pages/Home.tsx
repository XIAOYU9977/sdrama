import { usePopularShorts, useTrendingShorts } from "@/hooks/useShort";
import { usePopularMoviebox } from "@/hooks/useMoviebox";
import { usePopularAnime } from "@/hooks/useAnime";
import { DramaCard } from "@/components/DramaCard";
import { AnimeCard } from "@/components/anime/AnimeCard";    
import { Header } from "@/components/Header";
import { Loader2, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Home() {
  const {
    data: popularData,
    isLoading: popularLoading,
    error: popularError,
  } = usePopularShorts(1, 12);
  const {
    data: trendingData,
    isLoading: trendingLoading,
    error: trendingError,
  } = useTrendingShorts(1, 12);

  const {
    data: popularMovies,
    isLoading: moviesLoading,
    error: moviesError,
  } = usePopularMoviebox("movies");

  const {
    data: popularSeries,
    isLoading: seriesLoading,
    error: seriesError,
  } = usePopularMoviebox("series");

  const {
    data: popularAnime,
    isLoading: animeLoading,
    error: animeError,
  } = usePopularAnime({ page: 1, per_page: 12 });

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container py-8 md:py-12">
        {/* Hero Section */}
        <section className="mb-12 md:mb-16">
          <div className="rounded-lg bg-gradient-to-r from-primary/20 to-primary/10 p-8 md:p-12">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Welcome to StreamDL
            </h1>
            <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
              Discover and watch your favorite dramas from multiple providers.
              Explore thousands of episodes with multiple quality options and
              subtitles.
            </p>
            <div className="flex gap-4">
              <Link href="/browse">
                <Button size="lg">Browse All Dramas</Button>
              </Link>
              <Link href="/alphabet">
                <Button variant="outline" size="lg">
                  Browse by Letter
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Popular Shorts */}
        <section className="mb-12 md:mb-16">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Popular Shorts
            </h2>
            <Link href="/shorts?sort_by=play_count">
              <div className="text-sm font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer">
                View All →
              </div>
            </Link>
          </div>

          {popularError && (
            <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <p>Failed to load popular shorts. Please try again later.</p>
            </div>
          )}

          {popularLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {popularData?.data.map(drama => (
                <DramaCard key={drama.id} drama={drama} />
              ))}
            </div>
          )}
        </section>

        {/* Trending Shorts */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Trending Shorts
            </h2>
            <Link href="/shorts?sort_by=updated_at">
              <div className="text-sm font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer">
                View All →
              </div>
            </Link>
          </div>

          {trendingError && (
            <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <p>Failed to load trending shorts. Please try again later.</p>
            </div>
          )}

          {trendingLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {trendingData?.data.map(drama => (
                <DramaCard key={drama.id} drama={drama} />
              ))}
            </div>
          )}
        </section>

        {/* Popular Movies */}
        <section className="mb-12 md:mb-16">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Popular Movies
            </h2>
            <Link href="/movies">
              <div className="text-sm font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer">
                View All →
              </div>
            </Link>
          </div>

          {moviesError && (
            <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <p>Failed to load popular movies. Please try again later.</p>
            </div>
          )}

          {moviesLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {popularMovies?.data?.slice(0, 12).map((movie: any) => (
                <DramaCard key={movie.id} drama={movie} />
              ))}
            </div>
          )}
        </section>

        {/* Popular Series */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Popular Series
            </h2>
            <Link href="/series">
              <div className="text-sm font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer">
                View All →
              </div>
            </Link>
          </div>

          {seriesError && (
            <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <p>Failed to load popular series. Please try again later.</p>
            </div>
          )}

          {seriesLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {popularSeries?.data?.slice(0, 12).map((series: any) => (
                <DramaCard key={series.id} drama={series} />
              ))}
            </div>
          )}
        </section>

        {/* Popular Anime */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Popular Anime
            </h2>
            <Link href="/anime/browse?sort_by=popularity">
              <div className="text-sm font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer">
                View All →
              </div>
            </Link>
          </div>

          {animeError && (
            <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <p>Failed to load popular anime. Please try again later.</p>
            </div>
          )}

          {animeLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {popularAnime?.data?.slice(0, 12).map((anime: any) => (
                <AnimeCard key={anime.id} anime={anime} />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-16 py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>StreamDL © 2024. All rights reserved.</p>
          <p className="mt-2">Powered by StreamDL API</p>
        </div>
      </footer>
    </div>
  );
}
