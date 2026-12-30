// ============================================================================
// TIMBERLAND RUMBLE v4.1 — TRUE DKC 60Hz ENGINE + REAL WALK-IN CAVE ROOMS
// • Real Walk-In Hillside & Backside Caves with Smooth Iris Transitions
// • Overhead Barrel Carry (Barnaby) & Front Carry (Pip) — Never Covers Head!
// • Context-Aware Ground-Slap (Button lights up "SLAP!" on Down or over Mound)
// • Procedural Textured Soil/Rock, Gnarled Bark Canopy Decks & Clean Sunlit Sky
// ============================================================================
(() => {
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    const avatarCanvas = document.getElementById('hud-avatar-canvas');
    const avatarCtx = avatarCanvas ? avatarCanvas.getContext('2d') : null;

    let viewW = 1280;
    let viewH = 720;
    let curViewH = 720;
    let screenAspect = 16 / 9;

    function applyCameraViewport(targetH) {
        const clampedH = Math.max(500, Math.min(720, targetH));
        curViewH += (clampedH - curViewH) * 0.085;
        viewH = Math.round(curViewH);
        viewW = Math.max(760, Math.round(viewH * screenAspect));
        ctx.setTransform(canvas.width / viewW, 0, 0, canvas.height / viewH, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
    }

    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssW = window.innerWidth;
        const cssH = window.innerHeight;
        canvas.width = Math.max(1, Math.round(cssW * dpr));
        canvas.height = Math.max(1, Math.round(cssH * dpr));
        screenAspect = cssW / Math.max(1, cssH);
        applyCameraViewport(curViewH);
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Rich Cached Procedural Jungle Soil, Roots & Mossy Rock Pattern (Zero flat ovals!)
    const soilPattern = (() => {
        const tc = document.createElement('canvas');
        tc.width = 256; tc.height = 256;
        const g = tc.getContext('2d');
        g.fillStyle = '#4a2a14';
        g.fillRect(0, 0, 256, 256);

        // Layered earthy soil strata bands
        for (let y = 0; y < 256; y += 32) {
            g.fillStyle = (y % 64 === 0) ? 'rgba(88, 52, 24, 0.42)' : 'rgba(32, 16, 6, 0.35)';
            g.fillRect(0, y, 256, 18);
        }
        // Faceted embedded jungle stones with top highlight & bottom shadow
        const stones = [
            [36, 44, 24, 15], [128, 32, 30, 18], [214, 58, 22, 14],
            [72, 112, 32, 19], [176, 108, 26, 16], [24, 168, 28, 17],
            [118, 184, 34, 20], [218, 176, 25, 15], [64, 232, 26, 14], [182, 236, 30, 16]
        ];
        for (const [sx, sy, rx, ry] of stones) {
            g.fillStyle = 'rgba(20, 10, 4, 0.45)';
            g.beginPath(); g.ellipse(sx + 2, sy + 4, rx, ry, 0.12, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#5c4028';
            g.beginPath(); g.ellipse(sx, sy, rx, ry, 0.12, 0, Math.PI * 2); g.fill();
            g.fillStyle = 'rgba(180, 145, 105, 0.25)';
            g.beginPath(); g.ellipse(sx - 3, sy - 4, rx * 0.65, ry * 0.45, 0.1, 0, Math.PI * 2); g.fill();
        }
        // Twisting dark tree roots winding through soil
        g.strokeStyle = 'rgba(34, 17, 7, 0.55)';
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(0, 84); g.bezierCurveTo(64, 70, 110, 104, 176, 86); g.bezierCurveTo(212, 76, 235, 92, 256, 84);
        g.moveTo(0, 208); g.bezierCurveTo(75, 224, 140, 190, 256, 208);
        g.stroke();
        // Fine dirt speckles
        for (let i = 0; i < 90; i++) {
            const px = (i * 53) % 256;
            const py = (i * 97) % 256;
            g.fillStyle = (i % 2 === 0) ? 'rgba(22, 10, 4, 0.35)' : 'rgba(145, 96, 54, 0.28)';
            g.fillRect(px, py, 3, 2);
        }
        return ctx.createPattern(tc, 'repeat');
    })();

    // Rich Cached Procedural Subterranean Cavern Stone & Crystal Pattern (Level 1-3 Critter Cavern!)
    const cavernPattern = (() => {
        const tc = document.createElement('canvas');
        tc.width = 256; tc.height = 256;
        const g = tc.getContext('2d');
        g.fillStyle = '#242938';
        g.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 256; y += 32) {
            g.fillStyle = (y % 64 === 0) ? 'rgba(56, 65, 90, 0.42)' : 'rgba(14, 17, 26, 0.42)';
            g.fillRect(0, y, 256, 18);
        }
        const rocks = [
            [38, 42, 26, 16], [134, 34, 32, 18], [216, 56, 24, 15],
            [74, 114, 34, 18], [182, 108, 28, 16], [28, 172, 30, 17],
            [122, 186, 36, 19], [220, 176, 26, 15], [66, 232, 28, 14], [186, 236, 30, 16]
        ];
        for (const [rx, ry, rw, rh] of rocks) {
            g.fillStyle = 'rgba(8, 10, 18, 0.52)';
            g.beginPath(); g.ellipse(rx + 2, ry + 4, rw, rh, 0.1, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#384159';
            g.beginPath(); g.ellipse(rx, ry, rw, rh, 0.1, 0, Math.PI * 2); g.fill();
            g.fillStyle = 'rgba(148, 163, 184, 0.22)';
            g.beginPath(); g.ellipse(rx - 3, ry - 4, rw * 0.6, rh * 0.4, 0.1, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = 'rgba(192, 132, 252, 0.35)';
        g.fillRect(46, 86, 6, 4); g.fillRect(194, 152, 7, 4);
        g.fillStyle = 'rgba(250, 204, 21, 0.32)';
        g.fillRect(142, 128, 5, 4); g.fillRect(82, 204, 6, 4);
        return ctx.createPattern(tc, 'repeat');
    })();

    // Load all aligned multi-frame sprite sheets & studio set-pieces
    const ASSETS = {
        bg_canopy: 'assets/bg_canopy.jpg',
        bg_mines: 'assets/bg_mines.jpg',
        bg_rapids: 'assets/bg_rapids.jpg',
        bg_dam_canyon: 'assets/bg_dam_canyon.jpg',
        bg_sawmill: 'assets/bg_sawmill.jpg',
        bg_minecart: 'assets/bg_minecart.jpg',
        bg_world_map: 'assets/bg_world_map.jpg',
        barnaby_run: 'assets/sheet_barnaby_run.png',
        barnaby_act: 'assets/sheet_barnaby_actions.png',
        barnaby_carry: 'assets/sheet_barnaby_carry.png',
        barnaby_swim: 'assets/sheet_barnaby_swim.png',
        pip_run: 'assets/sheet_pip_run.png',
        pip_act: 'assets/sheet_pip_actions.png',
        pip_swim: 'assets/sheet_pip_swim.png',
        buck: 'assets/sheet_buck.png',
        beetle: 'assets/sheet_beetle.png',
        raven: 'assets/sheet_raven.png',
        spikeball: 'assets/sheet_spikeball.png',
        hornet: 'assets/sheet_hornet.png',
        viper: 'assets/sheet_viper.png',
        pike: 'assets/sheet_pike.png',
        turtle: 'assets/sheet_turtle.png',
        mole: 'assets/sheet_mole.png',
        owl: 'assets/sheet_owl.png',
        boss_ironjaw: 'assets/sheet_boss_ironjaw.png',
        boss_buzzsaw: 'assets/sheet_boss_buzzsaw.png',
        lantern: 'assets/sheet_lantern.png',
        sawblade: 'assets/prop_sawblade.png',
        log_carriage: 'assets/prop_log_carriage.png',
        log_raft: 'assets/prop_log_raft.png',
        minecart: 'assets/prop_minecart.png',
        beaver_dam: 'assets/prop_beaver_dam.png',
        artifacts: 'assets/sheet_artifacts.png',
        ironbeak: 'assets/boss_ironbeak.png',
        tire: 'assets/prop_tire.png',
        crate_buck: 'assets/prop_crate_buck.png',
        steel_keg: 'assets/prop_steel_keg.png',
        exit_sign: 'assets/prop_exit_sign.png',
        fern: 'assets/prop_jungle_fern.png',
        syrup: 'assets/prop_syrup.png',
        barrel_oak: 'assets/prop_barrel_blast.png',
        barrel_star: 'assets/prop_barrel_star.png',
        barrel_tag: 'assets/prop_barrel_tag.png'
    };

    const IMG = {};
    for (const [k, src] of Object.entries(ASSETS)) {
        const im = new Image();
        im.src = src;
        im.onload = () => { if (k === 'barnaby_act' || k === 'pip_act') drawHudAvatar(); };
        IMG[k] = im;
    }
    function ready(k) { const im = IMG[k]; return im && im.complete && im.naturalWidth > 0; }

    // ------------------------------------------------------------------------
    // WORLDS 1 & 2 COMPLETE (11 STAGES: 1-1..1-B & 2-1..2-B!)
    // ------------------------------------------------------------------------
    const STAGE_CATALOG = [
        { world: 1, code: '1-1', name: 'Canopy Hijinxs',     tag: 'Dam & Buck',     artifactId: 'hatchet', build: () => window.buildLevel1() },
        { world: 1, code: '1-2', name: 'Ropey Rampage',      tag: 'Storm & Vines',  artifactId: 'mtb',     build: () => window.buildLevel2() },
        { world: 1, code: '1-3', name: 'Critter Cavern',     tag: 'Caves & Tires',  artifactId: 'lantern', build: () => window.buildLevel3() },
        { world: 1, code: '1-4', name: 'Rapids Rush',        tag: 'Beaver Swim',    artifactId: 'paddle',  build: () => window.buildLevel4() },
        { world: 1, code: '1-5', name: 'Barrel Blast Dam',   tag: 'Blast Barrels',  artifactId: null,      build: () => window.buildLevel5() },
        { world: 1, code: '1-B', name: 'Chief Ironjaw',      tag: 'World 1 Boss',   artifactId: 'hockey',  isBoss: true, build: () => window.buildLevel1B() },
        { world: 2, code: '2-1', name: 'Sawmill Scramble',   tag: 'Log Carriages',  artifactId: null,      build: () => window.buildLevel2_1() },
        { world: 2, code: '2-2', name: 'Minecart Madness',   tag: 'Rail Coaster',   artifactId: 'pickaxe', build: () => window.buildLevel2_2() },
        { world: 2, code: '2-3', name: 'Log Flume Falls',    tag: 'Waterfalls',     artifactId: 'kettle',  build: () => window.buildLevel2_3() },
        { world: 2, code: '2-4', name: 'Lantern Light Mine', tag: 'Dark Cavern',    artifactId: null,      build: () => window.buildLevel2_4() },
        { world: 2, code: '2-B', name: 'Baron Buzzsaw',      tag: 'World 2 Boss',   artifactId: null,      isBoss: true, build: () => window.buildLevel2B() }
    ];
    let selectedWorld = 1;
    function getWorldStages(w) {
        return STAGE_CATALOG.map((s, idx) => ({ ...s, idx })).filter(s => s.world === w);
    }
    const SAVE_KEY = 'timberland_v6_save';
    let saveData = (() => {
        try {
            const d = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
            return {
                ranks: d.ranks || {},
                bestSyrup: d.bestSyrup || {},
                collectedSyrup: d.collectedSyrup || {},
                collectedLogs: d.collectedLogs || {},
                collectedGold: d.collectedGold || {},
                logMastery: d.logMastery || {},
                artifacts: d.artifacts || {},
                introSeen: !!d.introSeen
            };
        } catch (e) {
            return { ranks: {}, bestSyrup: {}, collectedSyrup: {}, collectedLogs: {}, collectedGold: {}, logMastery: {}, artifacts: {}, introSeen: false };
        }
    })();
    function persistSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); } catch (e) {} }
    function getStageCollectedCount(code) {
        return Object.keys(saveData.collectedSyrup[code] || {}).length;
    }
    function getStageLogCount(code) {
        return Object.keys(saveData.collectedLogs[code] || {}).length;
    }
    function getStageGoldMap(code) {
        const m = saveData.collectedGold[code] || {};
        return { G: !!m.G, O: !!m.O, L: !!m.L, D: !!m.D };
    }
    function getStageGoldCount(code) {
        const m = getStageGoldMap(code);
        return (m.G ? 1 : 0) + (m.O ? 1 : 0) + (m.L ? 1 : 0) + (m.D ? 1 : 0);
    }
    function getTotalGoldCount() {
        const codes = new Set([...STAGE_CATALOG.map(s => s.code), ...Object.keys(saveData.collectedGold || {})]);
        let sum = 0;
        for (const c of codes) sum += getStageGoldCount(c);
        return sum;
    }
    function getStageCompletionPct(item) {
        if (!item) return 0;
        if (item.isBoss) return (saveData.ranks[item.code] || (item.artifactId && saveData.artifacts[item.artifactId])) ? 100 : 0;
        const syr = Math.min(window.TIMBERLAND_SYRUP_PER_STAGE, getStageSyrupCount(item.code));
        const gCnt = getStageGoldCount(item.code);
        const cleared = !!saveData.ranks[item.code];
        const hasArt = item.artifactId ? !!saveData.artifacts[item.artifactId] : true;
        const syrPts = (syr / window.TIMBERLAND_SYRUP_PER_STAGE) * 50;
        const goldPts = (gCnt / 4) * 30;
        const goalPts = item.artifactId ? ((cleared ? 10 : 0) + (hasArt ? 10 : 0)) : (cleared ? 20 : 0);
        const basePct = Math.round(syrPts + goldPts + goalPts);
        if (basePct >= 100 && saveData.logMastery[item.code]) return 101;
        return basePct;
    }
    function getTotalCollectedLogs() {
        return Object.keys(saveData.collectedLogs || {}).reduce((s, c) => s + getStageLogCount(c), 0);
    }
    function hasAnyLogMastery() {
        return Object.values(saveData.logMastery || {}).some(Boolean);
    }
    function getStageSyrupCount(code) {
        return Math.max(getStageCollectedCount(code), saveData.bestSyrup[code] || 0);
    }
    function getTotalRecoveredSyrup() {
        const codes = new Set([
            ...STAGE_CATALOG.map(s => s.code),
            ...Object.keys(saveData.bestSyrup || {}),
            ...Object.keys(saveData.collectedSyrup || {})
        ]);
        let sum = 0;
        for (const c of codes) sum += getStageSyrupCount(c);
        return sum;
    }
    function getUnlockedArtifactCount() {
        return Object.values(saveData.artifacts).filter(Boolean).length;
    }
    function applySavedCollectibles(levelObj) {
        if (!levelObj) return;
        const savedSyr = saveData.collectedSyrup[levelObj.code] || {};
        const savedLog = saveData.collectedLogs[levelObj.code] || {};
        const savedGold = saveData.collectedGold[levelObj.code] || {};
        const tagItem = (ac, uid) => {
            ac.uid = uid;
            if (!savedSyr[uid]) { ac.mode = 'syrup'; ac.got = false; }
            else if (!savedLog[uid]) { ac.mode = 'log'; ac.got = false; }
            else { ac.mode = 'done'; ac.got = true; }
        };
        if (levelObj.acorns) {
            levelObj.acorns.forEach((ac, idx) => tagItem(ac, `m_${idx}`));
        }
        if (levelObj.letters) {
            levelObj.letters.forEach(lt => { if (savedGold[lt.char]) lt.got = true; });
        }
        for (const [roomId, room] of Object.entries(levelObj.caveRooms || {})) {
            if (room.acorns) {
                room.acorns.forEach((ac, idx) => tagItem(ac, `c_${roomId}_${idx}`));
            }
            if (room.letters) {
                room.letters.forEach(lt => { if (savedGold[lt.char]) lt.got = true; });
            }
            if (room.artifact && saveData.artifacts[room.artifact.id]) {
                room.artifact.got = true;
            }
        }
    }
    function collectGoldLetter(lt) {
        if (!lt || lt.got) return;
        lt.got = true;
        if (player) player.letters[lt.char] = true;
        if (lvl) {
            if (!saveData.collectedGold[lvl.code]) saveData.collectedGold[lvl.code] = {};
            saveData.collectedGold[lvl.code][lt.char] = true;
            persistSave();
            if (getStageGoldCount(lvl.code) === 4) {
                showToast(`★ ALL 4 G-O-L-D LETTERS COLLECTED IN ${lvl.code}!`);
            }
        }
        window.audio.sfxGoldLetter();
        window.proInput.vibrate(18);
        spawnParticles(lt.x, lt.y, '#fef08a', 18, 5.5);
        spawnFloat(lt.x, lt.y - 42, lt.char + '!', '#fde047');
        updateHUD();
    }
    function collectSyrupJug(ac) {
        if (!ac || ac.got) return;
        ac.got = true;
        if (ac.mode === 'log') {
            if (lvl && ac.uid) {
                if (!saveData.collectedLogs[lvl.code]) saveData.collectedLogs[lvl.code] = {};
                saveData.collectedLogs[lvl.code][ac.uid] = true;
                const lCount = getStageLogCount(lvl.code);
                const newlyMastered = (lCount >= window.TIMBERLAND_SYRUP_PER_STAGE && !saveData.logMastery[lvl.code]);
                if (newlyMastered) saveData.logMastery[lvl.code] = true;
                persistSave();
                window.audio.sfxSwap();
                spawnParticles(ac.x, ac.y, '#a16207', 7, 3.8);
                spawnParticles(ac.x, ac.y, '#4ade80', 4, 3.0);
                spawnFloat(ac.x, ac.y - 26, `🪵 ${lCount}/${window.TIMBERLAND_SYRUP_PER_STAGE}`, '#fed7aa');
                if (newlyMastered) {
                    if (player) { player.maxHearts = 4; player.hearts = 4; }
                    window.audio.sfxVictory();
                    window.proInput.vibrate(45);
                    spawnParticles(ac.x, ac.y, '#fef08a', 28, 7.5);
                    spawnFloat(ac.x, ac.y - 62, '🪵 ALL 50 LOGS! +1 MAX ❤️!', '#fef08a');
                    showToast('🪵 SECRET REWARD! All 50 Cedar Logs found — Permanent 4th Heart & Master Log Pile unlocked!');
                }
            }
            updateHUD();
            return;
        }
        if (lvl && ac.uid) {
            if (!saveData.collectedSyrup[lvl.code]) saveData.collectedSyrup[lvl.code] = {};
            saveData.collectedSyrup[lvl.code][ac.uid] = true;
            const cCount = getStageCollectedCount(lvl.code);
            if ((saveData.bestSyrup[lvl.code] || 0) < cCount) saveData.bestSyrup[lvl.code] = cCount;
            persistSave();
            if (player) player.acorns = cCount;
        } else if (player) {
            player.acorns++;
        }
        window.audio.sfxAcorn();
        spawnParticles(ac.x, ac.y, '#fde047', 6, 3.2);
        updateHUD();
    }

    let selectedStageIdx = 0;
    let screen = 'title';
    let introFrame = 0;
    let frame = 0;
    let stageFrames = 0;
    let lvl = null;
    let player = null;
    let buck = null;
    let thrownPartner = null;
    let trail = [];
    let pinecones = [];
    let particles = [];
    let floatTexts = [];
    let raindrops = [];
    let fireflies = [];
    let lightningAlpha = 0;
    let nextLightning = 180;

    // Walk-In Interior Cave State + Smooth Transition!
    let activeCave = null;     // null = Overworld Jungle, or cave room object from lvl.caveRooms!
    let caveCooldown = 0;
    let transition = null;     // { alpha, dir: 1|-1, onMidpoint }

    let camX = 0;
    let camY = 0;
    let camLook = 130;
    let shake = 0;
    let hitStop = 0;
    let slapWave = 0;
    let toastTimer = null;
    let lastRollMode = '';

    function initWeather() {
        raindrops = [];
        for (let i = 0; i < 95; i++) {
            raindrops.push({ x: Math.random() * 1600, y: Math.random() * 720, len: 18 + Math.random() * 16, spd: 13 + Math.random() * 6 });
        }
        fireflies = [];
        for (let i = 0; i < 36; i++) {
            fireflies.push({ x: Math.random() * 1600, y: 120 + Math.random() * 520, phase: Math.random() * Math.PI * 2, r: 2.2 + Math.random() * 2.5 });
        }
    }
    initWeather();

    function spawnParticles(x, y, color, count = 10, spd = 5) {
        for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const s = (0.35 + Math.random() * 0.85) * spd;
            particles.push({ x, y, vx: Math.cos(ang) * s, vy: Math.sin(ang) * s - 1.6, r: 3 + Math.random() * 4, color, life: 22 + Math.floor(Math.random() * 14), maxLife: 36 });
        }
    }

    function spawnFloat(x, y, text, color = '#fde047') {
        floatTexts.push({ x, y, text, color, life: 56 });
    }

    function showToast(msg) {
        const el = document.getElementById('hud-toast');
        if (!el) return;
        el.textContent = msg;
        el.classList.remove('hidden');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
    }

    function setScreen(s) {
        screen = s;
        document.getElementById('screen-intro').classList.toggle('hidden', s !== 'intro');
        document.getElementById('screen-title').classList.toggle('hidden', s !== 'title');
        document.getElementById('hud-gameplay').classList.toggle('hidden', s !== 'play' && s !== 'pause' && s !== 'clear');
        document.getElementById('modal-pause').classList.toggle('hidden', s !== 'pause');
        document.getElementById('modal-clear').classList.toggle('hidden', s !== 'clear');
        if (s !== 'play') window.proInput.clearAll();
    }

    function drawHudAvatar() {
        if (!avatarCtx || !player) return;
        const key = player.lead === 'barnaby' ? 'barnaby_act' : 'pip_act';
        if (!ready(key)) return;
        const im = IMG[key];
        const fw = im.naturalWidth / 4;
        const fh = im.naturalHeight;
        avatarCtx.clearRect(0, 0, 44, 44);
        avatarCtx.drawImage(im, 0, 0, fw, fh * 0.72, 2, 2, 40, 40);
    }

    function nearUntriggeredMound() {
        if (!lvl || activeCave || !player) return null;
        for (const m of lvl.secretMounds) {
            if (!m.triggered && Math.abs(player.x - m.x) < 95 && Math.abs((player.y + 34) - m.y) < 55) return m;
        }
        return null;
    }

    function isSwimmingMode() {
        return !!((activeCave && activeCave.isUnderwater) || (!activeCave && lvl && lvl.isUnderwater));
    }

    function isMinecartMode() {
        return !!(!activeCave && lvl && lvl.isMinecart);
    }

    function refreshDynamicRollLabel() {
        if (!player) return;
        const swim = isSwimmingMode();
        const cart = isMinecartMode();
        let mode = cart ? 'minecart' : (swim ? 'swim' : 'roll');
        if (player.inCannon) mode = 'cannon';
        else if (player.carrying) mode = 'throw';
        else if (player.ridingBuck) mode = 'charge';
        else if (!swim && !cart && player.grounded && (window.proInput.joyY > 0.28 || (nearUntriggeredMound() && Math.abs(player.vx) < 1.6))) mode = 'slap';

        if (mode === lastRollMode) return;
        lastRollMode = mode;
        const lblRoll = document.getElementById('lbl-act-roll');
        const subRoll = document.getElementById('sub-act-roll');
        const lblJump = document.getElementById('lbl-act-jump');
        const subJump = document.getElementById('sub-act-jump');
        const lblToss = document.getElementById('lbl-act-toss');
        const subToss = document.getElementById('sub-act-toss');
        if (lblJump && subJump) {
            if (mode === 'cannon') { lblJump.textContent = 'FIRE!'; subJump.textContent = 'BLAST OUT'; }
            else if (mode === 'minecart') { lblJump.textContent = 'JUMP!'; subJump.textContent = 'LEAP GAP'; }
            else if (swim) { lblJump.textContent = 'SWIM'; subJump.textContent = 'PADDLE UP'; }
            else { lblJump.textContent = 'JUMP'; subJump.textContent = 'HOLD HIGH'; }
        }
        if (lblRoll && subRoll) {
            if (mode === 'cannon') { lblRoll.textContent = 'FIRE!'; subRoll.textContent = 'BLAST OUT'; }
            else if (mode === 'minecart') { lblRoll.textContent = 'BOOST'; subRoll.textContent = 'RAIL SPEED'; }
            else if (mode === 'swim') { lblRoll.textContent = 'DASH'; subRoll.textContent = 'TAIL BURST'; }
            else if (mode === 'throw') { lblRoll.textContent = 'THROW!'; subRoll.textContent = 'AIM & LAUNCH'; }
            else if (mode === 'charge') { lblRoll.textContent = 'CHARGE'; subRoll.textContent = 'MOOSE DASH'; }
            else if (mode === 'slap') { lblRoll.textContent = 'SLAP!'; subRoll.textContent = 'GROUND POUND'; }
            else { lblRoll.textContent = 'ROLL'; subRoll.textContent = 'HOLD ↓ SLAP'; }
        }
        if (lblToss && subToss) {
            if (player.carrying) {
                lblToss.textContent = 'THROW!';
                subToss.textContent = player.carrying.type === 'partner' ? 'LAUNCH!' : 'HURL!';
            } else if (player.ridingBuck) {
                lblToss.textContent = 'TOSS';
                subToss.textContent = 'ON BUCK';
            } else if (player.partnerAlive && !thrownPartner) {
                lblToss.textContent = 'TOSS';
                subToss.textContent = player.lead === 'barnaby' ? 'LIFT PIP' : 'LIFT BEAVER';
            } else {
                lblToss.textContent = 'GRAB';
                subToss.textContent = 'BARREL';
            }
        }
    }

    function updateHUD() {
        if (!player || !lvl) return;
        drawHudAvatar();
        const isPip = player.lead === 'pip';
        document.getElementById('hud-lead-name').textContent = player.ridingBuck ? 'BUCK!' : (isPip ? 'PIP' : 'BARNABY');
        const pb = document.getElementById('hud-partner-badge');
        if (player.ridingBuck) {
            pb.textContent = 'MOOSE CHARGE';
            pb.classList.remove('missing');
        } else if (player.partnerAlive) {
            pb.textContent = isPip ? '+ BARNABY' : '+ PIP';
            pb.classList.remove('missing');
        } else {
            pb.textContent = 'FIND TAG BARREL';
            pb.classList.add('missing');
        }

        let h = '';
        for (let i = 0; i < player.maxHearts; i++) h += i < player.hearts ? '❤️' : '🖤';
        document.getElementById('hud-hearts').textContent = h;
        document.getElementById('hud-acorns').textContent = `${String(player.acorns).padStart(2, '0')}/${window.TIMBERLAND_SYRUP_PER_STAGE}`;

        ['G', 'O', 'L', 'D'].forEach(ch => {
            document.getElementById('hud-L-' + ch).classList.toggle('got', !!player.letters[ch]);
        });
        lastRollMode = '';
        refreshDynamicRollLabel();
    }

    // ------------------------------------------------------------------------
    // START / RESPAWN / CAVE TRANSITIONS
    // ------------------------------------------------------------------------
    let mapToastTimer = null;
    function showMapToast(msg) {
        const el = document.getElementById('map-toast');
        if (!el) return;
        el.textContent = msg;
        el.classList.remove('hidden');
        if (mapToastTimer) clearTimeout(mapToastTimer);
        mapToastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
    }

    function refreshStagePickerUI() {
        const st = STAGE_CATALOG[selectedStageIdx];
        if (st && st.world) selectedWorld = st.world;
        const playBtn = document.getElementById('btn-play-stage');
        if (playBtn) playBtn.textContent = `▶ PLAY ${st.code}`;
        const totS = document.getElementById('title-total-syrup');
        if (totS) totS.textContent = `${getTotalRecoveredSyrup()} / ${window.TIMBERLAND_TOTAL_SYRUP.toLocaleString()}`;
        const totG = document.getElementById('title-total-gold');
        if (totG) totG.textContent = `${getTotalGoldCount()} / 80`;
        const totA = document.getElementById('title-total-artifacts');
        if (totA) totA.textContent = `${getUnlockedArtifactCount()} / ${window.TIMBERLAND_ARTIFACTS.length}`;

        const wStages = getWorldStages(selectedWorld);
        const pickerEl = document.getElementById('stage-picker');
        if (pickerEl) pickerEl.classList.toggle('stage-picker-5', wStages.length === 5);

        for (let slot = 0; slot < 6; slot++) {
            const card = document.getElementById('btn-pick-' + (slot + 1));
            const item = wStages[slot];
            if (!card) continue;
            if (!item) { card.classList.add('hidden'); continue; }
            card.classList.remove('hidden');
            card.classList.toggle('active', item.idx === selectedStageIdx);
            card.classList.toggle('stage-pick-boss', !!item.isBoss);
            const cEl = document.getElementById('sp-code-' + slot);
            if (cEl) cEl.textContent = item.code;
            const nEl = document.getElementById('sp-name-' + slot);
            if (nEl) nEl.textContent = item.name;
            const pct = getStageCompletionPct(item);
            const rEl = document.getElementById('sp-rank-' + slot);
            if (rEl) {
                rEl.classList.toggle('sp-100', pct >= 100);
                if (pct >= 101) rEl.textContent = '101% 🪵';
                else if (pct >= 100) rEl.textContent = '100% ★';
                else if (pct > 0) rEl.textContent = `${pct}%`;
                else rEl.textContent = item.isBoss ? 'BOSS' : 'NEW';
            }
            const sEl = document.getElementById('sp-syrup-' + slot);
            if (sEl) {
                if (item.isBoss) {
                    const bossDone = !!(saveData.ranks[item.code] || (item.artifactId && saveData.artifacts[item.artifactId]));
                    sEl.textContent = bossDone ? '🏆 CLEARED!' : `🏆 W${item.world} Boss`;
                } else {
                    const gm = getStageGoldMap(item.code);
                    const gHtml = ['G', 'O', 'L', 'D'].map(ch => `<span class="${gm[ch] ? 'sp-gold-lit' : 'sp-gold-dim'}">${ch}</span>`).join('');
                    const lCnt = getStageLogCount(item.code);
                    const logStr = saveData.logMastery[item.code] ? ' 🪵★' : (lCnt > 0 ? ` 🪵${lCnt}` : '');
                    sEl.innerHTML = `🍁${getStageSyrupCount(item.code)}/50 • ${gHtml}${logStr}`;
                }
            }
        }

        const w1Stages = getWorldStages(1);
        const w2Stages = getWorldStages(2);
        const w1Cleared = w1Stages.filter(s => !!saveData.ranks[s.code]).length;
        const w2Cleared = w2Stages.filter(s => !!saveData.ranks[s.code]).length;
        const pin1 = document.getElementById('pin-w1');
        const pin2 = document.getElementById('pin-w2');
        if (pin1) pin1.classList.toggle('active', selectedWorld === 1);
        if (pin2) pin2.classList.toggle('active', selectedWorld === 2);
        const w1Meta = document.getElementById('pin-w1-meta');
        if (w1Meta) w1Meta.textContent = saveData.ranks['1-B'] ? '★ WORLD 1 COMPLETE!' : `${w1Cleared}/${w1Stages.length} Cleared • Play Below ▼`;
        const w2Meta = document.getElementById('pin-w2-meta');
        if (w2Meta) w2Meta.textContent = saveData.ranks['2-B'] ? '★ WORLD 2 COMPLETE!' : `${w2Cleared}/${w2Stages.length} Cleared • Tap to Play ▼`;
    }

    function selectWorld(w) {
        selectedWorld = w;
        const wStages = getWorldStages(w);
        if (wStages.length > 0) selectTitleStage(wStages[0].idx);
    }

    function startIntroCutscene() {
        introFrame = 0;
        lvl = window.buildLevel1();
        player = null;
        activeCave = null;
        setScreen('intro');
        window.audio.duskBlend = 0;
    }

    function finishIntroCutscene() {
        saveData.introSeen = true;
        persistSave();
        selectTitleStage(selectedStageIdx);
        setScreen('title');
    }

    function selectTitleStage(idx) {
        selectedStageIdx = Math.max(0, Math.min(STAGE_CATALOG.length - 1, idx));
        lvl = STAGE_CATALOG[selectedStageIdx].build();
        applySavedCollectibles(lvl);
        camX = 20; camY = 0;
        refreshStagePickerUI();
    }

    function startStage(idx = selectedStageIdx) {
        selectedStageIdx = Math.max(0, Math.min(STAGE_CATALOG.length - 1, idx));
        lvl = STAGE_CATALOG[selectedStageIdx].build();
        applySavedCollectibles(lvl);
        stageFrames = 0;
        hitStop = 0;
        shake = 0;
        slapWave = 0;
        lightningAlpha = 0;
        nextLightning = 160;
        activeCave = null;
        caveCooldown = 30;
        transition = null;
        particles = [];
        floatTexts = [];
        pinecones = [];
        trail = [];
        buck = null;
        thrownPartner = null;

        player = {
            x: lvl.spawnX, y: lvl.spawnY,
            vx: 0, vy: 0,
            w: 48, h: 68,
            facing: 1,
            grounded: true,
            slope: 0,
            coyote: 0, rollCoyote: 0, jumpBuffer: 0,
            jumpsLeft: 2, jumpHold: 0,
            lead: 'barnaby',
            partnerAlive: true,
            ridingBuck: false,
            buckCharge: 0,
            vine: null, vineDist: 0, vineCooldown: 0,
            inCannon: null, cannonFlight: 0, stompGrace: 0, stompCombo: 0,
            onPlatform: null, cartBoost: 0, ridingKeg: null,
            carrying: null,
            hearts: hasAnyLogMastery() ? 4 : 3, maxHearts: hasAnyLogMastery() ? 4 : 3,
            rollTimer: 0, rollChain: 0,
            slapTimer: 0,
            invuln: 0,
            runCycle: 0,
            squashX: 1, squashY: 1,
            acorns: getStageCollectedCount(lvl.code),
            letters: getStageGoldMap(lvl.code)
        };

        camX = 0;
        camY = (!lvl.isBoss && !lvl.isUnderwater) ? 95 : 0;
        camLook = 155;
        curViewH = (lvl.isBoss) ? 720 : ((lvl.isMinecart || lvl.isUnderwater) ? 610 : 550);
        applyCameraViewport(curViewH);
        setScreen('play');
        updateHUD();
        window.audio.duskBlend = (lvl.theme === 'storm_sunrise' || lvl.theme === 'cavern' || lvl.theme === 'lantern_mine') ? 0.8 : 0;
        window.audio.startMusic();
        if (lvl.code === '1-1') showToast('1-1 Canopy Hijinxs — Walk LEFT into the Garage Vault or dash RIGHT!');
        else if (lvl.code === '1-2') showToast('1-2 Ropey Rampage — Swing across the stormy vines toward sunrise!');
        else if (lvl.code === '1-3') showToast('1-3 Critter Cavern — Bounce off tires & watch for hidden cavern walls!');
        else if (lvl.code === '1-4') showToast('1-4 Rapids Rush — Tap SWIM to paddle & DASH for Beaver Tail-Burst!');
        else if (lvl.code === '1-5') showToast('1-5 Barrel Blast Dam — Chain Blast Barrels across the roaring waterfalls!');
        else if (lvl.code === '1-B') showToast('1-B BOSS: CHIEF IRONJAW — Stomp his crown or hurl Oak Barrels (5 hits)!');
        else if (lvl.code === '2-1') showToast('2-1 Sawmill Scramble — Ride moving Log Carriages & leap spinning sawblades!');
        else if (lvl.code === '2-2') showToast('2-2 Minecart Madness — Tap JUMP at signs! Ride the upper rail for the Golden Pickaxe!');
        else if (lvl.code === '2-3') showToast('2-3 Log Flume Falls — Ride water chutes & check behind waterfalls for secrets!');
        else if (lvl.code === '2-4') showToast('2-4 Lantern Light Mine — Pass hanging brass lanterns to light up the cavern!');
        else showToast('2-B BOSS: BARON BUZZSAW — Dodge his swoops, then stomp his brass cap or hurl Barrels!');
    }

    function closestPointOnVine(px, py, v) {
        const ax = v.anchorX, ay = v.anchorY;
        const bx = ax + Math.sin(v.angle) * v.length;
        const by = ay + Math.cos(v.angle) * v.length;
        const abx = bx - ax, aby = by - ay;
        const lenSq = abx * abx + aby * aby;
        let t = ((px - ax) * abx + (py - ay) * aby) / Math.max(1, lenSq);
        t = Math.max(0.24, Math.min(1.0, t));
        const cx = ax + abx * t, cy = ay + aby * t;
        return { dist: Math.hypot(px - cx, py - cy), t, cx, cy };
    }

    function beginCaveTransition(onMidpoint) {
        if (transition) return;
        transition = { alpha: 0, dir: 1, onMidpoint };
    }

    function enterCaveRoom(caveId) {
        const room = lvl.caveRooms[caveId];
        if (!room || transition) return;
        window.audio.sfxSwap();
        beginCaveTransition(() => {
            activeCave = room;
            caveCooldown = 48;
            player.x = room.entryX;
            player.y = room.floorY - player.h * 0.5;
            player.vx = 0; player.vy = 0;
            player.carrying = null;
            thrownPartner = null;
            player.inCannon = null;
            player.facing = room.entryX > room.width * 0.5 ? -1 : 1;
            trail = [];
            camX = Math.max(0, Math.min(room.width - viewW, player.x - viewW * 0.5));
            camY = 0;
            if (!room.discovered) {
                room.discovered = true;
                lvl.secretsFound++;
                window.audio.sfxGoldLetter();
            }
            showToast(`${room.title} — ${room.subtitle}`);
            updateHUD();
        });
    }

    function exitCaveRoom() {
        if (!activeCave || transition) return;
        const room = activeCave;
        window.audio.sfxSwap();
        beginCaveTransition(() => {
            activeCave = null;
            caveCooldown = 55;
            player.x = room.returnX;
            player.y = room.returnY;
            player.vx = 0; player.vy = 0;
            player.inCannon = null;
            player.facing = 1;
            trail = [];
            camX = Math.max(0, Math.min(lvl.length - viewW, player.x - viewW * 0.4));
            camY = 0;
            showToast(`Back in ${lvl.name}!`);
            updateHUD();
        });
    }

    function respawnCheckpoint() {
        activeCave = null;
        transition = null;
        const cp = lvl.checkpoint;
        player.x = cp ? cp.x : lvl.spawnX;
        player.y = cp ? cp.y - 50 : lvl.spawnY;
        player.vx = 0; player.vy = 0;
        player.rollTimer = 0; player.buckCharge = 0;
        player.ridingBuck = false;
        player.carrying = null;
        thrownPartner = null;
        player.vine = null;
        player.inCannon = null;
        player.cannonFlight = 0;
        player.stompGrace = 0;
        player.stompCombo = 0;
        player.ridingKeg = null;
        player.invuln = 90;
        player.hearts = Math.max(1, player.hearts - 1);
        trail = [];
        window.audio.sfxHurt();
        window.proInput.vibrate(34);
        updateHUD();
        showToast(cp ? '★ Back at Star Checkpoint!' : `Back to ${lvl.code} Start!`);
    }

    // ------------------------------------------------------------------------
    // PLAYER INPUT ACTIONS (TRUE DKC ROLL-JUMP, RELIABLE GROUND-SLAP, BUCK!)
    // ------------------------------------------------------------------------
    const CANNON_GRAV = 0.42;
    function getCannonVelocity(c) {
        if (c.targetX !== undefined && c.targetY !== undefined) {
            const T = c.flight || 26;
            const vx = (c.targetX - c.x) / T;
            const vy = (c.targetY - c.y - 0.5 * CANNON_GRAV * T * T) / T;
            return { vx, vy, angle: Math.atan2(vy, vx) };
        }
        return { vx: Math.cos(c.angle) * c.power, vy: Math.sin(c.angle) * c.power, angle: c.angle };
    }

    function fireCaveCannon(c) {
        const vel = getCannonVelocity(c);
        player.inCannon = null;
        player.x = c.x; player.y = c.y;
        player.vx = vel.vx;
        player.vy = vel.vy;
        player.facing = vel.vx >= 0 ? 1 : -1;
        player.cannonFlight = c.flight || 26;
        player.grounded = false;
        player.jumpsLeft = 1;
        c.cooldown = 28;
        shake = 8;
        window.audio.sfxCrateSmash();
        window.proInput.vibrate(24);
        spawnParticles(c.x, c.y, '#fef08a', 18, 6.5);
    }

    function performGroundSlap() {
        player.slapTimer = 24;
        player.rollTimer = 0;
        player.vx *= 0.15;
        slapWave = 1.0;
        shake = 9;
        player.squashX = 1.30; player.squashY = 0.72;
        window.audio.sfxGroundSlap();
        window.proInput.vibrate(28);
        spawnParticles(player.x, player.y + 34, '#fde047', 18, 6);
        spawnParticles(player.x, player.y + 34, '#a16207', 10, 4.5);
        spawnFloat(player.x, player.y - 54, 'GROUND SLAP!', '#fef08a');
        triggerGroundSlapImpact(player.x, player.y + 34);
    }

    window.proInput.onJumpPress = () => {
        if (screen !== 'play' || !player || lvl.exitSpun || transition) return;
        if (player.inCannon) { fireCaveCannon(player.inCannon); return; }

        // Underwater Beaver Paddle-Tail Swim Stroke (Level 1-4 Rapids Rush!)
        if (isSwimmingMode()) {
            const jx = window.proInput.joyX;
            const jy = window.proInput.joyY;
            player.vy = (jy > 0.45) ? 4.4 : -6.6;
            player.vx += (Math.abs(jx) > 0.15 ? jx * 2.4 : player.facing * 1.1);
            player.vx = Math.max(-7.6, Math.min(7.6, player.vx));
            player.squashX = 1.18; player.squashY = 0.84;
            window.audio.sfxJump(false);
            window.proInput.vibrate(10);
            spawnParticles(player.x - player.facing * 20, player.y + 12, '#e0f2fe', 7, 3.2);
            return;
        }

        // Smooth Generous Vine Swing Release (LEGO / Rayman feel!)
        if (player.vine) {
            const v = player.vine;
            const d = player.vineDist || v.length;
            const tangX = Math.cos(v.angle) * v.vel * d * 1.18;
            const joyDir = Math.abs(window.proInput.joyX) > 0.18 ? Math.sign(window.proInput.joyX) : player.facing;
            const minFwd = joyDir * 7.2;
            const launchVx = (joyDir > 0) ? Math.max(minFwd, tangX + 5.2) : Math.min(minFwd, tangX - 5.2);
            player.vine = null;
            player.vineCooldown = 20;
            player.vx = Math.max(-11.0, Math.min(11.0, launchVx));
            player.vy = -14.0 - Math.abs(Math.sin(v.angle)) * 1.8;
            player.jumpsLeft = 1;
            player.squashX = 0.78; player.squashY = 1.28;
            v.twang = (v.twang || 0) + (joyDir * 16);
            window.audio.sfxJump(true);
            window.proInput.vibrate(14);
            spawnParticles(player.x, player.y, '#86efac', 12, 4.8);
            return;
        }

        // Launch cleanly off a Rolling Steel Keg while Keg-Surfing!
        if (player.ridingKeg) {
            const k = player.ridingKeg;
            player.ridingKeg = null;
            player.grounded = false;
            player.jumpsLeft = 1;
            player.jumpHold = 15;
            player.vx = k.vx * 0.92;
            player.vy = -14.0;
            player.squashX = 0.76; player.squashY = 1.28;
            window.audio.sfxJump(true);
            window.proInput.vibrate(14);
            spawnParticles(player.x, player.y + 30, '#fef08a', 12, 4.8);
            return;
        }

        if (!player.grounded && player.coyote === 0 && player.rollCoyote === 0 && player.jumpsLeft > 0) {
            player.jumpsLeft--;
            player.vy = player.ridingBuck ? -12.6 : (player.lead === 'pip' ? -12.2 : -11.4);
            player.jumpHold = 10;
            player.squashX = 0.80; player.squashY = 1.24;
            window.audio.sfxJump(true);
            spawnParticles(player.x, player.y + 28, '#bbf7d0', 8, 3.8);
            return;
        }
        player.jumpBuffer = 12;
    };

    window.proInput.onJumpRelease = () => {
        if (screen !== 'play' || !player) return;
        player.jumpHold = 0;
        if (player.vy < -5.4 && !player.inCannon) player.vy *= 0.62;
    };

    function getAimedThrowVector(isPartner) {
        const inp = window.proInput;
        const power = isPartner ? 14.8 : 12.6;
        const mag = Math.hypot(inp.joyX, inp.joyY);
        let ax, ay;
        if (mag > 0.22) {
            ax = inp.joyX / mag;
            ay = inp.joyY / mag;
            if (ay > 0.28) {
                ay = 0.28;
                const n1 = Math.hypot(ax, ay);
                ax /= n1; ay /= n1;
            }
            if (ay > -0.26) ay -= 0.24;
            const n2 = Math.hypot(ax, ay);
            ax /= n2; ay /= n2;
        } else {
            ax = player.facing * 0.90;
            ay = isPartner ? -0.48 : -0.28;
            const n = Math.hypot(ax, ay);
            ax /= n; ay /= n;
        }
        return { vx: ax * power, vy: ay * power, gravity: isPartner ? 0.30 : 0.48 };
    }

    function executeCarryThrow() {
        const carry = player.carrying;
        if (!carry) return;
        player.carrying = null;
        const isPartner = (carry.type === 'partner');
        const vec = getAimedThrowVector(isPartner);

        if (isPartner) {
            thrownPartner = {
                hero: carry.hero,
                x: player.x + (vec.vx >= 0 ? 22 : -22),
                y: player.y - 54,
                vx: vec.vx,
                vy: vec.vy,
                rot: 0,
                life: 78,
                returning: false
            };
            player.squashX = 1.18; player.squashY = 0.86;
            window.audio.sfxSwap();
            window.proInput.vibrate(20);
            spawnParticles(player.x, player.y - 50, '#38bdf8', 12, 5);
            spawnFloat(player.x, player.y - 82, carry.hero === 'pip' ? 'PIP TOSS!' : 'BARNABY TOSS!', '#7dd3fc');
        } else {
            const b = carry.barrel;
            b.picked = false;
            b.rolling = true;
            b.x = player.x + (vec.vx >= 0 ? 34 : -34);
            b.y = player.y - 44;
            b.vx = vec.vx + player.vx * 0.22;
            b.vy = vec.vy;
            b.combo = 0;
            b.life = b.kind === 'steel' ? 420 : 210;
            player.squashX = 1.18; player.squashY = 0.86;
            window.audio.sfxRoll();
            window.proInput.vibrate(18);
            spawnParticles(b.x, b.y, '#fde047', 10, 4.5);
        }
        updateHUD();
    }

    function tryGrabNearbyBarrel() {
        if (activeCave) return false;
        for (const b of lvl.barrels) {
            if (b.alive && !b.picked && !b.rolling && Math.hypot(player.x - b.x, player.y - b.y) < 78) {
                b.picked = true;
                player.carrying = { type: 'barrel', barrel: b };
                player.rollTimer = 0;
                player.squashX = 1.16; player.squashY = 0.86;
                window.audio.sfxSwap();
                window.proInput.vibrate(14);
                showToast(b.kind === 'steel' ? 'Steel Keg hoisted! Aim & tap THROW!' : 'Barrel hoisted! Aim & tap THROW!');
                updateHUD();
                return true;
            }
        }
        return false;
    }

    window.proInput.onTossPress = () => {
        if (screen !== 'play' || !player || lvl.exitSpun || transition || player.inCannon || player.ridingBuck) return;
        // 1. If already carrying Partner or Barrel -> Launch along aimed arc!
        if (player.carrying) { executeCarryThrow(); return; }
        // 2. If standing right next to a Barrel -> Hoist Barrel!
        if (tryGrabNearbyBarrel()) return;
        // 3. Otherwise -> Hoist Partner overhead for DKC Tag-Team Throw!
        if (player.partnerAlive && !thrownPartner) {
            const partnerHero = player.lead === 'barnaby' ? 'pip' : 'barnaby';
            player.carrying = { type: 'partner', hero: partnerHero };
            player.rollTimer = 0;
            player.squashX = 1.18; player.squashY = 0.84;
            window.audio.sfxSwap();
            window.proInput.vibrate(14);
            showToast(`Aim with stick → Tap THROW to launch ${partnerHero === 'pip' ? 'Pip' : 'Barnaby'}!`);
            updateHUD();
        } else {
            showToast('Find a Paw TAG Barrel to reunite!');
        }
    };

    window.proInput.onRollPress = () => {
        if (screen !== 'play' || !player || lvl.exitSpun || transition) return;
        if (player.inCannon) { fireCaveCannon(player.inCannon); return; }

        // Underwater Beaver Paddle-Tail Swim Stroke (Level 1-4 Rapids Rush!)
        if (isSwimmingMode()) {
            const jx = window.proInput.joyX;
            const jy = window.proInput.joyY;
            player.vy = (jy > 0.45) ? 4.4 : -6.6;
            player.vx += (Math.abs(jx) > 0.15 ? jx * 2.4 : player.facing * 1.1);
            player.vx = Math.max(-7.6, Math.min(7.6, player.vx));
            player.squashX = 1.18; player.squashY = 0.84;
            window.audio.sfxJump(false);
            window.proInput.vibrate(10);
            spawnParticles(player.x - player.facing * 20, player.y + 12, '#e0f2fe', 7, 3.2);
            return;
        }

        // 0b. Minecart Rail Speed Boost (Level 2-2 Minecart Madness!)
        if (isMinecartMode()) {
            player.cartBoost = 24;
            player.squashX = 1.18; player.squashY = 0.86;
            window.audio.sfxRoll();
            window.proInput.vibrate(14);
            spawnParticles(player.x - 28, player.y + 30, '#fef08a', 12, 5.2);
            return;
        }

        // 1. Throw carried barrel or partner!
        if (player.carrying) { executeCarryThrow(); return; }

        // 1b. Underwater Beaver Hydro Tail-Dash (Level 1-4 Rapids Rush!)
        if (isSwimmingMode()) {
            if (player.rollTimer > 0) return;
            player.rollTimer = 20;
            player.rollChain = 0;
            const jx = window.proInput.joyX, jy = window.proInput.joyY;
            const mag = Math.hypot(jx, jy);
            if (mag > 0.25) {
                player.vx = (jx / mag) * 9.8;
                player.vy = (jy / mag) * 7.6;
                if (Math.abs(jx) > 0.15) player.facing = jx >= 0 ? 1 : -1;
            } else {
                player.vx = player.facing * 9.8;
                player.vy *= 0.4;
            }
            player.squashX = 1.28; player.squashY = 0.76;
            window.audio.sfxRoll();
            window.proInput.vibrate(16);
            spawnParticles(player.x - player.facing * 24, player.y, '#bae6fd', 14, 5.2);
            return;
        }

        // 2. Riding Buck -> Powerful Antler Charge Dash!
        if (player.ridingBuck) {
            if (player.buckCharge > 0) return;
            player.buckCharge = 28;
            player.vx = player.facing * 12.6;
            player.squashX = 1.26; player.squashY = 0.78;
            shake = 5;
            window.audio.sfxRoll();
            window.proInput.vibrate(20);
            spawnParticles(player.x - player.facing * 24, player.y + 30, '#fde047', 12, 5);
            return;
        }

        // 3. PRIORITY GROUND-SLAP! Works whenever holding Down gently (>0.28) OR standing over a glowing mound!
        if (player.grounded && (window.proInput.joyY > 0.28 || (nearUntriggeredMound() && Math.abs(player.vx) < 1.6))) {
            performGroundSlap();
            return;
        }

        // 4. Pick up nearby Barrel (in Overworld)
        if (tryGrabNearbyBarrel()) return;

        // 5. Classic DKC Weighty Forward Roll / Cartwheel (Chains through enemies!)
        if (player.rollTimer > 0) return;
        player.rollTimer = 26;
        player.rollChain = 0;
        const speed = player.lead === 'barnaby' ? 11.0 : 10.6;
        player.vx = player.facing * Math.max(speed, Math.abs(player.vx) + 3.6);
        player.squashX = 1.26; player.squashY = 0.76;
        window.audio.sfxRoll();
        spawnParticles(player.x - player.facing * 16, player.y + 28, '#fef08a', 10, 4.2);
    };

    window.proInput.onTagPress = () => {
        if (screen !== 'play' || !player || lvl.exitSpun || transition) return;
        if (player.ridingBuck) {
            player.ridingBuck = false;
            player.vy = -10.5;
            player.jumpsLeft = 1;
            if (!activeCave) {
                buck = { x: player.x, y: player.y + 10, vx: 0, vy: 0, facing: player.facing, animT: 0, mountCD: 36 };
            }
            window.audio.sfxSwap();
            showToast('Hopped off Buck — jump back on anytime!');
            updateHUD();
            return;
        }
        if (!player.partnerAlive || thrownPartner) { showToast('Find a Paw TAG Barrel to reunite!'); return; }
        if (player.carrying && player.carrying.type === 'partner') player.carrying = null;
        player.lead = player.lead === 'barnaby' ? 'pip' : 'barnaby';
        player.rollTimer = 0;
        player.squashX = 0.80; player.squashY = 1.24;
        if (player.grounded) player.vy = -4.8;
        window.audio.sfxSwap();
        window.proInput.vibrate(14);
        spawnParticles(player.x, player.y, '#38bdf8', 12, 5);
        spawnFloat(player.x, player.y - 50, player.lead === 'pip' ? 'PIP!' : 'BARNABY!', '#7dd3fc');
        updateHUD();
    };

    window.proInput.onPausePress = () => {
        if (screen === 'play') setScreen('pause');
        else if (screen === 'pause') setScreen('play');
    };

    function triggerGroundSlapImpact(x, y) {
        if (activeCave) return;
        for (const m of lvl.secretMounds) {
            if (!m.triggered && Math.abs(x - m.x) < 110 && Math.abs(y - m.y) < 65) {
                m.triggered = true;
                window.audio.sfxCrateSmash();
                spawnParticles(m.x, m.y - 10, '#fde047', 24, 7);
                if (m.reward === 'steel_keg') {
                    lvl.barrels.push({
                        kind: 'steel', x: m.x, y: m.y - 48,
                        picked: false, rolling: false, vx: 0, vy: -8.2, rot: 0,
                        alive: true, respawns: true, sx: m.x, sy: m.y - 28, rTimer: 0
                    });
                    spawnFloat(m.x, m.y - 72, 'STEEL KEG UNEARTHED!', '#fef08a');
                    showToast('Steel Keg popped up! Grab & hurl it down the hill!');
                } else if (m.reward === 'heart_boost') {
                    player.hearts = player.maxHearts;
                    player.partnerAlive = true;
                    window.audio.sfxGoldLetter();
                    spawnFloat(m.x, m.y - 72, 'FULL HEARTS!', '#f87171');
                    updateHUD();
                } else {
                    for (let i = -2; i <= 2; i++) {
                        lvl.acorns.push({ x: m.x + i * 36, y: m.y - 68 - Math.abs(i) * 14, got: false });
                    }
                    spawnFloat(m.x, m.y - 72, 'HIDDEN SYRUP!', '#fef08a');
                }
            }
        }
        for (const en of lvl.enemies) {
            if (en.alive && !en.spiky && en.kind !== 'raven' && Math.hypot(en.x - x, en.y - y) < 155) {
                en.alive = false;
                window.audio.sfxStomp();
                spawnParticles(en.x, en.y - 20, '#fb923c', 14, 5.5);
                spawnFloat(en.x, en.y - 45, 'SLAP KO!', '#fde047');
            }
        }
    }

    function sampleCliffTop(x) {
        if (!lvl || !lvl.cliffBluffs) return null;
        for (const bl of lvl.cliffBluffs) {
            if (x < bl.x || x > bl.x + bl.w) continue;
            if (bl.rampLeft && x < bl.x + bl.rampW) {
                const t = (x - bl.x) / bl.rampW;
                const mu = (1 - Math.cos(t * Math.PI)) * 0.5;
                const y = bl.floorY + (bl.topY - bl.floorY) * mu;
                const slope = ((bl.topY - bl.floorY) * Math.PI * 0.5 * Math.sin(t * Math.PI)) / bl.rampW;
                return { y, slope, bluff: bl };
            }
            return { y: bl.topY, slope: 0, bluff: bl };
        }
        return null;
    }

    function smashFalseWall(bl) {
        if (!bl || bl.smashed) return;
        bl.smashed = true;
        hitStop = 7; shake = 16;
        window.audio.sfxWallBreak();
        window.proInput.vibrate(45);
        const wx = bl.x + bl.w - 14;
        const wy = bl.floorY - 62;
        spawnParticles(wx, wy, '#5c4028', 26, 8.5);
        spawnParticles(wx, wy, '#a16207', 18, 7.2);
        spawnParticles(wx, wy, '#fef08a', 14, 6.2);
        spawnFloat(wx, wy - 76, 'SECRET CAVE UNCOVERED!', '#fef08a');
        showToast('False wall smashed! Walk inside the hidden cave!');
    }

    function hurtPlayer() {
        if (player.invuln > 0) return;
        player.invuln = 85;
        player.carrying = null;
        shake = 10; hitStop = 5;
        window.audio.sfxHurt();
        window.proInput.vibrate(38);
        spawnParticles(player.x, player.y, '#ef4444', 16, 5.8);

        if (player.ridingBuck) {
            player.ridingBuck = false;
            player.vy = -9.5;
            buck = { x: player.x + 70, y: player.y, vx: 4.5, vy: -5, facing: 1, animT: 0, mountCD: 45 };
            showToast('Buck got spooked! Catch up & hop back on!');
            updateHUD();
            return;
        }
        if (player.partnerAlive) {
            player.partnerAlive = false;
            player.lead = player.lead === 'barnaby' ? 'pip' : 'barnaby';
            player.vy = -8.5; player.vx = -player.facing * 4.5;
            showToast('Partner knocked out! Smash a Paw TAG Barrel!');
        } else {
            player.hearts--;
            player.vy = -8.5; player.vx = -player.facing * 4.5;
            if (player.hearts <= 0) {
                player.hearts = player.maxHearts;
                player.partnerAlive = true;
                respawnCheckpoint();
                return;
            }
        }
        updateHUD();
    }

    function collectArtifact(artObj) {
        if (!artObj || artObj.got) return;
        artObj.got = true;
        const meta = window.TIMBERLAND_ARTIFACTS.find(a => a.id === artObj.id);
        saveData.artifacts[artObj.id] = true;
        persistSave();
        window.audio.sfxVictory();
        window.proInput.vibrate(38);
        spawnParticles(artObj.x, artObj.y, '#fef08a', 26, 7);
        spawnParticles(artObj.x, artObj.y, '#38bdf8', 18, 6);
        const label = meta ? meta.name.toUpperCase() : artObj.id.toUpperCase();
        spawnFloat(artObj.x, artObj.y - 48, `🏆 ${label}!`, '#fef08a');
        showToast(`🏆 ARTIFACT FOUND: ${meta ? meta.name : artObj.id}! Now on display in Barnaby's Vault!`);
    }

    function finishStage() {
        window.audio.stopMusic();
        window.audio.sfxVictory();
        window.proInput.vibrate(45);
        const stageMeta = STAGE_CATALOG.find(s => s.code === lvl.code);
        const gMap = getStageGoldMap(lvl.code);
        const gCount = getStageGoldCount(lvl.code);
        const stageSyrup = Math.max(player.acorns, getStageCollectedCount(lvl.code));
        const rank = (lvl.isBoss || (gCount === 4 && stageSyrup >= 40)) ? 'S' : (gCount >= 2 || stageSyrup >= 24 ? 'A' : 'B');
        const ord = { S: 3, A: 2, B: 1 };
        if (!saveData.ranks[lvl.code] || ord[rank] > ord[saveData.ranks[lvl.code]]) saveData.ranks[lvl.code] = rank;
        if ((saveData.bestSyrup[lvl.code] || 0) < stageSyrup) saveData.bestSyrup[lvl.code] = stageSyrup;
        persistSave();

        const pct = getStageCompletionPct(stageMeta);
        const sec = Math.floor(stageFrames / 60);
        const wNum = stageMeta ? stageMeta.world : 1;
        document.getElementById('clear-kicker').textContent = lvl.isBoss ? `🏆 WORLD ${wNum} COMPLETE!` : (pct >= 100 ? `★ ${pct}% STAGE MASTERED!` : `LEVEL ${lvl.code} COMPLETE!`);
        document.getElementById('clear-title').textContent = `${lvl.code} ${lvl.name.toUpperCase()}`;
        document.getElementById('clear-rank').textContent = lvl.isBoss ? 'S' : rank;
        const pctEl = document.getElementById('clear-pct');
        if (pctEl) pctEl.textContent = pct >= 101 ? '101% 🪵 MASTER!' : (pct >= 100 ? '100% ★ COMPLETE!' : `${pct}%`);
        document.getElementById('clear-acorns').textContent = lvl.isBoss ? 'BOSS DEFEATED!' : `${stageSyrup} / ${window.TIMBERLAND_SYRUP_PER_STAGE}${stageSyrup >= 50 ? ' ✅' : ''}`;
        document.getElementById('clear-gold').textContent = lvl.isBoss ? (wNum === 1 ? '🏒 HOCKEY CUP!' : '⚙️ BUZZSAW SMASHED!') : (['G', 'O', 'L', 'D'].map(k => gMap[k] ? k : '_').join('-') + (gCount === 4 ? ' ✅' : ` (${gCount}/4)`));
        const artDone = stageMeta && stageMeta.artifactId ? (saveData.artifacts[stageMeta.artifactId] ? 'Artifact ✅' : 'Artifact Missing') : `Caves ${lvl.secretsFound}/${lvl.totalSecrets}`;
        document.getElementById('clear-secrets').textContent = lvl.isBoss ? (wNum === 1 ? 'WORLD 2 OPEN! ⛏️' : 'WORLD 3 NEXT 🚧') : artDone;
        document.getElementById('clear-time').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
        const nextBtn = document.getElementById('btn-next-stage');
        if (nextBtn) nextBtn.classList.toggle('hidden', selectedStageIdx >= STAGE_CATALOG.length - 1);
        setScreen('clear');
    }

    // ------------------------------------------------------------------------
    // INTERIOR CAVE ROOM UPDATE (Playable Acorn Hoard + Bonus Caves #1 & #2!)
    // ------------------------------------------------------------------------
    function updateCaveRoom() {
        const room = activeCave;
        const inp = window.proInput;

        for (const c of room.cannons) {
            if (c.cooldown > 0) c.cooldown--;
            c.angle = c.baseAngle + Math.sin(frame * c.speed) * c.sweep;
        }

        // Inside Blast Barrel inside Bonus Cave #1
        if (player.inCannon) {
            player.x = player.inCannon.x;
            player.y = player.inCannon.y;
            player.vx = 0; player.vy = 0;
            return;
        }

        // Smooth Cave Movement (supports both Land Caves AND Underwater Sunken Dam Alcoves!)
        if (room.isUnderwater) {
            if (player.rollTimer > 0) {
                player.rollTimer--;
                player.vx *= 0.94; player.vy *= 0.94;
            } else {
                const topX = player.lead === 'pip' ? 5.6 : 5.2;
                if (Math.abs(inp.joyX) > 0.08) {
                    player.vx += (inp.joyX * topX - player.vx) * 0.14;
                    player.facing = inp.joyX >= 0 ? 1 : -1;
                } else {
                    player.vx *= 0.90;
                }
                if (Math.abs(inp.joyY) > 0.14) {
                    player.vy += (inp.joyY * 4.8 - player.vy) * 0.11;
                } else {
                    player.vy = Math.min(player.vy + 0.12, 2.2);
                }
            }
            player.x += player.vx;
            player.y += player.vy;
            if (player.y < 105) { player.y = 105; player.vy = Math.max(0, player.vy); }
            player.runCycle += Math.hypot(player.vx, player.vy) * 0.04;
        } else {
            if (player.slapTimer > 0) {
                player.vx *= 0.72;
            } else if (player.rollTimer > 0) {
                player.rollTimer--;
            } else {
                const topSpd = player.ridingBuck ? 7.4 : (player.lead === 'pip' ? 6.5 : 6.0);
                if (Math.abs(inp.joyX) > 0.08) {
                    player.vx += (inp.joyX * topSpd - player.vx) * (player.grounded ? 0.17 : 0.12);
                    player.facing = inp.joyX >= 0 ? 1 : -1;
                } else {
                    player.vx *= player.grounded ? 0.76 : 0.92;
                    if (Math.abs(player.vx) < 0.12) player.vx = 0;
                }
            }
            if (player.grounded && Math.abs(player.vx) > 0.35) player.runCycle += Math.abs(player.vx) * 0.055;

            if (player.grounded) { player.coyote = 12; player.jumpsLeft = 2; }
            else if (player.coyote > 0) player.coyote--;

            if (player.jumpBuffer > 0) {
                player.jumpBuffer--;
                if (player.coyote > 0) {
                    player.coyote = 0; player.jumpBuffer = 0; player.grounded = false;
                    player.jumpsLeft = 1; player.jumpHold = 15;
                    player.vy = player.ridingBuck ? -14.0 : -13.0;
                    player.squashX = 0.78; player.squashY = 1.26;
                    window.audio.sfxJump(false);
                }
            }

            const isGliding = !player.ridingBuck && player.lead === 'pip' && !player.grounded && inp.jump && player.vy > 0;
            if (isGliding) player.vy = Math.min(player.vy + 0.16, 2.1);
            else if (inp.jump && player.vy < 0 && player.jumpHold > 0) { player.jumpHold--; player.vy += 0.34; }
            else player.vy = Math.min(player.vy + 0.56, 15.2);

            player.x += player.vx;
            player.y += player.vy;
        }

        // Cave stone walls & flat cavern floor
        if (player.x < 70) { player.x = 70; player.vx = Math.max(0, player.vx); }
        if (player.x > room.width - 70) { player.x = room.width - 70; player.vx = Math.min(0, player.vx); }
        if (player.y + player.h * 0.5 >= room.floorY) {
            player.y = room.floorY - player.h * 0.5;
            player.vy = 0; player.grounded = true; player.slope = 0;
        } else {
            player.grounded = false;
        }

        trail.push({ x: player.x, y: player.y, facing: player.facing, grounded: player.grounded, vy: player.vy, runCycle: player.runCycle });
        if (trail.length > 18) trail.shift();

        // Cave Tires
        for (const t of room.tires) {
            if (t.squash > 0.02) t.squash *= 0.82; else t.squash = 0;
            if (Math.abs(player.x - t.x) < 52 && Math.abs((player.y + 30) - (t.y - 34)) < 42 && player.vy >= -1) {
                player.vy = inp.jump ? -(t.power + 2.2) : -t.power;
                player.grounded = false; player.jumpsLeft = 1; t.squash = 1.0;
                window.audio.sfxBounce(); window.proInput.vibrate(18);
                spawnParticles(t.x, t.y - 40, '#fef08a', 12, 4.8);
            }
        }

        // Cave Blast Cannons
        for (const c of room.cannons) {
            if (c.cooldown === 0 && Math.hypot(player.x - c.x, player.y - c.y) < 58) {
                player.inCannon = c;
                window.audio.sfxSwap();
                showToast('Tap JUMP or ROLL to fire!');
                break;
            }
        }

        // Cave Maple Syrup & Letters (permanently saved per jug so replays only show missed jugs!)
        for (const ac of room.acorns) {
            if (!ac.got && Math.hypot(player.x - ac.x, player.y - ac.y) < 48) {
                collectSyrupJug(ac);
            }
        }
        for (const lt of room.letters) {
            if (!lt.got && Math.hypot(player.x - lt.x, player.y - lt.y) < 54) collectGoldLetter(lt);
        }
        // Collectible Canadian Artifact inside Bonus Caves!
        if (room.artifact && !room.artifact.got && Math.hypot(player.x - room.artifact.x, player.y - room.artifact.y) < 58) {
            collectArtifact(room.artifact);
        }

        // Walk out through the Sunlit Exit Doorway back into Canopy Hijinxs!
        if (caveCooldown === 0 && Math.abs(player.x - room.exitX) < 52 && Math.abs((player.y + 34) - room.floorY) < 45) {
            exitCaveRoom();
            return;
        }

        const targetX = Math.max(0, Math.min(Math.max(0, room.width - viewW), player.x - viewW * 0.5));
        camX += (targetX - camX) * 0.14;
        camY = 0;
    }

    // ------------------------------------------------------------------------
    // EXACT 60Hz CONTINUOUS-SLOPE GAMEPLAY UPDATE
    // ------------------------------------------------------------------------
    function updateGameplay() {
        stageFrames++;
        if (hitStop > 0) { hitStop--; return; }
        if (shake > 0.2) shake *= 0.84; else shake = 0;
        if (slapWave > 0.02) slapWave *= 0.84; else slapWave = 0;
        if (caveCooldown > 0) caveCooldown--;

        // Smooth Cave Iris Fade Transition
        if (transition) {
            transition.alpha += transition.dir * 0.085;
            if (transition.dir === 1 && transition.alpha >= 1) {
                transition.alpha = 1;
                if (transition.onMidpoint) transition.onMidpoint();
                transition.dir = -1;
            } else if (transition.dir === -1 && transition.alpha <= 0) {
                transition = null;
            }
            return;
        }

        player.squashX += (1 - player.squashX) * 0.18;
        player.squashY += (1 - player.squashY) * 0.18;
        if (player.invuln > 0) player.invuln--;
        if (player.stompGrace > 0) player.stompGrace--;
        if (player.cannonFlight > 0) player.cannonFlight--;
        if (player.slapTimer > 0) player.slapTimer--;
        if (player.buckCharge > 0) player.buckCharge--;
        if (player.vineCooldown > 0) player.vineCooldown--;

        refreshDynamicRollLabel();

        if (activeCave) {
            updateCaveRoom();
            updateThrownPartner();
            updateParticles();
            return;
        }

        if (lvl.theme === 'storm_sunrise') {
            const sunriseBlend = Math.max(0, Math.min(1, (player.x - 7400) / 1400));
            window.audio.duskBlend = 1 - sunriseBlend;
            if (lightningAlpha > 0.02) lightningAlpha *= 0.86; else lightningAlpha = 0;
            if (sunriseBlend < 0.5) {
                nextLightning--;
                if (nextLightning <= 0) {
                    lightningAlpha = 0.72;
                    nextLightning = 200 + Math.floor(Math.random() * 190);
                    window.audio.noise(0.35, 0.10, 320);
                }
            }
        } else if (lvl.theme === 'cavern') {
            window.audio.duskBlend = 0.75;
        } else {
            window.audio.duskBlend = Math.max(0, Math.min(1, (player.x - 6800) / 1800));
        }

        if (lvl.vines) {
            const inpV = window.proInput;
            for (const v of lvl.vines) {
                v.twangVel += -0.22 * v.twang;
                v.twangVel *= 0.84;
                v.twang += v.twangVel;
                v.vel += -0.0044 * Math.sin(v.angle);
                if (player.vine === v) {
                    const energy = 0.5 * v.vel * v.vel + 0.0044 * (1 - Math.cos(v.angle));
                    if (energy < 0.0024) v.vel += (v.vel !== 0 ? Math.sign(v.vel) : (player.facing || 1)) * 0.0034;
                    if (Math.abs(inpV.joyX) > 0.14) {
                        v.vel += inpV.joyX * ((inpV.joyX * v.vel >= 0) ? 0.0042 : 0.0028);
                    }
                    v.vel = Math.max(-0.078, Math.min(0.078, v.vel));
                }
                v.angle += v.vel;
                v.angle = Math.max(-0.88, Math.min(0.88, v.angle));
                v.vel *= (player.vine === v ? 0.997 : 0.993);
            }
        }

        if (lvl.exitSpun) {
            lvl.exitSpinTimer++;
            player.vx *= 0.90;
            player.x += player.vx;
            const gInfo = lvl.sampleTerrain(player.x);
            if (gInfo) player.y = gInfo.y - player.h * 0.5;
            if (lvl.exitSpinTimer % 10 === 0) {
                spawnParticles(lvl.exitX + (Math.random() - 0.5) * 140, lvl.exitY - 120 - Math.random() * 80, '#fde047', 12, 6);
            }
            if (lvl.exitSpinTimer > 75) finishStage();
            updateParticles();
            return;
        }

        const inp = window.proInput;

        // 0. HANGING ON SWINGING JUNGLE VINE (Level 1-2 Ropey Rampage!)
        if (player.vine) {
            const v = player.vine;
            if (Math.abs(inp.joyY) > 0.65 && Math.abs(inp.joyX) < 0.30) {
                player.vineDist = Math.max(v.length * 0.45, Math.min(v.length - 12, player.vineDist + inp.joyY * 2.8));
            } else {
                player.vineDist += ((v.length - 16) - player.vineDist) * 0.08;
            }
            const tx = v.anchorX + Math.sin(v.angle) * player.vineDist;
            const ty = v.anchorY + Math.cos(v.angle) * player.vineDist;
            player.x += (tx - player.x) * 0.48;
            player.y += (ty - player.y) * 0.48;
            player.vx = 0; player.vy = 0;
            if (inp.joyX < -0.22) player.facing = -1;
            else if (inp.joyX > 0.22) player.facing = 1;
            else if (Math.abs(v.vel) > 0.015) player.facing = v.vel > 0 ? 1 : -1;

            trail.push({ x: player.x - Math.sin(v.angle) * 24, y: player.y - Math.cos(v.angle) * 24, facing: player.facing, grounded: false, vy: 0, runCycle: player.runCycle });
            if (trail.length > 18) trail.shift();

            for (const ac of lvl.acorns) {
                if (!ac.got && Math.hypot(player.x - ac.x, player.y - ac.y) < 56) {
                    collectSyrupJug(ac);
                }
            }
            for (const lt of lvl.letters) {
                if (!lt.got && Math.hypot(player.x - lt.x, player.y - lt.y) < 60) collectGoldLetter(lt);
            }
            updateEnemiesAndPinecones(inp);
            updateThrownPartner();
            updateParticles();
            updateCamera();
            return;
        }

        // 0b. OVERWORLD BLAST BARREL CANNONS (Level 1-5 Barrel Blast Dam!)
        if (lvl.cannons && lvl.cannons.length > 0) {
            for (const c of lvl.cannons) {
                if (c.cooldown > 0) c.cooldown--;
                if (c.moveY) c.y = c.baseY + Math.sin(frame * c.moveSpd) * c.moveY;
                if (c.targetX !== undefined && c.targetY !== undefined) {
                    c.angle = getCannonVelocity(c).angle;
                } else if (c.sweep) {
                    c.angle = c.baseAngle + Math.sin(frame * c.speed) * c.sweep;
                }
            }
            if (player.inCannon) {
                const c = player.inCannon;
                player.x = c.x; player.y = c.y;
                player.vx = 0; player.vy = 0; player.cannonFlight = 0;
                if (c.auto) {
                    player.autoFireTimer = (player.autoFireTimer || 0) - 1;
                    if (player.autoFireTimer <= 0) fireCaveCannon(c);
                }
                updateEnemiesAndPinecones(inp);
                updateParticles();
                updateCamera();
                return;
            }
            for (const c of lvl.cannons) {
                if (c.cooldown === 0 && Math.hypot(player.x - c.x, player.y - c.y) < 72) {
                    player.inCannon = c;
                    player.autoFireTimer = c.auto ? 9 : 0;
                    player.vx = 0; player.vy = 0; player.rollTimer = 0; player.cannonFlight = 0;
                    window.audio.sfxSwap();
                    spawnParticles(c.x, c.y, '#fef08a', 10, 4.2);
                    if (!c.auto) showToast('Aim the golden arrow & tap FIRE!');
                    updateCamera();
                    return;
                }
            }
        }

        // 0c. FULL UNDERWATER BEAVER SWIMMING ENGINE (Level 1-4 Rapids Rush!)
        if (lvl.isUnderwater) {
            if (player.rollTimer > 0) {
                player.rollTimer--;
                player.vx *= 0.95; player.vy *= 0.95;
                if (frame % 2 === 0) spawnParticles(player.x - player.facing * 20, player.y, '#bae6fd', 2, 2.4);
            } else {
                const topX = player.lead === 'pip' ? 5.8 : 5.4;
                if (Math.abs(inp.joyX) > 0.08) {
                    player.vx += (inp.joyX * topX - player.vx) * 0.13;
                    player.facing = inp.joyX >= 0 ? 1 : -1;
                } else {
                    player.vx *= 0.91;
                }
                if (Math.abs(inp.joyY) > 0.12) {
                    player.vy += (inp.joyY * 4.8 - player.vy) * 0.11;
                } else {
                    player.vy = Math.min(player.vy + 0.13, 2.4);
                }
            }
            // Gentle Beaver River Currents!
            if (lvl.currents) {
                for (const cur of lvl.currents) {
                    if (player.x > cur.x && player.x < cur.x + cur.w && player.y > cur.y && player.y < cur.y + cur.h) {
                        player.vx += cur.vx * 0.35;
                        player.vy += cur.vy * 0.35;
                    }
                }
            }
            player.vx = Math.max(-9.8, Math.min(9.8, player.vx));
            player.vy = Math.max(-8.2, Math.min(7.8, player.vy));
            player.x += player.vx;
            player.y += player.vy;
            player.grounded = false;
            player.runCycle += Math.hypot(player.vx, player.vy) * 0.045;
            if (frame % 18 === 0) spawnParticles(player.x + player.facing * 12, player.y - 16, 'rgba(224,242,254,0.8)', 1, 1.4);

            if (player.x < 48) { player.x = 48; player.vx = Math.max(0, player.vx); }
            if (player.x > lvl.length - 48) { player.x = lvl.length - 48; player.vx = Math.min(0, player.vx); }
            if (player.y < 92) { player.y = 92; player.vy = Math.max(0, player.vy); }
            const gFloor = lvl.sampleTerrain(player.x);
            if (gFloor && player.y + 34 > gFloor.y) { player.y = gFloor.y - 34; player.vy = Math.min(0, player.vy); }

            // Solid Sunken Cedar Dam Log & Mossy River Stone Collisions!
            if (lvl.riverBlocks) {
                const pw = 24, ph = 28;
                for (const rb of lvl.riverBlocks) {
                    if (player.x + pw > rb.x && player.x - pw < rb.x + rb.w && player.y + ph > rb.y && player.y - ph < rb.y + rb.h) {
                        const ovL = (player.x + pw) - rb.x;
                        const ovR = (rb.x + rb.w) - (player.x - pw);
                        const ovT = (player.y + ph) - rb.y;
                        const ovB = (rb.y + rb.h) - (player.y - ph);
                        const m = Math.min(ovL, ovR, ovT, ovB);
                        if (m === ovL) { player.x = rb.x - pw; player.vx = Math.min(0, player.vx); }
                        else if (m === ovR) { player.x = rb.x + rb.w + pw; player.vx = Math.max(0, player.vx); }
                        else if (m === ovT) { player.y = rb.y - ph; player.vy = Math.min(0, player.vy); }
                        else { player.y = rb.y + rb.h + ph; player.vy = Math.max(0, player.vy); }
                    }
                }
            }

            trail.push({ x: player.x, y: player.y, facing: player.facing, grounded: false, vy: player.vy, runCycle: player.runCycle });
            if (trail.length > 18) trail.shift();

            // Sunken Bonus Alcoves, Star Checkpoint, Syrup/Logs, Letters, River Enemies & Exit!
            if (lvl.bonusPortals && caveCooldown === 0) {
                for (const bp of lvl.bonusPortals) {
                    if (Math.hypot(player.x - bp.x, player.y - bp.y) < 54) { enterCaveRoom(bp.caveId); return; }
                }
            }
            for (const sb of lvl.specialBarrels) {
                if (sb.used) continue;
                if (Math.hypot(player.x - sb.x, player.y - sb.y) < 58) {
                    sb.used = true; spawnParticles(sb.x, sb.y, '#fef08a', 18, 6);
                    if (sb.kind === 'star') {
                        lvl.checkpoint = { x: sb.x, y: sb.y }; window.audio.sfxCheckpoint();
                        spawnFloat(sb.x, sb.y - 52, '★ CHECKPOINT!', '#fef08a');
                        showToast('★ Star Barrel Checkpoint Saved!');
                    } else {
                        player.partnerAlive = true; player.hearts = Math.min(player.maxHearts, player.hearts + 1);
                        window.audio.sfxGoldLetter(); spawnFloat(sb.x, sb.y - 52, 'TEAM REUNITED!', '#7dd3fc'); updateHUD();
                    }
                }
            }
            for (const ac of lvl.acorns) {
                if (!ac.got && Math.hypot(player.x - ac.x, player.y - ac.y) < 50) collectSyrupJug(ac);
            }
            for (const lt of lvl.letters) {
                if (!lt.got && Math.hypot(player.x - lt.x, player.y - lt.y) < 56) collectGoldLetter(lt);
            }
            updateEnemiesAndPinecones(inp);
            if (!lvl.exitSpun && Math.abs(player.x - lvl.exitX) < 75) {
                lvl.exitSpun = true; lvl.exitSpinTimer = 0; window.audio.sfxGoldLetter();
                spawnParticles(lvl.exitX, player.y, '#fef08a', 26, 7);
                spawnFloat(lvl.exitX, player.y - 60, 'LEVEL CLEAR!', '#fef08a');
            }
            updateThrownPartner();
            updateParticles();
            updateCamera();
            return;
        }

        // 0d. HIGH-SPEED MINECART COASTER ENGINE (Level 2-2 Minecart Madness!)
        if (lvl.isMinecart) {
            if (player.cartBoost > 0) player.cartBoost--;
            let targetSpd = 7.4;
            if (player.cartBoost > 0) targetSpd = 9.6;
            else if (inp.joyX > 0.22) targetSpd = 7.4 + inp.joyX * 1.8;
            else if (inp.joyX < -0.22) targetSpd = Math.max(5.2, 7.4 + inp.joyX * 2.2);
            player.vx += (targetSpd - player.vx) * 0.14;
            player.facing = 1;
            player.runCycle += player.vx * 0.08;

            if (player.grounded) {
                player.coyote = 12; player.jumpsLeft = 2;
                if (frame % 4 === 0) spawnParticles(player.x - 24, player.y + 32, '#fde047', 2, 2.8);
            } else if (player.coyote > 0) {
                player.coyote--;
            }

            if (player.jumpBuffer > 0) {
                player.jumpBuffer--;
                if (player.coyote > 0) {
                    player.coyote = 0; player.jumpBuffer = 0;
                    player.grounded = false; player.jumpsLeft = 1; player.jumpHold = 15;
                    player.vy = -13.6;
                    player.squashX = 0.82; player.squashY = 1.22;
                    window.audio.sfxJump(false);
                    window.proInput.vibrate(14);
                    spawnParticles(player.x - 16, player.y + 32, '#fef08a', 10, 4.2);
                }
            }

            if (inp.jump && player.vy < 0 && player.jumpHold > 0) { player.jumpHold--; player.vy += 0.35; }
            else player.vy = Math.min(player.vy + 0.54, 15.6);

            const prevFeet = player.y + player.h * 0.5;
            player.x += player.vx;
            player.y += player.vy;
            const wasGrounded = player.grounded;
            player.grounded = false;
            const feetY = player.y + player.h * 0.5;

            let landed = false;
            if (player.vy >= 0) {
                for (const br of lvl.branches) {
                    if (player.x + 24 > br.x && player.x - 24 < br.x + br.w && prevFeet <= br.y + 20 && feetY >= br.y) {
                        player.y = br.y - player.h * 0.5;
                        if (!wasGrounded && player.vy > 5.5) {
                            player.squashX = 1.18; player.squashY = 0.84;
                            spawnParticles(player.x, br.y, '#fde047', 10, 3.8);
                            window.audio.sfxSwap();
                        }
                        player.vy = 0; player.grounded = true; player.slope = 0;
                        landed = true; break;
                    }
                }
            }
            if (!landed) {
                const gInfo = lvl.sampleTerrain(player.x);
                if (gInfo) {
                    const stickM = wasGrounded ? 30 : 18;
                    if (player.vy >= 0 && prevFeet <= gInfo.y + stickM && feetY >= gInfo.y - (wasGrounded ? 16 : 0)) {
                        player.y = gInfo.y - player.h * 0.5;
                        if (!wasGrounded && player.vy > 5.5) {
                            player.squashX = 1.18; player.squashY = 0.84;
                            spawnParticles(player.x, gInfo.y, '#fde047', 10, 3.8);
                            window.audio.sfxSwap();
                        }
                        player.vy = 0; player.grounded = true; player.slope = gInfo.slope;
                    }
                }
            }

            // Mid-Track Bouncy Tires launch the Minecart up onto the High Express Rails!
            for (const t of lvl.tires) {
                if (t.squash > 0.02) t.squash *= 0.82; else t.squash = 0;
                if (Math.abs(player.x - t.x) < 58 && Math.abs((player.y + 30) - (t.y - 34)) < 46 && player.vy >= -2) {
                    player.vy = -(t.power + 1.2);
                    player.grounded = false; player.jumpsLeft = 1; t.squash = 1.0;
                    player.squashX = 0.76; player.squashY = 1.28;
                    window.audio.sfxBounce(); window.proInput.vibrate(18);
                    spawnParticles(t.x, t.y - 40, '#fef08a', 14, 5.0);
                }
            }

            if (caveCooldown === 0 && lvl.bonusPortals) {
                for (const bp of lvl.bonusPortals) {
                    if (Math.hypot(player.x - bp.x, player.y - bp.y) < 64) { enterCaveRoom(bp.caveId); return; }
                }
            }
            for (const sb of lvl.specialBarrels) {
                if (sb.used) continue;
                if (Math.hypot(player.x - sb.x, player.y - sb.y) < 62) {
                    sb.used = true; spawnParticles(sb.x, sb.y, '#fef08a', 18, 6);
                    if (sb.kind === 'star') {
                        lvl.checkpoint = { x: sb.x, y: sb.y }; window.audio.sfxCheckpoint();
                        spawnFloat(sb.x, sb.y - 52, '★ CHECKPOINT!', '#fef08a');
                        showToast('★ Star Barrel Checkpoint Saved!');
                    } else {
                        player.partnerAlive = true; player.hearts = Math.min(player.maxHearts, player.hearts + 1);
                        window.audio.sfxGoldLetter(); spawnFloat(sb.x, sb.y - 52, 'TEAM REUNITED!', '#7dd3fc'); updateHUD();
                    }
                }
            }
            for (const ac of lvl.acorns) {
                if (!ac.got && Math.hypot(player.x - ac.x, player.y - ac.y) < 54) collectSyrupJug(ac);
            }
            for (const lt of lvl.letters) {
                if (!lt.got && Math.hypot(player.x - lt.x, player.y - lt.y) < 60) collectGoldLetter(lt);
            }
            updateEnemiesAndPinecones(inp);
            if (player.y > 790) { respawnCheckpoint(); return; }
            if (!lvl.exitSpun && Math.abs(player.x - lvl.exitX) < 68) {
                lvl.exitSpun = true; lvl.exitSpinTimer = 0; window.audio.sfxGoldLetter();
                spawnParticles(lvl.exitX, lvl.exitY - 90, '#fef08a', 26, 7);
                spawnFloat(lvl.exitX, lvl.exitY - 140, 'LEVEL CLEAR!', '#fef08a');
            }
            updateParticles();
            // Extra forward camera lookahead + tight vertical tracking for comfortable minecart reading!
            const targetX = Math.max(0, Math.min(lvl.length - viewW, player.x - viewW * 0.28));
            camX += (targetX - camX) * 0.16;
            const maxCartCamY = Math.max(0, 648 - viewH);
            const targetY = Math.max(-45, Math.min(maxCartCamY, player.y - viewH * 0.66));
            camY += (targetY - camY) * 0.10;
            return;
        }

        // 0e. UPDATE MOVING LOG-CARRIAGE PLATFORMS & BOBBING CEDAR RAFTS (2-1, 2-3, 2-4!)
        if (lvl.movingPlatforms && lvl.movingPlatforms.length > 0) {
            for (const mp of lvl.movingPlatforms) {
                const nx = mp.baseX + Math.sin(frame * mp.spd + mp.phase) * mp.moveX;
                const ny = mp.baseY + Math.cos(frame * mp.spd + mp.phase) * mp.moveY;
                mp.dx = nx - mp.x;
                mp.dy = ny - mp.y;
                mp.x = nx;
                mp.y = ny;
            }
            if (player.grounded && player.onPlatform) {
                player.x += player.onPlatform.dx;
                player.y += player.onPlatform.dy;
            }
        }

        // 1. HORIZONTAL MOMENTUM (True DKC Inertia, Slope Boost, Roll-Jump & Ballistic Cannon Flight!)
        if (player.cannonFlight > 0) {
            // Preserve crisp ballistic Blast Barrel velocity (zero air-brake drag slowing down the launch!)
            if (Math.abs(inp.joyX) > 0.15) {
                player.vx += inp.joyX * 0.12;
                player.facing = inp.joyX >= 0 ? 1 : -1;
            }
            if (frame % 2 === 0) spawnParticles(player.x, player.y, '#fef08a', 2, 2.2);
        } else if (player.slapTimer > 0) {
            player.vx *= 0.72;
        } else if (player.buckCharge > 0) {
            player.vx = player.facing * 12.2;
            if (frame % 2 === 0) spawnParticles(player.x - player.facing * 26, player.y + 32, 'rgba(254, 240, 138, 0.85)', 2, 2.4);
        } else if (player.rollTimer > 0) {
            player.rollTimer--;
            if (player.grounded && player.slope * player.facing > 0.04) player.vx += player.facing * 0.18;
            if (!player.grounded) player.rollCoyote = Math.max(player.rollCoyote, 14);
            if (inp.joyX * player.facing < -0.5) player.vx *= 0.92;
        } else {
            const topSpd = player.ridingBuck ? 8.6 : (player.lead === 'pip' ? 7.3 : 6.8);
            const accel = player.grounded ? 0.22 : 0.13;
            const decel = player.grounded ? 0.74 : 0.92;

            if (Math.abs(inp.joyX) > 0.08) {
                let desired = inp.joyX * topSpd;
                if (player.grounded) desired += player.slope * 3.0;
                const turningHard = player.grounded && Math.abs(player.vx) > 4.2 && Math.sign(inp.joyX) !== Math.sign(player.vx);
                if (turningHard && frame % 3 === 0) {
                    spawnParticles(player.x, player.y + 32, 'rgba(235, 224, 195, 0.85)', 3, 2.2);
                }
                player.vx += (desired - player.vx) * accel;
                player.facing = inp.joyX >= 0 ? 1 : -1;
            } else {
                player.vx *= decel;
                if (Math.abs(player.vx) < 0.12) player.vx = 0;
            }
        }

        if (player.grounded && Math.abs(player.vx) > 0.35) {
            player.runCycle += Math.abs(player.vx) * (player.ridingBuck ? 0.048 : 0.056);
            if (Math.abs(player.vx) > 4.2 && frame % 10 === 0) {
                spawnParticles(player.x - player.facing * 18, player.y + 32, 'rgba(220, 210, 180, 0.7)', 2, 1.6);
            }
        }

        // 2. COYOTE TIME + CLASSIC DKC ROLL-JUMP!
        if (player.grounded) {
            player.coyote = 12; player.rollCoyote = 0; player.jumpsLeft = 2; player.cannonFlight = 0; player.stompCombo = 0;
        } else {
            if (player.coyote > 0) player.coyote--;
            if (player.rollCoyote > 0) player.rollCoyote--;
        }

        if (player.jumpBuffer > 0) {
            player.jumpBuffer--;
            if (player.coyote > 0 || player.rollCoyote > 0) {
                const wasRollJump = (player.rollTimer > 0 || player.rollCoyote > 0);
                player.coyote = 0; player.rollCoyote = 0; player.jumpBuffer = 0;
                player.grounded = false; player.jumpsLeft = 1; player.jumpHold = 15;
                player.vy = player.ridingBuck ? -14.4 : (player.lead === 'pip' ? -13.6 : -13.1);
                if (wasRollJump) {
                    player.vx = player.facing * Math.max(Math.abs(player.vx), 10.4);
                    player.rollTimer = 0;
                    spawnParticles(player.x, player.y + 28, '#fef08a', 12, 4.8);
                }
                player.squashX = 0.78; player.squashY = 1.26;
                window.audio.sfxJump(wasRollJump);
                spawnParticles(player.x, player.y + 30, '#bbf7d0', 6, 3);
            }
        }

        // 3. VARIABLE GRAVITY + PIP GLIDE + BALLISTIC CANNON ARC
        const isGliding = !player.ridingBuck && player.lead === 'pip' && !player.grounded && inp.jump && player.vy > 0 && player.cannonFlight === 0;
        if (player.cannonFlight > 0) player.vy = Math.min(player.vy + CANNON_GRAV, 16.5);
        else if (isGliding) player.vy = Math.min(player.vy + 0.16, 2.1);
        else if (inp.jump && player.vy < 0 && player.jumpHold > 0) { player.jumpHold--; player.vy += 0.34; }
        else player.vy = Math.min(player.vy + 0.56, 15.6);

        const prevFeet = player.y + player.h * 0.5;
        player.x += player.vx;
        player.y += player.vy;

        if (player.x < 48) { player.x = 48; player.vx = Math.max(0, player.vx); }
        if (player.x > lvl.length - 48) { player.x = lvl.length - 48; player.vx = Math.min(0, player.vx); }

        // 4. CONTINUOUS SLOPED HILL, MOVING LOG-CARRIAGES, CLIFF BLUFF TOPS & CANOPY BRANCH LANDING!
        const wasGrounded = player.grounded;
        player.grounded = false;
        player.onPlatform = null;
        const feetY = player.y + player.h * 0.5;

        let landedSurface = false;
        if (player.vy >= 0 && lvl.movingPlatforms) {
            for (const mp of lvl.movingPlatforms) {
                const halfW = mp.w * 0.5;
                if (player.x + 22 > mp.x - halfW && player.x - 22 < mp.x + halfW && prevFeet <= mp.y + 22 && feetY >= mp.y - 6) {
                    player.y = mp.y - player.h * 0.5;
                    if (!wasGrounded && player.vy > 6.5) {
                        player.squashX = 1.22; player.squashY = 0.80;
                        spawnParticles(player.x, mp.y, mp.kind === 'raft' ? '#bae6fd' : '#fde047', 6, 2.4);
                    }
                    player.vy = 0; player.grounded = true; player.slope = 0;
                    player.onPlatform = mp;
                    landedSurface = true;
                    break;
                }
            }
        }
        if (!landedSurface && player.vy >= 0) {
            for (const br of lvl.branches) {
                if (player.x + 22 > br.x && player.x - 22 < br.x + br.w && prevFeet <= br.y + 18 && feetY >= br.y) {
                    player.y = br.y - player.h * 0.5;
                    if (!wasGrounded && player.vy > 6.5) {
                        player.squashX = 1.22; player.squashY = 0.80;
                        spawnParticles(player.x, br.y, '#86efac', 6, 2.4);
                    }
                    player.vy = 0; player.grounded = true; player.slope = 0;
                    landedSurface = true;
                    break;
                }
            }
        }

        // Check raised grassy Cliff Bluff tops & ramps (so you walk cleanly OVER the hill while the cave hides beneath its backside!)
        if (!landedSurface) {
            const blInfo = sampleCliffTop(player.x);
            if (blInfo) {
                const stickM = wasGrounded ? 26 : 16;
                if (player.vy >= 0 && prevFeet <= blInfo.y + stickM && feetY >= blInfo.y - (wasGrounded ? 14 : 0)) {
                    player.y = blInfo.y - player.h * 0.5;
                    if (!wasGrounded && player.vy > 6.5) {
                        player.squashX = 1.22; player.squashY = 0.80;
                        spawnParticles(player.x, blInfo.y, '#bbf7d0', 6, 2.4);
                    }
                    player.vy = 0; player.grounded = true; player.slope = blInfo.slope;
                    landedSurface = true;
                }
            }
        }

        if (!landedSurface) {
            const gInfo = lvl.sampleTerrain(player.x);
            if (gInfo) {
                const stickMargin = wasGrounded ? 28 : 16;
                if (player.vy >= 0 && prevFeet <= gInfo.y + stickMargin && feetY >= gInfo.y - (wasGrounded ? 14 : 0)) {
                    player.y = gInfo.y - player.h * 0.5;
                    if (!wasGrounded && player.vy > 6.5) {
                        player.squashX = 1.22; player.squashY = 0.80;
                        spawnParticles(player.x, gInfo.y, '#bbf7d0', 6, 2.4);
                        if (player.vy > 10) triggerGroundSlapImpact(player.x, gInfo.y);
                    }
                    player.vy = 0; player.grounded = true; player.slope = gInfo.slope;
                }
            }
        }

        if (player.rollTimer > 0 && player.grounded) triggerGroundSlapImpact(player.x, player.y + 34);

        const m0 = lvl.secretMounds[0];
        if (m0 && !m0.triggered && !m0.hinted && Math.abs(player.x - m0.x) < 170) {
            m0.hinted = true;
            showToast('Hold DOWN + tap SLAP on the glowing mound to dig up the Steel Keg!');
        }

        trail.push({ x: player.x, y: player.y, facing: player.facing, grounded: player.grounded, vy: player.vy, runCycle: player.runCycle });
        if (trail.length > 18) trail.shift();

        // 5. HIDDEN FALSE-WALL & OPEN CAVE BLUFFS!
        //    • Acorn Hoard (Cave 0): open right away!
        //    • Secret Caves #1 & #2: solid false earthen walls until smashed with Buck or a thrown Barrel!
        if (lvl.cliffBluffs) {
            for (const bl of lvl.cliffBluffs) {
                const underBluff = (player.y + 34) > bl.topY + 55;
                const wallX = bl.x + bl.w;
                if (!bl.smashed && underBluff) {
                    // Solid false wall blocks walking straight in — MUST be smashed!
                    const hitWall = (player.x - 26 <= wallX) && (player.x > bl.x + bl.w - 95);
                    if (hitWall) {
                        if (player.ridingBuck && (player.buckCharge > 0 || Math.abs(player.vx) > 3.6)) {
                            smashFalseWall(bl);
                        } else {
                            player.x = wallX + 26;
                            if (player.vx < 0) player.vx = 0;
                        }
                    }
                } else if (bl.smashed && caveCooldown === 0 && player.grounded && underBluff) {
                    if (player.x <= bl.entryX && player.x >= bl.solidWallX - 20) {
                        if (inp.joyX < -0.15 || player.vx < -0.4 || player.x <= bl.entryX - 18) {
                            enterCaveRoom(bl.id);
                            return;
                        }
                    }
                }
            }
        }

        // 5b. FULL-VINE MAGNETIC AUTO-GRAB (Level 1-2 Ropey Rampage!)
        if (!player.grounded && player.vineCooldown === 0 && !player.carrying && !player.ridingBuck && lvl.vines && lvl.vines.length) {
            for (const v of lvl.vines) {
                const hit = closestPointOnVine(player.x, player.y, v);
                if (hit.dist < 76) {
                    player.vine = v;
                    player.vineDist = Math.max(v.length * 0.48, Math.min(v.length - 12, hit.t * v.length));
                    const incoming = Math.abs(player.vx) > 1.5 ? player.vx * 0.0095 : (player.facing * 0.038);
                    v.vel = Math.max(-0.068, Math.min(0.068, v.vel * 0.4 + incoming));
                    v.twang = (player.facing || 1) * 18;
                    player.squashX = 1.18; player.squashY = 0.84;
                    player.rollTimer = 0;
                    window.audio.sfxSwap(); window.proInput.vibrate(12);
                    spawnParticles(hit.cx, hit.cy, '#86efac', 10, 4);
                    break;
                }
            }
        }

        // 5c. BONUS PORTAL BARRELS (Level 1-2 Shortcut & Level 1-3 High Chamber!)
        if (caveCooldown === 0 && lvl.bonusPortals && lvl.bonusPortals.length) {
            for (const bp of lvl.bonusPortals) {
                if (Math.hypot(player.x - bp.x, player.y - bp.y) < 58) {
                    enterCaveRoom(bp.caveId);
                    return;
                }
            }
        }

        // 5d. WORLD 2 HAZARDS & HABITATS: Sawblades (2-1), Log Flume Chutes & Secret Waterfalls (2-3), Mine Lanterns (2-4)!
        if (lvl.sawblades) {
            for (const sw of lvl.sawblades) {
                sw.x += sw.vx;
                if (sw.x <= sw.minX) { sw.x = sw.minX; sw.vx = Math.abs(sw.vx); }
                else if (sw.x >= sw.maxX) { sw.x = sw.maxX; sw.vx = -Math.abs(sw.vx); }
                const sg = lvl.sampleTerrain(sw.x);
                if (sg) sw.y = sg.y - 8;
                if (frame % 6 === 0 && Math.abs(sw.x - player.x) < 750) {
                    spawnParticles(sw.x, sw.y + 4, '#fde047', 1, 2.6);
                }
                if (Math.hypot(player.x - sw.x, (player.y + 10) - sw.y) < sw.r + 14) {
                    hurtPlayer();
                }
            }
        }
        if (lvl.flumeStreams && player.grounded && !player.onPlatform) {
            const gHere = lvl.sampleTerrain(player.x);
            const standingInTrough = gHere && Math.abs((player.y + player.h * 0.5) - gHere.y) < 16;
            if (standingInTrough) {
                for (const fl of lvl.flumeStreams) {
                    if (player.x >= fl.x && player.x <= fl.x + fl.w) {
                        if (inp.joyX >= -0.15) player.vx = Math.max(player.vx, fl.boostX + (inp.joyX > 0.2 ? 5.2 : 1.4));
                        if (frame % 3 === 0) spawnParticles(player.x - 16, player.y + 30, '#bae6fd', 3, 3.2);
                    }
                }
            }
        }
        if (lvl.waterfalls && caveCooldown === 0) {
            for (const wf of lvl.waterfalls) {
                if (wf.secretCaveId && player.x > wf.x + 28 && player.x < wf.x + wf.w - 28 && player.y > wf.y + 180 && player.y < wf.y + wf.h) {
                    enterCaveRoom(wf.secretCaveId);
                    return;
                }
            }
        }
        if (lvl.lanterns) {
            for (const ln of lvl.lanterns) {
                if (ln.litTimer > 0) ln.litTimer--;
                if (Math.hypot(player.x - ln.x, player.y - ln.y) < 115) {
                    const wasDark = ln.litTimer <= 30;
                    ln.litTimer = 600;
                    if (wasDark) {
                        window.audio.sfxAcorn();
                        spawnParticles(ln.x, ln.y, '#fef08a', 14, 4.5);
                        spawnFloat(ln.x, ln.y - 42, 'LANTERN LIT!', '#fef08a');
                    }
                }
            }
        }

        // 6. BOUNCY JUNGLE TIRES
        for (const t of lvl.tires) {
            if (t.squash > 0.02) t.squash *= 0.82; else t.squash = 0;
            if (Math.abs(player.x - t.x) < 52 && Math.abs((player.y + 30) - (t.y - 34)) < 42 && player.vy >= -1) {
                player.vy = inp.jump ? -(t.power + 2.2) : -t.power;
                player.grounded = false; player.jumpsLeft = 1; t.squash = 1.0;
                player.squashX = 0.72; player.squashY = 1.32;
                window.audio.sfxBounce(); window.proInput.vibrate(18);
                spawnParticles(t.x, t.y - 40, '#fef08a', 12, 4.8);
            }
        }

        // 7. BUCK THE MOOSE CRATE & FREE REMOUNTING
        for (const cr of lvl.buddyCrates) {
            if (cr.broken) continue;
            if (Math.hypot(player.x - cr.x, player.y - cr.y) < 62) {
                cr.broken = true;
                hitStop = 6; shake = 10;
                window.audio.sfxCrateSmash(); window.proInput.vibrate(30);
                spawnParticles(cr.x, cr.y, '#d97706', 22, 6.5);
                spawnParticles(cr.x, cr.y, '#fef08a', 14, 5.5);
                player.ridingBuck = true; player.carrying = null; player.vy = -8.0;
                player.squashX = 1.24; player.squashY = 0.80;
                spawnFloat(cr.x, cr.y - 70, 'BUCK THE MOOSE!', '#fef08a');
                showToast('🦌 Riding Buck! Smash open the cliff cave ahead!');
                updateHUD();
            }
        }

        if (buck) {
            if (buck.mountCD > 0) buck.mountCD--;
            buck.vy = Math.min(buck.vy + 0.55, 14);
            buck.x += buck.vx; buck.y += buck.vy; buck.vx *= 0.94;
            const bg = lvl.sampleTerrain(buck.x);
            if (bg && buck.y + 40 >= bg.y) { buck.y = bg.y - 40; buck.vy = 0; }
            if (Math.abs(buck.vx) > 0.4) buck.animT += Math.abs(buck.vx) * 0.05;
            if (buck.mountCD === 0 && Math.hypot(player.x - buck.x, player.y - buck.y) < 70) {
                player.ridingBuck = true; player.carrying = null; buck = null;
                window.audio.sfxSwap(); showToast('Back on Buck!'); updateHUD();
            }
        }

        // 8. ROLLING & THROWN BARRELS (Can also smash open locked Cave #1!)
        for (const b of lvl.barrels) {
            if (!b.alive) {
                if (b.respawns && b.rTimer > 0) {
                    b.rTimer--;
                    if (b.rTimer <= 0) {
                        b.alive = true; b.picked = false; b.rolling = false;
                        b.x = b.sx; b.y = b.sy; b.vx = 0; b.vy = 0; b.rot = 0;
                        spawnParticles(b.x, b.y, '#fde047', 8, 3.5);
                    }
                }
                continue;
            }
            if (b.picked) continue;
            if (!b.rolling) {
                b.vy = Math.min(b.vy + 0.5, 12);
                b.y += b.vy;
                let landedB = false;
                for (const br of lvl.branches) {
                    if (b.x >= br.x - 10 && b.x <= br.x + br.w + 10 && b.y + 28 >= br.y && b.y - 10 <= br.y) {
                        b.y = br.y - 28; b.vy = 0; landedB = true; break;
                    }
                }
                if (!landedB) {
                    const g = lvl.sampleTerrain(b.x);
                    if (g && b.y + 28 >= g.y) { b.y = g.y - 28; b.vy = 0; }
                }
                continue;
            }
            b.life--;
            b.vy = Math.min(b.vy + 0.52, 14);
            b.x += b.vx; b.y += b.vy; b.rot += b.vx * 0.055;
            const g = lvl.sampleTerrain(b.x);
            if (g && b.y + 28 >= g.y && b.vy >= 0) {
                b.y = g.y - 28; b.vy = 0;
                b.vx += g.slope * 0.42;
                if (Math.abs(b.vx) < 7.5) b.vx = Math.sign(b.vx || 1) * 7.5;
            }
            // Rolling / thrown Barrel smashes open hidden backside false walls!
            // BUG FIX: Barrel MUST be on-screen near the player AND moving LEFT into the backside cliff face
            // (so a Steel Keg thrown at the start of the level can NEVER roll off-screen and open a distant cave!)
            if (lvl.cliffBluffs && Math.abs(b.x - player.x) < 760) {
                let brokeWall = false;
                for (const bl of lvl.cliffBluffs) {
                    if (bl.smashed) continue;
                    const wx = bl.x + bl.w;
                    if (b.vx < -0.5 && b.x >= wx - 24 && b.x <= wx + 56 && b.y > bl.topY + 35 && b.y < bl.floorY + 14) {
                        smashFalseWall(bl);
                        b.alive = false; b.rTimer = 240;
                        brokeWall = true;
                        break;
                    }
                }
                if (brokeWall) continue;
            }
            // Rolling barrel damages World 1 & World 2 Bosses!
            if (lvl.isBoss && lvl.boss && lvl.boss.state !== 'defeated' && lvl.boss.invuln === 0) {
                const bs = lvl.boss;
                const bossCy = bs.kind === 'buzzsaw' ? bs.y : (bs.y - 82);
                if (Math.hypot(b.x - bs.x, b.y - bossCy) < 96) {
                    damageBoss(bs, 'BARREL SMASH!');
                    b.alive = false; b.rTimer = 180;
                    spawnParticles(b.x, b.y, '#b45309', 18, 6);
                    continue;
                }
            }
            // TRUE DKC STEEL KEG SURFING! Jump on top of a rolling Steel Keg to ride it downhill!
            if (b.kind === 'steel' && !player.ridingBuck && !player.vine) {
                if (player.ridingKeg === b) {
                    player.x = b.x;
                    player.y = b.y - 52;
                    player.vx = b.vx;
                    player.vy = 0;
                    player.grounded = true;
                    player.coyote = 12;
                    player.jumpsLeft = 2;
                    player.facing = b.vx >= 0 ? 1 : -1;
                    if (frame % 4 === 0) spawnParticles(b.x - player.facing * 18, b.y + 24, '#fef08a', 2, 2.4);
                } else if (!player.ridingKeg && player.vy >= 0 && Math.abs(player.x - b.x) < 46 && Math.abs((player.y + 30) - (b.y - 24)) < 30) {
                    player.ridingKeg = b;
                    player.rollTimer = 0;
                    player.squashX = 1.18; player.squashY = 0.84;
                    window.audio.sfxSwap(); window.proInput.vibrate(14);
                    spawnFloat(b.x, b.y - 84, 'KEG SURF!', '#fef08a');
                }
            }
            // Rolling barrel follows hills and bowls through enemies!
            for (const en of lvl.enemies) {
                if (en.alive && Math.hypot(b.x - en.x, b.y - (en.y - 26)) < 62) {
                    en.alive = false; b.combo = (b.combo || 0) + 1;
                    hitStop = 3; shake = 5 + Math.min(5, b.combo); window.audio.sfxStomp();
                    spawnParticles(en.x, en.y - 24, '#fb923c', 16, 6);
                    spawnFloat(en.x, en.y - 54, b.combo > 1 ? `x${b.combo} STRIKE!` : 'CRUSH!', '#fde047');
                    if (b.kind === 'oak') { b.alive = false; b.rTimer = 260; spawnParticles(b.x, b.y, '#b45309', 16, 5.5); break; }
                }
            }
            // Despawn rolling barrel cleanly once far off-screen or fallen into a canyon!
            if (b.life <= 0 || b.y > 760 || Math.abs(b.x - player.x) > 1050) {
                if (player.ridingKeg === b) { player.ridingKeg = null; player.vy = -8; }
                b.alive = false; b.rTimer = 220;
                if (Math.abs(b.x - player.x) < 900) spawnParticles(b.x, b.y, '#d97706', 14, 5);
            }
        }

        // 9. STAR CHECKPOINT & PAW TAG BARRELS
        for (const sb of lvl.specialBarrels) {
            if (sb.used) continue;
            if (Math.hypot(player.x - sb.x, player.y - sb.y) < 58) {
                sb.used = true;
                spawnParticles(sb.x, sb.y, '#fef08a', 18, 6);
                if (sb.kind === 'star') {
                    lvl.checkpoint = { x: sb.x, y: sb.y };
                    window.audio.sfxCheckpoint();
                    spawnFloat(sb.x, sb.y - 52, '★ CHECKPOINT!', '#fef08a');
                    showToast('★ Star Barrel Checkpoint Saved!');
                } else {
                    player.partnerAlive = true;
                    player.hearts = Math.min(player.maxHearts, player.hearts + 1);
                    window.audio.sfxGoldLetter();
                    spawnFloat(sb.x, sb.y - 52, 'TEAM REUNITED!', '#7dd3fc');
                    updateHUD();
                }
            }
        }

        // 10. GOLDEN MAPLE SYRUP JUGS & G-O-L-D LETTERS
        for (const ac of lvl.acorns) {
            if (!ac.got && Math.hypot(player.x - ac.x, player.y - ac.y) < 48) {
                collectSyrupJug(ac);
            }
        }
        for (const lt of lvl.letters) {
            if (!lt.got && Math.hypot(player.x - lt.x, player.y - lt.y) < 54) collectGoldLetter(lt);
        }

        // 11. ANIMATED ENEMIES + WORLD 1 BOSS FIGHT (CHIEF IRONJAW!)
        updateEnemiesAndPinecones(inp);
        if (lvl.isBoss && lvl.boss) updateBossFight(inp);

        if (player.y > 790) { respawnCheckpoint(); return; }

        if (!lvl.exitSpun && Math.abs(player.x - lvl.exitX) < 58 && Math.abs(player.y - (lvl.exitY - 60)) < 95) {
            lvl.exitSpun = true; lvl.exitSpinTimer = 0;
            window.audio.sfxGoldLetter();
            spawnParticles(lvl.exitX, lvl.exitY - 90, '#fef08a', 26, 7);
            spawnFloat(lvl.exitX, lvl.exitY - 140, 'LEVEL CLEAR!', '#fef08a');
        }

        updateThrownPartner();
        updateParticles();
        updateCamera();
    }

    function updateEnemiesAndPinecones(inp) {
        for (const en of lvl.enemies) {
            if (!en.alive) continue;

            if (en.kind === 'spikeball') {
                const distP = Math.abs(player.x - en.x);
                const nearY = Math.abs(player.y - (en.y - 26)) < 140;
                en.charging = (distP < 360 && nearY);
                const spd = en.charging ? (en.chargeSpd || 5.2) : (en.baseSpd || 1.6);
                if (en.charging && distP > 24 && Math.abs(en.vx) < 2.2) {
                    en.vx = (player.x > en.x ? 1 : -1) * spd;
                } else {
                    en.vx = Math.sign(en.vx || -1) * spd;
                }
                en.x += en.vx;
                if (en.x <= en.minX) { en.x = en.minX; en.vx = Math.abs(en.vx); }
                else if (en.x >= en.maxX) { en.x = en.maxX; en.vx = -Math.abs(en.vx); }
                en.animT += en.charging ? 0.34 : 0.14;
                const g = sampleCliffTop(en.x) || lvl.sampleTerrain(en.x);
                if (g) { en.y = g.y; en.slope = g.slope; }
            } else if (en.kind === 'hopper') {
                en.x += en.vx;
                if (en.x <= en.minX) { en.x = en.minX; en.vx = Math.abs(en.vx); }
                else if (en.x >= en.maxX) { en.x = en.maxX; en.vx = -Math.abs(en.vx); }
                const g = sampleCliffTop(en.x) || lvl.sampleTerrain(en.x);
                const groundY = g ? g.y : (en.baseY || 560);
                en.vy = (en.vy || 0) + 0.48;
                en.y += en.vy;
                if (en.y >= groundY) {
                    en.y = groundY; en.vy = 0;
                    en.hopCD = (en.hopCD || 0) - 1;
                    if (en.hopCD <= 0) { en.vy = -10.4; en.hopCD = 50 + (Math.round(en.x) % 25); }
                }
                en.animT += 0.16;
            } else {
                en.x += en.vx;
                if (en.x <= en.minX) { en.x = en.minX; en.vx = Math.abs(en.vx); }
                else if (en.x >= en.maxX) { en.x = en.maxX; en.vx = -Math.abs(en.vx); }

                if (en.kind === 'beetle' || en.kind === 'viper' || en.kind === 'mole') {
                    en.animT += (en.kind === 'viper' ? 0.16 : 0.15);
                    const g = lvl.sampleTerrain(en.x);
                    if (g) { en.y = g.y; en.slope = g.slope; }
                } else if (en.kind === 'hornet' || en.kind === 'owl') {
                    en.animT += (en.kind === 'owl' ? 0.22 : 0.34);
                    en.y = en.baseY + Math.sin(frame * (en.kind === 'owl' ? 0.055 : 0.065) + en.x * 0.02) * (en.ampY || 32);
                } else if (en.kind === 'pike' || en.kind === 'turtle') {
                    en.animT += (en.kind === 'pike' ? 0.20 : 0.14);
                    en.y = en.baseY + Math.sin(frame * (en.kind === 'pike' ? 0.07 : 0.045) + en.x * 0.015) * (en.ampY || 24);
                } else if (en.kind === 'raven') {
                    en.animT += 0.16;
                    en.y = en.baseY + Math.sin(frame * 0.06 + en.x * 0.01) * 22;
                    if (Math.abs(player.x - en.x) < 380) {
                        en.dropCD--;
                        if (en.dropCD <= 0) {
                            en.dropCD = 135;
                            pinecones.push({ x: en.x, y: en.y + 24, vx: (player.x > en.x ? 1.5 : -1.5), vy: -1.5, rot: 0, life: 130 });
                        }
                    }
                }
            }

            const isGround = (en.kind === 'beetle' || en.kind === 'viper' || en.kind === 'spikeball' || en.kind === 'hopper' || en.kind === 'mole');
            const ey = isGround ? en.y - 28 : en.y;
            const dx = Math.abs(player.x - en.x);
            const dy = player.y - ey;
            // GENEROUS NINTENDO/DKC STOMP-FIRST DETECTION (Stomp ALWAYS wins over side-hurt when bouncing on enemies!)
            const playerAbove = (player.y < ey + 16) && (!player.grounded || player.vy > 0.3 || lvl.isUnderwater);
            const isStomp = !en.spiky && !player.vine && playerAbove && player.vy >= -2.5 && dx < 62 && dy > -74 && dy < 16;
            const isCannonSmash = !en.spiky && (player.cannonFlight > 0 || (lvl.isMinecart && player.cartBoost > 0)) && dx < 64 && Math.abs(dy) < 62;
            const isRoll = (!en.spiky || (lvl.isUnderwater && player.rollTimer > 0)) && !player.vine && (player.rollTimer > 0 || player.buckCharge > 0 || (player.ridingBuck && Math.abs(player.vx) > 4.5)) && dx < 60 && Math.abs(dy) < 56;

            if (isStomp || isRoll || isCannonSmash) {
                en.alive = false; hitStop = 4; shake = 6;
                player.stompGrace = 10;
                window.audio.sfxStomp(); window.proInput.vibrate(20);
                spawnParticles(en.x, ey, '#ffffff', 8, 5);
                spawnParticles(en.x, ey, '#fb923c', 14, 6);
                if (isStomp && !isRoll && !isCannonSmash) {
                    player.stompCombo = (player.stompCombo || 0) + 1;
                    player.vy = lvl.isUnderwater ? -7.4 : (inp.jump ? -15.0 : -12.0);
                    player.jumpsLeft = 1;
                    player.cannonFlight = 0;
                    player.squashX = 0.78; player.squashY = 1.28;
                    if (player.stompCombo >= 2) {
                        spawnParticles(en.x, ey, '#fef08a', 14, 6.2);
                        spawnFloat(en.x, ey - 38, `x${player.stompCombo} BOUNCE!`, '#fef08a');
                    }
                } else if (player.rollTimer > 0) {
                    player.rollTimer = 26; player.rollChain++;
                    player.vx = player.facing * Math.max(Math.abs(player.vx), 10.6);
                    spawnFloat(en.x, ey - 32, lvl.isUnderwater ? 'TAIL SMASH!' : (player.rollChain > 1 ? `x${player.rollChain} ROLL CHAIN!` : 'ROLL SMASH!'), '#fde047');
                } else if (isCannonSmash) {
                    spawnFloat(en.x, ey - 36, 'BLAST KO!', '#fde047');
                } else {
                    spawnFloat(en.x, ey - 36, 'MOOSE SMASH!', '#fde047');
                }
            } else if (player.stompGrace === 0 && dx < 26 && Math.abs(dy) < 26) {
                if (player.vine) { player.vine = null; player.vineCooldown = 25; }
                hurtPlayer();
            }
        }

        for (let i = pinecones.length - 1; i >= 0; i--) {
            const pc = pinecones[i];
            pc.life--; pc.vy += 0.28; pc.x += pc.vx; pc.y += pc.vy; pc.rot += 0.14;
            if (Math.hypot(player.x - pc.x, player.y - pc.y) < 34) {
                if (player.ridingBuck || player.rollTimer > 0) {
                    spawnParticles(pc.x, pc.y, '#92400e', 8, 4); pinecones.splice(i, 1); continue;
                } else {
                    if (player.vine) { player.vine = null; player.vineCooldown = 25; }
                    hurtPlayer(); pinecones.splice(i, 1); continue;
                }
            }
            const g = lvl.sampleTerrain(pc.x);
            if (pc.life <= 0 || (g && pc.y >= g.y)) {
                spawnParticles(pc.x, pc.y, '#78350f', 6, 3); pinecones.splice(i, 1);
            }
        }
    }

    // ------------------------------------------------------------------------
    // WORLD 1 BOSS ENGINE — CHIEF IRONJAW (LEVEL 1-B!)
    // ------------------------------------------------------------------------
    function damageBoss(bs, label = 'BOSS HIT!') {
        if (!bs || bs.invuln > 0 || bs.state === 'defeated') return;
        bs.hp = Math.max(0, bs.hp - 1);
        bs.invuln = 62;
        bs.flash = 28;
        hitStop = 6; shake = 14;
        window.audio.sfxCrateSmash();
        window.proInput.vibrate(36);
        spawnParticles(bs.x, bs.kind === 'buzzsaw' ? bs.y : (bs.y - 95), '#fef08a', 24, 7.5);
        spawnParticles(bs.x, bs.kind === 'buzzsaw' ? bs.y : (bs.y - 85), '#ef4444', 14, 6.2);
        spawnFloat(bs.x, bs.kind === 'buzzsaw' ? (bs.y - 105) : (bs.y - 165), bs.hp > 0 ? `${label} (${bs.hp} LEFT!)` : `${bs.name} DEFEATED!`, '#fef08a');

        if (bs.hp <= 0) {
            bs.state = 'defeated';
            bs.timer = 110;
            bs.vx = 0; bs.vy = -8;
            window.audio.sfxVictory();
            if (bs.rewardArtifact && !saveData.artifacts[bs.rewardArtifact]) {
                saveData.artifacts[bs.rewardArtifact] = true;
                persistSave();
                showToast('🏆 WORLD 1 BOSS DEFEATED! Hockey Stick & Cup hung in Barnaby\'s Garage!');
            } else {
                showToast(`🏆 ${bs.name} DEFEATED! ${bs.kind === 'buzzsaw' ? 'World 2 Complete!' : 'World 1 Complete!'}`);
            }
        } else {
            bs.state = 'hurt';
            bs.timer = 46;
            bs.vx = -bs.facing * 2.5;
            bs.vy = -5.5;
        }
    }

    function updateBaronBuzzsaw(bs, inp) {
        const rage = 1 + (bs.maxHp - bs.hp) * 0.16;
        if (bs.state === 'defeated') {
            bs.timer--;
            bs.vy = Math.min(bs.vy + 0.35, 10);
            bs.y = Math.min(520, bs.y + bs.vy);
            if (bs.timer % 7 === 0) {
                spawnParticles(bs.x + (Math.random() - 0.5) * 150, bs.y + (Math.random() - 0.5) * 90, '#fde047', 16, 6.5);
            }
            if (bs.timer <= 0 && !lvl.exitSpun) {
                lvl.exitSpun = true;
                finishStage();
            }
            return;
        }

        if (bs.state === 'intro') {
            bs.timer--;
            bs.y = 300 + Math.sin(frame * 0.08) * 18;
            bs.facing = player.x < bs.x ? -1 : 1;
            if (bs.timer <= 0) { bs.state = 'hover'; bs.timer = 130; bs.swoopsLeft = 2; bs.sparkCD = 36; }
        } else if (bs.state === 'hurt') {
            bs.timer--;
            bs.x = Math.max(150, Math.min(1210, bs.x + bs.vx));
            bs.y = Math.max(220, bs.y - 2.2);
            bs.vx *= 0.92;
            if (bs.timer <= 0) {
                bs.state = 'hover';
                bs.timer = Math.max(85, 130 - (bs.maxHp - bs.hp) * 10);
                bs.swoopsLeft = bs.hp <= 2 ? 3 : 2;
                bs.sparkCD = 30;
            }
        } else if (bs.state === 'hover') {
            bs.timer--;
            const targetX = Math.max(200, Math.min(1160, player.x + (bs.x > player.x ? 210 : -210)));
            bs.x += (targetX - bs.x) * (0.025 * rage);
            bs.y += (260 + Math.sin(frame * 0.09) * 26 - bs.y) * 0.08;
            bs.facing = player.x < bs.x ? -1 : 1;
            bs.sparkCD--;
            if (bs.sparkCD <= 0) {
                bs.sparkCD = Math.max(26, 48 - (bs.maxHp - bs.hp) * 4);
                pinecones.push({ x: bs.x, y: bs.y + 48, vx: (player.x > bs.x ? 2.1 : -2.1), vy: -1.2, rot: 0, life: 130, isSpark: true });
                spawnParticles(bs.x, bs.y + 46, '#fef08a', 8, 4);
            }
            if (bs.timer <= 0) {
                bs.state = 'swoop';
                bs.timer = 32; // telegraph before swooping!
                bs.facing = player.x < bs.x ? -1 : 1;
                spawnFloat(bs.x, bs.y - 88, 'SAW SWOOP!', '#f87171');
            }
        } else if (bs.state === 'swoop') {
            if (bs.timer > 0) {
                bs.timer--;
                bs.y += (445 - bs.y) * 0.14;
                bs.facing = player.x < bs.x ? -1 : 1;
            } else {
                bs.vx = bs.facing * (7.8 * rage);
                bs.x += bs.vx;
                bs.y = 445 + Math.sin(frame * 0.25) * 8;
                if (frame % 3 === 0) spawnParticles(bs.x - bs.facing * 45, bs.y + 28, '#fde047', 4, 3.8);
                if (bs.x <= 155 || bs.x >= 1205) {
                    bs.x = Math.max(155, Math.min(1205, bs.x));
                    bs.vx = 0; shake = 8; window.audio.sfxGroundSlap();
                    bs.swoopsLeft--;
                    if (bs.swoopsLeft > 0) {
                        bs.facing = player.x < bs.x ? -1 : 1;
                        bs.timer = 24;
                    } else {
                        bs.state = 'overheat';
                        bs.timer = Math.max(85, 118 - (bs.maxHp - bs.hp) * 7);
                        spawnFloat(bs.x, bs.y - 95, 'OVERHEATED! STOMP CAP!', '#4ade80');
                    }
                }
            }
        } else if (bs.state === 'overheat') {
            bs.timer--;
            bs.x += (680 - bs.x) * 0.035;
            bs.y += (478 + Math.sin(frame * 0.18) * 6 - bs.y) * 0.12;
            if (frame % 6 === 0) spawnParticles(bs.x, bs.y - 54, 'rgba(241, 245, 249, 0.85)', 3, 2.2);
            if (bs.timer <= 0) {
                bs.state = 'hover';
                bs.timer = 110;
                bs.swoopsLeft = 2;
                bs.sparkCD = 34;
            }
        }

        // Player vs Baron Buzzsaw Collision (Stomp rounded brass dome on top safely, or hurt if touching lower spinning saw!)
        const dx = Math.abs(player.x - bs.x);
        const dy = player.y - bs.y;
        if (dx < 82 && Math.abs(dy) < 76) {
            const isTopCapStomp = player.vy >= -1.5 && dy < -20;
            if (isTopCapStomp && bs.invuln === 0) {
                player.vy = inp.jump ? -15.0 : -12.8;
                player.jumpsLeft = 1;
                damageBoss(bs, 'CAP STOMP!');
            } else if (bs.invuln === 0 && bs.state !== 'hurt' && bs.state !== 'overheat') {
                hurtPlayer();
            }
        }
    }

    function updateBossFight(inp) {
        const bs = lvl.boss;
        if (!bs) return;
        if (bs.invuln > 0) bs.invuln--;
        if (bs.flash > 0) bs.flash--;
        if (bs.kind === 'buzzsaw') { updateBaronBuzzsaw(bs, inp); return; }
        const floorY = 575;
        const rage = 1 + (bs.maxHp - bs.hp) * 0.16;

        if (bs.state === 'defeated') {
            bs.timer--;
            bs.vy = Math.min(bs.vy + 0.45, 12);
            bs.y = Math.min(floorY, bs.y + bs.vy);
            if (bs.timer % 8 === 0) {
                spawnParticles(bs.x + (Math.random() - 0.5) * 140, bs.y - 80 + (Math.random() - 0.5) * 90, '#fde047', 14, 6.5);
            }
            if (bs.timer <= 0 && !lvl.exitSpun) {
                lvl.exitSpun = true;
                finishStage();
            }
            return;
        }

        if (bs.state === 'intro') {
            bs.timer--;
            bs.facing = player.x < bs.x ? -1 : 1;
            if (bs.timer <= 0) { bs.state = 'leap'; bs.jumpsLeft = 3; bs.timer = 18; }
        } else if (bs.state === 'hurt') {
            bs.timer--;
            bs.vy = Math.min(bs.vy + 0.52, 14);
            bs.x = Math.max(120, Math.min(1240, bs.x + bs.vx));
            bs.y += bs.vy;
            if (bs.y >= floorY) { bs.y = floorY; bs.vy = 0; bs.vx *= 0.8; }
            if (bs.timer <= 0) {
                bs.state = (bs.hp <= 3 && (bs.hp % 2 === 1)) ? 'charge' : 'leap';
                bs.jumpsLeft = 3;
                bs.timer = 24;
                bs.facing = player.x < bs.x ? -1 : 1;
            }
        } else if (bs.state === 'leap') {
            if (bs.y >= floorY && bs.vy >= 0) {
                bs.y = floorY; bs.vy = 0; bs.vx = 0;
                bs.timer--;
                bs.facing = player.x < bs.x ? -1 : 1;
                if (bs.timer <= 0) {
                    if (bs.jumpsLeft > 0) {
                        bs.jumpsLeft--;
                        const dir = player.x < bs.x ? -1 : 1;
                        bs.facing = dir;
                        bs.vx = dir * (4.8 * rage);
                        bs.vy = -(13.5 + (bs.maxHp - bs.hp) * 0.8);
                        window.audio.sfxJump(true);
                        spawnParticles(bs.x, floorY, '#d97706', 12, 4.5);
                    } else {
                        bs.state = 'recover';
                        bs.timer = Math.max(48, 86 - (bs.maxHp - bs.hp) * 8);
                    }
                }
            } else {
                bs.vy = Math.min(bs.vy + 0.56, 15);
                bs.x += bs.vx;
                bs.y += bs.vy;
                if (bs.x < 120) { bs.x = 120; bs.vx = Math.abs(bs.vx); bs.facing = 1; }
                if (bs.x > 1240) { bs.x = 1240; bs.vx = -Math.abs(bs.vx); bs.facing = -1; }
                if (bs.y >= floorY) {
                    bs.y = floorY; bs.vy = 0; bs.vx = 0;
                    bs.timer = Math.max(16, 32 - (bs.maxHp - bs.hp) * 3);
                    shake = 10; window.audio.sfxGroundSlap();
                    spawnParticles(bs.x, floorY, '#d97706', 18, 6);
                }
            }
        } else if (bs.state === 'charge') {
            bs.timer--;
            if (bs.timer > 0) {
                // Telegraph stomp before charging!
                bs.facing = player.x < bs.x ? -1 : 1;
                if (bs.timer === 18) spawnFloat(bs.x, bs.y - 160, 'CHARGE!', '#f87171');
            } else {
                bs.vx = bs.facing * (7.2 * rage);
                bs.x += bs.vx;
                if (frame % 4 === 0) spawnParticles(bs.x - bs.facing * 45, floorY, '#fde047', 4, 3);
                if (bs.x <= 135 || bs.x >= 1225) {
                    bs.x = Math.max(135, Math.min(1225, bs.x));
                    bs.vx = 0; shake = 12; window.audio.sfxGroundSlap();
                    spawnParticles(bs.x, floorY - 60, '#fef08a', 18, 6);
                    bs.state = 'recover'; bs.timer = 68;
                }
            }
        } else if (bs.state === 'recover') {
            bs.timer--;
            if (bs.timer <= 0) {
                bs.state = 'leap';
                bs.jumpsLeft = 3;
                bs.timer = 20;
            }
        }

        // Player vs Chief Ironjaw Collision (Stomp his crown safely OR take damage on body contact!)
        const byCenter = bs.y - 86;
        const dx = Math.abs(player.x - bs.x);
        const dy = player.y - byCenter;
        if (dx < 76 && Math.abs(dy) < 84) {
            const isStomp = player.vy > -0.5 && dy < -34;
            if (isStomp && bs.invuln === 0) {
                player.vy = inp.jump ? -14.8 : -12.6;
                player.jumpsLeft = 1;
                damageBoss(bs, 'CROWN STOMP!');
            } else if (bs.invuln === 0 && bs.state !== 'hurt') {
                hurtPlayer();
            }
        }
    }

    function updateThrownPartner() {
        if (!thrownPartner) return;
        const tp = thrownPartner;
        tp.life--;
        if (!tp.returning && tp.life < 44) tp.returning = true;
        if (tp.returning) {
            tp.x += (player.x - tp.x) * 0.20;
            tp.y += (player.y - tp.y) * 0.20;
            tp.rot += 0.28;
            if (Math.hypot(player.x - tp.x, player.y - tp.y) < 38 || tp.life <= 0) {
                thrownPartner = null;
                updateHUD();
                return;
            }
        } else {
            tp.vy += 0.30;
            tp.x += tp.vx;
            tp.y += tp.vy;
            tp.rot += 0.34 * (tp.vx >= 0 ? 1 : -1);
            if (frame % 2 === 0) spawnParticles(tp.x, tp.y, '#7dd3fc', 1, 1.8);
        }

        // Collect Maple Syrup & G-O-L-D Letters along flight path!
        const acList = activeCave ? activeCave.acorns : lvl.acorns;
        const ltList = activeCave ? activeCave.letters : lvl.letters;
        for (const ac of acList) {
            if (!ac.got && Math.hypot(tp.x - ac.x, tp.y - ac.y) < 52) {
                collectSyrupJug(ac);
            }
        }
        for (const lt of ltList) {
            if (!lt.got && Math.hypot(tp.x - lt.x, tp.y - lt.y) < 56) collectGoldLetter(lt);
        }
        if (activeCave && activeCave.artifact && !activeCave.artifact.got && Math.hypot(tp.x - activeCave.artifact.x, tp.y - activeCave.artifact.y) < 62) {
            collectArtifact(activeCave.artifact);
        }

        // Smash Overworld Enemies & World Bosses mid-flight!
        if (!activeCave) {
            if (lvl.isBoss && lvl.boss && lvl.boss.state !== 'defeated' && lvl.boss.invuln === 0) {
                const bs = lvl.boss;
                const bossCy = bs.kind === 'buzzsaw' ? bs.y : (bs.y - 82);
                if (Math.hypot(tp.x - bs.x, tp.y - bossCy) < 88) {
                    damageBoss(bs, 'TAG SMASH!');
                    tp.returning = true;
                }
            }
            for (const en of lvl.enemies) {
                if (!en.alive) continue;
                const ey = en.kind === 'beetle' ? en.y - 28 : en.y;
                if (Math.hypot(tp.x - en.x, tp.y - ey) < 60) {
                    en.alive = false;
                    hitStop = 3; shake = 6;
                    window.audio.sfxStomp(); window.proInput.vibrate(20);
                    spawnParticles(en.x, ey, '#ffffff', 8, 5);
                    spawnParticles(en.x, ey, '#38bdf8', 14, 6);
                    spawnFloat(en.x, ey - 36, 'TAG SMASH!', '#7dd3fc');
                    tp.returning = true;
                }
            }
        }
    }

    function updateParticles() {
        for (let i = particles.length - 1; i >= 0; i--) {
            const pt = particles[i];
            pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.24; pt.life--;
            if (pt.life <= 0) particles.splice(i, 1);
        }
        for (let i = floatTexts.length - 1; i >= 0; i--) {
            floatTexts[i].y -= 1.1; floatTexts[i].life--;
            if (floatTexts[i].life <= 0) floatTexts.splice(i, 1);
        }
    }

    function updateCamera() {
        if (!player || !lvl) return;
        if (lvl.isBoss) {
            const targetX = Math.max(0, Math.min(lvl.length - viewW, player.x - viewW * 0.45));
            camX += (targetX - camX) * 0.10;
            camY += (0 - camY) * 0.12;
            return;
        }
        // TRUE DKC CAMERA TRACKING:
        // • Tight heroic zoom (viewH = 550 standard, pulling out to 610 for Buck/Cannons/Minecart/Swim)
        // • Wide forward lookahead (~67% of screen ahead of Barnaby!)
        // • Smooth vertical tracking (camY hugs ground near ~82% down screen & lifts smoothly into high canopy!)
        const desiredLook = player.facing * (player.ridingBuck ? 195 : (Math.abs(player.vx) > 5.5 ? 168 : 135));
        camLook += (desiredLook - camLook) * 0.055;
        const targetX = Math.max(0, Math.min(Math.max(0, lvl.length - viewW), player.x - viewW * 0.46 + camLook));
        camX += (targetX - camX) * 0.125;

        const maxCamY = lvl.isUnderwater ? Math.max(0, 700 - viewH) : Math.max(0, 648 - viewH);
        const minCamY = lvl.isUnderwater ? 0 : -45;
        const desiredY = player.y - viewH * (lvl.isUnderwater ? 0.54 : 0.66);
        const targetY = Math.max(minCamY, Math.min(maxCamY, desiredY));
        camY += (targetY - camY) * (player.grounded ? 0.115 : 0.088);
    }

    // ------------------------------------------------------------------------
    // RENDERING — CLEAN CINEMATIC SKY, TEXTURED HILLS, CAVES & GNARLED TREES!
    // ------------------------------------------------------------------------
    function lerp(a, b, t) { return a + (b - a) * t; }
    function lerpRgb(c1, c2, t) {
        return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
    }

    function drawSheetFrame(key, frameIdx, totalFrames, x, y, w, h, flipX = false, rot = 0, sx = 1, sy = 1) {
        if (!ready(key)) return;
        const im = IMG[key];
        const fw = im.naturalWidth / totalFrames;
        const fh = im.naturalHeight;
        const idx = ((Math.floor(frameIdx) % totalFrames) + totalFrames) % totalFrames;
        ctx.save();
        ctx.translate(x, y);
        if (rot) ctx.rotate(rot);
        ctx.scale((flipX ? -1 : 1) * sx, sy);
        ctx.drawImage(im, idx * fw, 0, fw, fh, -w * 0.5, -h * 0.5, w, h);
        ctx.restore();
    }

    function drawProp(key, x, y, w, h, flipX = false, rot = 0, sx = 1, sy = 1) {
        if (!ready(key)) return;
        ctx.save();
        ctx.translate(x, y);
        if (rot) ctx.rotate(rot);
        ctx.scale((flipX ? -1 : 1) * sx, sy);
        ctx.drawImage(IMG[key], -w * 0.5, -h * 0.5, w, h);
        ctx.restore();
    }

    function drawCedarLog(x, y, scale = 1) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.22);
        ctx.scale(scale, scale);
        // Subtle warm highlight behind log
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 26);
        g.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
        g.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
        // Rounded cedar log bark cylinder
        const bg = ctx.createLinearGradient(0, -11, 0, 11);
        bg.addColorStop(0, '#925114'); bg.addColorStop(0.55, '#6b360c'); bg.addColorStop(1, '#3b1c06');
        ctx.fillStyle = bg; ctx.strokeStyle = '#1f0d03'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.roundRect(-21, -11, 36, 22, 8); ctx.fill(); ctx.stroke();
        // Wood bark grain ridges
        ctx.strokeStyle = 'rgba(24, 10, 3, 0.55)'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-14, -4); ctx.lineTo(4, -4);
        ctx.moveTo(-10, 4);  ctx.lineTo(6, 4);
        ctx.stroke();
        // Cut cedar end with warm sapwood & growth ring
        ctx.fillStyle = '#fde68a'; ctx.strokeStyle = '#3b1c06'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(13, 0, 7, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(13, 0, 3.6, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
        // Tiny fresh green beaver-twig sprout on top
        ctx.fillStyle = '#22c55e'; ctx.strokeStyle = '#14532d'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(-5, -14, 7, 3.8, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
    }

    function drawCollectibleItem(ac, sx, sy, w, h) {
        const bob = Math.sin(frame * 0.08 + ac.x * 0.02) * 4.5;
        if (ac.mode === 'log') drawCedarLog(sx, sy + bob, w / 29);
        else drawProp('syrup', sx, sy + bob, w, h);
    }

    function drawArtifactIcon(artDef, x, y, size, unlocked = true, wallShadow = false) {
        if (!ready('artifacts') || !artDef) return;
        const im = IMG.artifacts;
        const cw = im.naturalWidth / 6;
        const ch = im.naturalHeight / 2;
        ctx.save();
        if (!unlocked) {
            ctx.filter = 'brightness(0) opacity(0.30)';
            ctx.drawImage(im, artDef.col * cw, artDef.row * ch, cw, ch, x - size * 0.5, y - size * 0.5, size, size);
        } else {
            if (wallShadow) {
                ctx.save();
                ctx.filter = 'brightness(0) opacity(0.45)';
                ctx.drawImage(im, artDef.col * cw, artDef.row * ch, cw, ch, x - size * 0.5 + 4, y - size * 0.5 + 7, size, size);
                ctx.restore();
            }
            ctx.drawImage(im, artDef.col * cw, artDef.row * ch, cw, ch, x - size * 0.5, y - size * 0.5, size, size);
        }
        ctx.restore();
    }

    function drawContactShadow(worldX, entityBottomY, width) {
        let gy = null;
        if (activeCave) {
            gy = activeCave.floorY;
        } else {
            for (const br of lvl.branches) {
                if (worldX >= br.x - 8 && worldX <= br.x + br.w + 8 && br.y >= entityBottomY - 12) {
                    if (gy === null || br.y < gy) gy = br.y;
                }
            }
            const bl = sampleCliffTop(worldX);
            if (bl && bl.y >= entityBottomY - 12 && (gy === null || bl.y < gy)) gy = bl.y;
            const t = lvl.sampleTerrain(worldX);
            if (t && t.y >= entityBottomY - 12 && (gy === null || t.y < gy)) gy = t.y;
        }
        if (gy === null) return;
        const h = Math.max(0, gy - entityBottomY);
        if (h > 250) return;
        const f = Math.max(0.24, 1 - h / 250);
        ctx.save();
        ctx.fillStyle = `rgba(6, 14, 9, ${(0.44 * f).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(worldX - camX, gy - camY + 3, width * 0.5 * f, 7.5 * f, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // Clean, Uncluttered Stage-Themed Parallax Backdrop (1-1 Day->Dusk, 1-2 Storm->Sunrise, 1-3 Cavern, 1-4 Rapids, 1-5 Hydro-Dam, 1-B Boss!)
    function drawSkyAndParallax(prog) {
        if (lvl.theme === 'rapids') {
            ctx.fillStyle = '#062c3a';
            ctx.fillRect(0, 0, viewW, viewH);
            if (ready('bg_rapids')) {
                const im = IMG.bg_rapids;
                const scale = Math.max(viewH / im.naturalHeight, 1);
                const dw = im.naturalWidth * scale;
                const dh = im.naturalHeight * scale;
                const scrollX = camX * 0.24;
                const tileStart = Math.floor(scrollX / dw) - 1;
                ctx.save();
                ctx.globalAlpha = 0.92;
                for (let ti = tileStart; ti <= tileStart + Math.ceil(viewW / dw) + 3; ti++) {
                    const x = Math.floor(ti * dw - scrollX);
                    ctx.save();
                    if (Math.abs(ti) % 2 === 1) {
                        ctx.translate(x + Math.ceil(dw) + 1, 0);
                        ctx.scale(-1, 1);
                        ctx.drawImage(im, 0, 0, Math.ceil(dw) + 1, Math.ceil(dh));
                    } else {
                        ctx.drawImage(im, x, 0, Math.ceil(dw) + 1, Math.ceil(dh));
                    }
                    ctx.restore();
                }
                ctx.restore();
            }
            // Rippling river surface band along top of underwater level!
            const surfGrad = ctx.createLinearGradient(0, 0, 0, 82);
            surfGrad.addColorStop(0, 'rgba(186, 230, 253, 0.58)');
            surfGrad.addColorStop(1, 'rgba(14, 116, 144, 0)');
            ctx.fillStyle = surfGrad;
            ctx.fillRect(0, 0, viewW, 82);
            return;
        }
        if (lvl.theme === 'dam_canyon') {
            ctx.fillStyle = '#1e3a4c';
            ctx.fillRect(0, 0, viewW, viewH);
            if (ready('bg_dam_canyon')) {
                const im = IMG.bg_dam_canyon;
                const scale = Math.max(viewH / im.naturalHeight, 1);
                const dw = im.naturalWidth * scale;
                const dh = im.naturalHeight * scale;
                const scrollX = camX * 0.22;
                const tileStart = Math.floor(scrollX / dw) - 1;
                ctx.save();
                ctx.globalAlpha = 0.90;
                for (let ti = tileStart; ti <= tileStart + Math.ceil(viewW / dw) + 3; ti++) {
                    const x = Math.floor(ti * dw - scrollX);
                    ctx.save();
                    if (Math.abs(ti) % 2 === 1) {
                        ctx.translate(x + Math.ceil(dw) + 1, 0);
                        ctx.scale(-1, 1);
                        ctx.drawImage(im, 0, 0, Math.ceil(dw) + 1, Math.ceil(dh));
                    } else {
                        ctx.drawImage(im, x, 0, Math.ceil(dw) + 1, Math.ceil(dh));
                    }
                    ctx.restore();
                }
                ctx.restore();
            }
            // Soft sunlit waterfall mist near bottom of gorges
            const mist = ctx.createLinearGradient(0, viewH - 170, 0, viewH);
            mist.addColorStop(0, 'rgba(224, 242, 254, 0)');
            mist.addColorStop(1, 'rgba(224, 242, 254, 0.36)');
            ctx.fillStyle = mist;
            ctx.fillRect(0, viewH - 170, viewW, 170);
            return;
        }
        if (lvl.theme === 'boss_dam') {
            const bg = ctx.createLinearGradient(0, 0, 0, viewH);
            bg.addColorStop(0, '#1c1008'); bg.addColorStop(1, '#3b210e');
            ctx.fillStyle = bg; ctx.fillRect(0, 0, viewW, viewH);
            // Heavy timber hydro-dam interior beams & warm flickering wall torches!
            ctx.fillStyle = '#4a260b';
            for (const bx of [80, 380, 680, 980, 1280]) ctx.fillRect(bx - camX, 0, 26, viewH);
            ctx.fillRect(0, 74, viewW, 24);
            for (const tx of [230, 530, 830, 1130]) {
                const sx = tx - camX;
                const flick = 0.88 + Math.sin(frame * 0.18 + tx) * 0.12;
                const tg = ctx.createRadialGradient(sx, 250, 14, sx, 250, 185 * flick);
                tg.addColorStop(0, 'rgba(251, 146, 60, 0.44)');
                tg.addColorStop(1, 'rgba(251, 146, 60, 0)');
                ctx.fillStyle = tg;
                ctx.beginPath(); ctx.arc(sx, 250, 185 * flick, 0, Math.PI * 2); ctx.fill();
            }
            return;
        }
        if (lvl.theme === 'sawmill' || lvl.theme === 'logflume') {
            ctx.fillStyle = lvl.theme === 'logflume' ? '#164e63' : '#2c2214';
            ctx.fillRect(0, 0, viewW, viewH);
            if (ready('bg_sawmill')) {
                const im = IMG.bg_sawmill;
                const scale = Math.max(viewH / im.naturalHeight, 1);
                const dw = im.naturalWidth * scale;
                const dh = im.naturalHeight * scale;
                const scrollX = camX * 0.22;
                const tileStart = Math.floor(scrollX / dw) - 1;
                ctx.save();
                ctx.globalAlpha = 0.92;
                for (let ti = tileStart; ti <= tileStart + Math.ceil(viewW / dw) + 3; ti++) {
                    const x = Math.floor(ti * dw - scrollX);
                    ctx.save();
                    if (Math.abs(ti) % 2 === 1) {
                        ctx.translate(x + Math.ceil(dw) + 1, 0);
                        ctx.scale(-1, 1);
                        ctx.drawImage(im, 0, 0, Math.ceil(dw) + 1, Math.ceil(dh));
                    } else {
                        ctx.drawImage(im, x, 0, Math.ceil(dw) + 1, Math.ceil(dh));
                    }
                    ctx.restore();
                }
                ctx.restore();
            }
            if (lvl.theme === 'logflume') {
                const wWash = ctx.createLinearGradient(0, 0, 0, viewH);
                wWash.addColorStop(0, 'rgba(14, 165, 233, 0.14)');
                wWash.addColorStop(0.75, 'rgba(14, 116, 144, 0.08)');
                wWash.addColorStop(1, 'rgba(224, 242, 254, 0.42)');
                ctx.fillStyle = wWash; ctx.fillRect(0, 0, viewW, viewH);
            } else {
                const sWash = ctx.createLinearGradient(0, 0, 0, viewH);
                sWash.addColorStop(0, 'rgba(251, 191, 36, 0.10)');
                sWash.addColorStop(1, 'rgba(41, 20, 4, 0.22)');
                ctx.fillStyle = sWash; ctx.fillRect(0, 0, viewW, viewH);
            }
            return;
        }
        if (lvl.theme === 'minecart' || lvl.theme === 'boss_sawmill') {
            ctx.fillStyle = '#1a1109';
            ctx.fillRect(0, 0, viewW, viewH);
            if (ready('bg_minecart')) {
                const im = IMG.bg_minecart;
                const scale = Math.max(viewH / im.naturalHeight, 1);
                const dw = im.naturalWidth * scale;
                const dh = im.naturalHeight * scale;
                const scrollX = camX * 0.20;
                const tileStart = Math.floor(scrollX / dw) - 1;
                ctx.save();
                ctx.globalAlpha = lvl.theme === 'boss_sawmill' ? 0.80 : 0.92;
                for (let ti = tileStart; ti <= tileStart + Math.ceil(viewW / dw) + 3; ti++) {
                    const x = Math.floor(ti * dw - scrollX);
                    ctx.save();
                    if (Math.abs(ti) % 2 === 1) {
                        ctx.translate(x + Math.ceil(dw) + 1, 0);
                        ctx.scale(-1, 1);
                        ctx.drawImage(im, 0, 0, Math.ceil(dw) + 1, Math.ceil(dh));
                    } else {
                        ctx.drawImage(im, x, 0, Math.ceil(dw) + 1, Math.ceil(dh));
                    }
                    ctx.restore();
                }
                ctx.restore();
            }
            if (lvl.theme === 'boss_sawmill') {
                const fGrad = ctx.createLinearGradient(0, 0, 0, viewH);
                fGrad.addColorStop(0, 'rgba(45, 14, 6, 0.45)');
                fGrad.addColorStop(1, 'rgba(180, 60, 12, 0.28)');
                ctx.fillStyle = fGrad; ctx.fillRect(0, 0, viewW, viewH);
            }
            return;
        }
        if (lvl.theme === 'cavern' || lvl.theme === 'lantern_mine') {
            ctx.fillStyle = '#0c1020';
            ctx.fillRect(0, 0, viewW, viewH);
            if (ready('bg_mines')) {
                const im = IMG.bg_mines;
                const scale = Math.max(viewH / im.naturalHeight, 1);
                const dw = im.naturalWidth * scale;
                const dh = im.naturalHeight * scale;
                const off = -((camX * 0.22) % dw);
                ctx.save();
                ctx.globalAlpha = 0.86;
                const tileStart = Math.floor((camX * 0.20) / dw) - 1;
                for (let ti = tileStart; ti <= tileStart + Math.ceil(viewW / dw) + 3; ti++) {
                    const x = Math.floor(ti * dw - camX * 0.20);
                    ctx.save();
                    if (Math.abs(ti) % 2 === 1) {
                        ctx.translate(x + Math.ceil(dw) + 1, 0);
                        ctx.scale(-1, 1);
                        ctx.drawImage(im, 0, 0, Math.ceil(dw) + 1, Math.ceil(dh));
                    } else {
                        ctx.drawImage(im, x, 0, Math.ceil(dw) + 1, Math.ceil(dh));
                    }
                    ctx.restore();
                }
                ctx.restore();
            }
            ctx.fillStyle = 'rgba(12, 16, 36, 0.28)';
            ctx.fillRect(0, 0, viewW, viewH);
            ctx.save();
            ctx.fillStyle = '#141826';
            const stOff = -((camX * 0.45) % 240);
            ctx.beginPath();
            ctx.moveTo(-240, 0);
            for (let sx = stOff - 240; sx < viewW + 260; sx += 120) {
                ctx.lineTo(sx + 40, 56);
                ctx.lineTo(sx + 65, 22);
                ctx.lineTo(sx + 100, 68);
                ctx.lineTo(sx + 120, 26);
            }
            ctx.lineTo(viewW + 260, 0);
            ctx.closePath(); ctx.fill();
            ctx.restore();
            return;
        }

        let topCol, botCol;
        if (lvl.theme === 'storm_sunrise') {
            const rise = Math.max(0, Math.min(1, (prog - 0.72) / 0.24));
            topCol = lerpRgb([11, 24, 48], [218, 108, 68], rise);
            botCol = lerpRgb([24, 52, 72], [254, 215, 130], rise);
        } else if (prog < 0.55) {
            const t = prog / 0.55;
            topCol = lerpRgb([48, 152, 208], [180, 96, 56], t);
            botCol = lerpRgb([184, 238, 194], [250, 196, 118], t);
        } else {
            const t = (prog - 0.55) / 0.45;
            topCol = lerpRgb([180, 96, 56], [16, 28, 58], t);
            botCol = lerpRgb([250, 196, 118], [38, 66, 92], t);
        }
        const sky = ctx.createLinearGradient(0, 0, 0, viewH);
        sky.addColorStop(0, topCol); sky.addColorStop(1, botCol);
        ctx.fillStyle = sky; ctx.fillRect(0, 0, viewW, viewH);

        if (ready('bg_canopy')) {
            const im = IMG.bg_canopy;
            const scale = Math.max(viewH / im.naturalHeight, 1);
            const dw = im.naturalWidth * scale;
            const dh = im.naturalHeight * scale;
            const scrollX = camX * 0.22;
            const bgY = Math.min(0, Math.max(viewH - dh, -Math.round((camY + 45) * 0.55)));
            const tileStart = Math.floor(scrollX / dw) - 1;
            ctx.save();
            ctx.globalAlpha = lvl.theme === 'storm_sunrise' ? 0.78 : 0.88;
            for (let ti = tileStart; ti <= tileStart + Math.ceil(viewW / dw) + 3; ti++) {
                const x = Math.floor(ti * dw - scrollX);
                ctx.save();
                if (Math.abs(ti) % 2 === 1) {
                    ctx.translate(x + Math.ceil(dw) + 1, bgY);
                    ctx.scale(-1, 1);
                    ctx.drawImage(im, 0, 0, Math.ceil(dw) + 1, Math.ceil(dh));
                } else {
                    ctx.drawImage(im, x, bgY, Math.ceil(dw) + 1, Math.ceil(dh));
                }
                ctx.restore();
            }
            ctx.restore();
        }

        if (lvl.theme === 'storm_sunrise') {
            const rise = Math.max(0, Math.min(1, (prog - 0.72) / 0.24));
            if (rise < 0.8) {
                ctx.fillStyle = `rgba(8, 22, 46, ${(0.52 * (1 - rise)).toFixed(2)})`;
                ctx.fillRect(0, 0, viewW, viewH);
            }
            if (rise > 0.15) {
                ctx.fillStyle = `rgba(251, 146, 60, ${(0.28 * rise).toFixed(2)})`;
                ctx.fillRect(0, 0, viewW, viewH);
            }
            if (lightningAlpha > 0.02) {
                ctx.fillStyle = `rgba(240, 249, 255, ${lightningAlpha.toFixed(2)})`;
                ctx.fillRect(0, 0, viewW, viewH);
            }
        } else if (prog > 0.35) {
            const wash = prog < 0.65
                ? `rgba(217, 119, 6, ${((prog - 0.35) * 0.55).toFixed(2)})`
                : `rgba(10, 22, 48, ${(0.18 + (prog - 0.65) * 0.92).toFixed(2)})`;
            ctx.fillStyle = wash; ctx.fillRect(0, 0, viewW, viewH);
        } else {
            ctx.save();
            ctx.fillStyle = 'rgba(254, 249, 195, 0.065)';
            const bOff = -((camX * 0.28) % 480);
            for (let bx = bOff - 200; bx < viewW + 400; bx += 480) {
                ctx.beginPath();
                ctx.moveTo(bx, 0); ctx.lineTo(bx + 110, 0);
                ctx.lineTo(bx - 90, viewH); ctx.lineTo(bx - 210, viewH);
                ctx.closePath(); ctx.fill();
            }
            ctx.restore();
        }

        ctx.save();
        ctx.fillStyle = (lvl.theme === 'storm_sunrise' || prog > 0.6) ? 'rgba(6, 20, 18, 0.72)' : 'rgba(10, 42, 22, 0.55)';
        const leafOff = -((camX * 0.36) % 240);
        ctx.beginPath();
        ctx.moveTo(-240, 0);
        for (let lx = leafOff - 240; lx < viewW + 260; lx += 120) {
            ctx.quadraticCurveTo(lx + 60, 42, lx + 120, 14);
        }
        ctx.lineTo(viewW + 260, 0);
        ctx.closePath(); ctx.fill();
        ctx.restore();
    }

    // Rich Textured Rolling Jungle Hills + Organic Lush Moss Turf (Zero saw-tooth spikes!)
    function drawContinuousTerrain() {
        for (const seg of lvl.segments) {
            const pts = seg.points;
            const minX = pts[0].x, maxX = pts[pts.length - 1].x;
            if (maxX - camX < -100 || minX - camX > viewW + 100) continue;

            const startX = Math.max(minX, Math.floor((camX - 60) / 16) * 16);
            const endX = Math.min(maxX, Math.ceil((camX + viewW + 60) / 16) * 16);

            const ridge = [];
            for (let wx = startX; wx <= endX; wx += 16) {
                const s = lvl.sampleTerrain(wx);
                if (s) ridge.push({ x: wx - camX, y: s.y - camY, wx });
            }
            const lastS = lvl.sampleTerrain(endX);
            if (lastS) ridge.push({ x: endX - camX, y: lastS.y - camY, wx: endX });
            if (ridge.length < 2) continue;

            if (lvl.theme === 'minecart') {
                // AUTHENTIC WOODEN MINE TRESTLES + GLEAMING STEEL RAILS (Level 2-2 Minecart Madness!)
                ctx.save();
                // 1. Vertical wooden trestle pilings & X-braces plunging into the gold mine chasm!
                const firstPost = Math.ceil(startX / 110) * 110;
                for (let wx = firstPost; wx <= endX; wx += 110) {
                    const s = lvl.sampleTerrain(wx);
                    if (!s) continue;
                    const px = wx - camX, py = s.y - camY;
                    ctx.fillStyle = '#4a250a'; ctx.strokeStyle = '#1e0e04'; ctx.lineWidth = 2.5;
                    ctx.fillRect(px - 10, py + 12, 20, viewH - py + 80);
                    ctx.strokeRect(px - 10, py + 12, 20, viewH - py + 80);
                    // Cross-bracing X-beams to next piling
                    const sNext = lvl.sampleTerrain(wx + 110);
                    if (sNext) {
                        const nx = wx + 110 - camX, ny = sNext.y - camY;
                        ctx.strokeStyle = '#5c3111'; ctx.lineWidth = 6;
                        ctx.beginPath();
                        ctx.moveTo(px, py + 32); ctx.lineTo(nx, ny + 145);
                        ctx.moveTo(nx, ny + 32); ctx.lineTo(px, py + 145);
                        ctx.moveTo(px, py + 145); ctx.lineTo(nx, ny + 260);
                        ctx.stroke();
                    }
                }
                // 2. Heavy horizontal cedar rail deck beam + timber crossties
                ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                ctx.strokeStyle = '#291204'; ctx.lineWidth = 26;
                ctx.beginPath(); ridge.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y + 12) : ctx.lineTo(p.x, p.y + 12)); ctx.stroke();
                ctx.strokeStyle = '#7c3f14'; ctx.lineWidth = 18;
                ctx.beginPath(); ridge.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y + 10) : ctx.lineTo(p.x, p.y + 10)); ctx.stroke();
                // 3. Gleaming twin-highlight steel minecart rail right along the top edge!
                ctx.strokeStyle = '#334155'; ctx.lineWidth = 10;
                ctx.beginPath(); ridge.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y + 1) : ctx.lineTo(p.x, p.y + 1)); ctx.stroke();
                ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4;
                ctx.beginPath(); ridge.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y - 2) : ctx.lineTo(p.x, p.y - 2)); ctx.stroke();
                ctx.restore();
                continue;
            }

            // 1. Textured Soil, Rocks & Roots Fill
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(ridge[0].x, viewH + 160);
            for (const p of ridge) ctx.lineTo(p.x, p.y);
            ctx.lineTo(ridge[ridge.length - 1].x, viewH + 160);
            ctx.closePath();

            ctx.save();
            ctx.translate(-camX, -camY);
            ctx.fillStyle = (lvl.theme === 'cavern' || lvl.theme === 'rapids' || lvl.theme === 'lantern_mine') ? cavernPattern : soilPattern;
            ctx.fill();
            ctx.restore();

            // Depth vignette toward bottom of hill + soft under-turf shadow
            ctx.clip();
            const depthGrad = ctx.createLinearGradient(0, 500 - camY, 0, viewH + 40);
            depthGrad.addColorStop(0, 'rgba(0,0,0,0.08)');
            depthGrad.addColorStop(1, 'rgba(10, 5, 2, 0.72)');
            ctx.fillStyle = depthGrad;
            ctx.fillRect(ridge[0].x - 10, 0, (ridge[ridge.length - 1].x - ridge[0].x) + 20, viewH + 160);

            ctx.strokeStyle = 'rgba(18, 9, 4, 0.58)';
            ctx.lineWidth = 24;
            ctx.beginPath();
            ridge.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y + 20) : ctx.lineTo(p.x, p.y + 20));
            ctx.stroke();
            ctx.restore();

            // 2. Surface Cap (Cavern Slate, Teal Riverbed, Cedar Sawmill Deck, or Emerald Jungle Grass!)
            ctx.save();
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            const isCav = (lvl.theme === 'cavern' || lvl.theme === 'lantern_mine');
            const isRap = (lvl.theme === 'rapids');
            const isMill = (lvl.theme === 'sawmill' || lvl.theme === 'boss_sawmill');
            ctx.strokeStyle = isRap ? '#0f3d3e' : (isCav ? '#1e293b' : (isMill ? '#451a03' : '#14532d')); ctx.lineWidth = 26;
            ctx.beginPath();
            ridge.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y + 8) : ctx.lineTo(p.x, p.y + 8));
            ctx.stroke();

            ctx.strokeStyle = isRap ? '#157a6e' : (isCav ? '#475569' : (isMill ? '#92400e' : '#16a34a')); ctx.lineWidth = 17;
            ctx.beginPath();
            ridge.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y + 2) : ctx.lineTo(p.x, p.y + 2));
            ctx.stroke();

            ctx.strokeStyle = isRap ? '#5eead4' : (isCav ? '#94a3b8' : (isMill ? '#fbbf24' : '#4ade80')); ctx.lineWidth = 5;
            ctx.beginPath();
            ridge.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y - 3) : ctx.lineTo(p.x, p.y - 3));
            ctx.stroke();

            for (let i = 1; i < ridge.length - 1; i += 2) {
                const p = ridge[i];
                ctx.fillStyle = isRap ? '#0f5c57' : (isCav ? '#334155' : (isMill ? '#78350f' : '#15803d'));
                ctx.beginPath(); ctx.arc(p.x, p.y + 14, 9 + (p.wx % 5), 0, Math.PI); ctx.fill();
                if (!isCav && !isRap && !isMill && p.wx % 112 === 0) {
                    ctx.fillStyle = (p.wx % 224 === 0) ? '#facc15' : '#f87171';
                    ctx.beginPath(); ctx.arc(p.x, p.y - 4, 3.8, 0, Math.PI * 2); ctx.fill();
                }
            }
            ctx.restore();
        }
    }

    // Gnarled Bark-Textured Canopy Tree Decks (No more flat brown pipes!)
    function drawCanopyBranches() {
        for (const br of lvl.branches) {
            const bx = br.x - camX;
            const by = br.y - camY;
            if (bx + br.w < -140 || bx > viewW + 140) continue;

            ctx.save();
            if (br.hasTrunk) {
                const midX = bx + br.w * 0.5;
                // Curved gnarled trunk with flared jungle roots!
                const tGrad = ctx.createLinearGradient(midX - 38, 0, midX + 38, 0);
                tGrad.addColorStop(0, '#271408');
                tGrad.addColorStop(0.38, '#5c3419');
                tGrad.addColorStop(0.7, '#3f220e');
                tGrad.addColorStop(1, '#1c0e05');
                ctx.fillStyle = tGrad;
                ctx.beginPath();
                ctx.moveTo(midX - 32, by + 16);
                ctx.quadraticCurveTo(midX - 28, by + 180, midX - 58, by + 400);
                ctx.lineTo(midX + 58, by + 400);
                ctx.quadraticCurveTo(midX + 28, by + 180, midX + 32, by + 16);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = '#180c04'; ctx.lineWidth = 3; ctx.stroke();

                // Vertical bark grain grooves
                ctx.strokeStyle = 'rgba(20, 10, 4, 0.45)'; ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.moveTo(midX - 10, by + 28); ctx.quadraticCurveTo(midX - 14, by + 160, midX - 22, by + 350);
                ctx.moveTo(midX + 12, by + 36); ctx.quadraticCurveTo(midX + 8, by + 170, midX + 18, by + 340);
                ctx.stroke();

                // Organic curved wooden boughs holding up the canopy deck
                ctx.strokeStyle = '#4a2912'; ctx.lineWidth = 16; ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(midX - 18, by + 84); ctx.quadraticCurveTo(midX - 54, by + 34, bx + 28, by + 18);
                ctx.moveTo(midX + 18, by + 84); ctx.quadraticCurveTo(midX + 54, by + 34, bx + br.w - 28, by + 18);
                ctx.stroke();
            }

            // Upper Express Minecart Rail Styling (Level 2-2!)
            if (br.isRail) {
                ctx.fillStyle = '#5c3111'; ctx.strokeStyle = '#241004'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.roundRect(bx, by + 4, br.w, 18, 5); ctx.fill(); ctx.stroke();
                for (let tx = bx + 20; tx < bx + br.w - 16; tx += 36) {
                    ctx.fillStyle = '#3b1c06'; ctx.fillRect(tx, by + 6, 8, 14);
                }
                ctx.fillStyle = '#475569'; ctx.fillRect(bx, by - 2, br.w, 8);
                ctx.fillStyle = '#f8fafc'; ctx.fillRect(bx + 2, by - 2, br.w - 4, 3);
                ctx.restore();
                continue;
            }

            // Hanging leafy jungle vines draping gently beneath the deck!
            ctx.strokeStyle = '#15803d'; ctx.lineWidth = 3;
            for (let vx = bx + 24; vx < bx + br.w - 20; vx += 62) {
                const vLen = 36 + ((vx + br.x) % 34);
                const sway = Math.sin(frame * 0.04 + vx * 0.03) * 6;
                ctx.beginPath();
                ctx.moveTo(vx, by + 24);
                ctx.quadraticCurveTo(vx + sway, by + 24 + vLen * 0.5, vx + sway * 1.4, by + 24 + vLen);
                ctx.stroke();
            }

            // Carved Timber Log Deck with Plank Seams & Rounded Moss Cap!
            ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6;
            const dGrad = ctx.createLinearGradient(0, by, 0, by + 30);
            dGrad.addColorStop(0, '#925114'); dGrad.addColorStop(0.55, '#6b380d'); dGrad.addColorStop(1, '#3d1d06');
            ctx.fillStyle = dGrad;
            ctx.beginPath(); ctx.roundRect(bx, by, br.w, 30, 12); ctx.fill();
            ctx.shadowBlur = 0;

            ctx.strokeStyle = '#241004'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.roundRect(bx, by, br.w, 30, 12); ctx.stroke();

            // Wooden plank vertical joints & nails
            ctx.strokeStyle = 'rgba(30, 14, 4, 0.5)'; ctx.lineWidth = 2;
            for (let px = bx + 42; px < bx + br.w - 20; px += 42) {
                ctx.beginPath(); ctx.moveTo(px, by + 8); ctx.lineTo(px, by + 28); ctx.stroke();
            }

            // Overhanging vibrant moss & grass lip on top
            ctx.fillStyle = '#16a34a';
            ctx.beginPath(); ctx.roundRect(bx + 2, by - 4, br.w - 4, 12, 6); ctx.fill();
            ctx.fillStyle = '#4ade80';
            ctx.beginPath(); ctx.roundRect(bx + 10, by - 4, br.w - 20, 5, 3); ctx.fill();
            ctx.restore();
        }
    }

    // TRUE HIDDEN BACKSIDE CLIFF BLUFFS:
    // • When UNSMASHED (falseWall && !smashed): completely solid seamless earthen cliff wall with only a subtle hairline rock crack!
    // • When SMASHED (or Cave 0 Acorn Hoard): reveals the deep dark recessed walk-in cave mouth tucked under the mossy overhang!
    function drawCliffBluffs(layerMode) {
        if (!lvl.cliffBluffs) return;
        for (const bl of lvl.cliffBluffs) {
            const bx = bl.x - camX;
            const bw = bl.w;
            if (bx + bw < -120 || bx > viewW + 120) continue;
            const topY = bl.topY - camY;
            const flY = bl.floorY - camY;
            const rightX = bx + bw;

            // BUCK SINKING FIX: Render bluff BEHIND player whenever running ON TOP, and OVER player ONLY when walking underneath an open cave!
            const playerUnder = bl.smashed && player && (player.y + 34) > bl.topY + 55 && player.x > bl.x + bl.w - 140 && player.x < bl.x + bl.w + 80;
            if (layerMode === 'front_behind' && playerUnder) continue;
            if (layerMode === 'front_over' && !playerUnder) continue;

            if (layerMode === 'back') {
                // Only render dark interior cave recess when the cave is OPEN / SMASHED!
                if (!bl.smashed) continue;
                ctx.save();
                const caveGrad = ctx.createLinearGradient(rightX - 110, flY, rightX + 14, flY);
                caveGrad.addColorStop(0, '#050302');
                caveGrad.addColorStop(0.65, '#120a05');
                caveGrad.addColorStop(1, 'rgba(18, 10, 5, 0)');
                ctx.fillStyle = caveGrad;
                ctx.beginPath();
                ctx.moveTo(rightX - 105, flY + 8);
                ctx.lineTo(rightX - 105, topY + 26);
                ctx.lineTo(rightX + 8, topY + 34);
                ctx.lineTo(rightX + 10, flY + 8);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
                continue;
            }

            // FOREGROUND CLIFF BLUFF BODY
            ctx.save();
            ctx.beginPath();
            if (bl.rampLeft) {
                ctx.moveTo(bx, flY + 18);
                const steps = 14;
                for (let i = 0; i <= steps; i++) {
                    const t = i / steps;
                    const mu = (1 - Math.cos(t * Math.PI)) * 0.5;
                    ctx.lineTo(bx + t * bl.rampW, flY + (topY - flY) * mu);
                }
            } else {
                ctx.moveTo(bx, flY + 18);
                ctx.lineTo(bx, topY);
            }
            ctx.lineTo(rightX, topY);

            if (!bl.smashed) {
                // SOLID FALSE EARTHEN WALL going straight down to the ground — cave is 100% HIDDEN!
                ctx.lineTo(rightX + 2, flY + 18);
            } else {
                // OPEN / SMASHED overhang revealing the walk-in dark cave mouth underneath!
                ctx.quadraticCurveTo(rightX + 10, topY + 24, rightX - 18, topY + 42);
                ctx.lineTo(rightX - 78, topY + 46);
                ctx.quadraticCurveTo(rightX - 96, topY + 86, rightX - 94, flY + 18);
            }
            ctx.closePath();

            ctx.save();
            ctx.translate(-camX, -camY);
            ctx.fillStyle = (lvl.theme === 'cavern') ? cavernPattern : soilPattern;
            ctx.fill();
            ctx.restore();

            ctx.strokeStyle = 'rgba(18, 9, 4, 0.72)';
            ctx.lineWidth = 4;
            ctx.stroke();

            // Subtle DKC-style hairline rock crack on an unsmashed false wall (looks solid at a glance, rewards sharp eyes!)
            if (!bl.smashed) {
                ctx.strokeStyle = 'rgba(14, 7, 3, 0.72)';
                ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.moveTo(rightX - 18, topY + 34);
                ctx.lineTo(rightX - 8, topY + 62);
                ctx.lineTo(rightX - 22, topY + 92);
                ctx.lineTo(rightX - 10, flY - 12);
                ctx.stroke();
                ctx.strokeStyle = 'rgba(185, 145, 95, 0.28)';
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.moveTo(rightX - 16, topY + 35);
                ctx.lineTo(rightX - 6, topY + 63);
                ctx.lineTo(rightX - 20, topY + 93);
                ctx.stroke();
            }

            // Seamless Moss & Grass Cap over the ramp & hilltop
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            const drawGrassCurve = (yOff, color, width) => {
                ctx.strokeStyle = color; ctx.lineWidth = width;
                ctx.beginPath();
                if (bl.rampLeft) {
                    const steps = 14;
                    for (let i = 0; i <= steps; i++) {
                        const t = i / steps;
                        const mu = (1 - Math.cos(t * Math.PI)) * 0.5;
                        const px = bx + t * bl.rampW;
                        const py = flY + (topY - flY) * mu + yOff;
                        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
                    }
                } else {
                    ctx.moveTo(bx, topY + yOff);
                }
                ctx.lineTo(rightX + 4, topY + yOff);
                ctx.stroke();
            };
            const isCav = (lvl.theme === 'cavern');
            drawGrassCurve(8, isCav ? '#1e293b' : '#14532d', 24);
            drawGrassCurve(2, isCav ? '#475569' : '#16a34a', 16);
            drawGrassCurve(-3, isCav ? '#94a3b8' : '#4ade80', 5);

            // Draping ivy vines once open (or faintly framing the cliff lip)
            ctx.strokeStyle = '#15803d'; ctx.lineWidth = 3;
            for (let vx = rightX - 24; vx <= rightX - 4; vx += 10) {
                const sway = Math.sin(frame * 0.045 + vx * 0.05) * 4;
                ctx.beginPath();
                ctx.moveTo(vx, topY + 24);
                ctx.quadraticCurveTo(vx + sway, topY + 50, vx + sway * 1.2, topY + 68);
                ctx.stroke();
            }
            ctx.restore();
        }
    }

    // Grounded 2D Side-View Canadian Beaver Dam Lodge planted flush onto the emerald grass line!
    function drawBeaverDamLodge(sx, groundY, scale = 1) {
        const w = 368 * scale;
        const h = 226 * scale;

        ctx.save();
        // 1. Soft dark contact shadow planted right along the grass rim beneath the logs & stones
        ctx.fillStyle = 'rgba(10, 26, 10, 0.44)';
        ctx.beginPath();
        ctx.ellipse(sx, groundY + 4 * scale, 184 * scale, 14 * scale, 0, 0, Math.PI * 2);
        ctx.fill();

        // 2. Straight-on 2D Side-View Beaver Dam Lodge sitting FLUSH on the ground line!
        drawProp('beaver_dam', sx, groundY - h * 0.5 + 8 * scale, w, h);

        // 3. Tiny grass tufts & warm lantern glow blending the base seamlessly into the meadow!
        const lanGlow = ctx.createRadialGradient(sx + 40 * scale, groundY - 62 * scale, 4, sx + 40 * scale, groundY - 62 * scale, 42 * scale);
        lanGlow.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
        lanGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = lanGlow;
        ctx.beginPath();
        ctx.arc(sx + 40 * scale, groundY - 62 * scale, 42 * scale, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#15803d';
        for (const ox of [-168, -142, 144, 168]) {
            ctx.beginPath();
            ctx.ellipse(sx + ox * scale, groundY + 4 * scale, 18 * scale, 6 * scale, 0, Math.PI, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    // Foreground Hill Props (Rendered cleanly ON TOP of terrain so NOTHING is clipped by grass!)
    function drawHilltopProps() {
        // 1. Barnaby's Cozy Canadian Beaver Dam Lodge nestled in its creek basin (Level 1-1!)
        if (lvl.treehouseX !== null && lvl.treehouseX !== undefined) {
            const thx = lvl.treehouseX - camX;
            const thy = lvl.treehouseY - camY;
            if (thx > -280 && thx < viewW + 280) {
                drawBeaverDamLodge(thx, thy, 1.0);
            }
        }

        // 2. Lush Tropical Ferns sitting cleanly along the grass rim!
        for (const f of lvl.ferns) {
            const fx = f.x - camX;
            if (fx < -150 || fx > viewW + 150) continue;
            drawProp('fern', fx, f.y - camY - 38 * f.scale, 118 * f.scale, 100 * f.scale, f.flip);
        }

        // 3. Cracked Golden Ground-Slap Secret Mounds (100% VISIBLE ON TOP OF THE GRASS!)
        for (const m of lvl.secretMounds) {
            if (m.triggered) continue;
            const mx = m.x - camX, my = m.y - camY;
            if (mx < -100 || mx > viewW + 100) continue;
            ctx.save();
            const pulse = 0.65 + Math.sin(frame * 0.14) * 0.35;
            // Warm glow halo above mound
            const g = ctx.createRadialGradient(mx, my - 8, 6, mx, my - 8, 46);
            g.addColorStop(0, `rgba(254, 240, 138, ${(0.55 * pulse).toFixed(2)})`);
            g.addColorStop(1, 'rgba(254, 240, 138, 0)');
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(mx, my - 8, 46, 0, Math.PI * 2); ctx.fill();

            // Distinct raised cracked dirt & golden-veined mound!
            ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#291204'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(mx, my + 2, 42, 17, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(mx - 14, my - 2); ctx.lineTo(mx - 2, my - 12); ctx.lineTo(mx + 12, my - 3);
            ctx.stroke();

            // Crisp floating hint when nearby
            if (player && Math.abs(player.x - m.x) < 170) {
                ctx.fillStyle = '#fef08a'; ctx.font = '900 12px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
                ctx.fillText('↓ TAP SLAP!', mx, my - 26);
            }
            ctx.restore();
        }
    }

    function drawSpinningGoldLetter(lt) {
        const lx = lt.x - camX, ly = lt.y - camY;
        if (lx < -70 || lx > viewW + 70) return;
        const floatY = ly + Math.sin(frame * 0.055 + lt.x * 0.012) * 5.5;
        const angle = frame * 0.048 + lt.x * 0.008;
        const absCos = Math.abs(Math.cos(angle));
        const faceScaleX = Math.max(0.14, absCos);
        const sideDir = Math.sin(angle) >= 0 ? 1 : -1;
        const edgeThick = (1 - absCos) * 10 + 3;

        ctx.save();
        ctx.translate(Math.round(lx), Math.round(floatY));
        const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 38);
        glow.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
        glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.translate(sideDir * edgeThick * 0.5, 0); ctx.scale(faceScaleX, 1);
        ctx.fillStyle = '#92400e'; ctx.strokeStyle = '#3b1502'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-24, -26, 48, 52, 12); ctx.fill(); ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.scale(faceScaleX, 1);
        const g = ctx.createLinearGradient(-24, -26, 24, 26);
        g.addColorStop(0, '#fef9c3'); g.addColorStop(0.5, '#facc15'); g.addColorStop(1, '#d97706');
        ctx.fillStyle = g; ctx.strokeStyle = '#451a03'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(-24, -26, 48, 52, 12); ctx.fill(); ctx.stroke();
        if (absCos > 0.22) {
            ctx.fillStyle = '#451a03'; ctx.font = '900 32px Georgia, serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(lt.char, 0, 2);
        }
        ctx.restore();
        ctx.restore();
    }

    function drawHeroCharacter(heroName, x, y, facing, grounded, vy, vx, rollTimer, runCycle, squashX, squashY, isGliding, isSlapping, slope) {
        const isBarnaby = heroName === 'barnaby';
        const w = isBarnaby ? 116 : 98;
        const h = isBarnaby ? 116 : 98;
        const flip = facing < 0;

        // BRAND-NEW DEDICATED HORIZONTAL BEAVER & SQUIRREL UNDERWATER SWIM ANIMATION (1-4 Rapids Rush!)
        if (isSwimmingMode()) {
            const swimKey = isBarnaby ? 'barnaby_swim' : 'pip_swim';
            const sw = isBarnaby ? 142 : 122;
            const sh = isBarnaby ? 94 : 82;
            const strokeRate = rollTimer > 0 ? 0.34 : 0.14;
            const sFrame = (frame * strokeRate + runCycle * 0.45) % 4;
            const pitch = Math.max(-0.42, Math.min(0.42, Math.atan2(vy, Math.abs(vx) + 4.5) * 0.48)) * facing;
            drawSheetFrame(swimKey, sFrame, 4, x, y, sw, sh, flip, pitch, squashX, squashY);
            return;
        }

        if (rollTimer > 0 || (player && player.cannonFlight > 0 && heroName === player.lead)) {
            const rot = (frame * 0.42) * facing;
            drawSheetFrame(isBarnaby ? 'barnaby_act' : 'pip_act', 3, 4, x, y - 6, w * 0.94, h * 0.94, flip, rot, squashX, squashY);
            return;
        }
        if (isGliding && !isBarnaby) {
            drawSheetFrame('pip_act', 2, 4, x, y - 10, w * 1.08, h * 1.04, flip, vx * 0.02, squashX, squashY);
            return;
        }
        if (!grounded) {
            const airIdx = (vy < 1.2) ? 1 : (isBarnaby ? 2 : 1);
            const rot = Math.max(-0.18, Math.min(0.18, vy * 0.011 * facing));
            drawSheetFrame(isBarnaby ? 'barnaby_act' : 'pip_act', airIdx, 4, x, y - 10, w, h, flip, rot, squashX, squashY);
            return;
        }
        if (isSlapping) {
            // Punchy two-handed ground-slap pose!
            drawSheetFrame(isBarnaby ? 'barnaby_act' : 'pip_act', 2, 4, x, y + 4, w * 1.08, h * 0.86, flip, 0, 1.24, 0.82);
            return;
        }
        if (Math.abs(vx) > 0.35) {
            const order = isBarnaby ? [0, 1, 2, 3] : [0, 1, 3, 2];
            const fIdx = order[Math.floor(runCycle) % 4];
            const slopeRot = Math.atan(slope || 0) * 0.45;
            const bounce = Math.abs(Math.sin(runCycle * Math.PI * 0.5)) * -4.5;
            drawSheetFrame(isBarnaby ? 'barnaby_run' : 'pip_run', fIdx, 4, x, y - 12 + bounce, w, h, flip, slopeRot, squashX, squashY);
            return;
        }
        const breathe = Math.sin(frame * 0.07) * 0.025;
        drawSheetFrame(isBarnaby ? 'barnaby_act' : 'pip_act', 0, 4, x, y - 12, w, h, flip, 0, squashX + breathe, squashY - breathe);
    }

    function drawAimTrajectoryPreview() {
        if (!player || !player.carrying || player.inCannon || player.ridingBuck) return;
        const isPartner = (player.carrying.type === 'partner');
        const vec = getAimedThrowVector(isPartner);
        const startX = player.x + (vec.vx >= 0 ? 22 : -22);
        const startY = player.y - 56;
        const col = isPartner ? 'rgba(125, 211, 252, ' : 'rgba(254, 240, 138, ';

        ctx.save();
        for (let step = 2; step <= 26; step += 2.5) {
            const px = startX + vec.vx * step - camX;
            const py = startY + vec.vy * step + 0.5 * vec.gravity * step * step - camY;
            const alpha = Math.max(0.16, 0.92 - step / 30);
            ctx.fillStyle = col + alpha.toFixed(2) + ')';
            ctx.strokeStyle = 'rgba(20, 12, 4, ' + (alpha * 0.72).toFixed(2) + ')';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(px, py, Math.max(3, 6.5 - step * 0.12), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
    }

    function drawPlayerAndPartner() {
        if (!player) return;
        if (player.inCannon) return;

        // Live Aimed Throw Arc Preview whenever holding Pip or a Barrel!
        drawAimTrajectoryPreview();

        // Following Partner (hidden when being carried overhead OR mid-throw OR on Buck)
        const partnerBusy = thrownPartner || (player.carrying && player.carrying.type === 'partner');
        if (player.partnerAlive && !player.ridingBuck && !partnerBusy && trail.length > 10) {
            const tp = trail[0];
            drawContactShadow(tp.x, tp.y + 34, 62);
            const partner = player.lead === 'barnaby' ? 'pip' : 'barnaby';
            const pVx = (Math.abs(tp.x - player.x) > 14) ? tp.facing * 4 : 0;
            drawHeroCharacter(partner, tp.x - camX, tp.y - camY, tp.facing, tp.grounded, tp.vy, pVx, 0, tp.runCycle, 1, 1, false, false, 0);
        }

        // Active Lead Hero (or Riding Buck / Riding Minecart!)
        if (player.invuln === 0 || frame % 6 < 3) {
            const px = player.x - camX;
            const py = player.y - camY;
            if (isMinecartMode()) {
                // GRADE-A PAINTED WOODEN & RIVETED-IRON MINECART AROUND BARNABY & PIP (Level 2-2!)
                drawContactShadow(player.x, player.y + 34, 98);
                const tilt = player.grounded ? Math.atan(player.slope || 0) * 0.55 : Math.max(-0.26, Math.min(0.28, player.vy * 0.02));
                const wheelBounce = player.grounded ? Math.sin(frame * 0.7) * 1.1 : 0;
                ctx.save();
                ctx.translate(px, py + 4 + wheelBounce);
                ctx.rotate(tilt);
                ctx.scale(player.squashX, player.squashY);
                // Barnaby & Pip peeking excitedly out of the dipped rim of the painted minecart!
                if (player.partnerAlive) drawSheetFrame('pip_act', 1, 4, -22, -32, 64, 64, false);
                drawSheetFrame('barnaby_act', 0, 4, 8, -36, 78, 78, false);
                drawProp('minecart', 2, 4, 118, 67);
                ctx.restore();
            } else if (player.ridingBuck) {
                drawContactShadow(player.x, player.y + 34, 124);
                drawSheetFrame('barnaby_act', 0, 4, px - player.facing * 12, py - 52, 82, 82, player.facing < 0);
                const buckFrame = player.grounded ? (Math.abs(player.vx) > 0.4 ? player.runCycle : 0) : 2;
                const slopeRot = player.grounded ? Math.atan(player.slope || 0) * 0.5 : (player.vy * 0.012 * player.facing);
                drawSheetFrame('buck', buckFrame, 4, px, py - 22, 164, 136, player.facing < 0, slopeRot, player.squashX, player.squashY);
            } else if (player.carrying && player.lead === 'barnaby') {
                // BRAND-NEW REAL 3D RAISED-ARMS OVERHEAD CARRY ANIMATION FOR BARNABY!
                drawContactShadow(player.x, player.y + 34, 72);
                const running = player.grounded && Math.abs(player.vx) > 0.35;
                const cFrame = !player.grounded ? 1 : (running ? (1 + (Math.floor(player.runCycle) % 3)) : 0);
                const bob = running ? Math.abs(Math.sin(player.runCycle * Math.PI * 0.5)) * -4.2 : 0;
                const slopeRot = player.grounded ? Math.atan(player.slope || 0) * 0.42 : (Math.max(-0.14, Math.min(0.14, player.vy * 0.01 * player.facing)));
                // sheet_barnaby_carry.png is 220x260 per frame (40px extra headroom for raised arms!)
                drawSheetFrame('barnaby_carry', cFrame, 4, px, py - 22 + bob, 116, 137, player.facing < 0, slopeRot, player.squashX, player.squashY);

                // Carried Barrel OR Pip nestled cleanly right between Barnaby's two raised 3D bear paws!
                if (player.carrying.type === 'barrel' && player.carrying.barrel.alive) {
                    const cb = player.carrying.barrel;
                    const bw = cb.kind === 'steel' ? 66 : 56;
                    const bh = cb.kind === 'steel' ? 52 : 56;
                    drawProp(cb.kind === 'steel' ? 'steel_keg' : 'barrel_oak', px, py - 92 + bob, bw, bh);
                } else if (player.carrying.type === 'partner') {
                    drawSheetFrame('pip_act', 1, 4, px + player.facing * 2, py - 98 + bob, 78, 78, player.facing < 0);
                }
            } else {
                drawContactShadow(player.x, player.y + 34, 72);
                const isGliding = player.lead === 'pip' && !player.grounded && window.proInput.jump && player.vy > 0;
                if (player.vine) {
                    // Tilt hero smoothly with the swinging vine arc!
                    const isB = player.lead === 'barnaby';
                    drawSheetFrame(isB ? 'barnaby_act' : 'pip_act', 1, 4, px, py - 8, isB ? 116 : 98, isB ? 116 : 98, player.facing < 0, -player.vine.angle * 0.62, player.squashX, player.squashY);
                } else {
                    drawHeroCharacter(
                        player.lead, px, py, player.facing, player.grounded, player.vy, player.vx,
                        player.rollTimer, player.runCycle, player.squashX, player.squashY,
                        isGliding, player.slapTimer > 0, player.slope
                    );
                }
                // Pip carrying a Barrel OR Barnaby overhead!
                if (player.carrying) {
                    const bob = (player.grounded && Math.abs(player.vx) > 0.35) ? Math.abs(Math.sin(player.runCycle * Math.PI * 0.5)) * -4 : 0;
                    if (player.carrying.type === 'barrel' && player.carrying.barrel.alive) {
                        const cb = player.carrying.barrel;
                        const bw = cb.kind === 'steel' ? 60 : 52;
                        const bh = cb.kind === 'steel' ? 48 : 52;
                        drawProp(cb.kind === 'steel' ? 'steel_keg' : 'barrel_oak', px + player.facing * 36, py - 8 + bob, bw, bh);
                    } else if (player.carrying.type === 'partner') {
                        drawSheetFrame('barnaby_act', 3, 4, px, py - 76 + bob, 86, 86, player.facing < 0);
                    }
                }
            }
        }

        // Airborne Thrown Partner Rocket!
        if (thrownPartner) {
            const tp = thrownPartner;
            const key = tp.hero === 'pip' ? 'pip_act' : 'barnaby_act';
            drawSheetFrame(key, 3, 4, tp.x - camX, tp.y - camY, tp.hero === 'pip' ? 84 : 96, tp.hero === 'pip' ? 84 : 96, tp.vx < 0, tp.rot);
        }
    }

    // RENDER REAL INTERIOR CAVE ROOMS (Acorn Hoard, Blast-Barrel Grotto, Backside Crystal Vault!)
    function renderCaveRoom() {
        const room = activeCave;
        const sxOff = shake > 0 ? (Math.random() - 0.5) * shake : 0;
        const syOff = shake > 0 ? (Math.random() - 0.5) * shake : 0;

        // Atmospheric Subterranean Cavern Backdrop
        const bgGrad = ctx.createLinearGradient(0, 0, 0, viewH);
        if (room.theme === 'hoard' || room.theme === 'amber') {
            bgGrad.addColorStop(0, '#1f140c'); bgGrad.addColorStop(1, '#3b2412');
        } else if (room.theme === 'crystal') {
            bgGrad.addColorStop(0, '#171029'); bgGrad.addColorStop(1, '#2b1b47');
        } else {
            bgGrad.addColorStop(0, '#0a201b'); bgGrad.addColorStop(1, '#143b30');
        }
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, viewW, viewH);

        ctx.save();
        ctx.translate(sxOff, syOff);

        const fullW = Math.max(room.width + 120, camX + viewW + 180);

        // Hanging Stalactites & Cavern Ceiling (spans full ultrawide viewport!)
        ctx.fillStyle = '#120a06';
        ctx.beginPath();
        ctx.moveTo(-20, 0);
        for (let x = 0; x <= fullW; x += 90) {
            const sx = x - camX;
            ctx.lineTo(sx + 45, 76 + ((x * 19) % 48));
            ctx.lineTo(sx + 90, 26);
        }
        ctx.lineTo(viewW + 160, 0);
        ctx.closePath(); ctx.fill();

        // Warm Flickering Cavern Wall Torches / Glowing Crystals
        for (let tx = 220; tx < fullW - 100; tx += 300) {
            const sx = tx - camX;
            const flick = 0.85 + Math.sin(frame * 0.16 + tx) * 0.15;
            const glowCol = (room.theme === 'hoard' || room.theme === 'amber') ? 'rgba(251, 191, 36,' : (room.theme === 'crystal' ? 'rgba(192, 132, 252,' : 'rgba(52, 211, 153,');
            const tg = ctx.createRadialGradient(sx, 260, 12, sx, 260, 150 * flick);
            tg.addColorStop(0, `${glowCol} 0.42)`);
            tg.addColorStop(1, `${glowCol} 0)`);
            ctx.fillStyle = tg;
            ctx.beginPath(); ctx.arc(sx, 260, 150 * flick, 0, Math.PI * 2); ctx.fill();
        }

        // LIVING MAPLE SYRUP & NATURAL RUSTIC GARAGE GEAR WALL (ONLY Opening Cave id === 'hoard' in Level 1-1!)
        if (room.id === 'hoard') {
            const by = room.floorY;
            const totalSyr = getTotalRecoveredSyrup();
            const artCount = getUnlockedArtifactCount();

            ctx.save();
            // 1. Rustic Weathered Cedar Plank Garage Wall spanning x = 480..1190 (natural workshop feel!)
            const wx = 480 - camX, ww = 710, wy = 112, wh = by - wy;
            ctx.fillStyle = '#361d0c';
            ctx.fillRect(wx, wy, ww, wh);
            // Horizontal rough-sawn cedar planks with wood-grain shade variation & nail heads
            const plankH = 38;
            for (let py = wy, pi = 0; py < by; py += plankH, pi++) {
                const ph = Math.min(plankH, by - py);
                ctx.fillStyle = (pi % 3 === 0) ? '#462610' : (pi % 3 === 1 ? '#3e210e' : '#4d2b13');
                ctx.fillRect(wx, py, ww, ph - 2);
                ctx.fillStyle = 'rgba(18, 8, 3, 0.55)';
                ctx.fillRect(wx, py + ph - 2, ww, 2);
                // Vertical plank seams & iron nails
                const seamX = wx + 160 + ((pi * 197) % 410);
                ctx.fillRect(seamX, py, 2, ph);
                ctx.fillStyle = '#1c1008';
                ctx.beginPath();
                ctx.arc(seamX - 8, py + ph * 0.5, 2.2, 0, Math.PI * 2);
                ctx.arc(seamX + 10, py + ph * 0.5, 2.2, 0, Math.PI * 2);
                ctx.fill();
            }

            // Sturdy Timber Framing Beams around the Vault & Garage Wall
            ctx.fillStyle = '#5c3111'; ctx.strokeStyle = '#241004'; ctx.lineWidth = 3;
            for (const rx of [42, 472, 1186, 1500]) {
                ctx.fillRect(rx - camX, 60, 22, by - 60);
                ctx.strokeRect(rx - camX, 60, 22, by - 60);
            }
            ctx.fillRect(28 - camX, 94, 1500, 24);
            ctx.strokeRect(28 - camX, 94, 1500, 24);

            // Warm Overhead Workshop Hanging Bulbs / Lanterns lighting the Garage Wall
            for (const lx of [655, 1015]) {
                const lsx = lx - camX;
                ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.moveTo(lsx, 118); ctx.lineTo(lsx, 160); ctx.stroke();
                const lg = ctx.createRadialGradient(lsx, 174, 8, lsx, 225, 195);
                lg.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
                lg.addColorStop(0.55, 'rgba(251, 191, 36, 0.14)');
                lg.addColorStop(1, 'rgba(251, 191, 36, 0)');
                ctx.fillStyle = lg;
                ctx.beginPath(); ctx.arc(lsx, 225, 195, 0, Math.PI * 2); ctx.fill();
                // Metal barn-lamp shade
                ctx.fillStyle = '#292524'; ctx.strokeStyle = '#0c0a09'; ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(lsx - 24, 170); ctx.lineTo(lsx - 10, 156);
                ctx.lineTo(lsx + 10, 156); ctx.lineTo(lsx + 24, 170); ctx.closePath();
                ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#fef08a';
                ctx.beginPath(); ctx.arc(lsx, 172, 6, 0, Math.PI * 2); ctx.fill();
            }

            // Single Carved Timber Header Beam (clean summary — zero boxy cards on the wall!)
            const hx = 835 - camX;
            ctx.fillStyle = '#6b360c'; ctx.strokeStyle = '#261003'; ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.roundRect(hx - 270, 86, 540, 38, 8); ctx.fill(); ctx.stroke();
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillStyle = '#fef08a'; ctx.font = '900 14.5px Georgia, serif';
            ctx.fillText(`BARNABY'S GARAGE & VAULT  •  🍁 ${totalSyr} / ${window.TIMBERLAND_TOTAL_SYRUP.toLocaleString()}  •  🏆 ${artCount} / 12`, hx, 105);

            // 2. WOODEN RESERVE PALLET + GROWING MAPLE SYRUP PYRAMID cleanly spaced at x = 330
            const px = 330 - camX;
            ctx.fillStyle = '#6b360c'; ctx.strokeStyle = '#261003'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.roundRect(px - 122, by - 26, 244, 26, 5); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.font = '900 11px Trebuchet MS, sans-serif';
            ctx.fillText(`SYRUP RESERVE (${totalSyr} / 1,000)`, px, by - 13);

            const pyramidBottles = Math.max(1, Math.min(28, Math.floor(totalSyr / 15) + 1));
            let placed = 0;
            const rows = [7, 6, 5, 4, 3, 2, 1];
            for (let r = 0; r < rows.length && placed < pyramidBottles; r++) {
                const count = rows[r];
                const rowStart = 330 - (count - 1) * 16;
                for (let c = 0; c < count && placed < pyramidBottles; c++) {
                    drawProp('syrup', rowStart + c * 32 - camX, by - 50 - r * 36, 28, 50);
                    placed++;
                }
            }

            // 3. CONTINUOUS RUSTIC WOODEN WORKSHOP SHELF along lower wall (y = 448) with timber corbels!
            ctx.fillStyle = '#4a260b'; ctx.strokeStyle = '#241004'; ctx.lineWidth = 2.5;
            for (const cx of [555, 740, 930, 1115]) {
                ctx.beginPath();
                ctx.moveTo(cx - camX - 8, 464); ctx.lineTo(cx - camX + 10, 464);
                ctx.lineTo(cx - camX - 8, 496); ctx.closePath(); ctx.fill(); ctx.stroke();
            }
            ctx.fillStyle = '#7c4316';
            ctx.beginPath(); ctx.roundRect(508 - camX, 446, 654, 18, 4); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
            ctx.fillRect(512 - camX, 448, 646, 4);

            // Upper Iron Garage Tool Rail bolted across the planks (y = 212)
            ctx.fillStyle = '#292524'; ctx.strokeStyle = '#0c0a09'; ctx.lineWidth = 2;
            ctx.fillRect(512 - camX, 208, 646, 8); ctx.strokeRect(512 - camX, 208, 646, 8);

            // 4. ALL 12 CANADIAN ITEMS HANGING NATURALLY ON GARAGE HOOKS, PEGS, RACKS & SHELF!
            const garageLayout = [
                // Top Row — hanging directly from wrought-iron garage hooks, pegs & wall brackets!
                { id: 'hatchet',   x: 552,  y: 262, size: 78, mount: 'pegs' },
                { id: 'mtb',       x: 664,  y: 256, size: 94, mount: 'bike_hooks' },
                { id: 'lantern',   x: 776,  y: 262, size: 76, mount: 'hook' },
                { id: 'paddle',    x: 888,  y: 262, size: 84, mount: 'brackets' },
                { id: 'pickaxe',   x: 1000, y: 262, size: 80, mount: 'pegs' },
                { id: 'snowboard', x: 1114, y: 264, size: 88, mount: 'rack' },
                // Bottom Row — resting on the cedar workshop shelf or hanging from lower hooks!
                { id: 'kettle',    x: 554,  y: 412, size: 76, mount: 'shelf' },
                { id: 'bucket',    x: 666,  y: 412, size: 74, mount: 'low_hook' },
                { id: 'hockey',    x: 778,  y: 410, size: 82, mount: 'shelf' },
                { id: 'rod',       x: 890,  y: 412, size: 80, mount: 'low_brackets' },
                { id: 'snowshoes', x: 1002, y: 410, size: 78, mount: 'low_peg' },
                { id: 'crown',     x: 1114, y: 408, size: 76, mount: 'crown_shelf' }
            ];

            for (const slot of garageLayout) {
                const art = window.TIMBERLAND_ARTIFACTS.find(a => a.id === slot.id);
                if (!art) continue;
                const ax = slot.x - camX;
                const ay = slot.y;
                const unlocked = !!saveData.artifacts[art.id];

                // Draw realistic garage hanging hardware BEHIND each item!
                ctx.strokeStyle = '#1c1917'; ctx.fillStyle = '#44403c'; ctx.lineWidth = 3.5;
                if (slot.mount === 'bike_hooks') {
                    // Twin heavy rubber-dipped garage bike hooks dropping from the top iron rail
                    for (const ox of [-24, 24]) {
                        ctx.beginPath(); ctx.moveTo(ax + ox, 214); ctx.lineTo(ax + ox, ay - 22);
                        ctx.arc(ax + ox + 4, ay - 18, 5, Math.PI, 0, true); ctx.stroke();
                    }
                } else if (slot.mount === 'hook') {
                    ctx.beginPath(); ctx.moveTo(ax, 214); ctx.lineTo(ax, ay - 26);
                    ctx.arc(ax + 4, ay - 22, 5, Math.PI, 0, true); ctx.stroke();
                } else if (slot.mount === 'pegs') {
                    for (const ox of [-18, 18]) {
                        ctx.beginPath(); ctx.arc(ax + ox, ay - 22, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                    }
                } else if (slot.mount === 'brackets' || slot.mount === 'low_brackets') {
                    ctx.fillStyle = '#5c3111'; ctx.lineWidth = 2;
                    for (const ox of [-26, 26]) {
                        ctx.fillRect(ax + ox - 3, ay - 9, 6, 18); ctx.strokeRect(ax + ox - 3, ay - 9, 6, 18);
                    }
                } else if (slot.mount === 'rack') {
                    // Subtle twin wooden wall pegs holding the snowboard cleanly without covering its outline!
                    ctx.fillStyle = '#5c3111'; ctx.lineWidth = 2;
                    for (const oy of [-16, 16]) {
                        ctx.beginPath(); ctx.arc(ax - 22, ay + oy, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                        ctx.beginPath(); ctx.arc(ax + 22, ay + oy, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                    }
                } else if (slot.mount === 'low_hook' || slot.mount === 'low_peg') {
                    ctx.beginPath(); ctx.arc(ax, ay - 36, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                } else if (slot.mount === 'crown_shelf') {
                    // Little red-velvet cedar cushion on the shelf for the Grand Reserve Crown!
                    ctx.fillStyle = '#991b1b'; ctx.lineWidth = 2.5;
                    ctx.beginPath(); ctx.roundRect(ax - 30, 434, 60, 14, 5); ctx.fill(); ctx.stroke();
                }

                // Draw the item itself — subtle workshop pegboard shadow when missing, full warm 3D color + drop-shadow when found!
                drawArtifactIcon(art, ax, ay, slot.size, unlocked, true);
            }

            // 5. Crisply Centered Ironbeak Heist Plaque well clear of Exit Tunnel (x = 1350 vs Exit x = 1660!)
            const bx = 1350 - camX;
            ctx.fillStyle = '#5c3111'; ctx.strokeStyle = '#241004'; ctx.lineWidth = 3;
            ctx.fillRect(bx - 10, by - 135, 20, 135); ctx.strokeRect(bx - 10, by - 135, 20, 135);
            const sw = 256, sh = 86, sx = bx - sw * 0.5, sy = by - 222;
            const sg = ctx.createLinearGradient(0, sy, 0, sy + sh);
            sg.addColorStop(0, '#a15a1c'); sg.addColorStop(1, '#6b360c');
            ctx.fillStyle = sg; ctx.strokeStyle = '#261003'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 12); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.font = '900 13px Georgia, serif';
            ctx.fillText('GENERAL IRONBEAK WAS HERE!', bx, sy + 30);
            ctx.fillStyle = '#fed7aa'; ctx.font = '700 11.5px Trebuchet MS, sans-serif';
            ctx.fillText('Thanks for all the Maple Syrup!', bx, sy + 56);
            ctx.restore();

            drawProp('barrel_oak', 1225 - camX, by - 24, 50, 50, false, 1.25);

            // Hidden Log Mastery Reward: Stacked Beaver Timber Pile cleanly placed at x = 128 (zero overlap with Syrup pallet!)
            const totalLogs = getTotalCollectedLogs();
            if (totalLogs > 0) {
                const lx = 128 - camX;
                const stackLogs = Math.min(6, Math.max(1, Math.ceil(totalLogs / 8)));
                const logRows = [3, 2, 1];
                let lp = 0;
                for (let r = 0; r < logRows.length && lp < stackLogs; r++) {
                    const cnt = logRows[r];
                    for (let c = 0; c < cnt && lp < stackLogs; c++) {
                        drawCedarLog(lx - (cnt - 1) * 15 + c * 30, by - 14 - r * 19, 0.80);
                        lp++;
                    }
                }
                if (hasAnyLogMastery()) {
                    ctx.save();
                    ctx.textAlign = 'center'; ctx.fillStyle = '#fef08a'; ctx.font = '900 10px Trebuchet MS, sans-serif';
                    ctx.fillText('🪵 MASTER BUILDER', lx, by - 82);
                    ctx.fillStyle = '#4ade80'; ctx.font = '800 9.5px Trebuchet MS, sans-serif';
                    ctx.fillText('+1 MAX ❤️ UNLOCKED', lx, by - 69);
                    ctx.restore();
                }
            } else {
                drawProp('barrel_oak', 125 - camX, by - 24, 50, 50, false, -1.35);
            }
        }

        // Textured Cavern Floor (extends across entire ultrawide screen with zero dark void!)
        ctx.save();
        ctx.translate(-camX, 0);
        ctx.fillStyle = soilPattern;
        ctx.fillRect(0, room.floorY, fullW + 200, viewH - room.floorY + 60);
        ctx.restore();
        ctx.fillStyle = '#5c4028';
        ctx.fillRect(0, room.floorY - 4, viewW, 10);

        // Glowing Sunlit EXIT Tunnel back to Jungle!
        const ex = room.exitX - camX;
        const ey = room.floorY;
        const exitGrad = ctx.createRadialGradient(ex, ey - 60, 10, ex, ey - 60, 92);
        exitGrad.addColorStop(0, 'rgba(254, 249, 195, 0.92)');
        exitGrad.addColorStop(0.55, 'rgba(134, 239, 172, 0.45)');
        exitGrad.addColorStop(1, 'rgba(134, 239, 172, 0)');
        ctx.fillStyle = exitGrad;
        ctx.beginPath();
        ctx.moveTo(ex - 54, ey); ctx.lineTo(ex - 50, ey - 80);
        ctx.quadraticCurveTo(ex, ey - 140, ex + 50, ey - 80);
        ctx.lineTo(ex + 54, ey); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fef08a'; ctx.font = '900 13px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('EXIT TO JUNGLE ▶', ex, ey - 138);

        // Tires, Blast Barrels, Acorns, Letters
        for (const t of room.tires) {
            drawProp('tire', t.x - camX, t.y - 34, 96, 86, false, 0, 1 + t.squash * 0.28, 1 - t.squash * 0.28);
        }
        for (const c of room.cannons) {
            const cx = c.x - camX, cy = c.y;
            ctx.save();
            ctx.translate(cx, cy); ctx.rotate(c.angle);
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.moveTo(62, 0); ctx.lineTo(44, -14); ctx.lineTo(44, 14); ctx.closePath(); ctx.fill();
            ctx.restore();
            drawProp('barrel_oak', cx, cy, 84, 84, false, c.angle + Math.PI * 0.5);
        }
        for (const ac of room.acorns) {
            if (!ac.got) drawCollectibleItem(ac, ac.x - camX, ac.y, 31, 56);
        }
        for (const lt of room.letters) { if (!lt.got) drawSpinningGoldLetter(lt); }

        // Collectible Legendary Artifact floating in golden spotlight inside Bonus Caves!
        if (room.artifact && !room.artifact.got) {
            const artMeta = window.TIMBERLAND_ARTIFACTS.find(a => a.id === room.artifact.id);
            const ax = room.artifact.x - camX;
            const ay = room.artifact.y + Math.sin(frame * 0.08) * 6;
            ctx.save();
            const aura = ctx.createRadialGradient(ax, ay, 8, ax, ay, 58);
            aura.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
            aura.addColorStop(0.55, 'rgba(250, 204, 21, 0.25)');
            aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
            ctx.fillStyle = aura;
            ctx.beginPath(); ctx.arc(ax, ay, 58, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(ax, ay, 42 + Math.sin(frame * 0.14) * 4, 0, Math.PI * 2); ctx.stroke();
            drawArtifactIcon(artMeta, ax, ay, 72, true);
            ctx.fillStyle = '#fef08a'; ctx.font = '900 12px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('🏆 ARTIFACT!', ax, ay - 50);
            ctx.restore();
        }

        drawPlayerAndPartner();

        for (const pt of particles) {
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.beginPath(); ctx.arc(pt.x - camX, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        for (const ft of floatTexts) {
            ctx.globalAlpha = Math.min(1, ft.life / 20);
            ctx.font = '900 22px Georgia, serif'; ctx.textAlign = 'center';
            ctx.strokeStyle = '#1c1005'; ctx.lineWidth = 5;
            ctx.strokeText(ft.text, ft.x - camX, ft.y);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, ft.x - camX, ft.y);
        }
        ctx.globalAlpha = 1;
        ctx.restore();
    }

    function drawWeatherAndForeground(prog) {
        ctx.save();
        for (const ff of fireflies) {
            if (lvl.theme === 'rapids') {
                ff.y -= 0.7;
                if (ff.y < 85) ff.y = viewH - 40;
                const fx = ((ff.x - camX * 0.7) % viewW + viewW) % viewW;
                ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
                ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.arc(fx, ff.y, ff.r + 1.5, 0, Math.PI * 2); ctx.stroke();
            } else {
                ff.x += Math.sin(frame * 0.02 + ff.phase) * 0.5;
                ff.y += Math.cos(frame * 0.025 + ff.phase) * 0.35;
                const fx = ((ff.x - camX * 0.7) % viewW + viewW) % viewW;
                const alpha = (0.35 + prog * 0.55) * (0.5 + Math.sin(frame * 0.09 + ff.phase) * 0.5);
                ctx.fillStyle = `rgba(254, 240, 138, ${alpha.toFixed(2)})`;
                ctx.beginPath(); ctx.arc(fx, ff.y, ff.r, 0, Math.PI * 2); ctx.fill();
            }
        }
        ctx.restore();

        let rainAlpha = 0;
        if (lvl.theme === 'storm_sunrise') {
            const rise = Math.max(0, Math.min(1, (prog - 0.72) / 0.22));
            rainAlpha = 0.62 * (1 - rise);
        } else if (lvl.theme === 'jungle_dusk' && prog > 0.58) {
            rainAlpha = Math.min(0.55, (prog - 0.58) * 1.45);
        }
        if (rainAlpha > 0.03) {
            ctx.save();
            ctx.strokeStyle = `rgba(186, 230, 253, ${rainAlpha.toFixed(2)})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            for (const rd of raindrops) {
                rd.x -= rd.spd * 0.28; rd.y += rd.spd;
                if (rd.y > viewH + 20) { rd.y = -20; rd.x = Math.random() * (viewW + 260); }
                if (rd.x < -40) rd.x = viewW + 120;
                ctx.moveTo(rd.x, rd.y);
                ctx.lineTo(rd.x - rd.len * 0.28, rd.y + rd.len);
            }
            ctx.stroke();
            ctx.restore();
        }

        const fScroll = (camX * 1.26) % 480;
        ctx.save();
        ctx.fillStyle = 'rgba(4, 14, 8, 0.38)';
        for (let x = -fScroll - 120; x < viewW + 480; x += 480) {
            ctx.beginPath();
            ctx.ellipse(x + 70, viewH + 16, 106, 40, -0.14, 0, Math.PI * 2);
            ctx.ellipse(x + 175, viewH + 22, 80, 30, 0.14, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    function renderWorld() {
        // Dynamic Cinematic DKC Zoom — tight & punchy during platforming, smoothly wide in Boss Arenas, Caves & Fast Action!
        let desiredViewH = 720;
        if (screen === 'play' && player && !activeCave && !lvl.isBoss) {
            if (lvl.isMinecart || lvl.isUnderwater || player.ridingBuck || player.inCannon || player.cannonFlight > 0) {
                desiredViewH = 610;
            } else {
                desiredViewH = 550;
            }
        }
        applyCameraViewport(desiredViewH);

        if (activeCave) {
            renderCaveRoom();
        } else {
            const prog = Math.max(0, Math.min(1, (player ? player.x : camX) / lvl.length));
            const sxOff = shake > 0 ? (Math.random() - 0.5) * shake : 0;
            const syOff = shake > 0 ? (Math.random() - 0.5) * shake : 0;

            drawSkyAndParallax(prog);

            ctx.save();
            ctx.translate(sxOff, syOff);

            // PROPER DEPTH ORDER:
            // 1. Gnarled Canopy Branches rising behind hills
            drawCanopyBranches();
            // 2. Dark Backside Cave Interior Shadows behind hills
            drawCliffBluffs('back');
            // 3. Continuous Textured Rolling Jungle Hills / Cavern Floor
            drawContinuousTerrain();
            // 4. Cliff Bluffs where player is ON TOP (drawn BEFORE Buck so hooves NEVER sink into grass!)
            drawCliffBluffs('front_behind');
            // 5. Treehouse, Lush Ferns & Glowing Ground-Slap Mounds ON TOP of grass!
            drawHilltopProps();

            // 5b. WORLD 2 SET-PIECES: Sculpted Cedar Log Flume Troughs (2-3), Moving Log Carriages & Rafts (2-1/2-3/2-4), Sawblades (2-1), Jump Signs (2-2), Painted Brass Mine Lanterns (2-4)!
            if (lvl.flumeStreams) {
                for (const fl of lvl.flumeStreams) {
                    const fx = fl.x - camX;
                    if (fx + fl.w < -160 || fx > viewW + 160) continue;
                    ctx.save();
                    const x0 = Math.max(fl.x, Math.floor((camX - 60) / 16) * 16);
                    const x1 = Math.min(fl.x + fl.w, Math.ceil((camX + viewW + 60) / 16) * 16);
                    const pts = [];
                    for (let wx = x0; wx <= x1; wx += 16) {
                        const g = lvl.sampleTerrain(wx);
                        if (g) pts.push({ x: wx - camX, y: g.y - camY, wx });
                    }
                    const lastG = lvl.sampleTerrain(x1);
                    if (lastG) pts.push({ x: x1 - camX, y: lastG.y - camY, wx: x1 });

                    if (pts.length >= 2) {
                        // 1. Back Cedar Plank Retaining Wall of the Log Flume Trough!
                        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                        ctx.strokeStyle = '#2b1304'; ctx.lineWidth = 32;
                        ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y - 10) : ctx.lineTo(p.x, p.y - 10)); ctx.stroke();
                        ctx.strokeStyle = '#7c3f14'; ctx.lineWidth = 24;
                        ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y - 11) : ctx.lineTo(p.x, p.y - 11)); ctx.stroke();

                        // 2. Deep Rushing Turquoise Flume Water Channel inside the Wooden Trough!
                        ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 17;
                        ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y - 9) : ctx.lineTo(p.x, p.y - 9)); ctx.stroke();
                        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 11;
                        ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y - 11) : ctx.lineTo(p.x, p.y - 11)); ctx.stroke();

                        // Animated Racing Whitewater Foam Crests rushing downhill!
                        ctx.strokeStyle = 'rgba(240, 249, 255, 0.88)'; ctx.lineWidth = 3.5;
                        ctx.setLineDash([18, 26]);
                        ctx.lineDashOffset = -(frame * 5.2);
                        ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y - 12) : ctx.lineTo(p.x, p.y - 12)); ctx.stroke();
                        ctx.setLineDash([]);

                        // 3. Low Front Cedar Timber Lip + Iron Trough Ribs so Barnaby splashes cleanly INSIDE!
                        ctx.strokeStyle = '#451a03'; ctx.lineWidth = 7;
                        ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y + 1) : ctx.lineTo(p.x, p.y + 1)); ctx.stroke();
                        ctx.strokeStyle = '#a16207'; ctx.lineWidth = 3.5;
                        ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
                        for (let i = 0; i < pts.length; i += 4) {
                            const p = pts[i];
                            ctx.fillStyle = '#3b1c06';
                            ctx.fillRect(p.x - 3, p.y - 24, 6, 28);
                        }
                    }

                    // 4. Uphill Wooden Sluice Headgate feeding water INTO the start of the Flume!
                    const startG = lvl.sampleTerrain(fl.x);
                    if (startG && fx > -140 && fx < viewW + 140) {
                        const sy = startG.y - camY;
                        ctx.fillStyle = '#5c3111'; ctx.strokeStyle = '#241004'; ctx.lineWidth = 3;
                        ctx.fillRect(fx - 34, sy - 76, 14, 78); ctx.strokeRect(fx - 34, sy - 76, 14, 78);
                        ctx.fillRect(fx + 6,  sy - 76, 14, 78); ctx.strokeRect(fx + 6,  sy - 76, 14, 78);
                        ctx.fillStyle = '#7c3f14';
                        ctx.beginPath(); ctx.roundRect(fx - 42, sy - 86, 70, 20, 5); ctx.fill(); ctx.stroke();
                        // Whitewater feed spout gushing out of the wooden headgate into the flume!
                        const spg = ctx.createLinearGradient(fx - 12, sy - 64, fx + 34, sy - 8);
                        spg.addColorStop(0, 'rgba(240, 249, 255, 0.92)');
                        spg.addColorStop(0.5, 'rgba(56, 189, 248, 0.88)');
                        spg.addColorStop(1, 'rgba(2, 132, 199, 0.72)');
                        ctx.fillStyle = spg;
                        ctx.beginPath();
                        ctx.moveTo(fx - 18, sy - 66); ctx.quadraticCurveTo(fx + 14, sy - 44, fx + 28, sy - 6);
                        ctx.lineTo(fx - 12, sy - 6); ctx.closePath(); ctx.fill();
                    }

                    // 5. Cliff-Edge Waterfall Spout pouring water OUT of the Flume into the Canyon Gorge below!
                    if (fl.pourEndX) {
                        const ex = fl.pourEndX - camX;
                        const endG = lvl.sampleTerrain(fl.pourEndX);
                        if (endG && ex > -120 && ex < viewW + 120) {
                            const ey = endG.y - camY;
                            const pg = ctx.createLinearGradient(ex, ey - 14, ex + 58, viewH);
                            pg.addColorStop(0, 'rgba(56, 189, 248, 0.90)');
                            pg.addColorStop(0.55, 'rgba(186, 230, 253, 0.78)');
                            pg.addColorStop(1, 'rgba(240, 249, 255, 0.25)');
                            ctx.fillStyle = pg;
                            ctx.beginPath();
                            ctx.moveTo(ex - 6, ey - 16);
                            ctx.quadraticCurveTo(ex + 46, ey - 8, ex + 64, viewH + 20);
                            ctx.lineTo(ex + 16, viewH + 20);
                            ctx.quadraticCurveTo(ex + 18, ey + 12, ex - 6, ey + 2);
                            ctx.closePath(); ctx.fill();
                            // Animated foaming splash streaks plunging over the cliff lip!
                            ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'; ctx.lineWidth = 3;
                            ctx.setLineDash([14, 18]); ctx.lineDashOffset = -(frame * 6.5);
                            ctx.beginPath();
                            ctx.moveTo(ex, ey - 12); ctx.quadraticCurveTo(ex + 34, ey - 2, ex + 44, viewH + 20);
                            ctx.stroke(); ctx.setLineDash([]);
                        }
                    }
                    ctx.restore();
                }
            }
            if (lvl.movingPlatforms) {
                for (const mp of lvl.movingPlatforms) {
                    const mx = mp.x - camX, my = mp.y - camY;
                    if (mx + mp.w < -100 || mx - mp.w > viewW + 100) continue;
                    ctx.save();
                    const halfW = mp.w * 0.5;
                    if (mp.kind === 'raft') {
                        // Subtle frothy water halo + Grade-A Painted Lashed Cedar Log Raft!
                        const rg = ctx.createRadialGradient(mx, my + 32, 14, mx, my + 32, halfW + 26);
                        rg.addColorStop(0, 'rgba(224, 242, 254, 0.55)');
                        rg.addColorStop(1, 'rgba(224, 242, 254, 0)');
                        ctx.fillStyle = rg;
                        ctx.beginPath(); ctx.ellipse(mx, my + 32, halfW + 24, 15, 0, 0, Math.PI * 2); ctx.fill();
                        drawProp('log_raft', mx, my + 16, mp.w + 18, 50);
                    } else {
                        // Iron sawmill rail track + Grade-A Painted Timber Log-Carriage Platform!
                        ctx.strokeStyle = 'rgba(30, 20, 12, 0.58)'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]);
                        ctx.beginPath();
                        ctx.moveTo(mp.baseX - mp.moveX - camX, mp.baseY - mp.moveY - camY + 32);
                        ctx.lineTo(mp.baseX + mp.moveX - camX, mp.baseY + mp.moveY - camY + 32);
                        ctx.stroke(); ctx.setLineDash([]);
                        drawProp('log_carriage', mx, my + 16, mp.w + 18, 48);
                    }
                    ctx.restore();
                }
            }
            if (lvl.sawblades) {
                for (const sw of lvl.sawblades) {
                    const sx = sw.x - camX, sy = sw.y - camY;
                    if (sx < -100 || sx > viewW + 100) continue;
                    ctx.save();
                    // Recessed weathered cedar & iron sawmill track slot embedded right into the deck!
                    const trackL = sw.minX - camX - 18, trackW = (sw.maxX - sw.minX) + 36;
                    ctx.fillStyle = '#3b1c06'; ctx.strokeStyle = '#180a02'; ctx.lineWidth = 2.5;
                    ctx.beginPath(); ctx.roundRect(trackL, sy + 2, trackW, 14, 5); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = '#0f0703';
                    ctx.fillRect(trackL + 6, sy + 5, trackW - 12, 6);
                    // Clip bottom of spinning sawblade cleanly inside the sawmill deck slot so it cuts right out of the wood!
                    ctx.save();
                    ctx.beginPath();
                    ctx.rect(sx - sw.r * 1.5, sy - sw.r * 1.6, sw.r * 3.0, sw.r * 1.6 + 9);
                    ctx.clip();
                    const sawSize = sw.r * 2.45;
                    drawProp('sawblade', sx, sy - 4, sawSize, sawSize, false, frame * 0.28 * Math.sign(sw.vx || 1));
                    ctx.restore();
                    // Riveted iron end-stop bumpers on the saw track
                    ctx.fillStyle = '#475569'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
                    ctx.fillRect(trackL - 2, sy, 10, 16); ctx.strokeRect(trackL - 2, sy, 10, 16);
                    ctx.fillRect(trackL + trackW - 8, sy, 10, 16); ctx.strokeRect(trackL + trackW - 8, sy, 10, 16);
                    ctx.restore();
                }
            }
            if (lvl.jumpSigns) {
                for (const js of lvl.jumpSigns) {
                    const jx = js.x - camX, jy = js.y - camY;
                    if (jx < -90 || jx > viewW + 90) continue;
                    ctx.save();
                    ctx.fillStyle = '#5c3111'; ctx.strokeStyle = '#241004'; ctx.lineWidth = 2.5;
                    ctx.fillRect(jx - 6, jy - 82, 12, 84); ctx.strokeRect(jx - 6, jy - 82, 12, 84);
                    ctx.translate(jx, jy - 76); ctx.rotate(-0.08);
                    ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#291204'; ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.roundRect(-38, -22, 76, 36, 7); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = '#291204'; ctx.font = '900 15px Trebuchet MS, sans-serif';
                    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                    ctx.fillText('JUMP! ↗', 0, -4);
                    ctx.restore();
                }
            }
            if (lvl.lanterns) {
                for (const ln of lvl.lanterns) {
                    const lx = ln.x - camX, ly = ln.y - camY;
                    if (lx < -140 || lx > viewW + 140) continue;
                    const isLit = ln.litTimer > 0;
                    ctx.save();
                    // Hanging iron chain from rustic ceiling beam to brass lantern ring!
                    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4;
                    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly - 38); ctx.stroke();
                    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6; ctx.setLineDash([6, 6]);
                    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly - 38); ctx.stroke();
                    ctx.setLineDash([]);
                    if (isLit) {
                        const flick = 0.92 + Math.sin(frame * 0.20 + ln.x) * 0.08;
                        const lg = ctx.createRadialGradient(lx, ly + 4, 10, lx, ly + 4, 185 * flick);
                        lg.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
                        lg.addColorStop(0.45, 'rgba(251, 146, 60, 0.28)');
                        lg.addColorStop(1, 'rgba(251, 146, 60, 0)');
                        ctx.fillStyle = lg;
                        ctx.beginPath(); ctx.arc(lx, ly + 4, 185 * flick, 0, Math.PI * 2); ctx.fill();
                    }
                    // Grade-A Painted Vintage Hammered-Brass Hurricane Lantern!
                    const sway = Math.sin(frame * 0.04 + ln.x * 0.02) * 0.05;
                    drawSheetFrame('lantern', isLit ? 1 : 0, 2, lx, ly, 62, 88, false, sway);
                    ctx.restore();
                }
            }

            // Lush Curved Swinging Jungle Vines (Level 1-2 Ropey Rampage!)
            if (lvl.vines) {
                for (const v of lvl.vines) {
                    const ax = v.anchorX - camX;
                    if (ax < -360 || ax > viewW + 360) continue;
                    const ay = v.anchorY - camY;
                    const tx = ax + Math.sin(v.angle) * v.length;
                    const ty = ay + Math.cos(v.angle) * v.length;
                    const lag = -(v.vel || 0) * 620 + (v.twang || 0);
                    const midX = (ax + tx) * 0.5 + Math.cos(v.angle) * lag;
                    const midY = (ay + ty) * 0.5 - Math.sin(v.angle) * lag;
                    const nearV = player && !player.vine && !player.grounded && closestPointOnVine(player.x, player.y, v).dist < 120;

                    ctx.save();
                    ctx.fillStyle = '#451a03'; ctx.strokeStyle = '#1c0b02'; ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.roundRect(ax - 32, ay - 12, 64, 20, 9); ctx.fill(); ctx.stroke();
                    if (nearV || (player && player.vine === v)) {
                        ctx.strokeStyle = 'rgba(254, 240, 138, 0.34)'; ctx.lineWidth = 22; ctx.lineCap = 'round';
                        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(midX, midY, tx, ty); ctx.stroke();
                    }
                    ctx.strokeStyle = '#142912'; ctx.lineWidth = 14; ctx.lineCap = 'round';
                    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(midX, midY, tx, ty); ctx.stroke();
                    ctx.strokeStyle = '#3f6212'; ctx.lineWidth = 9;
                    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(midX, midY, tx, ty); ctx.stroke();
                    ctx.strokeStyle = '#84cc16'; ctx.lineWidth = 3.5; ctx.setLineDash([12, 8]);
                    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(midX, midY, tx, ty); ctx.stroke();
                    ctx.setLineDash([]);
                    for (let i = 1; i <= 5; i++) {
                        const t = i / 6, inv = 1 - t;
                        const lx = inv * inv * ax + 2 * inv * t * midX + t * t * tx;
                        const ly = inv * inv * ay + 2 * inv * t * midY + t * t * ty;
                        const side = (i % 2 === 0) ? 1 : -1;
                        ctx.save();
                        ctx.translate(lx, ly); ctx.rotate(-v.angle + side * 0.72);
                        ctx.fillStyle = i % 2 === 0 ? '#22c55e' : '#16a34a'; ctx.strokeStyle = '#142912'; ctx.lineWidth = 2;
                        ctx.beginPath(); ctx.ellipse(side * 11, 0, 12, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                        ctx.restore();
                    }
                    ctx.save();
                    ctx.translate(tx, ty); ctx.rotate(-v.angle);
                    ctx.fillStyle = '#d97706'; ctx.strokeStyle = '#3b1502'; ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.roundRect(-15, -6, 30, 13, 6); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = '#fef08a'; ctx.fillRect(-10, -3, 20, 4);
                    ctx.restore();
                    ctx.restore();
                }
            }

            // Bonus Portal Blast Barrels (Level 1-2 Shortcut, Level 1-3 Chamber, Level 1-4 Alcoves, Level 1-5 Treasury!)
            if (lvl.bonusPortals) {
                for (const bp of lvl.bonusPortals) {
                    const bx = bp.x - camX, by = bp.y - camY;
                    if (bx < -100 || bx > viewW + 100) continue;
                    const pulse = 1 + Math.sin(frame * 0.14) * 0.08;
                    ctx.save();
                    const gg = ctx.createRadialGradient(bx, by, 10, bx, by, 56);
                    gg.addColorStop(0, lvl.isUnderwater ? 'rgba(103, 232, 249, 0.62)' : 'rgba(250, 204, 21, 0.52)');
                    gg.addColorStop(1, 'rgba(250, 204, 21, 0)');
                    ctx.fillStyle = gg;
                    ctx.beginPath(); ctx.arc(bx, by, 56, 0, Math.PI * 2); ctx.fill();
                    ctx.restore();
                    drawProp('barrel_oak', bx, by, 78, 78, false, Math.sin(frame * 0.06) * 0.18, pulse, pulse);
                }
            }

            // Sunken Cedar Beaver Dam Blocks & Rising Bubble Currents (Level 1-4 Rapids Rush!)
            if (lvl.currents) {
                ctx.save();
                for (const cur of lvl.currents) {
                    const cx = cur.x - camX;
                    if (cx + cur.w < -60 || cx > viewW + 60) continue;
                    const cg = ctx.createLinearGradient(cx, cur.y + cur.h, cx, cur.y);
                    cg.addColorStop(0, 'rgba(186, 230, 253, 0.18)');
                    cg.addColorStop(1, 'rgba(186, 230, 253, 0.02)');
                    ctx.fillStyle = cg;
                    ctx.fillRect(cx, cur.y - camY, cur.w, cur.h);
                    ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)'; ctx.lineWidth = 2;
                    for (let i = 0; i < 6; i++) {
                        const bx = cx + ((i * 29 + 14) % cur.w);
                        const by = cur.y + cur.h - ((frame * 2.4 + i * 64) % cur.h) - camY;
                        ctx.beginPath(); ctx.arc(bx, by, 3.5 + (i % 3) * 1.5, 0, Math.PI * 2); ctx.stroke();
                    }
                }
                ctx.restore();
            }
            if (lvl.riverBlocks) {
                for (const rb of lvl.riverBlocks) {
                    const rx = rb.x - camX, ry = rb.y - camY;
                    if (rx + rb.w < -80 || rx > viewW + 80) continue;
                    ctx.save();
                    if (rb.kind === 'dam_log') {
                        // Organic stacked cylindrical Canadian beaver dam cedar logs with cut-ring ends & woven branches!
                        const logH = 30;
                        const numLogs = Math.max(2, Math.round(rb.h / logH));
                        const actualH = rb.h / numLogs;
                        for (let i = 0; i < numLogs; i++) {
                            const ly = ry + i * actualH;
                            const jitter = (i % 2 === 0) ? -6 : 6;
                            const lg = ctx.createLinearGradient(0, ly, 0, ly + actualH);
                            lg.addColorStop(0, '#8b4e1e'); lg.addColorStop(0.45, '#5c2f0d'); lg.addColorStop(1, '#2b1304');
                            ctx.fillStyle = lg; ctx.strokeStyle = '#180a02'; ctx.lineWidth = 2.6;
                            ctx.beginPath(); ctx.roundRect(rx + jitter, ly, rb.w - jitter * 0.4, actualH + 2, actualH * 0.45);
                            ctx.fill(); ctx.stroke();
                            // Cut sapwood ring end on alternating sides!
                            const endX = (i % 2 === 0) ? (rx + jitter + 10) : (rx + rb.w + jitter * 0.6 - 10);
                            ctx.fillStyle = '#d4a373'; ctx.strokeStyle = '#2b1304'; ctx.lineWidth = 2;
                            ctx.beginPath(); ctx.ellipse(endX, ly + actualH * 0.5, 8, actualH * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                            ctx.strokeStyle = '#7c4316'; ctx.lineWidth = 1.2;
                            ctx.beginPath(); ctx.ellipse(endX, ly + actualH * 0.5, 4, actualH * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
                        }
                        // Woven vertical cedar stakes & river moss draping along the beaver dam!
                        ctx.strokeStyle = '#3f1e09'; ctx.lineWidth = 5;
                        for (let sx = rx + 42; sx < rx + rb.w - 30; sx += 76) {
                            ctx.beginPath(); ctx.moveTo(sx, ry + 6); ctx.lineTo(sx + 10, ry + rb.h - 6); ctx.stroke();
                        }
                        ctx.fillStyle = '#15803d';
                        ctx.beginPath(); ctx.roundRect(rx + 8, ry - 4, rb.w - 16, 12, 6); ctx.fill();
                        ctx.fillStyle = '#4ade80';
                        ctx.beginPath(); ctx.roundRect(rx + 18, ry - 4, rb.w - 36, 4, 3); ctx.fill();
                    } else {
                        // Textured mossy submerged river boulder pillar (using cavernPattern + rounded rock ledges!)
                        ctx.beginPath();
                        ctx.roundRect(rx, ry, rb.w, rb.h, 28);
                        ctx.save();
                        ctx.translate(-camX, -camY);
                        ctx.fillStyle = cavernPattern;
                        ctx.fill();
                        ctx.restore();
                        // Cool teal underwater depth tint + caustic highlight
                        const tint = ctx.createLinearGradient(rx, ry, rx, ry + rb.h);
                        tint.addColorStop(0, 'rgba(45, 212, 191, 0.22)');
                        tint.addColorStop(0.5, 'rgba(15, 46, 56, 0.32)');
                        tint.addColorStop(1, 'rgba(8, 22, 32, 0.62)');
                        ctx.fillStyle = tint;
                        ctx.fill();
                        ctx.strokeStyle = '#0f2933'; ctx.lineWidth = 4; ctx.stroke();
                        // Layered mossy river algae cap & swaying underwater grass tufts!
                        ctx.fillStyle = '#157a6e';
                        ctx.beginPath(); ctx.roundRect(rx + 10, ry - 4, rb.w - 20, 14, 7); ctx.fill();
                        ctx.fillStyle = '#5eead4';
                        ctx.beginPath(); ctx.roundRect(rx + 24, ry - 3, rb.w - 48, 4, 3); ctx.fill();
                    }
                    ctx.restore();
                }
            }

            // Overworld Blast Barrel Cannons (Level 1-5 Barrel Blast Dam!)
            if (lvl.cannons) {
                for (const c of lvl.cannons) {
                    const cx = c.x - camX, cy = c.y - camY;
                    if (cx < -110 || cx > viewW + 110) continue;
                    ctx.save();
                    if (c.auto) {
                        const ag = ctx.createRadialGradient(cx, cy, 10, cx, cy, 56);
                        ag.addColorStop(0, 'rgba(254, 240, 138, 0.56)');
                        ag.addColorStop(1, 'rgba(254, 240, 138, 0)');
                        ctx.fillStyle = ag;
                        ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.fill();
                    }
                    ctx.translate(cx, cy); ctx.rotate(c.angle);
                    ctx.fillStyle = c.auto ? '#4ade80' : '#fde047';
                    ctx.strokeStyle = '#1c1005'; ctx.lineWidth = 2.5;
                    ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(44, -14); ctx.lineTo(44, 14); ctx.closePath();
                    ctx.fill(); ctx.stroke();
                    ctx.restore();
                    drawProp(c.auto ? 'barrel_star' : 'barrel_oak', cx, cy, 86, 86, false, c.angle + Math.PI * 0.5);
                }
            }

            // Bouncy Tires
            for (const t of lvl.tires) {
                const tx = t.x - camX, ty = t.y - camY;
                if (tx < -100 || tx > viewW + 100) continue;
                drawProp('tire', tx, ty - 34, 96, 86, false, 0, 1 + t.squash * 0.28, 1 - t.squash * 0.28);
            }

            // Buck Crate
            for (const cr of lvl.buddyCrates) {
                if (cr.broken) continue;
                const cx = cr.x - camX, cy = cr.y - camY;
                if (cx < -100 || cx > viewW + 100) continue;
                drawContactShadow(cr.x, cr.y + 38, 86);
                drawProp('crate_buck', cx, cy, 94, 88, false, Math.sin(frame * 0.08) * 0.04);
            }

            // Star & Paw Tag Barrels
            for (const sb of lvl.specialBarrels) {
                if (sb.used) continue;
                const bx = sb.x - camX, by = sb.y - camY;
                if (bx < -90 || bx > viewW + 90) continue;
                const bob = Math.sin(frame * 0.09 + sb.x * 0.01) * 5;
                drawProp(sb.kind === 'star' ? 'barrel_star' : 'barrel_tag', bx, by + bob, 78, 78);
            }

            // Ground / Rolling Barrels
            for (const b of lvl.barrels) {
                if (!b.alive || b.picked) continue;
                const bx = b.x - camX, by = b.y - camY;
                if (bx < -100 || bx > viewW + 100) continue;
                drawContactShadow(b.x, b.y + 28, 62);
                if (!b.rolling && player && !player.carrying && !player.ridingBuck && Math.hypot(player.x - b.x, player.y - b.y) < 86) {
                    ctx.save();
                    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5;
                    ctx.beginPath(); ctx.arc(bx, by, 40 + Math.sin(frame * 0.2) * 4, 0, Math.PI * 2); ctx.stroke();
                    ctx.fillStyle = '#fef08a'; ctx.font = '900 12px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
                    ctx.fillText('GRAB!', bx, by - 54);
                    ctx.restore();
                }
                drawProp(b.kind === 'steel' ? 'steel_keg' : 'barrel_oak', bx, by, b.kind === 'steel' ? 76 : 64, b.kind === 'steel' ? 60 : 64, false, b.rot);
            }

            // Golden Maple Syrup Jugs (or Beaver Cedar Logs on replay!) & G-O-L-D Letters
            for (const ac of lvl.acorns) {
                if (ac.got) continue;
                const ax = ac.x - camX, ay = ac.y - camY;
                if (ax < -50 || ax > viewW + 50) continue;
                drawCollectibleItem(ac, ax, ay, 29, 52);
            }
            for (const lt of lvl.letters) { if (!lt.got) drawSpinningGoldLetter(lt); }

            // Exit Signpost
            const ex = lvl.exitX - camX, ey = lvl.exitY - camY;
            if (ex > -140 && ex < viewW + 140) {
                const spinScale = lvl.exitSpun ? Math.cos(lvl.exitSpinTimer * 0.35) : 1;
                drawProp('exit_sign', ex, ey - 68, 128, 142, false, 0, spinScale, 1);
            }

            // Animated Enemies (Beetles, Ravens, Spikeballs, Hornets, Cavern Vipers, Hoppers!)
            for (const en of lvl.enemies) {
                if (!en.alive) continue;
                const enx = en.x - camX;
                if (enx < -120 || enx > viewW + 120) continue;
                if (en.kind === 'beetle') {
                    drawContactShadow(en.x, en.y, 76);
                    drawSheetFrame('beetle', en.animT, 4, enx, en.y - camY - 34, 96, 80, en.vx < 0, Math.atan(en.slope || 0) * 0.5);
                } else if (en.kind === 'hopper') {
                    drawContactShadow(en.x, en.y, 72);
                    ctx.save();
                    ctx.filter = 'hue-rotate(115deg) saturate(1.35)';
                    drawSheetFrame('beetle', en.animT, 4, enx, en.y - camY - 34, 94, 78, en.vx < 0, 0);
                    ctx.restore();
                } else if (en.kind === 'spikeball') {
                    drawContactShadow(en.x, en.y, 76);
                    const fIdx = en.charging ? (2 + (Math.floor(en.animT) % 2)) : (Math.floor(en.animT) % 2);
                    const rot = en.charging ? (frame * 0.34 * Math.sign(en.vx || 1)) : (Math.atan(en.slope || 0) * 0.45);
                    drawSheetFrame('spikeball', fIdx, 4, enx, en.y - camY - 36, 94, 84, en.vx < 0, rot);
                } else if (en.kind === 'viper') {
                    drawContactShadow(en.x, en.y, 82);
                    drawSheetFrame('viper', en.animT, 4, enx, en.y - camY - 30, 108, 76, en.vx < 0, Math.atan(en.slope || 0) * 0.45);
                } else if (en.kind === 'hornet') {
                    drawSheetFrame('hornet', en.animT, 4, enx, en.y - camY, 96, 86, en.vx < 0);
                } else if (en.kind === 'pike') {
                    const pTilt = Math.cos(frame * 0.07 + en.x * 0.015) * 0.22 * Math.sign(en.vx || 1);
                    drawSheetFrame('pike', en.animT, 4, enx, en.y - camY, 118, 90, en.vx < 0, pTilt);
                } else if (en.kind === 'turtle') {
                    const tTilt = Math.cos(frame * 0.045 + en.x * 0.015) * 0.14 * Math.sign(en.vx || 1);
                    drawSheetFrame('turtle', en.animT, 4, enx, en.y - camY, 112, 88, en.vx < 0, tTilt);
                } else if (en.kind === 'mole') {
                    // GRADE-A PAINTED HELMETED MINE MOLE + GLOWING HEADLAMP BEAM!
                    drawContactShadow(en.x, en.y, 76);
                    const dir = en.vx < 0 ? -1 : 1;
                    ctx.save();
                    const hx = enx + dir * 24, hy = en.y - camY - 64;
                    const beam = ctx.createRadialGradient(hx, hy, 4, hx + dir * 42, hy + 6, 62);
                    beam.addColorStop(0, 'rgba(254, 249, 195, 0.60)');
                    beam.addColorStop(1, 'rgba(254, 249, 195, 0)');
                    ctx.fillStyle = beam;
                    ctx.beginPath();
                    ctx.moveTo(hx, hy - 5); ctx.lineTo(hx + dir * 82, hy - 28); ctx.lineTo(hx + dir * 82, hy + 34);
                    ctx.closePath(); ctx.fill();
                    ctx.restore();
                    drawSheetFrame('mole', en.animT, 4, enx, en.y - camY - 42, 104, 94, en.vx < 0, Math.atan(en.slope || 0) * 0.45);
                } else if (en.kind === 'owl') {
                    // GRADE-A PAINTED STEAMPUNK BRONZE & COPPER CLOCKWORK MINE OWL!
                    const oTilt = Math.cos(frame * 0.055 + en.x * 0.02) * 0.12 * Math.sign(en.vx || 1);
                    drawSheetFrame('owl', en.animT, 4, enx, en.y - camY, 122, 106, en.vx < 0, oTilt);
                } else {
                    drawSheetFrame('raven', en.animT, 4, enx, en.y - camY, 112, 100, en.vx < 0);
                }
            }

            // World 1 Boss (CHIEF IRONJAW) & World 2 Boss (BARON BUZZSAW)!
            if (lvl.isBoss && lvl.boss) {
                const bs = lvl.boss;
                const bsx = bs.x - camX, bsy = bs.y - camY;
                if (bs.kind === 'buzzsaw') {
                    drawContactShadow(bs.x, 575, 168);
                    let bFrame = 0;
                    if (bs.state === 'hurt' || bs.state === 'defeated') bFrame = 3;
                    else if (bs.state === 'overheat') bFrame = 2;
                    else if (bs.state === 'swoop') bFrame = 1;
                    else bFrame = 0;
                    const hoverBob = (bs.state === 'hover' || bs.state === 'intro') ? Math.sin(frame * 0.14) * 4 : 0;
                    ctx.save();
                    if (bs.flash > 0 && bs.flash % 4 < 2) ctx.filter = 'brightness(2.2) saturate(0.2)';
                    drawSheetFrame('boss_buzzsaw', bFrame, 4, bsx, bsy + hoverBob, 224, 208, bs.facing < 0);
                    ctx.restore();
                    if (bs.state === 'overheat') {
                        ctx.save();
                        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 4;
                        ctx.beginPath(); ctx.arc(bsx, bsy - 72 + hoverBob, 22 + Math.sin(frame * 0.25) * 4, 0, Math.PI * 2); ctx.stroke();
                        ctx.restore();
                    }
                } else {
                    drawContactShadow(bs.x, 575, 168);
                    let bFrame = 0;
                    if (bs.state === 'hurt' || bs.state === 'defeated') bFrame = 3;
                    else if (bs.state === 'charge') bFrame = 2;
                    else if (bs.y < 570) bFrame = 1;
                    else bFrame = (frame % 36 < 18) ? 0 : 2;
                    ctx.save();
                    if (bs.flash > 0 && bs.flash % 4 < 2) ctx.filter = 'brightness(2.2) saturate(0.2)';
                    drawSheetFrame('boss_ironjaw', bFrame, 4, bsx, bsy - 102, 224, 224, bs.facing < 0);
                    ctx.restore();
                }
            }

            for (const pc of pinecones) {
                ctx.save();
                ctx.translate(pc.x - camX, pc.y - camY); ctx.rotate(pc.rot);
                if (pc.isSpark) {
                    ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                } else {
                    ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#291204'; ctx.lineWidth = 2.5;
                    ctx.beginPath(); ctx.ellipse(0, 0, 12, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                }
                ctx.restore();
            }

            if (buck) {
                drawContactShadow(buck.x, buck.y + 40, 112);
                drawSheetFrame('buck', buck.animT, 4, buck.x - camX, buck.y - camY - 12, 154, 128, buck.facing < 0);
            }

            if (slapWave > 0.04 && player) {
                ctx.save();
                ctx.strokeStyle = `rgba(254, 240, 138, ${slapWave.toFixed(2)})`;
                ctx.lineWidth = 7 * slapWave;
                const rad = 28 + (1 - slapWave) * 135;
                ctx.beginPath();
                ctx.ellipse(player.x - camX, player.y + 32 - camY, rad, rad * 0.28, 0, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }

            drawPlayerAndPartner();

            // 6. Overhanging Cave Bluff renders IN FRONT ONLY when player is stepping underneath into an open cave!
            drawCliffBluffs('front_over');

            // 6b. Realistic Multi-Layered Canyon Waterfalls with Cliff Spillway, Stone Grotto Arch, Catch Basin & Gorge Overflow Drain!
            if (lvl.waterfalls) {
                for (const wf of lvl.waterfalls) {
                    const wx = wf.x - camX, wy = wf.y - camY;
                    if (wx + wf.w < -220 || wx > viewW + 220) continue;
                    ctx.save();
                    const botY = wy + wf.h;

                    // 1. Dark Carved Stone Grotto Arch peeking behind the Secret Cave Waterfall!
                    if (wf.secretCaveId) {
                        ctx.fillStyle = 'rgba(12, 18, 24, 0.78)';
                        ctx.beginPath();
                        ctx.moveTo(wx + 24, botY + 4);
                        ctx.lineTo(wx + 28, botY - 108);
                        ctx.quadraticCurveTo(wx + wf.w * 0.5, botY - 175, wx + wf.w - 28, botY - 108);
                        ctx.lineTo(wx + wf.w - 24, botY + 4);
                        ctx.closePath(); ctx.fill();
                        const pulse = 0.55 + Math.sin(frame * 0.11) * 0.35;
                        const sg = ctx.createRadialGradient(wx + wf.w * 0.5, botY - 72, 6, wx + wf.w * 0.5, botY - 72, 54);
                        sg.addColorStop(0, `rgba(254, 240, 138, ${(0.72 * pulse).toFixed(2)})`);
                        sg.addColorStop(1, 'rgba(254, 240, 138, 0)');
                        ctx.fillStyle = sg;
                        ctx.beginPath(); ctx.arc(wx + wf.w * 0.5, botY - 72, 54, 0, Math.PI * 2); ctx.fill();
                    }

                    // 2. Organic Translucent Multi-Layered Cascading Water Sheet!
                    const wg = ctx.createLinearGradient(wx, wy, wx + wf.w, wy);
                    wg.addColorStop(0, 'rgba(14, 165, 233, 0.0)');
                    wg.addColorStop(0.14, 'rgba(56, 189, 248, 0.56)');
                    wg.addColorStop(0.35, 'rgba(186, 230, 253, 0.72)');
                    wg.addColorStop(0.55, 'rgba(240, 249, 255, 0.78)');
                    wg.addColorStop(0.84, 'rgba(56, 189, 248, 0.56)');
                    wg.addColorStop(1, 'rgba(14, 165, 233, 0.0)');
                    ctx.fillStyle = wg;
                    ctx.fillRect(wx, wy, wf.w, wf.h);

                    // 3. Smooth Wavy Falling Whitewater Ribbons (No blocky rectangles!)
                    for (let r = 0; r < 6; r++) {
                        const rx = wx + 22 + (r / 5) * (wf.w - 44);
                        ctx.strokeStyle = (r % 2 === 0) ? 'rgba(255, 255, 255, 0.58)' : 'rgba(186, 230, 253, 0.65)';
                        ctx.lineWidth = (r % 2 === 0) ? 5 : 9;
                        ctx.lineCap = 'round';
                        ctx.setLineDash([34, 24]);
                        ctx.lineDashOffset = -(frame * (6.2 + (r % 3) * 1.4) + r * 41);
                        ctx.beginPath();
                        for (let yy = wy; yy <= botY; yy += 36) {
                            const wave = Math.sin(yy * 0.03 + frame * 0.09 + r * 1.7) * 5;
                            if (yy === wy) ctx.moveTo(rx + wave, yy); else ctx.lineTo(rx + wave, yy);
                        }
                        ctx.stroke();
                    }
                    ctx.setLineDash([]);

                    // 4. Mossy Rocky Upper Cliff Spillway Ledge framing the waterfall source at top of screen!
                    ctx.fillStyle = '#334155'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.ellipse(wx - 4, wy + 18, 42, 22, 0.15, 0, Math.PI * 2);
                    ctx.ellipse(wx + wf.w + 4, wy + 18, 42, 22, -0.15, 0, Math.PI * 2);
                    ctx.fill(); ctx.stroke();
                    ctx.fillStyle = '#15803d';
                    ctx.beginPath();
                    ctx.ellipse(wx - 4, wy + 10, 34, 10, 0.1, 0, Math.PI * 2);
                    ctx.ellipse(wx + wf.w + 4, wy + 10, 34, 10, -0.1, 0, Math.PI * 2);
                    ctx.fill();

                    // 5. Carved Stone Splash Basin & Visible Gorge Overflow Runoff Channel (Zero water vanishing into grass!)
                    if (wf.drainLeftX) {
                        const dx = wf.drainLeftX - camX;
                        // Stone-rimmed Splash Basin right beneath the waterfall + channel draining left to cliff edge!
                        ctx.fillStyle = '#0284c7';
                        ctx.beginPath(); ctx.roundRect(dx - 2, botY - 8, (wx + wf.w + 10) - dx, 20, 8); ctx.fill();
                        ctx.fillStyle = '#38bdf8';
                        ctx.beginPath(); ctx.roundRect(dx, botY - 7, (wx + wf.w + 4) - dx, 11, 5); ctx.fill();
                        // Animated overflow ripples flowing LEFT toward the cliff edge!
                        ctx.strokeStyle = 'rgba(240, 249, 255, 0.85)'; ctx.lineWidth = 3;
                        ctx.setLineDash([14, 18]); ctx.lineDashOffset = (frame * 4.5);
                        ctx.beginPath(); ctx.moveTo(wx + wf.w - 10, botY - 2); ctx.lineTo(dx, botY - 2); ctx.stroke();
                        ctx.setLineDash([]);
                        // Stone boulders framing the basin rim
                        ctx.fillStyle = '#475569'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.5;
                        for (const bx of [wx + wf.w + 6, wx + wf.w - 16, wx + 8]) {
                            ctx.beginPath(); ctx.ellipse(bx, botY + 8, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                        }
                        // Visible Overflow Spill pouring OFF the left cliff lip straight down into Waterfall Pool #1!
                        const og = ctx.createLinearGradient(dx, botY - 6, dx - 44, viewH);
                        og.addColorStop(0, 'rgba(56, 189, 248, 0.88)');
                        og.addColorStop(0.6, 'rgba(186, 230, 253, 0.72)');
                        og.addColorStop(1, 'rgba(240, 249, 255, 0.18)');
                        ctx.fillStyle = og;
                        ctx.beginPath();
                        ctx.moveTo(dx + 6, botY - 6);
                        ctx.quadraticCurveTo(dx - 38, botY - 2, dx - 52, viewH + 20);
                        ctx.lineTo(dx - 10, viewH + 20);
                        ctx.quadraticCurveTo(dx - 14, botY + 14, dx + 6, botY + 10);
                        ctx.closePath(); ctx.fill();
                    }

                    // 6. Soft Feathered Sunlit Mist Cloud at base of falls!
                    for (let i = 0; i < 4; i++) {
                        const cx = wx + (i + 0.5) * (wf.w / 4);
                        const cy = botY - 2 + Math.sin(frame * 0.14 + i) * 4;
                        const mg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 42);
                        mg.addColorStop(0, 'rgba(240, 249, 255, 0.85)');
                        mg.addColorStop(0.55, 'rgba(186, 230, 253, 0.38)');
                        mg.addColorStop(1, 'rgba(186, 230, 253, 0)');
                        ctx.fillStyle = mg;
                        ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();
                    }
                    ctx.restore();
                }
            }

            for (const pt of particles) {
                ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
                ctx.fillStyle = pt.color;
                ctx.beginPath(); ctx.arc(pt.x - camX, pt.y - camY, pt.r, 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalAlpha = 1;
            for (const ft of floatTexts) {
                ctx.globalAlpha = Math.min(1, ft.life / 20);
                ctx.font = '900 22px Georgia, serif'; ctx.textAlign = 'center';
                ctx.strokeStyle = '#1c1005'; ctx.lineWidth = 5;
                ctx.strokeText(ft.text, ft.x - camX, ft.y - camY);
                ctx.fillStyle = ft.color;
                ctx.fillText(ft.text, ft.x - camX, ft.y - camY);
            }
            ctx.globalAlpha = 1;
            ctx.restore();

            drawWeatherAndForeground(prog);

            // Atmospheric Lantern Darkness Veil (Level 2-4 Lantern Light Mine — Warm halo always around Barnaby + lifts bright when lanterns are lit!)
            if (lvl.isDarkMine && player) {
                const maxLit = (lvl.lanterns || []).reduce((m, l) => Math.max(m, l.litTimer || 0), 0);
                const darkAlpha = maxLit > 0 ? Math.max(0.14, 0.66 - (Math.min(180, maxLit) / 180) * 0.52) : 0.66;
                const px = player.x - camX, py = player.y - camY;
                const haloR = maxLit > 0 ? 460 : 300;
                ctx.save();
                const dg = ctx.createRadialGradient(px, py, 75, px, py, haloR);
                dg.addColorStop(0, 'rgba(10, 14, 28, 0)');
                dg.addColorStop(0.65, `rgba(10, 14, 28, ${(darkAlpha * 0.45).toFixed(2)})`);
                dg.addColorStop(1, `rgba(8, 11, 24, ${darkAlpha.toFixed(2)})`);
                ctx.fillStyle = dg;
                ctx.fillRect(0, 0, viewW, viewH);
                ctx.restore();
            }

            // Boss Health Bar Overlay (World 1 Chief Ironjaw & World 2 Baron Buzzsaw!)
            if (lvl.isBoss && lvl.boss) {
                const bs = lvl.boss;
                const bw = 350, bh = 38, bx = viewW * 0.5 - bw * 0.5, by = 64;
                ctx.save();
                ctx.fillStyle = 'rgba(24, 12, 6, 0.84)'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fill(); ctx.stroke();
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillStyle = '#fef08a'; ctx.font = '900 11.5px Georgia, serif';
                const icon = bs.kind === 'buzzsaw' ? '⚙️' : '🐊';
                ctx.fillText(`${icon} ${bs.name}  •  ${bs.hp} / ${bs.maxHp} HP`, viewW * 0.5, by + 13);
                const segW = (bw - 32) / bs.maxHp;
                for (let i = 0; i < bs.maxHp; i++) {
                    ctx.fillStyle = i < bs.hp ? '#ef4444' : 'rgba(255,255,255,0.14)';
                    ctx.beginPath(); ctx.roundRect(bx + 16 + i * segW + 2, by + 23, segW - 4, 9, 4); ctx.fill();
                }
                ctx.restore();
            }
        }

        // Smooth DKC Cave Fade Curtain
        if (transition) {
            ctx.fillStyle = `rgba(4, 8, 6, ${Math.max(0, Math.min(1, transition.alpha)).toFixed(2)})`;
            ctx.fillRect(0, 0, viewW, viewH);
        }
    }

    // ------------------------------------------------------------------------
    // 15-SECOND ANIMATED STORY INTRO CUTSCENE (3 SCENES — FIRST LAUNCH + REPLAY!)
    // ------------------------------------------------------------------------
    function updateIntroCutscene() {
        introFrame++;
        const tagEl = document.getElementById('intro-scene-tag');
        const txtEl = document.getElementById('intro-caption-text');
        if (introFrame === 1) {
            if (tagEl) tagEl.textContent = 'SCENE 1 • BEAVER CREEK DAM';
            if (txtEl) txtEl.textContent = "Deep in Beaver Creek, Barnaby & Pip guarded Timberland's 1,000-jug Maple Syrup Reserve & prized gear...";
        } else if (introFrame === 310) {
            window.audio.noise(0.36, 0.16, 360);
            if (tagEl) tagEl.textContent = 'SCENE 2 • THE GREAT MAPLE SYRUP HEIST!';
            if (txtEl) txtEl.textContent = 'One stormy night, General Ironbeak & his Raven Armada raided the vault and scattered everything across the island!';
        } else if (introFrame === 650) {
            window.audio.sfxGoldLetter();
            if (tagEl) tagEl.textContent = 'SCENE 3 • THE CHASE BEGINS!';
            if (txtEl) txtEl.textContent = 'Now Barnaby, Pip, and Buck the Moose must reclaim all 1,000 Maple Syrups & 12 Artifacts!';
        } else if (introFrame >= 920) {
            finishIntroCutscene();
        }
    }

    function renderIntroCutscene() {
        applyCameraViewport(720);
        const t = introFrame;
        const groundAt = (wx) => {
            const s = lvl.sampleTerrain(wx);
            return s ? s.y : 550;
        };

        if (t < 310) {
            // SCENE 1: Sunlit Beaver Creek Dam — 100% Grounded Lodge, Heroes & Wooden Syrup/Gear Stand!
            const p = t / 310;
            camX = Math.round(15 + p * 36); camY = 0;
            drawSkyAndParallax(0.06);
            drawContinuousTerrain();

            // 1. Barnaby's Beaver Dam Lodge planted 100% flat on the emerald meadow!
            const damWx = 395;
            drawBeaverDamLodge(damWx - camX, groundAt(damWx), 1.0);

            // 2. Sturdy Wooden Syrup Stand & Gear Rack planted solidly onto the grassy ground!
            const standWx = 1020;
            const standSx = standWx - camX;
            const standGy = groundAt(standWx);
            ctx.save();
            // Ground shadow under stand
            ctx.fillStyle = 'rgba(10, 22, 8, 0.42)';
            ctx.beginPath(); ctx.ellipse(standSx, standGy + 6, 152, 16, 0, 0, Math.PI * 2); ctx.fill();
            // Back timber frame & upper display rack for Barnaby's prized gear (ZERO overlap with syrup!)
            ctx.fillStyle = '#5c3111'; ctx.strokeStyle = '#241004'; ctx.lineWidth = 3;
            ctx.fillRect(standSx - 126, standGy - 252, 16, 254); ctx.strokeRect(standSx - 126, standGy - 252, 16, 254);
            ctx.fillRect(standSx + 110, standGy - 252, 16, 254); ctx.strokeRect(standSx + 110, standGy - 252, 16, 254);
            // Slanted cedar roof beam & upper dark wood trophy display backboard
            ctx.fillStyle = '#7c4316';
            ctx.beginPath(); ctx.roundRect(standSx - 140, standGy - 266, 280, 18, 6); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#3f1e09';
            ctx.fillRect(standSx - 114, standGy - 248, 228, 92);
            ctx.strokeRect(standSx - 114, standGy - 248, 228, 92);
            // Upper display shelf ledge under the gear
            ctx.fillStyle = '#854d0e';
            ctx.fillRect(standSx - 118, standGy - 160, 236, 10);
            ctx.strokeRect(standSx - 118, standGy - 160, 236, 10);
            // Lower wooden tabletop for the Maple Syrup pyramid!
            ctx.fillStyle = '#925114';
            ctx.beginPath(); ctx.roundRect(standSx - 138, standGy - 72, 276, 20, 6); ctx.fill(); ctx.stroke();
            // Sturdy front legs planted firmly into the grass
            ctx.fillStyle = '#5c3111';
            ctx.fillRect(standSx - 118, standGy - 52, 18, 54); ctx.strokeRect(standSx - 118, standGy - 52, 18, 54);
            ctx.fillRect(standSx + 100, standGy - 52, 18, 54); ctx.strokeRect(standSx + 100, standGy - 52, 18, 54);
            // Rustic carved sign mounted to the stand front
            ctx.fillStyle = '#6b360c';
            ctx.beginPath(); ctx.roundRect(standSx - 86, standGy - 46, 172, 26, 6); ctx.fill(); ctx.stroke();
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillStyle = '#fef08a'; ctx.font = '900 11px Georgia, serif';
            ctx.fillText("BARNABY'S RESERVE", standSx, standGy - 33);
            ctx.restore();

            // Gear mounted cleanly inside the UPPER wooden display rack (y = standGy - 204)
            drawArtifactIcon(window.TIMBERLAND_ARTIFACTS[1], standSx - 72, standGy - 204, 66, true); // Mountain Bike
            drawArtifactIcon(window.TIMBERLAND_ARTIFACTS[9], standSx,      standGy - 204, 66, true); // Snowboard
            drawArtifactIcon(window.TIMBERLAND_ARTIFACTS[4], standSx + 72, standGy - 204, 66, true); // Hockey Cup

            // Maple Syrup Pyramid resting squarely ON TOP of the LOWER wooden table (top = standGy - 72)
            for (let i = 0; i < 6; i++) drawProp('syrup', standSx - 80 + i * 32, standGy - 96, 28, 50);
            for (let i = 0; i < 4; i++) drawProp('syrup', standSx - 48 + i * 32, standGy - 132, 28, 50);

            // 3. Barnaby & Pip standing SOLIDLY on the grass with real contact shadows!
            const bWx = 650, pWx = 748;
            const bGy = groundAt(bWx), pGy = groundAt(pWx);
            const breathe = Math.sin(t * 0.08) * 0.025;
            const pipBob = Math.sin(t * 0.11 + 1) * 0.025;
            drawContactShadow(bWx, bGy, 74);
            drawContactShadow(pWx, pGy, 58);
            drawSheetFrame('barnaby_act', 0, 4, bWx - camX, bGy - 48, 116, 116, false, 0, 1 + breathe, 1 - breathe);
            drawSheetFrame('pip_act',     0, 4, pWx - camX, pGy - 42, 98, 98, true,  0, 1 + pipBob,  1 - pipBob);
        } else if (t < 650) {
            // SCENE 2: Stormy Night Raid inside Barnaby's Vault — Heist unfolds right off the grounded shelves!
            const localT = t - 310;
            const p = localT / 340;
            const flY = 555;
            const sky = ctx.createLinearGradient(0, 0, 0, viewH);
            sky.addColorStop(0, '#140c08'); sky.addColorStop(1, '#2d1a0d');
            ctx.fillStyle = sky; ctx.fillRect(0, 0, viewW, viewH);

            // Interior Vault Rafters, Warm Torch Glow & Shelves
            for (const tx of [260, viewW * 0.5, viewW - 260]) {
                const tg = ctx.createRadialGradient(tx, 250, 12, tx, 250, 180);
                tg.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
                tg.addColorStop(1, 'rgba(251, 191, 36, 0)');
                ctx.fillStyle = tg;
                ctx.beginPath(); ctx.arc(tx, 250, 180, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = '#4a2810';
            for (const rx of [120, 440, viewW - 440, viewW - 120]) ctx.fillRect(rx, 45, 22, flY - 45);
            ctx.fillRect(100, 82, viewW - 200, 24);
            // Cavern floor
            ctx.fillStyle = soilPattern; ctx.fillRect(0, flY, viewW, viewH - flY + 20);
            ctx.fillStyle = '#5c4028'; ctx.fillRect(0, flY - 4, viewW, 10);

            // Grounded wooden pallet & wall shelves — items sit here until the Ravens snatch them at p = 0.36!
            const palX = viewW * 0.32;
            ctx.fillStyle = '#6b360c'; ctx.strokeStyle = '#261003'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.roundRect(palX - 105, flY - 24, 210, 24, 6); ctx.fill(); ctx.stroke();
            const lootTaken = p > 0.36;
            if (!lootTaken) {
                for (let i = 0; i < 5; i++) drawProp('syrup', palX - 64 + i * 32, flY - 48, 28, 50);
                for (let i = 0; i < 3; i++) drawProp('syrup', palX - 32 + i * 32, flY - 84, 28, 50);
            }
            // Natural wooden plank garage hooks in Intro Scene 2 (matching Barnaby's Garage Wall!)
            ctx.fillStyle = '#292524'; ctx.fillRect(viewW * 0.51, 226, 330, 8);
            for (let i = 0; i < 3; i++) {
                const sx = viewW * 0.56 + i * 110;
                const sy = 278;
                ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 3.5;
                ctx.beginPath(); ctx.moveTo(sx, 234); ctx.lineTo(sx, sy - 24); ctx.stroke();
                const artIdx = i === 0 ? 1 : (i === 1 ? 9 : 4);
                drawArtifactIcon(window.TIMBERLAND_ARTIFACTS[artIdx], sx, sy, 74, !lootTaken, true);
            }

            // General Ironbeak swooping in & hauling away the loot!
            const ibX = lerp(viewW + 140, viewW * 0.48, Math.min(1, p * 2.4)) - Math.max(0, (p - 0.46) * 2.2) * (viewW * 0.85);
            const ibY = 215 + Math.sin(localT * 0.12) * 20 - Math.max(0, (p - 0.48) * 2) * 160;
            drawProp('ironbeak', ibX, ibY, 205, 205, p > 0.46);

            // 3 Flapping Iron Ravens carrying off Maple Syrup & Gear once stolen!
            for (let i = 0; i < 3; i++) {
                const rx = ibX + (i - 1) * 155;
                const ry = ibY + 70 + Math.sin(localT * 0.16 + i) * 16;
                drawSheetFrame('raven', localT * 0.24 + i, 4, rx, ry, 114, 100, p > 0.46);
                if (lootTaken) {
                    if (i === 0) drawArtifactIcon(window.TIMBERLAND_ARTIFACTS[1], rx, ry + 52, 58, true);
                    else if (i === 1) drawProp('syrup', rx, ry + 50, 32, 56);
                    else drawArtifactIcon(window.TIMBERLAND_ARTIFACTS[9], rx, ry + 52, 58, true);
                }
            }

            // Cheeky wooden signpost drops and PLANTS FIRMLY into the vault floor!
            if (p > 0.50) {
                const landY = flY - 210;
                const dropY = Math.min(landY, 80 + (p - 0.50) * 1200);
                const postBot = Math.min(flY, dropY + 210);
                ctx.save();
                ctx.fillStyle = '#5c3111'; ctx.strokeStyle = '#241004'; ctx.lineWidth = 3;
                ctx.fillRect(viewW * 0.5 - 10, dropY + 86, 20, Math.max(20, postBot - (dropY + 86)));
                ctx.strokeRect(viewW * 0.5 - 10, dropY + 86, 20, Math.max(20, postBot - (dropY + 86)));
                ctx.fillStyle = '#854d0e'; ctx.strokeStyle = '#261003'; ctx.lineWidth = 4;
                ctx.beginPath(); ctx.roundRect(viewW * 0.5 - 170, dropY, 340, 88, 12); ctx.fill(); ctx.stroke();
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillStyle = '#fef08a'; ctx.font = '900 16px Georgia, serif';
                ctx.fillText('GENERAL IRONBEAK WAS HERE!', viewW * 0.5, dropY + 32);
                ctx.fillStyle = '#fed7aa'; ctx.font = '700 13px Trebuchet MS, sans-serif';
                ctx.fillText('Thanks for all the Maple Syrup!', viewW * 0.5, dropY + 58);
                ctx.restore();
            }

            if (localT < 22) {
                ctx.fillStyle = `rgba(255, 255, 255, ${(1 - localT / 22) * 0.78})`;
                ctx.fillRect(0, 0, viewW, viewH);
            }
        } else {
            // SCENE 3: Golden Dawn Heroic Sprint — Every foot & hoof snapped cleanly to the curved hills!
            const localT = t - 650;
            const p = localT / 270;
            camX = Math.round(40 + p * 340); camY = 0;
            drawSkyAndParallax(0.16);
            drawContinuousTerrain();

            // Grounded Beaver Dam Lodge behind them as they charge out!
            drawBeaverDamLodge(395 - camX, groundAt(395), 1.0);

            const bWx = 560 + p * 660;
            const pWx = bWx - 96;
            const mWx = bWx + 132;
            const bS = lvl.sampleTerrain(bWx) || { y: 550, slope: 0 };
            const pS = lvl.sampleTerrain(pWx) || { y: 550, slope: 0 };
            const mS = lvl.sampleTerrain(mWx) || { y: 550, slope: 0 };
            const runStep = localT * 0.22;
            const bBounce = Math.abs(Math.sin(runStep * Math.PI * 0.5)) * -4;
            const pBounce = Math.abs(Math.sin((runStep + 0.6) * Math.PI * 0.5)) * -4;

            // Ground Contact Shadows directly on the grass!
            drawContactShadow(pWx, pS.y, 58);
            drawContactShadow(bWx, bS.y, 74);
            drawContactShadow(mWx, mS.y, 122);

            // Heroes & Buck galloping right ON the terrain slope!
            drawSheetFrame('pip_run',     localT * 0.24, 4, pWx - camX, pS.y - 42 + pBounce, 98, 98,  false, Math.atan(pS.slope) * 0.45);
            drawSheetFrame('barnaby_run', localT * 0.22, 4, bWx - camX, bS.y - 48 + bBounce, 116, 116, false, Math.atan(bS.slope) * 0.45);
            drawSheetFrame('buck',        localT * 0.20, 4, mWx - camX, mS.y - 56,           160, 134, false, Math.atan(mS.slope) * 0.45);

            // Heroic Title Banner
            ctx.save();
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = '900 44px Georgia, serif';
            ctx.strokeStyle = '#3b1502'; ctx.lineWidth = 8;
            ctx.strokeText('THE GREAT MAPLE SYRUP HEIST!', viewW * 0.5, 155);
            ctx.fillStyle = '#fde047';
            ctx.fillText('THE GREAT MAPLE SYRUP HEIST!', viewW * 0.5, 155);
            ctx.restore();
        }
        // Smooth fade in/out at scene boundaries
        let fade = 0;
        if (t < 20) fade = 1 - t / 20;
        else if (t > 890) fade = (t - 890) / 30;
        if (fade > 0.01) {
            ctx.fillStyle = `rgba(4, 10, 6, ${Math.min(1, fade).toFixed(2)})`;
            ctx.fillRect(0, 0, viewW, viewH);
        }
    }

    // ------------------------------------------------------------------------
    // FIXED 60Hz MASTER LOOP
    // ------------------------------------------------------------------------
    const FIXED_STEP = 1000 / 60;
    let lastTs = performance.now();
    let acc = 0;

    function loop(now) {
        const dt = Math.min(50, Math.max(0, now - lastTs));
        lastTs = now;
        acc += dt;

        while (acc >= FIXED_STEP) {
            frame++;
            window.proInput.pollGamepad();
            if (screen === 'intro') updateIntroCutscene();
            else if (screen === 'play') updateGameplay();
            else if (screen === 'title') {
                camX = 35 + Math.sin(frame * 0.008) * 35;
                camY = 0;
            }
            acc -= FIXED_STEP;
        }

        if (screen === 'intro') renderIntroCutscene();
        else if (lvl) renderWorld();
        requestAnimationFrame(loop);
    }

    // UI BUTTONS & ANDROID BACK HANDLER
    function syncAudioLabels() {
        const ta = document.getElementById('btn-title-audio');
        if (ta) ta.textContent = window.audio.muted ? '🔇 OFF' : '🔊 ON';
        const oa = document.getElementById('opt-audio');
        if (oa) oa.textContent = window.audio.muted ? '🔇 OFF' : '🔊 ON';
    }

    document.getElementById('btn-skip-intro').onclick = () => { window.audio.init(); finishIntroCutscene(); };
    document.getElementById('btn-watch-intro').onclick = () => { window.audio.init(); startIntroCutscene(); };
    for (let slot = 0; slot < 6; slot++) {
        const el = document.getElementById('btn-pick-' + (slot + 1));
        if (el) el.onclick = () => {
            const wStages = getWorldStages(selectedWorld);
            if (wStages[slot]) { window.audio.sfxSwap(); selectTitleStage(wStages[slot].idx); }
        };
    }
    document.getElementById('pin-w1').onclick = () => {
        window.audio.sfxSwap();
        selectWorld(1);
        showMapToast('🦫 World 1: Beaver Creek Canopy — 6 Stages Ready!');
    };
    document.getElementById('pin-w2').onclick = () => {
        window.audio.sfxSwap();
        selectWorld(2);
        showMapToast('⛏️ World 2: Timber Mill Mines — 5 New Stages Ready!');
    };
    ['pin-w3', 'pin-w4', 'pin-w5'].forEach(pid => {
        const el = document.getElementById(pid);
        if (el) el.onclick = () => {
            window.audio.sfxHurt();
            showMapToast(`🚧 ${el.dataset.world || 'Next World'} is UNDER CONSTRUCTION by Barnaby's Beaver Crew!`);
        };
    });
    document.getElementById('btn-play-stage').onclick = () => { window.audio.init(); startStage(selectedStageIdx); };
    document.getElementById('btn-title-audio').onclick = () => { window.audio.setMuted(!window.audio.muted); syncAudioLabels(); };

    // Web Browser Fullscreen Toggle (auto-hidden inside Android app!)
    function toggleGameFullscreen() {
        try {
            const shell = document.getElementById('game-shell') || document.documentElement;
            if (!document.fullscreenElement) {
                if (shell.requestFullscreen) shell.requestFullscreen();
                else if (shell.webkitRequestFullscreen) shell.webkitRequestFullscreen();
            } else {
                if (document.exitFullscreen) document.exitFullscreen();
                else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
            }
        } catch (e) {}
    }
    window.toggleGameFullscreen = toggleGameFullscreen;
    const isAndroidWebView = /; wv\)/i.test(navigator.userAgent || '');
    const canFs = !isAndroidWebView && (document.fullscreenEnabled || document.webkitFullscreenEnabled);
    const btnTitleFs = document.getElementById('btn-title-fs');
    const btnHudFs = document.getElementById('btn-hud-fs');
    if (canFs) {
        if (btnTitleFs) { btnTitleFs.classList.remove('hidden'); btnTitleFs.onclick = toggleGameFullscreen; }
        if (btnHudFs) { btnHudFs.classList.remove('hidden'); btnHudFs.onclick = toggleGameFullscreen; }
    }
    document.getElementById('btn-pause').onclick = () => setScreen('pause');
    document.getElementById('btn-resume').onclick = () => setScreen('play');
    document.getElementById('btn-restart').onclick = () => startStage(selectedStageIdx);
    document.getElementById('btn-play-again').onclick = () => startStage(selectedStageIdx);
    document.getElementById('btn-next-stage').onclick = () => startStage(Math.min(STAGE_CATALOG.length - 1, selectedStageIdx + 1));
    document.getElementById('btn-title').onclick = () => { window.audio.stopMusic(); activeCave = null; player = null; selectTitleStage(selectedStageIdx); setScreen('title'); };
    document.getElementById('btn-clear-title').onclick = () => { window.audio.stopMusic(); activeCave = null; player = null; selectTitleStage(selectedStageIdx); setScreen('title'); };

    document.getElementById('opt-audio').onclick = () => { window.audio.setMuted(!window.audio.muted); syncAudioLabels(); };
    document.getElementById('opt-stick-mode').onclick = (e) => { e.target.textContent = window.proInput.toggleStickMode(); };
    document.getElementById('opt-opacity').onclick = (e) => { e.target.textContent = window.proInput.cycleOpacity(); };
    document.getElementById('opt-haptics').onclick = (e) => { e.target.textContent = window.proInput.toggleHaptics(); };

    document.getElementById('opt-stick-mode').textContent = window.proInput.prefs.floating ? 'FLOATING' : 'FIXED';
    document.getElementById('opt-opacity').textContent = window.proInput.getOpacityLabel();
    document.getElementById('opt-haptics').textContent = window.proInput.prefs.haptics ? 'ON' : 'OFF';

    window.onAndroidBackPressed = function () {
        if (screen === 'intro') { finishIntroCutscene(); return true; }
        if (screen === 'pause') { setScreen('play'); return true; }
        if (screen === 'play') { setScreen('pause'); return true; }
        if (screen === 'clear') { selectTitleStage(selectedStageIdx); setScreen('title'); return true; }
        return false;
    };

    selectTitleStage(0);
    if (!saveData.introSeen) startIntroCutscene();
    else setScreen('title');
    syncAudioLabels();
    requestAnimationFrame(loop);
})();
