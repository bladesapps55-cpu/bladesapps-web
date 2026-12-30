# Blades Apps Web Portal

Official game portal for **Blades Apps** — hosted free on **Firebase Hosting** (`bladesapps-games`).

## Features
- **Playable Online (iPhone Safari & Desktop):** Embedded HTML5 game player (`/play.html`) with PWA "Add to Home Screen" support. Pre-loaded with **Crease Lightning**.
- **Android Closed Testing Hub:** Collects tester Gmail addresses in Cloud Firestore (`closed_testers` collection) and links to Google Play opt-in URLs / Google Groups for **Strata**, **Timberland Rumble**, **Crease Lightning**, **SkyFlip**, and **Tilefront**.
- **Google AdSense Ready:** Includes `public/ads.txt`, Privacy Policy, About, Contact, and auto-activating responsive ad slots.

## Quick Tasks

### 1. Deploy Updates to Firebase Hosting
```powershell
cd F:\Projects\BladesAppsWeb
npx.cmd -y firebase-tools@latest deploy --only hosting
```

### 2. Add a New iPhone / HTML5 Web Game
1. Copy your game's HTML5 build into `public/games/<game-slug>/` (with `index.html` inside).
2. Add or update its entry in `public/games-config.js` with `webUrl: "/games/<game-slug>/index.html"`.
3. Redeploy with `npx.cmd -y firebase-tools@latest deploy --only hosting`.

### 3. Add Google Play Closed Testing Links
1. Edit `public/games-config.js`:
   - Set `googleGroupUrl` to your tester Google Group invite URL.
   - Set `playOptInUrl` on each game card to its Google Play Console web opt-in link.
2. View submitted tester emails anytime in **Firebase Console → Firestore Database → `closed_testers`**.

### 4. Enable Google AdSense
1. Connect a custom domain in **Firebase Console → Hosting → Add custom domain** (AdSense requires a custom domain rather than `.web.app`).
2. Once approved by Google AdSense:
   - Put your Publisher ID (`ca-pub-...`) into `adsensePublisherId` in `public/games-config.js`.
   - Update `public/ads.txt` with your real `pub-...` ID.
   - Redeploy.
