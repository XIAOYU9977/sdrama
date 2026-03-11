/**
 * Drama Streaming Player Logic
 * Handles Fullscreen (Mobile/Desktop) and Subtitle Syncing
 */

const video = document.getElementById("main-video");
const container = document.getElementById("video-container");
const playPauseBtn = document.getElementById("play-pause");
const fullscreenBtn = document.getElementById("fullscreen-btn");
const progressBar = document.getElementById("progress-bar");
const subOverlay = document.getElementById("subtitle-overlay");

// --- 1. FULLSCREEN FIX (Desktop & Mobile) ---
function toggleFullscreen() {
  // Check for existing fullscreen state across all browsers
  const isFS =
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement;

  if (!isFS) {
    // REQUEST FULLSCREEN (Direct user event required)
    if (container.requestFullscreen) {
      container.requestFullscreen();
    } else if (container.webkitRequestFullscreen) {
      /* Safari/Old Chrome */
      container.webkitRequestFullscreen();
    } else if (container.mozRequestFullScreen) {
      /* Firefox */
      container.mozRequestFullScreen();
    } else if (container.msRequestFullscreen) {
      /* IE/Edge */
      container.msRequestFullscreen();
    }

    // Optional: Lock orientation to landscape on mobile for better experience
    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock("landscape").catch(() => {});
    }
  } else {
    // EXIT FULLSCREEN
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen();
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen();
    }
  }
}

// Ensure the button listener triggers the fullscreen API (User Gesture)
fullscreenBtn.addEventListener("click", e => {
  e.stopPropagation();
  toggleFullscreen();
});

// --- 2. SUBTITLE SYSTEM ---
// Sample parsed data (Usually loaded from .ass or .srt)
const subtitles = [
  { start: 1, end: 5, text: "Selamat datang di Drama Streaming!" },
  {
    start: 6,
    end: 10,
    text: "Gunakan fitur Fullscreen untuk pengalaman terbaik.",
  },
  {
    start: 11,
    end: 15,
    text: "Subtitle ini menggunakan font Standard Symbols PS\ndengan outline 1px.",
  },
];

function updateSubtitles() {
  const currentTime = video.currentTime;
  // Find active subtitle
  const active = subtitles.find(
    s => currentTime >= s.start && currentTime <= s.end
  );

  if (active) {
    // Render subtitle with requested styling
    subOverlay.innerHTML = `<span class="subtitle-text">${active.text.replace(/\n/g, "<br>")}</span>`;
  } else {
    subOverlay.innerHTML = "";
  }
}

// Sync subtitles with video playhead
video.addEventListener("timeupdate", updateSubtitles);

// --- 3. BASIC PLAYER CONTROLS ---
playPauseBtn.addEventListener("click", () => {
  if (video.paused) {
    video.play();
    playPauseBtn.textContent = "⏸";
  } else {
    video.pause();
    playPauseBtn.textContent = "▶";
  }
});

video.addEventListener("timeupdate", () => {
  const progress = (video.currentTime / video.duration) * 100;
  progressBar.style.width = progress + "%";
});

// --- 4. HLS.js INITIALIZATION (Best Practice) ---
if (Hls.isSupported()) {
  const hls = new Hls();
  hls.loadSource("https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"); // Example HLS stream
  hls.attachMedia(video);
  hls.on(Hls.Events.MANIFEST_PARSED, function () {
    console.log("HLS Manifest Parsed - Ready to play");
  });
} else if (video.canPlayType("application/vnd.apple.mpegurl")) {
  // For native Safari support
  video.src = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";
}

// --- BROWSER QUIRKS HANDLING ---
// Detect fullscreen change to update UI
document.addEventListener("fullscreenchange", handleFSChange);
document.addEventListener("webkitfullscreenchange", handleFSChange);
document.addEventListener("mozfullscreenchange", handleFSChange);
document.addEventListener("MSFullscreenChange", handleFSChange);

function handleFSChange() {
  const isFS = !!(
    document.fullscreenElement || document.webkitFullscreenElement
  );
  if (isFS) {
    console.log("Entering Fullscreen Mode");
    container.classList.add("is-fullscreen");
  } else {
    console.log("Exiting Fullscreen Mode");
    container.classList.remove("is-fullscreen");
  }
}
