# 🎬 Complete Video Player Solution (Fullscreen & Subtitles)

This folder contains a ready-to-use solution for a custom HTML5/JS streaming player. It specializes in fixing **fullscreen issues for mobile/desktop** and implements the **SARABN subtitle styling** (Standard Symbols PS, 90px bottom offset, black outline).

## 📂 Included Files

1.  **`index.html`**: The structure and layout.
2.  **`player.css`**: Fullscreen-aware styling and subtitle design.
3.  **`player.js`**: Robust fullscreen API handling and subtitle synchronization.
4.  **`subtitle.ass`**: A sample Advanced SubStation Alpha file for reference.

---

## 🛠 Features

### 1. Fullscreen Fix (Mobile & Desktop)

- **Multi-Browser Support**: Uses prefixes (`webkit`, `moz`, `ms`) to handle older Chrome, Safari (iPhone), and IE/Edge.
- **Direct User Event**: Fullscreen request is triggered by a direct click listener to satisfy browser security.
- **Mobile Orientation**: (Optional) attempts to lock orientation to landscape on mobile.
- **Container Scaling**: Uses CSS `:fullscreen` to ensure the container fills the entire screen while maintaining the **9:16 aspect ratio**.

### 2. Subtitle Styling (Standard Symbols PS)

- **Font**: Uses "Standard Symbols PS" (fallback to sans-serif).
- **Color**: Pure White (`#FFFFFF`).
- **Style**: **Bold** (tebal).
- **Size**: Optimized for readability (approx 10-12pt).
- **Outline**: 1px Black outline (using `-webkit-text-stroke` and `text-shadow` fallback).
- **Offset**: Locked at **90px** from the bottom.

---

## 🚀 How to Use

1.  **Copy this folder** to your project.
2.  Open `index.html` in your browser.
3.  **HLS.js Integration**: Included via CDN for cross-browser HLS (.m3u8) support.
4.  **How to Customize**:
    - To change the **font**, edit `font-family` in `player.css`.
    - To change the **offset**, edit `bottom: 90px` in `player.css`.
    - To change the **outline**, edit `-webkit-text-stroke` in `player.css`.

---

## 📝 Tips for Browser Quirks

- **iPhone/Safari**: Fullscreen on iPhone often triggers the native iOS player. The logic in `player.js` uses `webkitRequestFullscreen` to try and maintain the custom UI where possible (though iOS sometimes overrides this).
- **Local Development**: If you load this locally via `file://`, subtitles might not load due to CORS. Use a local server (like Live Server or `npm run dev`).
