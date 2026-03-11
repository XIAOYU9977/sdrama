import { Drama } from "@shared/types";
import { Link } from "wouter";
import { Play, BookOpen } from "lucide-react";

interface DramaCardProps {
  drama: Drama;
}

export function DramaCard({ drama }: DramaCardProps) {
  const isMoviebox = drama.provider_slug?.includes("moviebox");
  const href = isMoviebox ? `/moviebox/${drama.id}` : `/drama/${drama.id}`;

  let displayChapterCount = drama.chapter_count;
  if (isMoviebox && drama.raw_data) {
    let tmdb = (drama.raw_data as any)?.tmdb;
    if (!tmdb && typeof drama.raw_data === "string") {
      try { tmdb = JSON.parse(drama.raw_data).tmdb; } catch (e) {}
    }
    if (tmdb?.number_of_episodes) {
      displayChapterCount = tmdb.number_of_episodes;
    }
  }

  return (
    <div className="group block h-full">
      <Link href={href}>
        <div className="relative overflow-hidden rounded-lg bg-card shadow-md transition-all duration-300 hover:shadow-xl hover:scale-105 cursor-pointer">
          {/* Cover Image */}
          <div className="relative aspect-[2/3] overflow-hidden bg-muted">
            <img
              src={drama.cover_url}
              alt={drama.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            {/* Play Button */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <div className="rounded-full bg-primary p-3 text-primary-foreground shadow-lg">
                <Play className="h-6 w-6 fill-current" />
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="p-3">
            <h3 className="line-clamp-2 font-semibold text-card-foreground transition-colors duration-300 group-hover:text-primary">
              {drama.title}
            </h3>
            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              <BookOpen className="h-3 w-3" />
              <span>{displayChapterCount} episodes</span>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {drama.provider_name}
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
