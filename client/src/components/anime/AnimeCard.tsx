import { Link } from "wouter";
import { Play, Star, MonitorPlay } from "lucide-react";

export interface AnimeData {
  id: string;
  name: string;
  cover_url: string;
  description: string;
  available_episodes: number;
  anilist_data?: {
    averageScore?: number;
    format?: string;
    status?: string;
    season?: string;
    seasonYear?: number;
  };
}

interface AnimeCardProps {
  anime: AnimeData;
}

export function AnimeCard({ anime }: AnimeCardProps) {
  if (!anime) return null;

  const score = anime.anilist_data?.averageScore;
  const format = anime.anilist_data?.format || "TV";
  
  return (
    <div className="group block h-full">
      <Link href={`/anime/${anime.id}`}>
        <div className="relative overflow-hidden rounded-lg bg-card shadow-md transition-all duration-300 hover:shadow-xl hover:scale-105 cursor-pointer">
          {/* Cover Image */}
          <div className="relative aspect-[2/3] overflow-hidden bg-muted">
            <img
              src={anime.cover_url || "https://placehold.co/300x450/111827/FFF?text=No+Image"}
              alt={anime.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
              loading="lazy"
            />
            
            {/* Format & Score Badges */}
            <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
              {score ? (
                <div className="flex bg-black/60 backdrop-blur text-white text-[10px] font-bold px-2 py-1 rounded gap-1 items-center">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  {(score / 10).toFixed(1)}
                </div>
              ) : null}
            </div>

            <div className="absolute top-2 left-2 flex gap-1 items-start">
               {format && (
                  <div className="bg-primary/90 backdrop-blur text-primary-foreground text-[10px] font-bold px-2 py-1 rounded">
                    {format}
                  </div>
               )}
            </div>

            {/* Episode Count Badge */}
            <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur text-white text-xs font-medium px-2 py-1 rounded flex items-center gap-1">
              <MonitorPlay className="w-3 h-3" />
              Eps {anime.available_episodes}
            </div>

            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            
            {/* Play Button */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <div className="rounded-full bg-primary p-3 text-primary-foreground shadow-lg">
                <Play className="h-6 w-6 fill-current focus:outline-none" />
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="p-3">
            <h3 className="line-clamp-2 font-semibold text-card-foreground transition-colors duration-300 group-hover:text-primary min-h-[40px]">
              {anime.name}
            </h3>
            <div className="mt-2 flex justify-between items-center text-xs text-muted-foreground">
              <span>{anime.anilist_data?.seasonYear || "TBA"}</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-semibold ${
                anime.anilist_data?.status === 'RELEASING' ? 'bg-green-500/20 text-green-500' : 
                anime.anilist_data?.status === 'FINISHED' ? 'bg-blue-500/20 text-blue-500' : 
                'bg-gray-500/20 text-gray-500'
              }`}>
                {anime.anilist_data?.status?.replace(/_/g, " ") || "UNKNOWN"}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
