import { Episode } from "@shared/types";
import { X, Play } from "lucide-react";
import { formatEpisodeName } from "@/lib/utils";
import { useEffect, useRef } from "react";

interface EpisodeSheetProps {
  isOpen: boolean;
  onClose: () => void;
  episodes: Episode[];
  currentIndex: number;
  onSelectEpisode: (index: number) => void;
}

export function EpisodeSheet({
  isOpen,
  onClose,
  episodes,
  currentIndex,
  onSelectEpisode,
}: EpisodeSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);

  // Close on outside click is tricky in video players, handle via transparent underlay
  
  // Auto-scroll to active episode when opened
  useEffect(() => {
    if (isOpen && sheetRef.current) {
      const activeEl = sheetRef.current.querySelector(".ring-primary");
      if (activeEl) {
        activeEl.scrollIntoView({ block: "center", behavior: "instant" });
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-end sm:items-center sm:justify-center pointer-events-auto">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Sheet Content */}
      <div 
        ref={sheetRef}
        className="relative w-full sm:w-[80%] sm:max-w-[600px] bg-card rounded-t-2xl sm:rounded-2xl max-h-[70vh] flex flex-col shadow-2xl overflow-hidden"
      >
        <div className="sticky top-0 bg-card p-4 border-b border-border flex items-center justify-between z-10 shrink-0">
          <h3 className="font-semibold text-lg">Episodes ({episodes.length})</h3>
          <button 
            onClick={onClose}
            className="p-2 bg-secondary rounded-full hover:bg-secondary/80 touch-manipulation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-8 gap-2">
            {episodes.map((ep, i) => {
              const isActive = i === currentIndex;
              return (
                <button
                  key={ep.id}
                  onClick={() => {
                    onSelectEpisode(i);
                    onClose();
                  }}
                  className={`relative flex flex-col items-center justify-center p-2 rounded-lg aspect-square transition-all touch-manipulation ${
                    isActive 
                      ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2 ring-offset-card" 
                      : "bg-secondary text-secondary-foreground hover:bg-secondary/80 active:scale-95"
                  }`}
                >
                  <span className="text-sm sm:text-base font-bold">
                    {ep.episode_name ? ep.episode_name.replace(/Episode\s*/i, 'E').replace(/S\d+E/, '') : `E${(i + 1).toString().padStart(2, "0")}`}
                  </span>
                  {isActive && <Play className="w-3 h-3 absolute bottom-1 right-1 opacity-70" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
