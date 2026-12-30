(function () {
  const cfg = window.BLADES_CONFIG || { games: [], apps: [] };
  const games = cfg.games || [];
  const apps = cfg.apps || [];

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
    const bannerStyle = `background: linear-gradient(135deg, ${item.accent}cc, #0f172a 90%);`;
    const tags = (item.platforms || [])
      .map((p) => `<span class="tag">${escapeHtml(p)}</span>`)
      .join("");

    const playBtn = item.webUrl
      ? `<a class="btn btn-primary btn-sm" href="/play.html?game=${encodeURIComponent(item.id)}">Play Online (iPhone / Web)</a>`
      : "";

    const optInUrl =
      item.playOptInUrl ||
      (item.packageId ? `https://play.google.com/apps/testing/${encodeURIComponent(item.packageId)}` : "");
    const storeUrl = item.packageId
      ? `https://play.google.com/store/apps/details?id=${encodeURIComponent(item.packageId)}`
      : "";

    const isAndroid = (item.platforms || []).some((p) => p.toLowerCase().includes("android"));
    const optInBtn = optInUrl
      ? `<a class="btn btn-secondary btn-sm" href="${escapeAttr(optInUrl)}" target="_blank" rel="noopener">Play Store Opt-In</a>`
      : "";
    const storeBtn = storeUrl
      ? `<a class="btn btn-secondary btn-sm" href="${escapeAttr(storeUrl)}" target="_blank" rel="noopener">Open in Play Store</a>`
      : isAndroid
        ? `<a class="btn btn-secondary btn-sm" href="#testers" data-select-item="${escapeAttr(item.id)}">Request Beta Access</a>`
        : "";

    return `
      <article class="game-card">
        <div class="game-banner" style="${bannerStyle}">
          <span class="game-badge">${escapeHtml(item.badge)}</span>
          <span class="game-genre">${escapeHtml(item.category || "")}</span>
        </div>
        <div class="game-body">
          <h3>${escapeHtml(item.title)}</h3>
          <div class="game-tagline">${escapeHtml(item.tagline)}</div>
          <p class="game-desc">${escapeHtml(item.description)}</p>
          <div class="platform-tags">${tags}</div>
          <div class="game-actions">
            ${playBtn}
            ${optInBtn}
            ${storeBtn}
          </div>
        </div>
      </article>
    `;
  }

  function bindBetaSelectButtons(root) {
    if (!root) return;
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

  // Render Games Grid
  function renderGames(filter) {
    const grid = document.getElementById("games-grid");
    if (!grid) return;

    const filtered = games.filter((g) => {
      if (filter === "web") return Boolean(g.webUrl);
      if (filter === "android") return (g.platforms || []).some((p) => p.toLowerCase().includes("android"));
      return true;
    });

    grid.innerHTML = filtered.map(buildCardHtml).join("");
    bindBetaSelectButtons(grid);
  }

  // Render General Apps Grid
  function renderApps() {
    const grid = document.getElementById("apps-grid");
    if (!grid) return;
    grid.innerHTML = apps.map(buildCardHtml).join("");
    bindBetaSelectButtons(grid);
  }

  // Filter buttons for Games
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

  // Populate Android Closed Tester Checkboxes (Games + Apps)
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
    const id = params.get("game") || "crease-lightning";
    const game = games.find((g) => g.id === id && g.webUrl) || games.find((g) => g.webUrl);

    if (!game) {
      document.getElementById("player-title").textContent = "Game Not Found";
      return;
    }

    document.title = `${game.title} — Play Online | ${cfg.studioName}`;
    document.getElementById("player-title").textContent = game.title;
    const controlsEl = document.getElementById("player-controls");
    if (controlsEl) controlsEl.textContent = game.controls || "";
    frame.src = game.webUrl;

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
    initPlayerPage();
    initAdSense();
  });
})();
