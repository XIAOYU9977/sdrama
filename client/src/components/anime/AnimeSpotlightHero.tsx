import { useSpotlightAnime } from "@/hooks/useAnime";
import { Loader2, Play, Info } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export function AnimeSpotlightHero() {
  const { data, isLoading, error } = useSpotlightAnime();

  if (isLoading) {
    return (
      <div className="w-full aspect-[21/9] md:aspect-[3/1] bg-secondary animate-pulse flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !data?.data || data.data.length === 0) {
    return null;
  }

  // Pick the first item from spotlight
  const spotlightItem = data.data[0];
  const bannerImage = spotlightItem.anilist_data?.bannerImage || spotlightItem.cover_url || "https://placehold.co/1280x400/111827/FFF?text=No+Banner";
  const description = spotlightItem.anilist_data?.description?.replace(/<[^>]*>?/gm, '') || spotlightItem.description || '';

  return (
    <div className="relative w-full aspect-[16/9] md:aspect-[21/9] lg:aspect-[3/1] bg-black mb-8 md:mb-12 group rounded-b-3xl overflow-hidden shadow-2xl">
      {/* Background Banner */}
      <div className="absolute inset-0 z-0">
        <img
          src={bannerImage}
          alt={spotlightItem.name}
          className="w-full h-full object-cover opacity-60 transition-opacity duration-700 group-hover:opacity-40"
          onError={(e) => {
            e.currentTarget.src = "https://placehold.co/1280x400/111827/FFF?text=No+Banner";
          }}
        />
      </div>
      
      {/* Gradients */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-background via-background/40 to-transparent" />
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-background via-background/60 to-transparent w-3/4" />

      {/* Content */}
      <div className="absolute inset-0 z-20 top-1/2 -translate-y-1/2 container flex flex-col justify-center gap-4 py-8">
        <div className="flex gap-2 items-center flex-wrap">
           <span className="px-2 py-1 text-xs font-bold text-black bg-primary rounded uppercase">
             Spotlight
           </span>
           {spotlightItem.anilist_data?.season && spotlightItem.anilist_data?.seasonYear && (
              <span className="px-2 py-1 text-xs font-bold text-white bg-white/20 backdrop-blur rounded uppercase">
                {spotlightItem.anilist_data.season} {spotlightItem.anilist_data.seasonYear}
              </span>
           )}
        </div>

        <h1 className="text-3xl md:text-5xl lg:text-7xl font-black text-white max-w-4xl line-clamp-2">
          {spotlightItem.name}
        </h1>

        <div className="flex items-center gap-3 text-sm font-medium text-gray-300">
          {spotlightItem.anilist_data?.format && (
             <span className="flex items-center gap-1">
               <span className="w-2 h-2 rounded-full bg-blue-500" />
               {spotlightItem.anilist_data.format}
             </span>
          )}
          <span>Sub / Dub</span>
          {spotlightItem.available_episodes && (
             <span>{spotlightItem.available_episodes} Episodes</span>
          )}
        </div>

        <p className="text-gray-400 text-sm md:text-base max-w-2xl line-clamp-3 md:line-clamp-4">
          {description}
        </p>

        <div className="flex gap-4 mt-4">
          <Link href={`/anime/${spotlightItem.id}`}>
            <Button size="lg" className="rounded-full gap-2 px-8 font-bold">
              <Play className="w-5 h-5 fill-current" /> Watch Now
            </Button>
          </Link>
          <Link href={`/anime/${spotlightItem.id}`}>
            <Button size="lg" variant="secondary" className="rounded-full gap-2 px-8 font-bold bg-white/10 hover:bg-white/20 text-white border-0">
              <Info className="w-5 h-5" /> Details
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
