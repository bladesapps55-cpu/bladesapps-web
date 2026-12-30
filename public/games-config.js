/**
 * Blades Apps — Central Games, Apps & Site Configuration
 *
 * Edit this file to:
 *  1. Add new HTML5/iPhone web games (drop files into public/games/<slug>/ and add to `games`)
 *  2. Add or update Android apps in `apps`
 *  3. Paste your Google Group invite URL into `googleGroupUrl` so new testers can self-join
 *     and immediately access EVERY game & app below via Google Play!
 *  4. Enable Google AdSense by setting `adsensePublisherId` (e.g. "ca-pub-1234567890123456")
 */
window.BLADES_CONFIG = {
  studioName: "Blades Apps",
  contactEmail: "bladesapps55@gmail.com",

  // Paste your Google Group URL here (e.g. "https://groups.google.com/g/bladesapps-testers")
  // Set the group to "Anyone on the web can join" and attach it to your Closed Testing tracks
  // so testers get instant access to ALL games & apps with zero manual approval!
  googleGroupUrl: "https://groups.google.com/g/bladesapps-testers",

  // Paste your Google AdSense Publisher ID when approved (e.g. "ca-pub-1234567890123456")
  // Also update public/ads.txt with the same publisher ID.
  adsensePublisherId: "",

  // Firebase Web SDK config (wired to bladesapps-games Firestore)
  firebaseConfig: {
    projectId: "bladesapps-games",
    appId: "1:590939610268:web:c00a2f50e941c5183e6159",
    apiKey: "AIzaSyDHOAK3n_w3ZnUbnSSf15ZiIbkiSX4emz0",
    authDomain: "bladesapps-games.firebaseapp.com"
  },

  games: [
    {
      id: "chroma-slide",
      title: "Chroma Slide",
      tagline: "Tactile color block puzzle",
      description:
        "Slide vibrant color blocks to matching gates in a crisp, tactile puzzle game with handcrafted levels, streaks, and smooth iPhone touch play.",
      category: "Color Puzzle",
      accent: "#ec4899",
      badge: "Playable Online",
      platforms: ["iPhone / Web"],
      webUrl: "/games/chroma-slide/index.html",
      packageId: "",
      controls: "Drag blocks with touch on iPhone/mobile or mouse on desktop.",
      featured: true
    },
    {
      id: "crease-lightning",
      title: "Crease Lightning",
      tagline: "Fast-paced arcade box lacrosse",
      description:
        "Hit the turf in fast-paced arcade box lacrosse. Play right now in your iPhone or desktop browser, or install the Android beta via Google Play.",
      category: "Arcade Sports",
      accent: "#38bdf8",
      badge: "Playable Online",
      platforms: ["iPhone / Web", "Android Beta"],
      webUrl: "/games/crease-lightning/index.html",
      packageId: "com.creaselightning.game",
      controls: "Touch controls on iPhone/mobile; keyboard or mouse on desktop.",
      featured: true
    },
    {
      id: "strata",
      title: "Strata",
      tagline: "Stack glass & light from the sea floor to orbit",
      description:
        "Drop glowing glass slabs with razor precision across six sky layers — from the Shallows and Golden Hour to Aurora and Orbit. Play online or install on Android.",
      category: "Arcade Precision",
      accent: "#f59e0b",
      badge: "Playable Online",
      platforms: ["iPhone / Web", "Android Beta"],
      webUrl: "/games/strata/index.html",
      packageId: "com.stratagame.strata",
      controls: "Tap anywhere on iPhone/mobile or click / Spacebar on desktop.",
      featured: true
    },
    {
      id: "timberland-rumble",
      title: "Timberland Rumble",
      tagline: "Action-packed woodland platformer",
      description:
        "Run, jump, and rumble through the canopy, rapids, mines, and sawmill. Play right now in your iPhone or desktop browser, or install the Android beta.",
      category: "Action Platformer",
      accent: "#22c55e",
      badge: "Playable Online",
      platforms: ["iPhone / Web", "Android Beta"],
      webUrl: "/games/timberland-rumble/index.html",
      packageId: "com.bladesapps.timberlandrumble",
      controls: "Touch controls on iPhone/mobile; keyboard controls on desktop.",
      featured: true
    }
  ],

  apps: [
    {
      id: "skyflip",
      title: "SkyFlip",
      tagline: "Flip clock & live weather widgets",
      description:
        "Classic flip clock paired with live weather right on your Android home screen and lock screen — with big, slim, and date layouts.",
      category: "Widgets & Weather",
      accent: "#0ea5e9",
      badge: "Android App",
      platforms: ["Android Beta"],
      packageId: "com.bladesapps.skyflip",
      featured: false
    },
    {
      id: "tilefront",
      title: "Tilefront",
      tagline: "Clean tile-based Android experience",
      description:
        "A fast, clean tile-driven Android app built for quick everyday access. Available for Android closed testers.",
      category: "Productivity",
      accent: "#f43f5e",
      badge: "Android App",
      platforms: ["Android Beta"],
      packageId: "com.bladesapps.tilefront",
      featured: false
    },
    {
      id: "familycart",
      title: "FamilyCart",
      tagline: "Shared family grocery & shopping lists",
      description:
        "Keep the whole household in sync with shared shopping lists that update in real time across everyone's phone.",
      category: "Lifestyle",
      accent: "#10b981",
      badge: "Android App",
      platforms: ["Android Beta"],
      packageId: "com.bladesapps.familycart",
      featured: false
    },
    {
      id: "skifamily",
      title: "SkiFamily",
      tagline: "Stay connected on the ski hill",
      description:
        "Live family location sharing and quick mountain check-ins designed for ski days together.",
      category: "Outdoors & Travel",
      accent: "#6366f1",
      badge: "Android App",
      platforms: ["Android Beta"],
      packageId: "com.skifamily.app",
      featured: false
    },
    {
      id: "marquee",
      title: "Marquee",
      tagline: "Sleek media & episode player",
      description:
        "Smooth video playback with smart next-episode controls, skip buttons, and add-on support.",
      category: "Media & Video",
      accent: "#ec4899",
      badge: "Android App",
      platforms: ["Android Beta"],
      packageId: "com.bladesapps.marquee",
      featured: false
    },
    {
      id: "lucidpro",
      title: "LucidPro",
      tagline: "Mobile jam studio & audio workstation",
      description:
        "Import sounds, layer tracks, and jam straight from your Android device with fast shortcuts.",
      category: "Music & Audio",
      accent: "#a855f7",
      badge: "Android App",
      platforms: ["Android Beta"],
      packageId: "com.bladesapps.lucidpro",
      featured: false
    },
    {
      id: "lucent",
      title: "Lucent",
      tagline: "Minimalist Android utility",
      description:
        "A lightweight, thoughtfully crafted Android app from Blades Apps. Try early builds via Google Play closed testing.",
      category: "Utility",
      accent: "#14b8a6",
      badge: "Android App",
      platforms: ["Android Beta"],
      packageId: "com.bladesapps.lucent",
      featured: false
    }
  ]
};
