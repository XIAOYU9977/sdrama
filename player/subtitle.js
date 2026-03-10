// subtitle.js - Manages video subtitles natively using TextTrack API

class SubtitleManager {
    constructor(videoElement) {
        this.video = videoElement;
    }

    /**
     * Loads the provided subtitles array into the video element
     */
    loadSubtitles(subtitles) {
        this.clearSubtitles();
        
        if (subtitles && subtitles.length > 0) {
            subtitles.forEach(sub => {
                const track = document.createElement('track');
                track.kind = 'subtitles';
                track.label = sub.lang; // e.g., "en"
                track.srclang = sub.lang;
                track.src = sub.url;
                this.video.appendChild(track);
            });
        }
    }

    /**
     * Clears existing text tracks from the DOM
     */
    clearSubtitles() {
        const tracks = this.video.getElementsByTagName('track');
        while (tracks.length > 0) {
            this.video.removeChild(tracks[0]);
        }
    }

    /**
     * Swaps the active subtitle track
     */
    setSubtitle(lang) {
        for (let i = 0; i < this.video.textTracks.length; i++) {
            const track = this.video.textTracks[i];
            
            if (lang === 'off') {
                track.mode = 'hidden';
            } else if (track.language === lang) {
                track.mode = 'showing';
            } else {
                track.mode = 'hidden';
            }
        }
    }
}

window.SubtitleManager = SubtitleManager;
