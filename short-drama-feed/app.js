// === Mock API Data ===
// In a real scenario, this would come from your backend/CDN
const MOCK_API_DATA = [
  {
    id: "v1",
    title: "The Billionaire's Secret - Ep 1",
    description:
      "She thought she was marrying a regular guy, but he happens to be the billionaire CEO.",
    video_url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8", // HLS Target
    type: "hls",
    subtitles: [
      {
        lang: "id",
        label: "Indonesian",
        url: "https://brenopolanski.github.io/html5-video-webvtt-example/MIB2-subtitles-pt-BR.vtt",
      },
      {
        lang: "en",
        label: "English",
        url: "https://brenopolanski.github.io/html5-video-webvtt-example/MIB2-subtitles-pt-BR.vtt",
      },
    ],
  },
  {
    id: "v2",
    title: "Revenge of the Abandoned Princess - Ep 1",
    description: "Betrayed by her family, she returns with a new identity.",
    video_url: "https://www.w3schools.com/html/mov_bbb.mp4", // MP4 Fallback test
    type: "mp4",
    subtitles: [],
  },
  {
    id: "v3",
    title: "Love in the Modern Age - Ep 1",
    description: "A quirky romance between two rival tech developers.",
    video_url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8", // HLS
    type: "hls",
    subtitles: [],
  },
];

// === Application Class ===
class ShortVideoPlayer {
  constructor() {
    this.videoFeed = document.getElementById("videoFeed");
    this.template = document.getElementById("videoItemTemplate");

    this.videosData = [];
    this.playerInstances = new Map(); // Store HLS instances
    this.currentActiveIndex = -1;
    this.globalMuted = true; // Auto-play policies generally require muted initial playback

    // Global Subtitle Settings
    this.subSettings = {
      lang: localStorage.getItem("sub_lang") || "id",
      size: localStorage.getItem("sub_size") || "16px",
      color: localStorage.getItem("sub_color") || "#ffffff",
      bg: localStorage.getItem("sub_bg") || "#000000",
      pos: localStorage.getItem("sub_pos") || "20", // percentage from bottom
    };

    this.init();
  }

  async init() {
    // Fetch data
    this.videosData = await this.fetchVideosFromAPI();

    // Render Feed
    this.videosData.forEach((vid, index) => {
      this.renderVideoItem(vid, index);
    });

    // Observers & Events
    this.setupIntersectionObserver();
    this.setupGlobalSettingsUI();
  }

  async fetchVideosFromAPI() {
    // Simulate network delay
    return new Promise(resolve =>
      setTimeout(() => resolve(MOCK_API_DATA), 400)
    );
  }

  renderVideoItem(data, index) {
    const clone = this.template.content.cloneNode(true);
    const itemContainer = clone.querySelector(".video-item");
    itemContainer.dataset.index = index;
    itemContainer.dataset.id = data.id;

    const video = clone.querySelector(".short-video");
    clone.querySelector(".video-title").textContent = data.title;
    clone.querySelector(".video-desc").textContent = data.description;

    video.muted = this.globalMuted;

    this.setupVideoSource(video, data);
    this.bindEvents(itemContainer, video, clone, data);

    this.videoFeed.appendChild(itemContainer);
  }

  setupVideoSource(video, data) {
    if (data.type === "hls" && Hls.isSupported()) {
      const hls = new Hls({
        capLevelToPlayerSize: true, // Adaptive Bitrate
        autoLevelCapping: -1,
      });
      hls.loadSource(data.video_url);
      hls.attachMedia(video);
      this.playerInstances.set(video, hls);
    } else {
      // Native fallback for MP4 or Safari HLS
      video.src = data.video_url;
    }
  }

  bindEvents(itemContainer, video, clone, data) {
    const playPauseBtn = clone.querySelector(".play-pause-btn");
    const muteBtn = clone.querySelector(".mute-btn");
    const fullscreenBtn = clone.querySelector(".fullscreen-btn");
    const subSettingsBtn = clone.querySelector(".sub-settings-btn");
    const progressContainer = clone.querySelector(".progress-container");
    const progressBar = clone.querySelector(".progress-bar");
    const customSubtitleContainer = clone.querySelector(
      ".custom-subtitle-container"
    );
    const spinner = clone.querySelector(".loading-spinner");

    const playIcon = playPauseBtn.querySelector("i");
    const muteIcon = muteBtn.querySelector("i");

    // Initial volume icon state
    muteIcon.className = video.muted
      ? "fas fa-volume-mute"
      : "fas fa-volume-up";

    // Play/Pause Action
    const togglePlay = () => {
      if (video.paused) {
        video.play().catch(e => console.log(e));
      } else {
        video.pause();
      }
    };
    video.addEventListener("click", togglePlay);
    playPauseBtn.addEventListener("click", togglePlay);

    // Sync UI Play state
    video.addEventListener("play", () => {
      playIcon.className = "fas fa-pause";
    });
    video.addEventListener("pause", () => {
      playIcon.className = "fas fa-play";
    });

    // Mute Action
    muteBtn.addEventListener("click", () => {
      this.globalMuted = !this.globalMuted;
      // Update all videos
      document.querySelectorAll(".short-video").forEach(vid => {
        vid.muted = this.globalMuted;
      });
      // Update all mute buttons in DOM
      document.querySelectorAll(".mute-btn i").forEach(icon => {
        icon.className = this.globalMuted
          ? "fas fa-volume-mute"
          : "fas fa-volume-up";
      });
    });

    // Progress update
    video.addEventListener("timeupdate", () => {
      if (video.duration) {
        const percent = (video.currentTime / video.duration) * 100;
        progressBar.style.width = percent + "%";
      }
    });

    // Seek
    progressContainer.addEventListener("click", e => {
      const rect = progressContainer.getBoundingClientRect();
      const pos = (e.clientX - rect.left) / rect.width;
      if (video.duration) {
        video.currentTime = pos * video.duration;
      }
    });

    // Buffering/Loading UI
    video.addEventListener("waiting", () => spinner.classList.remove("hidden"));
    video.addEventListener("playing", () => spinner.classList.add("hidden"));
    video.addEventListener("canplay", () => spinner.classList.add("hidden"));

    // Fullscreen
    fullscreenBtn.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        // Request fullscreen on the item container to keep custom UI visible
        if (itemContainer.requestFullscreen) {
          itemContainer.requestFullscreen().catch(err => console.log(err));
        } else if (itemContainer.webkitRequestFullscreen) {
          itemContainer.webkitRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      }
    });

    // Subtitles Setup
    if (!data.subtitles || data.subtitles.length === 0) {
      subSettingsBtn.style.display = "none"; // Hide if no subtitles
    } else {
      this.setupSubtitles(video, data.subtitles, customSubtitleContainer);
      subSettingsBtn.addEventListener("click", () => {
        document
          .getElementById("globalSubSettingsModal")
          .classList.remove("hidden");
      });
    }
  }

  setupSubtitles(video, subtitles, container) {
    // Inject VTT Tracks
    subtitles.forEach(sub => {
      const track = document.createElement("track");
      track.kind = "subtitles";
      track.label = sub.label;
      track.srclang = sub.lang;
      track.src = sub.url;
      video.appendChild(track);
    });

    const textOutput = container.querySelector(".custom-subtitle-text");

    // Setup Cue rendering
    video.textTracks.addEventListener("addtrack", e => {
      const track = e.track;
      track.mode = "hidden"; // Hide default browser subtitles natively

      track.oncuechange = () => {
        // Check if this track is the currently selected language
        if (
          this.subSettings.lang !== "off" &&
          track.language === this.subSettings.lang
        ) {
          const activeCues = track.activeCues;
          if (activeCues && activeCues.length > 0) {
            textOutput.innerHTML = activeCues[0].text;
            container.classList.remove("hidden");
          } else {
            textOutput.innerHTML = "";
            container.classList.add("hidden");
          }
        }
      };
    });

    // Method to refresh local styles
    container.updateStyles = () => {
      textOutput.style.fontSize = this.subSettings.size;
      textOutput.style.color = this.subSettings.color;

      // Hex to RGBA for subtitle BG opacity
      const hex = this.subSettings.bg.replace("#", "");
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      textOutput.style.backgroundColor = `rgba(${r},${g},${b},0.7)`;

      container.style.bottom = `${this.subSettings.pos}%`;

      // Refresh track modes
      const tracks = Array.from(video.textTracks);
      tracks.forEach(tr => (tr.mode = "hidden")); // keep them disabled natively

      if (this.subSettings.lang === "off") {
        container.classList.add("hidden");
      } else {
        // If a subtitle track has an active cue, it will show up via the oncuechange event
      }
    };

    // Initial style mapping
    setTimeout(() => container.updateStyles(), 100);
  }

  setupGlobalSettingsUI() {
    const modal = document.getElementById("globalSubSettingsModal");
    const closeBtn = document.getElementById("closeSubModalBtn");

    const langSel = document.getElementById("globalLangSelect");
    const sizeSel = document.getElementById("globalSizeSelect");
    const colorSel = document.getElementById("globalColorPicker");
    const bgSel = document.getElementById("globalBgPicker");
    const posSel = document.getElementById("globalPosRange");

    // Init values
    langSel.value = this.subSettings.lang;
    sizeSel.value = this.subSettings.size;
    colorSel.value = this.subSettings.color;
    bgSel.value = this.subSettings.bg;
    posSel.value = this.subSettings.pos;

    closeBtn.addEventListener("click", () => modal.classList.add("hidden"));

    // Apply settings changes
    const applySettings = () => {
      this.subSettings.lang = langSel.value;
      this.subSettings.size = sizeSel.value;
      this.subSettings.color = colorSel.value;
      this.subSettings.bg = bgSel.value;
      this.subSettings.pos = posSel.value;

      // Save to LocalStorage
      localStorage.setItem("sub_lang", this.subSettings.lang);
      localStorage.setItem("sub_size", this.subSettings.size);
      localStorage.setItem("sub_color", this.subSettings.color);
      localStorage.setItem("sub_bg", this.subSettings.bg);
      localStorage.setItem("sub_pos", this.subSettings.pos);

      // Update all instantiated subtitle containers
      document.querySelectorAll(".custom-subtitle-container").forEach(c => {
        if (c.updateStyles) c.updateStyles();
      });
    };

    langSel.addEventListener("change", applySettings);
    sizeSel.addEventListener("change", applySettings);
    colorSel.addEventListener("input", applySettings);
    bgSel.addEventListener("input", applySettings);
    posSel.addEventListener("input", applySettings);
  }

  setupIntersectionObserver() {
    const options = {
      root: this.videoFeed,
      threshold: 0.6, // 60% visibility required to trigger play
    };

    const callback = entries => {
      entries.forEach(entry => {
        const video = entry.target.querySelector("video");
        const index = parseInt(entry.target.dataset.index);

        if (entry.isIntersecting) {
          this.currentActiveIndex = index;

          if (video.paused) {
            // Play, ensuring Muted is respected if auto-play fails without it
            video.play().catch(e => console.log("Autoplay prevented:", e));
          }

          this.preloadNext(index + 1);
        } else {
          if (!video.paused) {
            video.pause();
            video.currentTime = 0; // Rewind for TikTok style
          }
        }
      });
    };

    const observer = new IntersectionObserver(callback, options);

    setTimeout(() => {
      document.querySelectorAll(".video-item").forEach(item => {
        observer.observe(item);
      });
    }, 100);
  }

  preloadNext(nextIndex) {
    if (nextIndex < this.videosData.length) {
      const nextItem = document.querySelector(
        `.video-item[data-index="${nextIndex}"]`
      );
      if (nextItem) {
        const nextVideo = nextItem.querySelector("video");
        nextVideo.setAttribute("preload", "auto");
        // Note: hls.js will handle adaptive preloading when attached
      }
    }
  }
}

// Boot App
document.addEventListener("DOMContentLoaded", () => {
  window.app = new ShortVideoPlayer();
});
