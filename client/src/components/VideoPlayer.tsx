import { useState, useRef, useEffect, useCallback } from "react";
import { Episode } from "@shared/types";
import { Loader2 } from "lucide-react";
import Hls from "hls.js";

interface VideoPlayerProps {
  episode: Episode;
  onNext?: () => void;
  onPrevious?: () => void;
}

export function VideoPlayer({ episode, onNext, onPrevious }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [quality, setQuality] = useState<string>("-1");
  const [qualities, setQualities] = useState<{height: number, origIndex: number}[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [controlsActive, setControlsActive] = useState(true);
  const [gestureFeedback, setGestureFeedback] = useState("");
  
  const hlsRef = useRef<Hls | null>(null);
  let controlsTimeout = useRef<NodeJS.Timeout | null>(null);

  const videoUrl = episode?.video_url || "";
  const subtitlesList = Array.isArray(episode?.subtitles) && episode.subtitles.length > 0 
    ? episode.subtitles 
    : (episode?.subtitle_url ? [{ lang: 'id', url: episode.subtitle_url }] : []);

  const [activeSubtitle, setActiveSubtitle] = useState<string>(() => {
     if (subtitlesList.length === 0) return "off";
     const indoSub = subtitlesList.find(s => s.lang === 'in' || s.lang === 'id');
     return indoSub ? indoSub.lang : subtitlesList[0].lang;
  });

  // Re-evaluate default subtitle when episode changes
  useEffect(() => {
     if (subtitlesList.length === 0) {
        setActiveSubtitle("off");
     } else {
        const indoSub = subtitlesList.find(s => s.lang === 'in' || s.lang === 'id');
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
        const levels = data.levels
          .map((l, i) => ({ height: l.height, origIndex: i }))
          .sort((a,b) => b.height - a.height);
        setQualities(levels);
        setQuality("-1"); // Auto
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
      video.src = videoUrl;
      setQualities([]);
      video.addEventListener("loadedmetadata", () => {
        setIsLoading(false);
        video.play().catch(() => {});
      });
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
      }
    };
  }, [episode.video_url]);

  const [parsedSubtitles, setParsedSubtitles] = useState<{ start: number, end: number, text: string }[]>([]);
  const [currentSubtitleText, setCurrentSubtitleText] = useState("");

  // Ensure default subtitle is 'showing' on load (fallback for native)
  useEffect(() => {
    if (videoRef.current && activeSubtitle !== "off") {
      const tracks = videoRef.current.textTracks;
      for (let i = 0; i < tracks.length; i++) {
        if (tracks[i].language === activeSubtitle) {
           tracks[i].mode = "showing";
        } else {
           tracks[i].mode = "hidden";
        }
      }
    }
  }, [activeSubtitle, episode.video_url]);

  // SRT Parser block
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
               const parts = lineBlock.split(/\r?\n/);
               if (parts.length >= 2) {
                  const timeRegex = /(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/;
                  const timeMatch = parts[1]?.match(timeRegex);
                  if (timeMatch) {
                     const [_, h1,m1,s1,ms1, h2,m2,s2,ms2] = timeMatch;
                     const start = parseInt(h1)*3600 + parseInt(m1)*60 + parseInt(s1) + parseInt(ms1)/1000;
                     const end = parseInt(h2)*3600 + parseInt(m2)*60 + parseInt(s2) + parseInt(ms2)/1000;
                     const subText = parts.slice(2).join("\n").replace(/<[^>]+>/g, ""); // strip internal html tags
                     return { start, end, text: subText };
                  }
               }
               return null;
            }).filter(Boolean) as {start: number, end: number, text: string}[];
            setParsedSubtitles(parsed);
         })
         .catch(err => console.error("Subtitle fetch error: ", err));
    }
  }, [activeSubtitle, episode.video_url]);

  // Handle Play/Pause Event Listeners externally
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      // Update custom subtitle text sync
      if (parsedSubtitles.length > 0) {
         const currentSec = video.currentTime;
         const active = parsedSubtitles.find(s => currentSec >= s.start && currentSec <= s.end);
         setCurrentSubtitleText(active ? active.text : "");
      } else {
         setCurrentSubtitleText("");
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

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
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
    }
  };

  const changeSubtitle = (lang: string) => {
    setActiveSubtitle(lang);
    if (videoRef.current) {
      const tracks = videoRef.current.textTracks;
      for (let i = 0; i < tracks.length; i++) {
        tracks[i].mode = tracks[i].language === lang ? "showing" : "hidden";
      }
    }
  };

  // Double Tap Gestures & Controls Hide
  const resetControls = () => {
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
    }
  }, [isPlaying]);

  const lastTapRef = useRef(0);
  const singleTapRef = useRef<NodeJS.Timeout | null>(null);

  const handleVideoAreaClick = (e: React.MouseEvent) => {
    // Ignore control clicks
    if ((e.target as HTMLElement).closest(".controls-bar")) return;

    const now = new Date().getTime();
    const tapLength = now - lastTapRef.current;

    if (tapLength > 0 && tapLength < 300) {
      // Double Tap
      if (singleTapRef.current) clearTimeout(singleTapRef.current);
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      
      if (clickX < rect.width / 2) {
         if (videoRef.current) videoRef.current.currentTime = Math.max(0, currentTime - 10);
         showFeedback("⏮ 10s");
      } else {
         if (videoRef.current) videoRef.current.currentTime = Math.min(duration, currentTime + 10);
         showFeedback("⏭ 10s");
      }
    } else {
      singleTapRef.current = setTimeout(() => {
        togglePlay();
      }, 300);
    }
    lastTapRef.current = now;
  };

  const showFeedback = (text: string) => {
    setGestureFeedback(text);
    setTimeout(() => setGestureFeedback(""), 800);
  };

  const formatTime = (sec: number) => {
    if (isNaN(sec)) return "00:00";
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div 
      ref={containerRef}
      className={`relative w-full aspect-[9/16] max-w-[420px] mx-auto bg-black rounded-lg overflow-hidden group select-none ${isFullscreen ? 'h-screen max-w-none' : ''}`}
      onMouseMove={resetControls}
      onMouseLeave={() => isPlaying && setControlsActive(false)}
      onClick={handleVideoAreaClick}
    >
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        crossOrigin="anonymous"
        playsInline
      >
        {episode.subtitles?.map((sub) => (
          <track
            key={sub.lang}
            kind="subtitles"
            srcLang={sub.lang}
            label={sub.lang.toUpperCase()}
            src={sub.url}
            default={activeSubtitle === sub.lang}
          />
        ))}
      </video>

      {/* Internal SRT Overlay */}
      {currentSubtitleText && activeSubtitle !== "off" && (
         <div className="absolute bottom-20 left-0 right-0 w-full flex flex-col items-center justify-center pointer-events-none px-4 z-40">
            {currentSubtitleText.split('\n').map((line, i) => (
               <span key={i} className="text-white text-center font-bold text-shadow max-w-full inline-block px-1 rounded bg-black/40" style={{ fontSize: "1.1rem", textShadow: "1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 0 2px 4px rgba(0,0,0,0.8)" }}>
                 {line}
               </span>
            ))}
         </div>
      )}

      {/* Overlays */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10 pointer-events-none">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
      )}
      
      {errorMsg && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20">
          <p className="text-white mb-4">{errorMsg}</p>
          <button 
             onClick={() => window.location.reload()}
             className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/80 transition"
          >
            Retry
          </button>
        </div>
      )}

      {gestureFeedback && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/60 px-6 py-3 rounded-full text-white text-2xl font-bold font-mono z-10 animate-out fade-out zoom-out duration-500 pointer-events-none">
          {gestureFeedback}
        </div>
      )}

      {/* Controls Bar */}
      <div 
         className={`controls-bar absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 pb-2 transition-opacity duration-300 z-30 ${controlsActive ? "opacity-100" : "opacity-0 pointer-events-none"}`}
         onClick={e => e.stopPropagation()} // Prevent video click
      >
         {/* Progress Bar */}
         <div 
            className="w-full h-1.5 bg-white/30 cursor-pointer rounded-full mb-4 relative"
            onClick={handleSeek}
         >
            <div 
              className="h-full bg-primary rounded-full relative"
              style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
            >
               <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full scale-0 group-hover:scale-100 transition-transform"></div>
            </div>
         </div>

         {/* Buttons */}
         <div className="flex items-center justify-between text-white pb-2">
            <div className="flex items-center gap-4">
               <button onClick={onPrevious} disabled={!onPrevious} className="hover:text-primary transition disabled:opacity-30">⏮</button>
               <button onClick={togglePlay} className="hover:text-primary transition text-xl">
                 {isPlaying ? "⏸" : "▶"}
               </button>
               <button onClick={onNext} disabled={!onNext} className="hover:text-primary transition disabled:opacity-30">⏭</button>
               
               <div className="text-sm font-medium opacity-80 hidden sm:block">
                 {formatTime(currentTime)} / {formatTime(duration)}
               </div>
            </div>

            <div className="flex items-center gap-4">
               {/* Volume */}
               <div className="hidden sm:flex items-center gap-2 group/vol relative">
                  <button onClick={toggleMute} className="hover:text-primary transition">
                    {isMuted || volume === 0 ? "🔇" : "🔊"}
                  </button>
                  <input 
                    type="range" 
                    min="0" max="1" step="0.1" 
                    value={volume} 
                    onChange={handleVolumeChange}
                    className="w-16 accent-primary"
                  />
               </div>

               {/* Subtitles Menu */}
               {episode.subtitles?.length > 0 && (
                 <div className="relative group/menu">
                   <button className="hover:text-primary transition" title="Subtitles">💬</button>
                   <div className="absolute bottom-full right-1/2 translate-x-1/2 mb-2 bg-black/80 backdrop-blur rounded hidden group-hover/menu:block py-2 min-w-[100px] text-center">
                      <div 
                         className={`px-4 py-1 cursor-pointer hover:bg-white/20 text-sm ${activeSubtitle === "off" ? "text-primary font-bold" : ""}`}
                         onClick={() => changeSubtitle("off")}
                      >
                        Off
                      </div>
                      {episode.subtitles.map(sub => (
                        <div 
                          key={sub.lang}
                          className={`px-4 py-1 cursor-pointer hover:bg-white/20 text-sm ${activeSubtitle === sub.lang ? "text-primary font-bold" : ""}`}
                          onClick={() => changeSubtitle(sub.lang)}
                        >
                           {sub.lang.toUpperCase()}
                        </div>
                      ))}
                   </div>
                 </div>
               )}

               {/* Quality Menu */}
               <div className="relative group/menu">
                 <button className="hover:text-primary transition" title="Quality">⚙️</button>
                 <div className="absolute bottom-full right-1/2 translate-x-1/2 mb-2 bg-black/80 backdrop-blur rounded hidden group-hover/menu:block py-2 min-w-[100px] text-center">
                    <div 
                       className={`px-4 py-1 cursor-pointer hover:bg-white/20 text-sm ${quality === "-1" ? "text-primary font-bold" : ""}`}
                       onClick={() => changeQuality("-1")}
                    >
                      Auto
                    </div>
                    {qualities.map(q => (
                      <div 
                        key={q.origIndex}
                        className={`px-4 py-1 cursor-pointer hover:bg-white/20 text-sm ${quality === q.origIndex.toString() ? "text-primary font-bold" : ""}`}
                        onClick={() => changeQuality(q.origIndex.toString())}
                      >
                         {q.height}p
                      </div>
                    ))}
                 </div>
               </div>

               <button onClick={toggleFullscreen} className="hover:text-primary transition text-lg" title="Fullscreen">
                 ⛶
               </button>
            </div>
         </div>
      </div>
    </div>
  );
}
