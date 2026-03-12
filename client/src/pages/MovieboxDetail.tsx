import { useMovieboxDetail } from "@/hooks/useMoviebox";
import { CinemaPlayer } from "@/components/CinemaPlayer";
import { Header } from "@/components/Header";
import { Loader2, AlertCircle, ChevronDown, ChevronUp, Star } from "lucide-react";
import { useState, useEffect } from "react";

export default function MovieboxDetail({ params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  const { data: detailData, isLoading: detailLoading, error: detailError, refetch: refetchDetail } = useMovieboxDetail(id);
  const [selectedEpisodeIndex, setSelectedEpisodeIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"episodes" | "info">("episodes");
  const [isSynopsisExpanded, setIsSynopsisExpanded] = useState(false);

  const drama = detailData?.drama;
  const episodes = detailData?.episodes || [];

  // Auto-select first episode
  useEffect(() => {
    if (episodes.length > 0 && selectedEpisodeIndex === null) {
      setSelectedEpisodeIndex(0);
    }
  }, [episodes.length, selectedEpisodeIndex]);

  // ── Loading ──
  if (detailLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  // ── Error ──
  if (detailError || !drama) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
          <AlertCircle className="w-12 h-12 text-destructive" />
          <h1 className="text-2xl font-bold">Failed to load detail</h1>
          <p className="text-muted-foreground">This content might not exist or the API is down.</p>
        </div>
      </div>
    );
  }

  // ── Data extraction ──
  const tmdb = drama.raw_data?.tmdb;
  const TMDB_IMG = "https://image.tmdb.org/t/p";

  const backdropUrl = tmdb?.backdrop_path
    ? `${TMDB_IMG}/w1280${tmdb.backdrop_path}`
    : drama.cover_url;

  const posterUrl = tmdb?.poster_path
    ? `${TMDB_IMG}/w500${tmdb.poster_path}`
    : drama.cover_url;

  const title = drama.title || "";
  const synopsis = tmdb?.overview || drama.introduction || "";
  const releaseYear = drama.raw_data?.release_year || tmdb?.release_date?.split("-")[0] || "";
  const rating = typeof tmdb?.vote_average === "number" && tmdb.vote_average > 0
    ? tmdb.vote_average.toFixed(1)
    : null;
  const runtime = tmdb?.runtime ? `${Math.floor(tmdb.runtime / 60)}h ${tmdb.runtime % 60}m` : null;
  const certification = tmdb?.certification || null;
  const isMovie = !drama.provider_slug?.includes("series") && episodes.length <= 1;

  const genres: string[] = Array.isArray(tmdb?.genres)
    ? tmdb.genres.map((g: any) => g?.name || g).filter(Boolean)
    : [];

  const selectedEpisode = selectedEpisodeIndex !== null && episodes[selectedEpisodeIndex]
    ? episodes[selectedEpisodeIndex]
    : null;

  const handleSelectEp = (index: number) => {
    setSelectedEpisodeIndex(null);
    setTimeout(() => setSelectedEpisodeIndex(index), 50);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <Header />

      {/* ── Banner / Player area ── */}
      {selectedEpisode ? (
        <div className="container mt-8 mb-12">
          <CinemaPlayer
            episode={selectedEpisode as any}
            mediaMeta={{
              mediaType: isMovie ? "movie" : "series",
              mediaId: drama.id,
              title: drama.title,
              coverUrl: posterUrl,
            }}
            onNext={
              selectedEpisodeIndex !== null && selectedEpisodeIndex < episodes.length - 1
                ? () => setSelectedEpisodeIndex(selectedEpisodeIndex + 1)
                : undefined
            }
            onPrevious={
              selectedEpisodeIndex !== null && selectedEpisodeIndex > 0
                ? () => setSelectedEpisodeIndex(selectedEpisodeIndex - 1)
                : undefined
            }
            allEpisodes={episodes as any}
            currentIndex={selectedEpisodeIndex ?? 0}
            onSelectEpisode={(index: number) => setSelectedEpisodeIndex(index)}
            onRetry={() => refetchDetail()}
          />
        </div>
      ) : (
        <div className="w-full relative aspect-[21/9] md:aspect-[4/1] bg-muted overflow-hidden">
          {backdropUrl && (
            <img
              src={backdropUrl}
              alt={title}
              className="w-full h-full object-cover opacity-50 blur-[2px]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>
      )}

      {/* ── Main content ── */}
      <main className="container flex flex-col md:flex-row gap-8">
        {/* Left: poster + meta */}
        <aside className={`w-full md:w-64 lg:w-72 flex-shrink-0 ${selectedEpisode ? "" : "-mt-16 md:-mt-32"} relative z-10 flex flex-col items-center md:items-start gap-4`}>
          <div className="w-48 md:w-full aspect-[2/3] rounded-xl overflow-hidden shadow-2xl bg-muted border border-border">
            <img
              src={posterUrl}
              alt={title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="w-full bg-card p-4 rounded-xl border border-border space-y-3 text-sm">
            {[
              ["Type", isMovie ? "Movie" : "Series"],
              ["Episodes", episodes.length],
              ...(releaseYear ? [["Year", releaseYear]] : []),
              ...(runtime ? [["Runtime", runtime]] : []),
              ...(certification ? [["Rating", certification]] : []),
            ].map(([label, value]) => (
              <div key={String(label)} className="flex justify-between items-center border-b border-border pb-2 last:border-0 last:pb-0">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-semibold">{String(value ?? "")}</span>
              </div>
            ))}
            {rating && (
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Score</span>
                <span className="flex items-center gap-1 font-semibold text-yellow-400">
                  <Star className="w-3 h-3 fill-current" />
                  {rating}
                </span>
              </div>
            )}
          </div>
        </aside>

        {/* Right: title + tabs */}
        <div className="flex-1 space-y-6">
          <div>
            <h1 className="text-3xl md:text-5xl font-black mb-2">{title}</h1>

            {genres.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap mb-4">
                {genres.map((g) => (
                  <span key={g} className="bg-secondary px-2 py-1 rounded-full text-xs text-muted-foreground">
                    {g}
                  </span>
                ))}
              </div>
            )}

            {synopsis && (
              <div className="relative">
                <p className={`text-sm md:text-base text-gray-400 ${!isSynopsisExpanded ? "line-clamp-4" : ""}`}>
                  {synopsis}
                </p>
                <button
                  onClick={() => setIsSynopsisExpanded((v) => !v)}
                  className="flex text-primary text-sm font-semibold items-center gap-1 mt-2 hover:underline"
                >
                  {isSynopsisExpanded ? (
                    <>Show Less <ChevronUp className="w-4 h-4" /></>
                  ) : (
                    <>Read More <ChevronDown className="w-4 h-4" /></>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-6 border-b border-border">
            {(["episodes", "info"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-2 font-semibold capitalize transition-colors ${
                  activeTab === tab
                    ? "text-primary border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab === "episodes" ? "Episodes" : "More Info"}
              </button>
            ))}
          </div>

          {/* Episodes tab */}
          {activeTab === "episodes" && (
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">
                {episodes.length} {isMovie ? "Source" : "Episodes"} Available
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-10 gap-2">
                {episodes.map((ep: any, i: number) => {
                  const isActive = selectedEpisodeIndex === i;
                  return (
                    <button
                      key={ep.id ?? i}
                      onClick={() => handleSelectEp(i)}
                      className={`py-2 px-1 rounded-lg text-sm font-semibold transition-colors border ${
                        isActive
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card text-card-foreground border-border hover:border-primary/50 hover:text-primary"
                      }`}
                    >
                      {isMovie ? "Watch" : `E${(i + 1).toString().padStart(2, "0")}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Info tab */}
          {activeTab === "info" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {[
                ["Original Title", tmdb?.original_title || tmdb?.original_name || title],
                ["Language", tmdb?.original_language?.toUpperCase() || "Unknown"],
                ...(tmdb?.production_companies?.length
                  ? [["Production", tmdb.production_companies.map((c: any) => c.name).join(", ")]]
                  : []),
                ...(tmdb?.status ? [["Status", tmdb.status]] : []),
              ].map(([label, value]) => (
                <div key={String(label)} className="bg-card p-4 rounded-lg border border-border">
                  <h4 className="text-muted-foreground mb-1">{label}</h4>
                  <p className="font-semibold line-clamp-2">{String(value ?? "")}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
