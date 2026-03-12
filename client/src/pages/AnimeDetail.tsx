import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { Header } from "@/components/Header";
import { 
  useAnimeDetail, 
  useAnimeEpisodes, 
  useAnimeEpisodeDetail 
} from "@/hooks/useAnime";
import { Loader2, AlertCircle, ChevronDown, ChevronUp, Star } from "lucide-react";
import { CinemaPlayer } from "@/components/CinemaPlayer";

export default function AnimeDetail() {
  const [, params] = useRoute("/anime/:id");
  const animeId = params?.id ?? "";

  const [activeTab, setActiveTab] = useState<"episodes" | "info">("episodes");
  const [isSynopsisExpanded, setIsSynopsisExpanded] = useState(false);
  const [selectedEpisode, setSelectedEpisode] = useState<number | null>(null);

  const { data: detailData, isLoading: detailLoading, error: detailError } = useAnimeDetail(animeId);
  const { data: episodesData, isLoading: episodesLoading } = useAnimeEpisodes(animeId, 1, 100);
  const { 
    data: episodeDetailData, 
    isLoading: episodeDetailLoading 
  } = useAnimeEpisodeDetail(animeId, selectedEpisode ?? undefined, 3600);

  const anime = detailData?.anime ?? null;
  const assets = (detailData as any)?.assets ?? {};
  const anilist = (anime?.anilist_data ?? {}) as Record<string, any>;
  const episodesList: any[] = Array.isArray(episodesData?.data) ? episodesData.data.filter(Boolean) : 
                              (Array.isArray(anime?.episodes) ? anime.episodes.filter(Boolean) : []);

  useEffect(() => {
    if (episodesList.length > 0 && selectedEpisode === null && !episodesLoading) {
      const first = episodesList[0];
      if (first) {
        setSelectedEpisode(first?.episode_number ?? first?.sort ?? 1);
      }
    }
  }, [episodesList.length, selectedEpisode, episodesLoading]);

  // Strip HTML tags from description
  const stripHtml = (html?: string) => (html ?? "").replace(/<[^>]*>/gm, "");

  // ── Loading state ──────────────────────────────────────────────────
  if (detailLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  // ── Error / not found ──────────────────────────────────────────────
  if (detailError || !anime) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
          <AlertCircle className="w-12 h-12 text-destructive" />
          <h1 className="text-2xl font-bold">Failed to load Anime</h1>
          <p className="text-muted-foreground">This anime might not exist or the API is down.</p>
        </div>
      </div>
    );
  }

  // ── Video / subtitle parsing ───────────────────────────────────────
  let videoUrl = "";
  let qualities: Record<string, string> = {};
  let subtitles: { label: string; url: string; srclang: string; default?: boolean }[] = [];

  if (episodeDetailData) {
    const epData: any = (episodeDetailData as any).episode ?? episodeDetailData;

    // video_urls is an object: { "hls": "...m3u8", "360p": "..." }
    if (epData?.video_urls && typeof epData.video_urls === "object") {
      Object.entries(epData.video_urls).forEach(([key, url]) => {
        if (typeof url === "string") {
          // Normalize resolution keys: "1920x1080" → "1080p", passthrough "hls"
          const isResolution = /^\d/.test(key);
          if (isResolution) {
            // e.g. "1920x1080" → split on 'x', take last part → "1080p"
            const parts = key.split(/[x_]/i);
            const q = parts[parts.length - 1].replace(/[^0-9]/g, "");
            if (q) qualities[`${q}p`] = url;
            else qualities[key] = url;
          } else {
            // passthrough keys like "hls", "480p", "720p" directly
            qualities[key] = url;
          }
        }
      });
    }

    // Priority: hls (adaptive) > 1080p > 720p > 480p > 360p > any
    videoUrl =
      qualities["hls"] ??
      qualities["1080p"] ??
      qualities["720p"] ??
      qualities["480p"] ??
      qualities["360p"] ??
      (Object.values(qualities)[0] as string | undefined) ??
      epData?.video_url ??
      epData?.videoUrl ??
      "";

    if (Array.isArray(epData?.subtitles)) {
      subtitles = (epData.subtitles as any[]).map((sub) => ({
        label: String(sub.label ?? sub.lang ?? ""),
        url: String(sub.url ?? ""),
        lang: String(sub.lang ?? "id"),
        srclang: String(sub.lang ?? "id"),
        default: sub.is_default === true || String(sub.lang).toLowerCase() === "id",
      }));
    }
  }

  // ── Derived values ─────────────────────────────────────────────────
  const genres: string[] = Array.isArray(anime?.genres)
    ? anime.genres
    : Array.isArray(anilist.genres)
    ? anilist.genres
    : [];

  const score =
    typeof anilist.averageScore === "number" && anilist.averageScore > 0
      ? (anilist.averageScore / 10).toFixed(1)
      : typeof anime.score === "number" && anime.score > 0
      ? anime.score.toFixed(1)
      : null;

  const synopsis = stripHtml(anilist.description ?? anime.description ?? "");
  // Prefer higher-quality assets from the dedicated assets object
  const banner = assets.real_banner ?? anilist.bannerImage ?? anime.cover_url ?? "";
  const poster = assets.real_poster ?? anime.cover_url ?? "";
  const logoUrl = assets.logo_url ?? null;

  // ── Helpers for episode navigation ────────────────────────────────
  const getEpNum = (ep: any): number => ep?.episode_number ?? ep?.sort ?? 0;
  const currentIdx = episodesList.findIndex((e) => getEpNum(e) === selectedEpisode);

  const handleSelectEp = (epNum: number) => {
    setSelectedEpisode(null);
    setTimeout(() => setSelectedEpisode(epNum), 50);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <Header />

      {/* ── Banner / Player area ── */}
      {selectedEpisode != null ? (
        <div className="container mt-8 mb-12">
          {episodeDetailLoading ? (
            <div className="w-full aspect-video flex flex-col items-center justify-center gap-3 text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p>Loading episode {selectedEpisode}…</p>
            </div>
          ) : videoUrl ? (
            <CinemaPlayer
              episode={{
                id: `anime-${anime.id}-${selectedEpisode}`,
                episode_index: selectedEpisode,
                video_url: videoUrl,
                qualities,
                subtitles,
              } as any}
              allEpisodes={episodesList.map((ep) => ({
                id: String(ep.id ?? getEpNum(ep)),
                episode_index: getEpNum(ep),
                title: `E${getEpNum(ep).toString().padStart(2, "0")}`,
              })) as any[]}
              currentIndex={currentIdx}
              onSelectEpisode={(idx) => {
                const ep = episodesList[idx];
                if (ep) handleSelectEp(getEpNum(ep));
              }}
              onNext={
                currentIdx < episodesList.length - 1
                  ? () => {
                      const next = episodesList[currentIdx + 1];
                      if (next) handleSelectEp(getEpNum(next));
                    }
                  : undefined
              }
            />
          ) : (
            <div className="w-full aspect-video flex flex-col items-center justify-center gap-3 text-muted-foreground">
              <AlertCircle className="w-8 h-8 text-destructive" />
              <p>Video source not found for this episode.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="w-full relative aspect-[21/9] md:aspect-[4/1] bg-muted overflow-hidden">
          {banner && (
            <img
              src={banner}
              alt={anime.name ?? ""}
              className="w-full h-full object-cover opacity-50 blur-[2px]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
          {logoUrl && (
            <div className="absolute bottom-6 left-6 z-10">
              <img src={logoUrl} alt={anime.name ?? ""} className="h-14 md:h-20 object-contain drop-shadow-2xl" />
            </div>
          )}
        </div>
      )}

      {/* ── Main content ── */}
      <main className="container flex flex-col md:flex-row gap-8">
        {/* Left: poster + meta */}
        <aside className={`w-full md:w-64 lg:w-72 flex-shrink-0 ${selectedEpisode != null ? "" : "-mt-16 md:-mt-32"} relative z-10 flex flex-col items-center md:items-start gap-4`}>
          <div className="w-48 md:w-full aspect-[2/3] rounded-xl overflow-hidden shadow-2xl bg-muted border border-border">
            <img
              src={poster}
              alt={anime.name ?? ""}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="w-full bg-card p-4 rounded-xl border border-border space-y-3 text-sm">
            {[
              ["Format", anilist.format ?? "TV"],
              ["Episodes", anime.available_episodes ?? episodesList.length],
              ["Status", (anilist.status as string | undefined)?.replace(/_/g, " ") ?? "Unknown"],
              ["Season", `${anilist.season ?? ""} ${anilist.seasonYear ?? ""}`.trim() || "N/A"],
            ].map(([label, value]) => (
              <div key={String(label)} className="flex justify-between items-center border-b border-border pb-2 last:border-0 last:pb-0">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-semibold">{String(value ?? "")}</span>
              </div>
            ))}
            {score && (
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Score</span>
                <span className="flex items-center gap-1 font-semibold text-yellow-400">
                  <Star className="w-3 h-3 fill-current" />
                  {score}
                </span>
              </div>
            )}
          </div>
        </aside>

        {/* Right: title + tabs */}
        <div className="flex-1 space-y-6">
          <div>
            <h1 className="text-3xl md:text-5xl font-black mb-2">{anime.name ?? ""}</h1>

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
              <h3 className="font-semibold text-lg">{episodesList.length} Episodes Available</h3>
              {episodesLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-10 gap-2">
                  {episodesList.map((ep) => {
                    const epNum = getEpNum(ep);
                    const isActive = selectedEpisode === epNum;
                    return (
                      <button
                        key={ep.id ?? epNum}
                        onClick={() => handleSelectEp(epNum)}
                        className={`py-2 px-1 rounded-lg text-sm font-semibold transition-colors border ${
                          isActive
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card text-card-foreground border-border hover:border-primary/50 hover:text-primary"
                        }`}
                      >
                        {`E${epNum.toString().padStart(2, "0")}`}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Info tab */}
          {activeTab === "info" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {[
                ["Studios", (anilist.studios?.nodes as any[] | undefined)?.map((n: any) => n?.name).filter(Boolean).join(", ") || "Unknown"],
                ["Source", anilist.source ?? "Unknown"],
                ["Duration", anilist.duration ? `${anilist.duration}m per episode` : "Unknown"],
                ["Synonyms", (anilist.synonyms as string[] | undefined)?.join(", ") || "None"],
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
