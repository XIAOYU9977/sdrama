// Localization Dictionary for Player UI
const i18n = {
    en: { Play: "Play", Pause: "Pause", Subtitle: "Subtitles", Quality: "Quality", Fullscreen: "Fullscreen", Next: "Next Episode", Prev: "Previous Episode", Loading: "Loading...", Retry: "Retry", Error: "Video failed to load." },
    id: { Play: "Putar", Pause: "Jeda", Subtitle: "Takarir", Quality: "Kualitas", Fullscreen: "Layar Penuh", Next: "Episode Berikutnya", Prev: "Episode Sebelumnya", Loading: "Memuat...", Retry: "Coba Lagi", Error: "Gagal memutar video." },
    zh: { Play: "播放", Pause: "暂停", Subtitle: "字幕", Quality: "画质", Fullscreen: "全屏", Next: "下一集", Prev: "上一集", Loading: "加载中...", Retry: "重试", Error: "视频加载失败。" },
    ko: { Play: "재생", Pause: "일시정지", Subtitle: "자막", Quality: "화질", Fullscreen: "전체화면", Next: "다음 화", Prev: "이전 화", Loading: "로딩 중...", Retry: "다시 시도", Error: "비디오를 불러오지 못했습니다." }
};

class DramaPlayer {
    constructor() {
        this.video = document.getElementById('videoPlayer');
        this.container = document.getElementById('playerContainer');
        
        this.hls = null;
        this.episodes = [];
        this.currentEpIndex = 0;
        this.lang = 'en'; // Default language
        this.idleTimeout = null;

        // Initialize dependencies
        this.subtitleManager = new window.SubtitleManager(this.video);

        this.initUI();
        this.initEvents();
        this.initMobileGestures();
        
        // Fetch data for demo drama ID "123"
        this.loadDramaData("123");
    }

    initUI() {
        this.ui = {
            playPauseBtn: document.getElementById('playPauseBtn'),
            prevEpBtn: document.getElementById('prevEpBtn'),
            nextEpBtn: document.getElementById('nextEpBtn'),
            muteBtn: document.getElementById('muteBtn'),
            volumeSlider: document.getElementById('volumeSlider'),
            currentTime: document.getElementById('currentTime'),
            duration: document.getElementById('duration'),
            progressBar: document.getElementById('progressBar'),
            progressContainer: document.getElementById('progressContainer'),
            
            subtitleBtn: document.getElementById('subtitleBtn'),
            qualityBtn: document.getElementById('qualityBtn'),
            fullscreenBtn: document.getElementById('fullscreenBtn'),
            
            subtitleMenu: document.getElementById('subtitleMenu'),
            qualityMenu: document.getElementById('qualityMenu'),
            langMenu: document.getElementById('langMenu'),
            langBtn: document.getElementById('langBtn'),
            
            subtitleList: document.getElementById('subtitleList'),
            qualityList: document.getElementById('qualityList'),
            langList: document.getElementById('langList'),
            
            loadingOverlay: document.getElementById('loadingOverlay'),
            errorOverlay: document.getElementById('errorOverlay'),
            errorMessage: document.getElementById('errorMessage'),
            retryButton: document.getElementById('retryButton')
        };
        
        this.updateUILanguage();
    }

    initEvents() {
        // Playback control
        this.ui.playPauseBtn.addEventListener('click', () => this.togglePlay());
        this.ui.prevEpBtn.addEventListener('click', () => this.playEpisode(this.currentEpIndex - 1));
        this.ui.nextEpBtn.addEventListener('click', () => this.playEpisode(this.currentEpIndex + 1));
        
        // Video events
        this.video.addEventListener('play', () => { 
            this.ui.playPauseBtn.textContent = '⏸️'; 
            this.ui.playPauseBtn.title = i18n[this.lang].Pause; 
        });
        this.video.addEventListener('pause', () => { 
            this.ui.playPauseBtn.textContent = '▶️'; 
            this.ui.playPauseBtn.title = i18n[this.lang].Play; 
        });
        this.video.addEventListener('timeupdate', () => this.updateTime());
        this.video.addEventListener('loadedmetadata', () => this.updateTime());
        this.video.addEventListener('ended', () => this.playEpisode(this.currentEpIndex + 1)); // Auto play next
        this.video.addEventListener('waiting', () => this.showLoading(true));
        this.video.addEventListener('playing', () => this.showLoading(false));
        this.video.addEventListener('error', () => this.handleError());

        // Progress navigation
        this.ui.progressContainer.addEventListener('click', (e) => this.seekTo(e));

        // Volume
        this.ui.muteBtn.addEventListener('click', () => this.toggleMute());
        this.ui.volumeSlider.addEventListener('input', (e) => {
            this.video.volume = e.target.value;
            this.video.muted = e.target.value === "0";
            this.updateVolumeIcon();
        });

        // Fullscreen
        this.ui.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Menus toggle
        this.ui.subtitleBtn.addEventListener('click', (e) => { e.stopPropagation(); this.toggleMenu('subtitleMenu'); });
        this.ui.qualityBtn.addEventListener('click', (e) => { e.stopPropagation(); this.toggleMenu('qualityMenu'); });
        this.ui.langBtn.addEventListener('click', (e) => { e.stopPropagation(); this.toggleMenu('langMenu'); });
        document.addEventListener('click', () => this.closeMenus());

        // Settings items selections
        this.ui.langList.addEventListener('click', (e) => {
            if(e.target.tagName === 'LI') {
                this.lang = e.target.dataset.lang;
                this.updateUILanguage();
                this.updateActiveMenuItem('langList', this.lang);
            }
        });

        this.ui.qualityList.addEventListener('click', (e) => {
            if(e.target.tagName === 'LI') {
                const quality = e.target.dataset.quality;
                this.changeQuality(quality);
                this.updateActiveMenuItem('qualityList', quality);
            }
        });

        this.ui.subtitleList.addEventListener('click', (e) => {
            if(e.target.tagName === 'LI') {
                const lang = e.target.dataset.lang;
                this.subtitleManager.setSubtitle(lang);
                this.updateActiveMenuItem('subtitleList', lang);
            }
        });

        this.ui.retryButton.addEventListener('click', () => this.retryPlayback());
        
        // Idle detection (hide controls)
        this.container.addEventListener('mousemove', () => this.resetIdleTimer());
        this.container.addEventListener('touchstart', () => this.resetIdleTimer());
        this.container.addEventListener('mouseleave', () => this.forceIdle());
    }

    initMobileGestures() {
        let lastTapTime = 0;
        const doubleTapDelay = 300; // ms

        const handleDoubleTap = (side, e) => {
            const currentTime = new Date().getTime();
            const tapLen = currentTime - lastTapTime;
            
            if (tapLen < doubleTapDelay && tapLen > 0) {
                if (side === 'left') {
                    this.video.currentTime = Math.max(0, this.video.currentTime - 10);
                    this.showGestureFeedback('left');
                } else {
                    this.video.currentTime = Math.min(this.video.duration, this.video.currentTime + 10);
                    this.showGestureFeedback('right');
                }
                e.preventDefault();
            }
            lastTapTime = currentTime;
        };

        const rewindZone = document.getElementById('rewindZone');
        const forwardZone = document.getElementById('forwardZone');

        rewindZone.addEventListener('click', (e) => handleDoubleTap('left', e));
        forwardZone.addEventListener('click', (e) => handleDoubleTap('right', e));
    }

    showGestureFeedback(side) {
        const zone = document.getElementById(side === 'left' ? 'rewindZone' : 'forwardZone');
        zone.classList.add('active');
        setTimeout(() => zone.classList.remove('active'), 300);
    }

    handleKeyboard(e) {
        // Prevent default actions for shortcuts if not typing in an input
        if(['Space', 'KeyF', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
            if(document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
            e.preventDefault();
            
            if(e.code === 'Space') {
                this.togglePlay();
            } else if(e.code === 'KeyF') {
                this.toggleFullscreen();
            } else if(e.code === 'ArrowLeft') {
                this.video.currentTime = Math.max(0, this.video.currentTime - 10);
            } else if(e.code === 'ArrowRight') {
                this.video.currentTime = Math.min(this.video.duration, this.video.currentTime + 10);
            }
        }
    }

    async loadDramaData(dramaId) {
        this.showLoading(true);
        try {
            const data = await window.dramaAPI.getEpisodes(dramaId);
            this.episodes = data.episodes;
            if (this.episodes.length > 0) {
                this.playEpisode(0);
            }
        } catch (error) {
            console.error(error);
            this.showError();
        }
    }

    playEpisode(index) {
        if (index < 0 || index >= this.episodes.length) return;
        this.currentEpIndex = index;
        const ep = this.episodes[index];

        this.showLoading(true);
        this.ui.errorOverlay.classList.add('hidden');
        
        // Support vertical video orientation
        if (ep.orientation === 'vertical') {
            this.container.classList.add('vertical');
        } else {
            this.container.classList.remove('vertical');
        }

        this.buildQualityMenu(ep.qualities);
        this.buildSubtitleMenu(ep.subtitles);
        this.subtitleManager.loadSubtitles(ep.subtitles);
        
        this.loadVideo(ep.video_url, ep.type);
    }

    loadVideo(url, type) {
        // Cleanup old HLS instance
        if(this.hls) {
            this.hls.destroy();
            this.hls = null;
        }

        if (type === 'hls' && Hls.isSupported()) {
            this.hls = new Hls();
            this.hls.loadSource(url);
            this.hls.attachMedia(this.video);
            
            this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
                this.showLoading(false);
                this.video.play().catch(e => console.log('Autoplay prevented', e));
                this.buildQualityMenuHLS();
            });

            this.hls.on(Hls.Events.ERROR, (event, data) => {
                if (data.fatal) {
                    this.handleError(data);
                }
            });
        } else {
            // MP4 Desktop or Native HLS (Safari iOS)
            this.video.src = url;
            this.video.addEventListener('loadedmetadata', () => {
                this.showLoading(false);
                this.video.play().catch(e => console.log('Autoplay prevented', e));
            }, { once: true });
        }
    }

    async retryPlayback() {
        this.ui.errorOverlay.classList.add('hidden');
        this.showLoading(true);
        const ep = this.episodes[this.currentEpIndex];
        
        try {
            // Fetch a fresh URL since the previous signed URL might have expired
            const newUrl = await window.dramaAPI.refreshSignedUrl(ep.id);
            this.loadVideo(newUrl, ep.type);
        } catch (error) {
            this.showError();
        }
    }

    handleError(errData) {
        console.error("Player Error:", errData);
        this.showLoading(false);
        this.showError();
    }

    // --- Controls ---
    togglePlay() {
        if(this.video.paused) this.video.play();
        else this.video.pause();
    }

    toggleMute() {
        this.video.muted = !this.video.muted;
        this.ui.volumeSlider.value = this.video.muted ? 0 : this.video.volume;
        this.updateVolumeIcon();
    }

    updateVolumeIcon() {
        if(this.video.muted || this.video.volume === 0) this.ui.muteBtn.textContent = '🔇';
        else if(this.video.volume < 0.5) this.ui.muteBtn.textContent = '🔉';
        else this.ui.muteBtn.textContent = '🔊';
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            if(this.container.requestFullscreen) {
                this.container.requestFullscreen().catch(err => {
                    console.error(`Error attempting to enable fullscreen: ${err.message}`);
                });
            } else if (this.container.webkitRequestFullscreen) { /* Safari */
                this.container.webkitRequestFullscreen();
            } else if (this.container.msRequestFullscreen) { /* IE11 */
                this.container.msRequestFullscreen();
            }
        } else {
            if(document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) { /* Safari */
                document.webkitExitFullscreen();
            } else if (document.msExitFullscreen) { /* IE11 */
                document.msExitFullscreen();
            }
        }
    }

    updateTime() {
        const current = this.formatTime(this.video.currentTime);
        const total = this.formatTime(this.video.duration);
        this.ui.currentTime.textContent = current;
        this.ui.duration.textContent = isNaN(this.video.duration) ? "00:00" : total;

        if(!isNaN(this.video.duration)) {
            const progressPercent = (this.video.currentTime / this.video.duration) * 100;
            this.ui.progressBar.style.width = `${progressPercent}%`;
        }
    }

    seekTo(e) {
        const rect = this.ui.progressContainer.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        if(!isNaN(this.video.duration)) {
            this.video.currentTime = pos * this.video.duration;
        }
    }

    formatTime(seconds) {
        if(isNaN(seconds)) return "00:00";
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
    }

    // --- Menus & Settings ---
    toggleMenu(menuId) {
        const menu = this.ui[menuId];
        const isHidden = menu.classList.contains('hidden');
        this.closeMenus();
        if(isHidden) menu.classList.remove('hidden');
    }

    closeMenus() {
        this.ui.subtitleMenu.classList.add('hidden');
        this.ui.qualityMenu.classList.add('hidden');
        this.ui.langMenu.classList.add('hidden');
    }

    updateActiveMenuItem(listId, val) {
        const list = this.ui[listId];
        Array.from(list.children).forEach(li => {
            li.classList.remove('active');
            // Loose comparison to handle numbers vs strings
            if(li.dataset.lang == val || li.dataset.quality == val) {
                li.classList.add('active');
            }
        });
    }

    updateUILanguage() {
        const langData = i18n[this.lang];
        document.getElementById('uiSubtitle').textContent = langData.Subtitle;
        document.getElementById('uiQuality').textContent = langData.Quality;
        document.getElementById('uiLoading').textContent = langData.Loading;
        document.getElementById('uiRetry').textContent = langData.Retry;
        this.ui.errorMessage.textContent = langData.Error;

        this.ui.playPauseBtn.title = this.video.paused ? langData.Play : langData.Pause;
        this.ui.prevEpBtn.title = langData.Prev;
        this.ui.nextEpBtn.title = langData.Next;
        this.ui.fullscreenBtn.title = langData.Fullscreen;
    }

    buildSubtitleMenu(subtitles) {
        this.ui.subtitleList.innerHTML = `<li data-lang="off" class="active">Off</li>`;
        if(subtitles) {
            subtitles.forEach(sub => {
                const li = document.createElement('li');
                li.dataset.lang = sub.lang;
                li.textContent = sub.lang.toUpperCase();
                this.ui.subtitleList.appendChild(li);
            });
        }
        this.subtitleManager.setSubtitle("off");
    }

    buildQualityMenu(qualities) {
        this.ui.qualityList.innerHTML = '';
        if(qualities) {
            qualities.forEach((q, idx) => {
                const li = document.createElement('li');
                li.dataset.quality = "auto"; // Default mock mapping
                li.textContent = typeof q === 'string' ? q : `${q.height}p`;
                if(idx === 0) li.classList.add('active');
                this.ui.qualityList.appendChild(li);
            });
        }
    }

    buildQualityMenuHLS() {
        if(!this.hls) return;
        this.ui.qualityList.innerHTML = `<li data-quality="-1" class="active">Auto</li>`;
        
        // Reverse so highest is on top
        const levels = this.hls.levels.map((level, index) => ({level, index})).reverse();
        
        levels.forEach(({level, index}) => {
            const li = document.createElement('li');
            li.dataset.quality = index;
            li.textContent = `${level.height}p`;
            this.ui.qualityList.appendChild(li);
        });
    }

    changeQuality(qualityIndex) {
        if (this.hls) {
            this.hls.currentLevel = parseInt(qualityIndex);
        } else {
            console.log("Quality change logic for MP4 requires reloading source with new quality URL");
            // Native HTML5 fallback would go here
        }
    }

    // --- UI State ---
    showLoading(show) {
        if(show) this.ui.loadingOverlay.classList.remove('hidden');
        else this.ui.loadingOverlay.classList.add('hidden');
    }

    showError() {
        this.ui.errorOverlay.classList.remove('hidden');
    }

    resetIdleTimer() {
        this.container.classList.remove('idle');
        clearTimeout(this.idleTimeout);
        this.idleTimeout = setTimeout(() => {
            if(!this.video.paused) {
                this.container.classList.add('idle');
            }
        }, 3000); // 3 seconds before hiding controls
    }

    forceIdle() {
        if(!this.video.paused) {
            this.container.classList.add('idle');
        }
    }
}

// Initialize player on DOM load
document.addEventListener('DOMContentLoaded', () => {
    window.playerInstance = new DramaPlayer();
});
