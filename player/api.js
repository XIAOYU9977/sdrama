// api.js - Handles communication with the backend API

class DramaAPI {
    constructor() {
        this.baseUrl = "/api/dramas";
        this.cache = new Map();
    }

    /**
     * Fetch episodes for a given drama ID.
     * Uses cache to optimize performance.
     */
    async getEpisodes(dramaId) {
        /*
        // REAL API IMPLEMENTATION:
        try {
            const res = await fetch(`${this.baseUrl}/${dramaId}/episodes`, {
                headers: { Authorization: "Bearer API_KEY" }
            });
            if (!res.ok) throw new Error("API error");
            const data = await res.json();
            return data;
        } catch (error) {
            console.error(error);
            throw error;
        }
        */

        // MOCK IMPLEMENTATION FOR DEMONSTRATION
        const cacheKey = `dramas_${dramaId}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        return new Promise((resolve) => {
            setTimeout(() => {
                const data = {
                    episodes: [
                        {
                            id: "ep1",
                            title: "Episode 1",
                            // Example HLS stream
                            video_url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
                            type: "hls", 
                            orientation: "horizontal", // or 'vertical' for 9:16
                            qualities: ["Auto", "1080p", "720p", "480p", "360p"],
                            subtitles: [
                                { lang: "en", url: "/mock-subs/en.vtt" },
                                { lang: "id", url: "/mock-subs/id.vtt" },
                                { lang: "zh", url: "/mock-subs/zh.vtt" },
                                { lang: "ko", url: "/mock-subs/ko.vtt" }
                            ],
                            status: "success"
                        },
                        {
                            id: "ep2",
                            title: "Episode 2",
                            // Using same example for demo
                            video_url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
                            type: "hls",
                            orientation: "vertical", // Vertical video test
                            qualities: ["Auto", "1080p", "720p"],
                            subtitles: [
                                { lang: "en", url: "/mock-subs/en.vtt" }
                            ],
                            status: "success"
                        }
                    ]
                };
                this.cache.set(cacheKey, data);
                resolve(data);
            }, 600); // Simulate network latency
        });
    }

    /**
     * Called when a signed URL expires to fetch a valid one.
     */
    async refreshSignedUrl(episodeId) {
        console.log(`[API] Refreshing signed URL for episode ${episodeId}`);
        // Mock refreshing
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve("https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8?signed=new_token_123");
            }, 500);
        });
    }
}

// Export a global instance
window.dramaAPI = new DramaAPI();
