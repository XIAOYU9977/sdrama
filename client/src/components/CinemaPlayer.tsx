import { useState, useRef, useEffect, useCallback } from "react";
import { Episode } from "@shared/types";
import { Loader2, Settings, MessageSquare, Maximize, Play, Pause, Volume2, VolumeX, ListVideo, SkipForward } from "lucide-react";
import Hls from "hls.js";
import { useUpdateWatchHistory } from "@/hooks/useHistory";
import { EpisodeSheet } from "./player/EpisodeSheet";
import { TouchMenu } from "./player/TouchMenu";
import { SettingsMenu } from "./player/SettingsMenu";

interface CinemaPlayerProps {
  episode: Episode;
  allEpisodes?: Episode[];
  currentIndex?: number;
  onSelectEpisode?: (index: number) => void;
  mediaMeta?: {
    mediaType: "drama" | "movie" | "series";
    mediaId: number;
    title: string;
    coverUrl?: string;
  };
  onNext?: () => void;
  onPrevious?: () => void;
  onRetry?: () => void;
}

export function CinemaPlayer({ 
  episode, 
  allEpisodes = [], 
  currentIndex = 0, 
  onSelectEpisode, 
  mediaMeta, 
  onNext, 
  onPrevious, 
  onRetry 
}: CinemaPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [quality, setQuality] = useState<string>("-1");
  const [qualities, setQualities] = useState<{ height: number; origIndex: number }[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [controlsActive, setControlsActive] = useState(true);

  // Menus state
  const [activeMenu, setActiveMenu] = useState<"none" | "settings" | "episodes">("none");
  const [subtitleSize, setSubtitleSize] = useState<"small" | "medium" | "large">("medium");
  
  const [subtitlePosition, setSubtitlePosition] = useState<number>(() => {
    const saved = localStorage.getItem("subtitlePosition");
    return saved ? parseInt(saved) : 10;
  });

  const handleSubtitlePosition = (pos: number) => {
    setSubtitlePosition(pos);
    localStorage.setItem("subtitlePosition", pos.toString());
  };

  const hlsRef = useRef<Hls | null>(null);
  let controlsTimeout = useRef<NodeJS.Timeout | null>(null);

  const videoUrl = episode?.video_url || "";
  const subtitlesList = Array.isArray(episode?.subtitles) && episode.subtitles.length > 0
    ? episode.subtitles
    : episode?.subtitle_url
      ? [{ lang: "id", url: episode.subtitle_url }]
      : [];

  const [activeSubtitle, setActiveSubtitle] = useState<string>(() => {
    if (subtitlesList.length === 0) return "off";
    const indoSub = subtitlesList.find(s => s.lang === "in" || s.lang === "id");
    return indoSub ? indoSub.lang : subtitlesList[0].lang;
  });

  // Re-evaluate default subtitle when episode changes
  useEffect(() => {
    setActiveMenu("none");
    if (subtitlesList.length === 0) {
      setActiveSubtitle("off");
    } else {
      const indoSub = subtitlesList.find(s => s.lang === "in" || s.lang === "id");
      setActiveSubtitle(indoSub ? indoSub.lang : subtitlesList[0].lang);
    }
  }, [episode?.id]);

  // Load Video
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !episode) return;

    setIsLoading(true);
    setErrorMsg(null);
    setIsPlaying(false);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (videoUrl && videoUrl.includes(".m3u8") && Hls.isSupported()) {
      const hls = new Hls({ maxBufferLength: 30 });
      hlsRef.current = hls;

      hls.loadSource(videoUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
        const levels = data.levels.map((l, i) => ({ height: l.height, origIndex: i })).sort((a, b) => b.height - a.height);
        setQualities(levels);
        setQuality("-1"); 
        setIsLoading(false);
        video.play().catch(() => {});
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          setErrorMsg(`Video Error: ${data.type}`);
          setIsLoading(false);
        }
      });
    } else {
      // Native MP4/HLS
      if (episode.qualities && Object.keys(episode.qualities).length > 0) {
        const mp4Levels = Object.keys(episode.qualities)
          .map(k => ({ height: parseInt(k) || 0, origIndex: parseInt(k) || 0 }))
          .sort((a, b) => b.height - a.height);
        setQualities(mp4Levels);
        setQuality("-1");

        const connection = (navigator as any).connection;
        let targetMbps = 720;
        if (connection && connection.downlink) {
          const mbps = connection.downlink;
          if (mbps < 1.5) targetMbps = 360;
          else if (mbps < 3) targetMbps = 480;
          else if (mbps < 5) targetMbps = 720;
          else targetMbps = 1080;
        }
        const optimal = mp4Levels.find(q => q.height <= targetMbps) || mp4Levels[mp4Levels.length - 1];
        video.src = optimal ? episode.qualities[`${optimal.height}p`] || videoUrl : videoUrl;
      } else {
        setQualities([]);
        video.src = videoUrl;
      }

      const handleError = (e: any) => {
        setIsLoading(false);
        console.error("Native Video Player Error", video.error);
        if (video.error) {
          console.error("Video Error Code:", video.error.code, "Message:", video.error.message);
        }
        setErrorMsg("Video URL may have expired or network error occurred.");
      };

      video.addEventListener("error", handleError);
      video.addEventListener("loadedmetadata", () => {
        setIsLoading(false);
        video.play().catch(() => {});
      });

      return () => {
        video.removeEventListener("error", handleError);
      };
    }

    return () => {
      if (hlsRef.current) hlsRef.current.destroy();
    };
  }, [episode.video_url]);

  const [parsedSubtitles, setParsedSubtitles] = useState<{ start: number; end: number; text: string }[]>([]);
  const [currentSubtitleText, setCurrentSubtitleText] = useState("");
  const [subtitleOffset, setSubtitleOffset] = useState(0);

  // Sync Video Subtitle Tracks natively as fallback - always hidden so we style with custom overlay
  useEffect(() => {
    if (videoRef.current && activeSubtitle !== "off") {
      const tracks = videoRef.current.textTracks;
      for (let i = 0; i < tracks.length; i++) {
        tracks[i].mode = "hidden";
      }
    }
  }, [activeSubtitle, episode.video_url]);

  // SRT Parser block for internal rendering
  useEffect(() => {
    if (activeSubtitle === "off") {
      setParsedSubtitles([]);
      setCurrentSubtitleText("");
      return;
    }
    const sub = subtitlesList.find(s => s.lang === activeSubtitle);
    if (sub && sub.url) {
      fetch(sub.url)
        .then(res => res.text())
        .then(text => {
          const lines = text.trim().split(/\r?\n\r?\n/);
          const parsed = lines.map(lineBlock => {
            const parts = lineBlock.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
            if (parts.length >= 2) {
              const timeRegex = /(\d{2}):(\d{2}):(\d{2})[,.](\d+)\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d+)/;
              const timeIndex = parts.findIndex(p => timeRegex.test(p));
              
              if (timeIndex !== -1) {
                const timeMatch = parts[timeIndex].match(timeRegex);
                if (timeMatch) {
                  const [_, h1, m1, s1, ms1, h2, m2, s2, ms2] = timeMatch;
                  const start = parseInt(h1) * 3600 + parseInt(m1) * 60 + parseInt(s1) + parseInt(ms1) / 1000;
                  const end = parseInt(h2) * 3600 + parseInt(m2) * 60 + parseInt(s2) + parseInt(ms2) / 1000;
                  const subText = parts.slice(timeIndex + 1).join("\n").replace(/<[^>]+>/g, "");
                  return { start, end, text: subText };
                }
              }
            }
            return null;
          }).filter(Boolean) as { start: number; end: number; text: string }[];
          setParsedSubtitles(parsed);
        })
        .catch(err => console.error("Subtitle fetch error: ", err));
    }
  }, [activeSubtitle, episode.video_url]);

  useEffect(() => {
    if (parsedSubtitles.length > 0) {
      const currentSec = currentTime + subtitleOffset;
      const active = parsedSubtitles.find(s => currentSec >= s.start && currentSec <= s.end);
      setCurrentSubtitleText(active ? active.text : "");
    } else {
      setCurrentSubtitleText("");
    }
  }, [currentTime, parsedSubtitles, subtitleOffset]);

  const { updateProgress } = useUpdateWatchHistory();
  const lastHistoryUpdate = useRef(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      if (mediaMeta && video.currentTime - lastHistoryUpdate.current > 10) {
        lastHistoryUpdate.current = video.currentTime;
        updateProgress({
          ...mediaMeta,
          episodeIndex: episode.episode_index || 1,
          progressSeconds: Math.floor(video.currentTime),
        }).catch(console.error);
      }
    };
    const onLoadedMetadata = () => setDuration(video.duration);
    const onEnded = () => {
      if (onNext) onNext();
    };

    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("ended", onEnded);

    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("ended", onEnded);
    };
  }, [onNext]);

  const togglePlay = useCallback(() => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
    }
  }, [isPlaying]);

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.().catch(console.error);
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(console.error);
      setIsFullscreen(false);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current && duration) {
      const rect = e.currentTarget.getBoundingClientRect();
      const pos = (e.clientX - rect.left) / rect.width;
      videoRef.current.currentTime = pos * duration;
    }
  };

  const changeQuality = (qIndex: string) => {
    setQuality(qIndex);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = parseInt(qIndex);
    } else if (episode.qualities && videoRef.current) {
      let targetQ = qIndex;
      if (qIndex === "-1") {
        const connection = (navigator as any).connection;
        let targetMbps = 720;
        if (connection && connection.downlink) {
            const mbps = connection.downlink;
            if (mbps < 1.5) targetMbps = 360;
            else if (mbps < 3) targetMbps = 480;
            else if (mbps < 5) targetMbps = 720;
            else targetMbps = 1080;
        }
        const available = Object.keys(episode.qualities).map(k => parseInt(k)).sort((a,b)=>b-a);
        const optimal = available.find(q => q <= targetMbps) || available[available.length - 1];
        if (optimal) targetQ = optimal.toString();
      }
      
      const url = episode.qualities[`${targetQ}p`] || episode.video_url;
      if (url && videoRef.current.src !== url) {
        const cTime = videoRef.current.currentTime;
        const wasPlaying = isPlaying;
        videoRef.current.src = url;
        videoRef.current.currentTime = cTime;
        if (wasPlaying) videoRef.current.play().catch(() => {});
      }
    }
  };

  const changeSubtitle = (lang: string) => {
    setActiveSubtitle(lang);
    if (videoRef.current) {
      const tracks = videoRef.current.textTracks;
      for (let i = 0; i < tracks.length; i++) {
        tracks[i].mode = "hidden"; // Hidden so we can style internally
      }
    }
  };

  const formatTime = (sec: number) => {
    if (isNaN(sec)) return "00:00";
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = Math.floor(sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // Autohide controls logic
  const resetControls = () => {
    if (activeMenu !== "none") return; // keep controls if a menu is open
    setControlsActive(true);
    if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
    if (isPlaying) {
      controlsTimeout.current = setTimeout(() => setControlsActive(false), 3000);
    }
  };

  useEffect(() => {
    resetControls();
    return () => {
      if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
    };
  }, [isPlaying, activeMenu]);

  const handleVideoTouch = (e: React.MouseEvent | React.TouchEvent) => {
    if ((e.target as HTMLElement).closest(".controls-bar")) return;
    
    if (activeMenu !== "none") {
      setActiveMenu("none");
      return;
    }
    
    setControlsActive(prev => !prev);
    resetControls();
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-video bg-black overflow-hidden group select-none flex items-center justify-center ${isFullscreen ? "h-screen aspect-auto" : "rounded-lg"}`}
      onMouseMove={resetControls}
      onClick={handleVideoTouch}
    >
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        playsInline
      >
        {episode.subtitles?.map(sub => (
          <track
            key={sub.lang}
            kind="subtitles"
            srcLang={sub.lang}
            label={sub.lang ? String(sub.lang).toUpperCase() : "UNKNOWN"}
            src={sub.url}
            default={activeSubtitle === sub.lang}
          />
        ))}
      </video>

      {/* Internal SRT Overlay */}
      {currentSubtitleText && activeSubtitle !== "off" && (
        <div
          className="absolute left-0 right-0 w-full flex flex-col items-center justify-center pointer-events-none px-4 z-40 transition-all duration-300"
          style={{ bottom: `${subtitlePosition}%` }}
        >
          {currentSubtitleText.split("\n").map((line, i) => (
            <span
              key={i}
              className="text-white text-center font-bold max-w-full inline-block px-2 py-0.5 rounded bg-black/40"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: subtitleSize === "small" ? "clamp(0.8rem, 2vw, 1.2rem)" 
                        : subtitleSize === "large" ? "clamp(1.5rem, 4vw, 2.5rem)" 
                        : "clamp(1rem, 2.5vw, 1.5rem)",
                textShadow: "1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 0px 1px 2px rgba(0,0,0,0.8)",
              }}
            >
              {line}
            </span>
          ))}
        </div>
      )}

      {/* Loading & Error Overlays */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10 pointer-events-none">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
      )}

      {errorMsg && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20">
          <p className="text-white mb-4 text-center px-4">{errorMsg}</p>
          <button
            onClick={() => {
              setErrorMsg(null);
              setIsLoading(true);
              if (onRetry) onRetry();
              else window.location.reload();
            }}
            className="px-6 py-3 min-w-[44px] min-h-[44px] bg-primary text-white rounded hover:bg-primary/80 transition touch-manipulation font-medium"
          >
            Retry
          </button>
        </div>
      )}

      {/* Central Play/Pause button on mobile when paused */}
      {!isPlaying && !isLoading && !errorMsg && controlsActive && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-black/60 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Play className="w-8 h-8 sm:w-10 sm:h-10 text-white ml-2" />
          </div>
        </div>
      )}

      {/* Overlays (TouchMenus & EpisodeSheet) */}
      <EpisodeSheet 
        isOpen={activeMenu === "episodes"}
        onClose={() => setActiveMenu("none")}
        episodes={allEpisodes}
        currentIndex={currentIndex}
        onSelectEpisode={(idx) => {
          if (onSelectEpisode) onSelectEpisode(idx);
          setIsLoading(true); // show loading immediately on switch
        }}
      />
      
      <SettingsMenu
        isOpen={activeMenu === "settings"}
        onClose={() => setActiveMenu("none")}
        qualityOptions={[
          { id: "-1", label: "Auto" },
          ...qualities.map(q => ({ id: q.origIndex.toString(), label: `${q.height}p` }))
        ]}
        selectedQuality={quality}
        onSelectQuality={changeQuality}
        languageOptions={[
          { id: "off", label: "Off" },
          ...subtitlesList.map(s => ({ id: s.lang, label: s.lang ? String(s.lang).toUpperCase() : "UNKNOWN" }))
        ]}
        selectedLanguage={activeSubtitle}
        onSelectLanguage={changeSubtitle}
        sizeOptions={[
          { id: "small", label: "Small" },
          { id: "medium", label: "Medium" },
          { id: "large", label: "Large" }
        ]}
        selectedSize={subtitleSize}
        onSelectSize={(s) => setSubtitleSize(s as any)}
        selectedPosition={subtitlePosition}
        onSelectPosition={handleSubtitlePosition}
      />

      {/* Desktop/Tablet Controls Bar */}
      <div
        className={`controls-bar absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 transition-opacity duration-300 z-30 ${controlsActive ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={e => e.stopPropagation()} 
      >
        {/* Progress Bar */}
        <div className="flex items-center gap-3 mb-2">
          <span className="text-white text-xs font-mono">{formatTime(currentTime)}</span>
          <div
            className="flex-1 h-2 sm:h-1.5 bg-white/30 cursor-pointer rounded-full relative touch-manipulation group/progress py-2"
            onClick={handleSeek}
          >
            <div
              className="absolute top-1/2 -translate-y-1/2 h-2 sm:h-1.5 bg-primary rounded-full transition-all"
              style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-3 sm:h-3 bg-white sm:bg-primary rounded-full sm:scale-0 group-hover/progress:scale-100 transition-transform"></div>
            </div>
          </div>
          <span className="text-white text-xs font-mono">{formatTime(duration)}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={togglePlay}
              className="p-2 sm:p-0 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center hover:text-primary transition touch-manipulation"
            >
              {isPlaying ? <Pause className="w-6 h-6 sm:w-5 sm:h-5" /> : <Play className="w-6 h-6 sm:w-5 sm:h-5" />}
            </button>
            <button
              onClick={onNext}
              disabled={!onNext}
              className="p-2 sm:p-0 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center hover:text-primary transition disabled:opacity-30 touch-manipulation"
              title="Next Episode"
            >
              <SkipForward className="w-6 h-6 sm:w-5 sm:h-5" />
            </button>

            <div className="hidden sm:flex items-center gap-2 group/vol relative ml-2">
              <button onClick={toggleMute} className="hover:text-primary transition min-w-[44px] min-h-[44px] flex items-center justify-center touch-manipulation">
                {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setVolume(val);
                  if (videoRef.current) {
                    videoRef.current.volume = val;
                    videoRef.current.muted = val === 0;
                    setIsMuted(val === 0);
                  }
                }}
                className="w-16 accent-primary h-1.5 rounded-lg"
              />
            </div>
            
            <div className="hidden sm:flex items-center ml-2 border-l border-white/20 pl-4 text-sm font-medium opacity-80">
              {episode.episode_name 
                ? episode.episode_name.replace(/Episode\s*/i, 'E').replace(/S\d+E/, '') 
                : `E${(episode.episode_index || currentIndex + 1).toString().padStart(2, "0")}`}
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-4">
            {allEpisodes.length > 0 && (
              <button
                onClick={() => setActiveMenu(activeMenu === "episodes" ? "none" : "episodes")}
                className={`p-2 min-w-[44px] min-h-[44px] flex items-center justify-center hover:text-primary transition touch-manipulation ${activeMenu === "episodes" ? "text-primary" : ""}`}
                title="Episodes"
              >
                <ListVideo className="w-6 h-6 sm:w-5 sm:h-5" />
              </button>
            )}

            <button
              onClick={() => setActiveMenu(activeMenu === "settings" ? "none" : "settings")}
              className={`p-2 min-w-[44px] min-h-[44px] flex items-center justify-center hover:text-primary transition touch-manipulation ${activeMenu === "settings" ? "text-primary" : ""}`}
              title="Settings"
            >
              <Settings className="w-6 h-6 sm:w-5 sm:h-5" />
            </button>

            <button
              onClick={toggleFullscreen}
              className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center hover:text-primary transition touch-manipulation ml-0 sm:ml-2"
              title="Fullscreen"
            >
              <Maximize className="w-6 h-6 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
