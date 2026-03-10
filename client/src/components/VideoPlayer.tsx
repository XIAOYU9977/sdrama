import { useState, useRef, useEffect } from "react";
import { Episode } from "@shared/types";
import { Settings, Volume2, VolumeX, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VideoPlayerProps {
  episode: Episode;
  onNext?: () => void;
  onPrevious?: () => void;
}

export function VideoPlayer({ episode, onNext, onPrevious }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [selectedQuality, setSelectedQuality] = useState<string>(
    Object.keys(episode.qualities)[0] || "720p"
  );
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const qualities = Object.keys(episode.qualities);
  const videoUrl = episode.qualities[selectedQuality] || episode.video_url;

  const handleQualityChange = (quality: string) => {
    setSelectedQuality(quality);
    if (videoRef.current) {
      const currentTime = videoRef.current.currentTime;
      videoRef.current.src = episode.qualities[quality];
      videoRef.current.currentTime = currentTime;
      videoRef.current.play();
    }
  };

  const handleFullscreen = () => {
    if (videoRef.current) {
      if (!isFullscreen) {
        videoRef.current.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
      setIsFullscreen(!isFullscreen);
    }
  };

  return (
    <div className="space-y-4">
      {/* Video Container */}
      <div className="relative overflow-hidden rounded-lg bg-black">
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          className="w-full"
          controlsList="nodownload"
        >
          {/* Subtitles */}
          {episode.subtitles.map((subtitle) => (
            <track
              key={subtitle.lang}
              kind="subtitles"
              src={subtitle.url}
              srcLang={subtitle.lang}
              label={subtitle.lang.toUpperCase()}
            />
          ))}
        </video>
      </div>

      {/* Controls */}
      <div className="space-y-3 rounded-lg bg-card p-4">
        {/* Episode Info */}
        <div>
          <h3 className="font-semibold text-card-foreground">
            {episode.episode_name}
          </h3>
          <p className="text-sm text-muted-foreground">
            Released: {new Date(episode.released_at).toLocaleDateString()}
          </p>
        </div>

        {/* Quality Selector */}
        {qualities.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-card-foreground">
              Quality:
            </span>
            <div className="flex gap-2">
              {qualities.map((quality) => (
                <Button
                  key={quality}
                  variant={selectedQuality === quality ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleQualityChange(quality)}
                >
                  {quality}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-2">
          {onPrevious && (
            <Button
              variant="outline"
              onClick={onPrevious}
              className="flex-1"
            >
              Previous Episode
            </Button>
          )}
          {onNext && (
            <Button
              variant="default"
              onClick={onNext}
              className="flex-1"
            >
              Next Episode
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
