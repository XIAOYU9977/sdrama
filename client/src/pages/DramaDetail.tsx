import { useState } from "react";
import { useRoute } from "wouter";
import { useDramaDetail } from "@/hooks/useDrama";
import { VideoPlayer } from "@/components/VideoPlayer";
import { Header } from "@/components/Header";
import { Loader2, AlertCircle, BookOpen, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DramaDetail() {
  const [match, params] = useRoute("/drama/:id");
  const dramaId = parseInt(params?.id || "0");
  const [selectedEpisodeIndex, setSelectedEpisodeIndex] = useState(0);

  const { data: dramaDetail, isLoading, error } = useDramaDetail(dramaId);

  if (!match) return null;

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container py-8">
          <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <p>Failed to load drama details. Please try again later.</p>
          </div>
        </main>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container py-12 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (!dramaDetail) return null;

  const drama = dramaDetail?.drama || null;
  const tags = dramaDetail?.tags || [];
  const episodes = dramaDetail?.episodes || [];
  const selectedEpisode =
    episodes && episodes.length > 0
      ? episodes[selectedEpisodeIndex]
      : undefined;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container py-8">
        {/* Hero Section with Cover */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Cover Image */}
          <div className="md:col-span-1">
            <div className="relative overflow-hidden rounded-lg bg-muted shadow-lg">
              <img
                src={
                  drama?.cover_url ||
                  "https://placehold.co/400x600?text=No+Cover"
                }
                alt={drama?.title || "Drama Cover"}
                className="w-full h-auto object-cover"
                onError={e => {
                  e.currentTarget.src =
                    "https://placehold.co/400x600?text=No+Cover";
                }}
              />
            </div>
          </div>

          {/* Drama Info */}
          <div className="md:col-span-3">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              {drama?.title || "Untitled Drama"}
            </h1>

            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <span className="text-muted-foreground">
                  {drama?.chapter_count || 0} Episodes
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" />
                <span className="text-muted-foreground">
                  {(drama?.play_count || 0).toLocaleString()} Views
                </span>
              </div>
              <div className="text-muted-foreground">
                {drama?.provider_name || "Unknown Provider"}
              </div>
            </div>

            {tags && tags.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold text-card-foreground mb-2">
                  Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {tags.map(tag => (
                    <span
                      key={tag.id}
                      className="inline-block px-3 py-1 rounded-full bg-primary/20 text-primary text-sm font-medium"
                    >
                      {tag.en_name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <p className="text-muted-foreground leading-relaxed">
              {drama?.introduction || "No description available."}
            </p>
          </div>
        </div>

        {/* Video Player */}
        {selectedEpisode && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-4">
              Watch Now
            </h2>
            <VideoPlayer
              episode={selectedEpisode as any}
              mediaMeta={{
                mediaType: "drama",
                mediaId: drama.id,
                title: drama.title,
                coverUrl: drama.cover_url,
              }}
              onNext={
                selectedEpisodeIndex < (episodes?.length || 0) - 1
                  ? () => setSelectedEpisodeIndex(selectedEpisodeIndex + 1)
                  : undefined
              }
              onPrevious={
                selectedEpisodeIndex > 0
                  ? () => setSelectedEpisodeIndex(selectedEpisodeIndex - 1)
                  : undefined
              }
              allEpisodes={episodes as any}
              currentIndex={selectedEpisodeIndex}
              onSelectEpisode={(index: number) => setSelectedEpisodeIndex(index)}
            />
          </div>
        )}

        {/* Episodes List */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-4">Episodes</h2>
          {episodes && episodes.length > 0 ? (
            <div className="flex overflow-x-auto md:flex-wrap gap-3 md:gap-4 pb-4 md:pb-0 scrollbar-hide snap-x w-full">
              {episodes.map((episode, index) => (
                <button
                  key={episode.id}
                  onClick={() => setSelectedEpisodeIndex(index)}
                  className={`snap-center shrink-0 transition-all duration-300 focus:outline-none flex flex-col items-start justify-center text-left
                    /* Mobile: Tab style (horizontal scroll) */
                    px-4 py-3 border-b-2 md:border-0 rounded-none md:rounded-lg min-w-[max-content] md:min-w-[140px]
                    md:p-4 
                    ${
                      selectedEpisodeIndex === index
                        ? "border-primary text-primary bg-primary/10 md:bg-primary md:text-primary-foreground md:shadow-md md:ring-2 md:ring-primary md:ring-offset-background md:ring-offset-2"
                        : "border-transparent text-muted-foreground hover:text-foreground hover:bg-accent/50 md:bg-card md:text-card-foreground md:hover:bg-secondary md:border-border md:border"
                    }`}
                >
                  <h3
                    className={`font-semibold whitespace-nowrap md:whitespace-normal mb-0 md:mb-1 ${selectedEpisodeIndex === index ? "font-bold" : ""}`}
                  >
                    {episode?.episode_name 
                      ? episode.episode_name.replace(/Episode\s*/i, 'E').replace(/S\d+E/, '') 
                      : `E${(index + 1).toString().padStart(2, "0")}`}
                  </h3>
                  <p className="text-xs opacity-75 hidden md:block">
                    {episode?.released_at
                      ? new Date(episode.released_at).toLocaleDateString()
                      : "Unknown release date"}
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-muted-foreground p-8 rounded-lg bg-muted text-center">
              No episodes available yet.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
