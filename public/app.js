(function () {
  const cfg = window.BLADES_CONFIG || { games: [], apps: [] };
  const games = cfg.games || [];
  const apps = cfg.apps || [];
  const allItems = [...games, ...apps];

  let deferredInstallPrompt = null;
  let lightboxImages = [];
  let lightboxIndex = 0;

  // Register PWA Service Worker for Android / Desktop "Install to Home Screen"
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    });
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  // Load Google AdSense automatically once adsensePublisherId is set
  function initAdSense() {
    const pubId = (cfg.adsensePublisherId || "").trim();
    const slots = document.querySelectorAll(".ad-slot");
    if (!pubId) {
      slots.forEach((el) => el.classList.add("ad-hidden"));
      return;
    }

    const script = document.createElement("script");
    script.async = true;
    script.src =
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
      encodeURIComponent(pubId);
    script.crossOrigin = "anonymous";
    document.head.appendChild(script);

    slots.forEach((slot) => {
      slot.classList.remove("ad-hidden");
      const slotId = slot.getAttribute("data-ad-slot") || "";
      slot.innerHTML = "";
      const ins = document.createElement("ins");
      ins.className = "adsbygoogle";
      ins.style.display = "block";
      ins.style.width = "100%";
      ins.setAttribute("data-ad-client", pubId);
      if (slotId) ins.setAttribute("data-ad-slot", slotId);
      ins.setAttribute("data-ad-format", "auto");
      ins.setAttribute("data-full-width-responsive", "true");
      slot.appendChild(ins);
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (_) {}
    });
  }

  function buildCardHtml(item) {
    const imgs = item.images || [];
    const first = imgs[0];
    const grad = `background: linear-gradient(135deg, ${item.accent}cc, #0f172a 92%);`;

    let mediaHtml = "";
    if (first) {
      const fitClass = first.fit === "contain" ? "fit-contain" : "";
      mediaHtml = `
        <div class="card-media" style="${grad}" data-lightbox-item="${escapeAttr(item.id)}" data-lightbox-idx="0">
          <img class="card-hero-img ${fitClass}" src="${escapeAttr(first.src)}" alt="${escapeAttr(first.alt || item.title)}" loading="lazy" />
          <div class="card-media-overlay">
            <span class="game-badge">${escapeHtml(item.badge)}</span>
            <span class="game-genre">${escapeHtml(item.category || "")}</span>
          </div>
          <span class="zoom-hint">${imgs.length > 1 ? `1 / ${imgs.length} • Tap to zoom` : "Tap to zoom"}</span>
        </div>
      `;
    } else {
      mediaHtml = `
        <div class="card-media" style="${grad}">
          <div class="card-media-fallback">
            <div class="fallback-letter">${escapeHtml((item.title || "B").charAt(0))}</div>
            <div style="font-weight:700;font-size:1.05rem;">${escapeHtml(item.title)}</div>
          </div>
          <div class="card-media-overlay">
            <span class="game-badge">${escapeHtml(item.badge)}</span>
            <span class="game-genre">${escapeHtml(item.category || "")}</span>
          </div>
        </div>
      `;
    }

    let thumbsHtml = "";
    if (imgs.length > 1) {
      thumbsHtml = `
        <div class="thumb-strip" data-thumb-strip="${escapeAttr(item.id)}">
          ${imgs
            .map(
              (im, idx) => `
            <button type="button" class="thumb-btn ${idx === 0 ? "active" : ""}" data-thumb-idx="${idx}" aria-label="Preview ${idx + 1}">
              <img src="${escapeAttr(im.src)}" alt="${escapeAttr(im.alt || item.title)}" loading="lazy" />
            </button>
          `
            )
            .join("")}
        </div>
      `;
    }

    const tags = (item.platforms || [])
      .map((p) => `<span class="tag">${escapeHtml(p)}</span>`)
      .join("");

    const playRow = item.webUrl
      ? `
        <div class="action-row">
          <a class="btn btn-primary btn-sm" href="/play.html?game=${encodeURIComponent(item.id)}">Play Now</a>
          <a class="btn btn-install btn-sm" href="/play.html?game=${encodeURIComponent(item.id)}&install=1" title="Add ${escapeAttr(item.title)} to your phone Home Screen">+ Home Screen</a>
        </div>
      `
      : "";

    const isAndroid = (item.platforms || []).some((p) => p.toLowerCase().includes("android"));
    const optInUrl =
      item.playOptInUrl ||
      (item.packageId ? `https://play.google.com/apps/testing/${encodeURIComponent(item.packageId)}` : "");
    const storeUrl = item.packageId
      ? `https://play.google.com/store/apps/details?id=${encodeURIComponent(item.packageId)}`
      : "";

    const androidRow =
      optInUrl || storeUrl || isAndroid
        ? `
        <div class="action-row">
          ${optInUrl ? `<a class="btn btn-secondary btn-sm" href="${escapeAttr(optInUrl)}" target="_blank" rel="noopener">Play Store Opt-In</a>` : ""}
          ${storeUrl ? `<a class="btn btn-secondary btn-sm" href="${escapeAttr(storeUrl)}" target="_blank" rel="noopener">Play Store</a>` : ""}
          ${!storeUrl && isAndroid ? `<a class="btn btn-secondary btn-sm" href="#testers" data-select-item="${escapeAttr(item.id)}">Request Beta Access</a>` : ""}
        </div>
      `
        : "";

    return `
      <article class="game-card" data-card-id="${escapeAttr(item.id)}">
        ${mediaHtml}
        ${thumbsHtml}
        <div class="game-body">
          <h3>${escapeHtml(item.title)}</h3>
          <div class="game-tagline">${escapeHtml(item.tagline)}</div>
          <p class="game-desc">${escapeHtml(item.description)}</p>
          <div class="platform-tags">${tags}</div>
          <div class="game-actions">
            ${playRow}
            ${androidRow}
          </div>
        </div>
      </article>
    `;
  }

  function bindCardInteractions(root) {
    if (!root) return;

    // Thumbnail switcher on each card
    root.querySelectorAll(".thumb-strip").forEach((strip) => {
      const itemId = strip.getAttribute("data-thumb-strip");
      const item = allItems.find((x) => x.id === itemId);
      if (!item || !item.images) return;
      const card = strip.closest(".game-card");
      const media = card.querySelector(".card-media");
      const heroImg = media.querySelector("img.card-hero-img");
      const hint = media.querySelector(".zoom-hint");

      strip.querySelectorAll(".thumb-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.getAttribute("data-thumb-idx") || 0);
          const chosen = item.images[idx];
          if (!chosen) return;
          heroImg.src = chosen.src;
          heroImg.alt = chosen.alt || item.title;
          heroImg.classList.toggle("fit-contain", chosen.fit === "contain");
          media.setAttribute("data-lightbox-idx", String(idx));
          if (hint) hint.textContent = `${idx + 1} / ${item.images.length} • Tap to zoom`;
          strip.querySelectorAll(".thumb-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        });
      });
    });

    // Click main image to open Lightbox
    root.querySelectorAll("[data-lightbox-item]").forEach((media) => {
      media.addEventListener("click", () => {
        const itemId = media.getAttribute("data-lightbox-item");
        const idx = Number(media.getAttribute("data-lightbox-idx") || 0);
        const item = allItems.find((x) => x.id === itemId);
        if (!item || !item.images || !item.images.length) return;
        openLightbox(item.images, idx);
      });
    });

    // Beta select buttons
    root.querySelectorAll("[data-select-item]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-select-item");
        const checkbox = document.querySelector(
          `input[name="tester-games"][value="${CSS.escape(id)}"]`
        );
        if (checkbox) checkbox.checked = true;
      });
    });
  }

  // Lightbox Modal
  function openLightbox(images, startIndex) {
    const modal = document.getElementById("lightbox-modal");
    if (!modal) return;
    lightboxImages = images;
    lightboxIndex = Math.max(0, Math.min(startIndex || 0, images.length - 1));
    updateLightboxView();
    modal.classList.add("open");
  }

  function updateLightboxView() {
    const imgEl = document.getElementById("lightbox-img");
    const capEl = document.getElementById("lightbox-caption");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");
    const cur = lightboxImages[lightboxIndex];
    if (!cur || !imgEl) return;
    imgEl.src = cur.src;
    imgEl.alt = cur.alt || "";
    if (capEl) capEl.textContent = `${cur.alt || "Preview"} (${lightboxIndex + 1} / ${lightboxImages.length})`;
    const multi = lightboxImages.length > 1;
    if (prevBtn) prevBtn.style.visibility = multi ? "visible" : "hidden";
    if (nextBtn) nextBtn.style.visibility = multi ? "visible" : "hidden";
  }

  function initModals() {
    const lb = document.getElementById("lightbox-modal");
    if (lb) {
      document.getElementById("lightbox-close")?.addEventListener("click", () => lb.classList.remove("open"));
      lb.addEventListener("click", (e) => {
        if (e.target === lb) lb.classList.remove("open");
      });
      document.getElementById("lightbox-prev")?.addEventListener("click", () => {
        lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length;
        updateLightboxView();
      });
      document.getElementById("lightbox-next")?.addEventListener("click", () => {
        lightboxIndex = (lightboxIndex + 1) % lightboxImages.length;
        updateLightboxView();
      });
    }

    const inst = document.getElementById("install-modal");
    if (inst) {
      document.getElementById("install-close")?.addEventListener("click", () => inst.classList.remove("open"));
      inst.addEventListener("click", (e) => {
        if (e.target === inst) inst.classList.remove("open");
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        lb?.classList.remove("open");
        inst?.classList.remove("open");
      } else if (lb?.classList.contains("open")) {
        if (e.key === "ArrowLeft") {
          lightboxIndex = (lightboxIndex - 1 + lightboxImages.length) % lightboxImages.length;
          updateLightboxView();
        } else if (e.key === "ArrowRight") {
          lightboxIndex = (lightboxIndex + 1) % lightboxImages.length;
          updateLightboxView();
        }
      }
    });

    // Wire all "Install to Home Screen" buttons
    document.querySelectorAll("[data-install-trigger]").forEach((btn) => {
      btn.addEventListener("click", () => triggerInstallFlow());
    });
  }

  async function triggerInstallFlow(gameName) {
    // On Android Chrome / Desktop Chrome / Edge where native prompt is available
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch (_) {}
      deferredInstallPrompt = null;
      return;
    }

    // On iPhone Safari or browsers without native beforeinstallprompt: open visual guide modal
    const modal = document.getElementById("install-modal");
    if (!modal) return;
    const titleEl = document.getElementById("install-modal-title");
    if (titleEl) {
      titleEl.textContent = gameName ? `Add ${gameName} to Home Screen` : "Install Blades Apps to Home Screen";
    }
    modal.classList.add("open");
  }

  // Render Games & Apps
  function renderGames(filter) {
    const grid = document.getElementById("games-grid");
    if (!grid) return;

    const filtered = games.filter((g) => {
      if (filter === "web") return Boolean(g.webUrl);
      if (filter === "android") return (g.platforms || []).some((p) => p.toLowerCase().includes("android"));
      return true;
    });

    grid.innerHTML = filtered.map(buildCardHtml).join("");
    bindCardInteractions(grid);
  }

  function renderApps() {
    const grid = document.getElementById("apps-grid");
    if (!grid) return;
    grid.innerHTML = apps.map(buildCardHtml).join("");
    bindCardInteractions(grid);
  }

  function initFilters() {
    const buttons = document.querySelectorAll(".filter-btn");
    if (!buttons.length) return;
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderGames(btn.getAttribute("data-filter") || "all");
      });
    });
  }

  function initTesterForm() {
    const gamesBoxWrap = document.getElementById("tester-game-checks");
    const appsBoxWrap = document.getElementById("tester-app-checks");
    const groupBtn = document.getElementById("google-group-btn");
    const form = document.getElementById("tester-form");
    const statusEl = document.getElementById("tester-status");

    if (groupBtn) {
      if (cfg.googleGroupUrl) {
        groupBtn.href = cfg.googleGroupUrl;
        groupBtn.style.display = "inline-flex";
      } else {
        groupBtn.style.display = "none";
      }
    }

    const renderChecks = (list) =>
      list
        .map(
          (item) => `
          <label class="check-pill">
            <input type="checkbox" name="tester-games" value="${escapeAttr(item.id)}" ${item.featured ? "checked" : ""} />
            <span>${escapeHtml(item.title)}</span>
          </label>
        `
        )
        .join("");

    if (gamesBoxWrap) gamesBoxWrap.innerHTML = renderChecks(games);
    if (appsBoxWrap) appsBoxWrap.innerHTML = renderChecks(apps);

    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = (document.getElementById("tester-email").value || "").trim().toLowerCase();
      const name = (document.getElementById("tester-name").value || "").trim();
      const selected = Array.from(form.querySelectorAll('input[name="tester-games"]:checked')).map(
        (el) => el.value
      );

      if (!email || !email.includes("@")) {
        showStatus(statusEl, "err", "Please enter the Google / Gmail address used on your Android phone.");
        return;
      }
      if (!selected.length) {
        showStatus(statusEl, "err", "Pick at least one game or app to test.");
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting...";

      try {
        if (cfg.firebaseConfig && cfg.firebaseConfig.projectId) {
          await saveTesterToFirestore(cfg.firebaseConfig, {
            email,
            name,
            games: selected.slice(0, 10)
          });
          showStatus(
            statusEl,
            "ok",
            "You're on the list! We'll add your Google account to the closed testing track and send your Play Store opt-in link."
          );
          form.reset();
        } else {
          const subject = encodeURIComponent("Android Closed Tester Signup — Blades Apps");
          const body = encodeURIComponent(
            `Google Play Email: ${email}\nName: ${name || "(not provided)"}\nSelected: ${selected.join(", ")}\n`
          );
          window.location.href = `mailto:${cfg.contactEmail}?subject=${subject}&body=${body}`;
          showStatus(
            statusEl,
            "ok",
            "Opening your email app to send your tester request to " + cfg.contactEmail + "."
          );
        }
      } catch (err) {
        console.error("Tester signup error:", err);
        showStatus(
          statusEl,
          "err",
          "Could not save right now. You can email " + cfg.contactEmail + " directly with your Play Store Gmail."
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Request Closed Testing Access";
      }
    });
  }

  async function saveTesterToFirestore(fbConfig, payload) {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      fbConfig.projectId
    )}/databases/(default)/documents/closed_testers?key=${encodeURIComponent(fbConfig.apiKey)}`;

    const body = {
      fields: {
        email: { stringValue: payload.email },
        name: { stringValue: payload.name || "" },
        games: {
          arrayValue: {
            values: payload.games.map((g) => ({ stringValue: g }))
          }
        },
        createdAt: { timestampValue: new Date().toISOString() },
        source: { stringValue: "bladesapps-web" }
      }
    };

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      throw new Error("Firestore HTTP " + res.status);
    }
  }

  // Game Player Page (/play.html?game=<id>)
  function initPlayerPage() {
    const frame = document.getElementById("game-frame");
    if (!frame) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get("game") || "timberland-rumble";
    const game = games.find((g) => g.id === id && g.webUrl) || games.find((g) => g.webUrl);

    if (!game) {
      document.getElementById("player-title").textContent = "Game Not Found";
      return;
    }

    // Set page title & iOS Home Screen title to this specific game's name!
    document.title = game.title;
    const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (appleTitle) appleTitle.setAttribute("content", game.title);

    document.getElementById("player-title").textContent = game.title;
    const controlsEl = document.getElementById("player-controls");
    if (controlsEl) controlsEl.textContent = game.controls || "";
    frame.src = game.webUrl;

    // Record anonymous play event to Firestore for the private owner dashboard
    logGamePlay(game.id);

    const fsBtn = document.getElementById("fullscreen-btn");
    if (fsBtn) {
      fsBtn.addEventListener("click", () => {
        const wrap = document.getElementById("player-frame-wrap");
        if (wrap.requestFullscreen) {
          wrap.requestFullscreen();
        } else if (wrap.webkitRequestFullscreen) {
          wrap.webkitRequestFullscreen();
        }
      });
    }

    const playerInstallBtn = document.getElementById("player-install-btn");
    if (playerInstallBtn) {
      playerInstallBtn.addEventListener("click", () => triggerInstallFlow(game.title));
    }

    // If user clicked "+ Home Screen" from a game card, open the install prompt/guide automatically
    if (params.get("install") === "1") {
      setTimeout(() => triggerInstallFlow(game.title), 350);
    }
  }

  function detectDevice() {
    const ua = navigator.userAgent || "";
    if (/iPhone/i.test(ua)) return "iPhone";
    if (/iPad/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "iPad";
    if (/Android/i.test(ua)) return "Android";
    return "Desktop";
  }

  function logGamePlay(gameId) {
    if (!cfg.firebaseConfig || !cfg.firebaseConfig.projectId || !gameId) return;
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      cfg.firebaseConfig.projectId
    )}/databases/(default)/documents/game_plays?key=${encodeURIComponent(cfg.firebaseConfig.apiKey)}`;

    let ref = "direct";
    try {
      if (document.referrer) {
        ref = new URL(document.referrer).hostname.slice(0, 120) || "direct";
      }
    } catch (_) {}

    const body = {
      fields: {
        gameId: { stringValue: String(gameId).toLowerCase().slice(0, 64) },
        device: { stringValue: detectDevice() },
        referrer: { stringValue: ref },
        playedAt: { timestampValue: new Date().toISOString() },
        source: { stringValue: "bladesapps-web" }
      }
    };

    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true
    }).catch(() => {});
  }

  function showStatus(el, kind, msg) {
    if (!el) return;
    el.className = "form-status " + kind;
    el.textContent = msg;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderGames("all");
    renderApps();
    initFilters();
    initTesterForm();
    initModals();
    initPlayerPage();
    initAdSense();
  });
})();
