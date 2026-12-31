/**
 * Blades Apps — Central Games, Apps & Site Configuration
 */
window.BLADES_CONFIG = {
  studioName: "Blades Apps",
  contactEmail: "bladesapps55@gmail.com",
  googleGroupUrl: "https://groups.google.com/g/bladesapps-testers",
  adsensePublisherId: "",

  firebaseConfig: {
    projectId: "bladesapps-games",
    appId: "1:590939610268:web:c00a2f50e941c5183e6159",
    apiKey: "AIzaSyDHOAK3n_w3ZnUbnSSf15ZiIbkiSX4emz0",
    authDomain: "bladesapps-games.firebaseapp.com"
  },

  games: [
    {
      id: "apex-kart",
      title: "Apex Kart: Grand Circuit",
      tagline: "1–4 player split-screen arcade kart racer",
      description:
        "Drift for 3-tier Apex Fire boosts, ride Anti-Gravity walls, and race 12 characters across 4 Grand Circuit tracks — Sunbeam Harbor, Clockwork Conservatory, Magma Foundry, and Astral Ribbon.",
      category: "Arcade Racing",
      accent: "#f59e0b",
      badge: "Playable Online",
      platforms: ["iPhone / Web", "1–4P Split-Screen"],
      webUrl: "/games/apex-kart/index.html",
      controls: "Touch controls with Auto-Gas on iPhone/mobile; Desktop P1: WASD + Space Drift + E Item + Q Swap · P2: Arrows · Plug & Play Gamepads (1–4P).",
      images: [
        { src: "/media/apex-kart/astral_ribbon.jpg", alt: "Apex Kart — Astral Ribbon Zero-G Track" },
        { src: "/media/apex-kart/clockwork_conservatory.jpg", alt: "Apex Kart — Clockwork Conservatory" },
        { src: "/media/apex-kart/magma_foundry.jpg", alt: "Apex Kart — Magma Foundry" },
        { src: "/media/apex-kart/karts_sheet.jpg", alt: "Apex Kart — Character & Kart Roster", fit: "contain" }
      ],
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
      images: [
        { src: "/media/timberland-rumble/feature.png", alt: "Timberland Rumble Cover" },
        { src: "/media/timberland-rumble/shot1.png", alt: "Timberland Rumble Title Screen" },
        { src: "/media/timberland-rumble/shot2.png", alt: "Timberland Rumble Dam Story" },
        { src: "/media/timberland-rumble/shot3.png", alt: "Timberland Rumble Heist" },
        { src: "/media/timberland-rumble/shot4.png", alt: "Timberland Rumble Bonus Cave" }
      ],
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
      images: [
        { src: "/media/strata/aurora.png", alt: "Strata Aurora Sky Layer" },
        { src: "/media/strata/icon.png", alt: "Strata App Icon", fit: "contain" }
      ],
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
      images: [
        { src: "/media/crease-lightning/splash.jpg", alt: "Crease Lightning Arcade Box Lacrosse" }
      ],
      featured: true
    },
    {
      id: "chroma-slide",
      title: "Chroma Slide",
      tagline: "Tactile color block puzzle",
      description:
        "Slide vibrant color blocks to matching gates in a crisp, tactile puzzle game with handcrafted levels, streaks, and smooth iPhone touch play.",
      category: "Color Puzzle",
      accent: "#ec4899",
      badge: "Playable Online",
      platforms: ["iPhone / Web", "Android Beta"],
      webUrl: "/games/chroma-slide/index.html",
      packageId: "com.bladesapps.chromaslide",
      controls: "Drag blocks with touch on iPhone/mobile or mouse on desktop.",
      images: [],
      featured: true
    }
  ],

  apps: [
    {
      id: "skyflip",
      title: "SkyFlip",
      tagline: "Flip clock & live weather widgets",
      description:
        "Classic flip clock paired with live weather right on your Android home screen and lock screen — with big, slim, date, and tower layouts.",
      category: "Widgets & Weather",
      accent: "#0ea5e9",
      badge: "Android App",
      platforms: ["Android Beta"],
      packageId: "com.bladesapps.skyflip",
      images: [
        { src: "/media/skyflip/date.webp", alt: "SkyFlip Clock & Date Widget", fit: "contain" },
        { src: "/media/skyflip/big.webp", alt: "SkyFlip Big Flip Clock", fit: "contain" },
        { src: "/media/skyflip/slim.webp", alt: "SkyFlip Slim Clock & Weather", fit: "contain" },
        { src: "/media/skyflip/tower.webp", alt: "SkyFlip Tower Widget", fit: "contain" }
      ],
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
      images: [
        { src: "/media/lucent/shot1.png", alt: "Lucent Screen 1", fit: "contain" },
        { src: "/media/lucent/shot2.png", alt: "Lucent Screen 2", fit: "contain" },
        { src: "/media/lucent/shot3.png", alt: "Lucent Screen 3", fit: "contain" }
      ],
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
      images: [
        { src: "/media/marquee/banner.png", alt: "Marquee Banner", fit: "contain" },
        { src: "/media/marquee/ticket.png", alt: "Marquee Ticket Logo", fit: "contain" }
      ],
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
      images: [
        { src: "/media/tilefront/frost.webp", alt: "Tilefront Weather Backdrop" },
        { src: "/media/tilefront/moon.webp", alt: "Tilefront Night Theme", fit: "contain" },
        { src: "/media/tilefront/cloud0.webp", alt: "Tilefront Cloud Layer", fit: "contain" }
      ],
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
      images: [
        { src: "/media/skifamily/icon.png", alt: "SkiFamily App Icon", fit: "contain" }
      ],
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
      images: [],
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
      images: [],
      featured: false
    }
  ]
};
