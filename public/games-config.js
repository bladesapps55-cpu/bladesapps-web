/**
 * Blades Apps — Central Game & Site Configuration
 *
 * Edit this file to:
 *  1. Add new HTML5/iPhone web games (drop files into public/games/<slug>/ and add an entry below)
 *  2. Update Google Play Closed Testing opt-in URLs & Google Group link
 *  3. Enable Google AdSense by setting adsensePublisherId (e.g. "ca-pub-1234567890123456")
 *  4. Enable Firestore tester signups by filling in firebaseConfig
 */
window.BLADES_CONFIG = {
  studioName: "Blades Apps",
  contactEmail: "bladesapps55@gmail.com",

  // Paste your Google Group invite URL here once created in Google Groups
  // (Attach the same Google Group to your Google Play Console Closed Testing track)
  googleGroupUrl: "",

  // Paste your Google AdSense Publisher ID when approved (e.g. "ca-pub-1234567890123456")
  // Also update public/ads.txt with the same publisher ID.
  adsensePublisherId: "",

  // Firebase Web SDK config (auto-populated during setup for Firestore tester signups)
  firebaseConfig: {
    projectId: "bladesapps-games",
    appId: "1:590939610268:web:c00a2f50e941c5183e6159",
    apiKey: "AIzaSyDHOAK3n_w3ZnUbnSSf15ZiIbkiSX4emz0",
    authDomain: "bladesapps-games.firebaseapp.com"
  },

  games: [
    {
      id: "crease-lightning",
      title: "Crease Lightning",
      tagline: "Fast-paced arcade box lacrosse",
      description:
        "Hit the turf in fast-paced arcade box lacrosse. Play right now in your iPhone or desktop browser, or join the Android closed test.",
      genre: "Arcade Sports",
      accent: "#38bdf8",
      badge: "Playable Online",
      platforms: ["iPhone / Web", "Android Beta"],
      webUrl: "/games/crease-lightning/index.html",
      playOptInUrl: "",
      packageId: "com.creaselightning.game",
      controls: "Touch controls on iPhone/mobile; keyboard or mouse on desktop.",
      featured: true
    },
    {
      id: "strata",
      title: "Strata",
      tagline: "Stack glass & light from the sea floor to orbit",
      description:
        "Drop glowing glass slabs with razor precision across six sky layers — from the Shallows and Golden Hour to Aurora and Orbit.",
      genre: "Arcade Precision",
      accent: "#f59e0b",
      badge: "Android Closed Test",
      platforms: ["Android Beta"],
      webUrl: "",
      playOptInUrl: "",
      packageId: "com.stratagame.strata",
      controls: "One-tap precision timing.",
      featured: true
    },
    {
      id: "timberland-rumble",
      title: "Timberland Rumble",
      tagline: "Action-packed woodland rumble",
      description:
        "Join the early closed testing crew for Timberland Rumble on Android and help shape gameplay, balance, and polish before launch.",
      genre: "Action Arcade",
      accent: "#22c55e",
      badge: "Android Closed Test",
      platforms: ["Android Beta"],
      webUrl: "",
      playOptInUrl: "",
      packageId: "",
      controls: "Mobile touch controls.",
      featured: true
    },
    {
      id: "skyflip",
      title: "SkyFlip",
      tagline: "High-flying arcade flip action",
      description:
        "Nail flips, chain combos, and chase new high scores in SkyFlip. Sign up below to get early Android closed-test builds.",
      genre: "Arcade",
      accent: "#a855f7",
      badge: "Android Closed Test",
      platforms: ["Android Beta"],
      webUrl: "",
      playOptInUrl: "",
      packageId: "com.bladesapps.skyflip",
      controls: "Tap & hold controls.",
      featured: false
    },
    {
      id: "tilefront",
      title: "Tilefront",
      tagline: "Tactical tile battleground",
      description:
        "Outsmart the board in Tilefront, a crisp strategy puzzle game built for quick mobile sessions. Open for Android closed testers.",
      genre: "Strategy Puzzle",
      accent: "#f43f5e",
      badge: "Android Closed Test",
      platforms: ["Android Beta"],
      webUrl: "",
      playOptInUrl: "",
      packageId: "com.bladesapps.tilefront",
      controls: "Tap & drag tiles.",
      featured: false
    }
  ]
};
