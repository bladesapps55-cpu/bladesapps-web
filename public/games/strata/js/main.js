// Strata Web entry point: wires UI, WebGL 2.0 renderer, Web Audio synth, and mouse/touch/keyboard controls.

import { Game, Save, State, LAYERS } from './game.js';
import { GameRenderer } from './renderer.js';
import { Synth } from './synth.js';
import { REGIONS, LANDMARKS } from './tour.js';

Save.load();

const $ = (id) => document.getElementById(id);
const canvas = $('gl');
const synth = new Synth();
synth.setSettings(Save.data.settings.sound, Save.data.settings.music);

const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

let factTimer = null;
let lastScoreShown = -1;
let viewerFromTourDone = false;

const screens = ['hud', 'menu', 'tour-map', 'results', 'tour-done', 'viewer', 'records', 'settings'];
function hideAll() {
    for (const id of screens) $(id).classList.add('hidden');
}
function showScreen(id) {
    hideAll();
    const el = $(id);
    el.classList.remove('hidden', 'fade-in');
    void el.offsetWidth;
    el.classList.add('fade-in');
}

const ui = {
    showMenu() {
        const r = Save.data.records;
        $('menu-best').textContent = r.games > 0 ? `Best ${r.best}  ·  Height ${r.bestHeight}` : '';
        const db = Save.dailyBest();
        $('btn-daily').textContent = db > 0 ? `Daily tower  ·  ${db}` : 'Daily tower';
        showScreen('menu');
    },
    showHud() {
        hideAll();
        lastScoreShown = -1;
        $('tour-bar-track').classList.add('hidden');
        $('bonus-label').textContent = '';
        $('toast-label').classList.remove('show');
        $('layer-label').classList.remove('show');
        $('fact-label').classList.remove('visible');
        $('hud').classList.remove('hidden');
    },
    hideHud() { $('hud').classList.add('hidden'); },
    setHint(t) { $('hint-label').textContent = t; },
    setBonus(t) { $('bonus-label').textContent = t; },
    setScore(score, height, layerName) {
        $('tour-bar-track').classList.add('hidden');
        const el = $('score-label');
        el.classList.remove('tour-city');
        el.textContent = String(score);
        if (lastScoreShown >= 0 && score !== lastScoreShown) {
            el.classList.add('pop');
            setTimeout(() => el.classList.remove('pop'), 150);
        }
        lastScoreShown = score;
        $('sub-label').textContent = `Height ${height}  ·  ${layerName}`;
    },
    setTourHud(city, name, floor, total, fitPct) {
        const el = $('score-label');
        el.classList.add('tour-city');
        el.textContent = city;
        $('sub-label').textContent = `${name}  ·  piece ${floor}/${total}` + (fitPct >= 0 ? `  ·  fit ${fitPct}%` : '');
        $('tour-bar-track').classList.remove('hidden');
        const pct = total > 0 ? Math.min(100, Math.round((floor / total) * 100)) : 0;
        $('tour-bar-fill').style.width = `${pct}%`;
    },
    toast(text, color) {
        const el = $('toast-label');
        el.textContent = text;
        el.style.color = color || '#ffcf6b';
        el.classList.remove('show');
        void el.offsetWidth;
        el.classList.add('show');
    },
    announceLayer(name, rule) {
        const el = $('layer-label');
        el.textContent = rule ? `${name}\n${rule}` : name;
        el.classList.remove('show');
        void el.offsetWidth;
        el.classList.add('show');
    },
    tourFact(city, text) {
        const el = $('fact-label');
        el.textContent = `${city} story\n${text}`;
        el.classList.add('visible');
        clearTimeout(factTimer);
        factTimer = setTimeout(() => el.classList.remove('visible'), 5500);
    },
    showTourMap() {
        const built = LANDMARKS.filter((L) => Save.tourStarsFor(L.id) > 0).length;
        const totalStars = LANDMARKS.reduce((a, L) => a + Save.tourStarsFor(L.id), 0);
        const maxStars = LANDMARKS.length * 3;
        $('tour-summary').textContent = `${built} of ${LANDMARKS.length} landmarks  ·  ${totalStars} / ${maxStars} ★`;
        $('tour-total-fill').style.width = `${Math.round((built / LANDMARKS.length) * 100)}%`;

        const list = $('tour-list');
        list.innerHTML = '';
        for (const reg of REGIONS) {
            const items = LANDMARKS.map((L, i) => ({ L, i })).filter((x) => x.L.region === reg.id);
            const regBuilt = items.filter((x) => Save.tourStarsFor(x.L.id) > 0).length;
            const head = document.createElement('div');
            head.className = 'region-head';
            head.textContent = `${reg.title}  ·  ${regBuilt} / ${items.length}`;
            list.appendChild(head);

            for (const { L, i } of items) {
                const st = Save.tourStarsFor(L.id);
                const row = document.createElement('div');
                row.className = 'tour-row';

                const playBtn = document.createElement('button');
                playBtn.className = 'btn small play-btn';
                playBtn.innerHTML = `<span>${L.city} · ${L.name}</span><span class="stars ${st === 0 ? 'dim' : ''}">${starText(st)}</span>`;
                playBtn.onclick = () => { synth.ensureStarted(); synth.playClick(); game.startTour(i); };
                row.appendChild(playBtn);

                if (st > 0) {
                    const viewBtn = document.createElement('button');
                    viewBtn.className = 'btn small primary view-btn';
                    viewBtn.textContent = 'View';
                    viewBtn.onclick = () => { synth.ensureStarted(); synth.playClick(); viewerFromTourDone = false; game.viewLandmark(i); };
                    row.appendChild(viewBtn);
                }
                list.appendChild(row);
            }
        }
        showScreen('tour-map');
    },
    showResults(run, newBest, newDailyBest, layerName, isDaily) {
        const box = $('results-box');
        box.innerHTML = `
            <div class="panel-sub" style="font-size:16px;">${isDaily ? 'Daily tower' : 'The tower fell'}</div>
            <div class="big-score">${run.score}</div>
            ${newBest ? '<div class="gold-meta" style="font-size:20px;">New best!</div>' : newDailyBest ? '<div class="gold-meta" style="font-size:20px;">Best today!</div>' : ''}
            <div class="panel-sub">Height ${run.height}  ·  reached ${layerName}</div>
            <div class="panel-sub" style="margin-bottom:18px;">${run.perfects} perfects  ·  longest streak ${run.bestStreak}</div>
            <button id="res-rebuild" class="btn primary" style="margin-bottom:10px;">Rebuild</button>
            <button id="res-menu" class="btn">Menu</button>
        `;
        $('res-rebuild').onclick = () => { synth.playClick(); game.startRun(isDaily); };
        $('res-menu').onclick = () => { synth.playClick(); game.goMenu(true); };
        showScreen('results');
    },
    showTourFailed(index, floor, total) {
        const L = LANDMARKS[index];
        const box = $('results-box');
        box.innerHTML = `
            <div class="panel-sub" style="font-size:16px;">${L.name}, ${L.city}</div>
            <div class="big-score" style="font-size:48px;">Collapsed</div>
            <div class="panel-sub" style="margin-bottom:18px;">Piece ${floor} of ${total}</div>
            <button id="tf-retry" class="btn primary" style="margin-bottom:10px;">Try again</button>
            <button id="tf-list" class="btn">World Tour</button>
        `;
        $('tf-retry').onclick = () => { synth.playClick(); game.startTour(index); };
        $('tf-list').onclick = () => { synth.playClick(); game.goMenu(false); };
        showScreen('results');
    },
    showTourComplete(index, stars, fitPct, fact) {
        const L = LANDMARKS[index];
        const next = index + 1;
        const box = $('tour-done-box');
        box.innerHTML = `
            <div class="big-stars">${starText(stars)}</div>
            <div class="panel-title" style="font-size:24px;">${L.name}, ${L.city}</div>
            <div class="panel-sub">${fact}</div>
            <div class="gold-meta" style="font-size:13px; margin: 2px 0 10px;">Fit ${fitPct}%</div>
            <button id="td-replica" class="btn small" style="margin-bottom:8px;">Full replica &amp; info</button>
            ${next < LANDMARKS.length ? `<button id="td-next" class="btn small primary" style="margin-bottom:8px;">Next: ${LANDMARKS[next].name}</button>` : ''}
            <div class="btn-row">
                <button id="td-replay" class="btn small">Replay</button>
                <button id="td-list" class="btn small">Tour list</button>
            </div>
        `;
        $('td-replica').onclick = () => {
            synth.playClick();
            viewerFromTourDone = true;
            game.viewing = true;
            game.setReplica(true);
            ui.showViewer(index, true);
        };
        if (next < LANDMARKS.length) {
            $('td-next').onclick = () => { synth.playClick(); game.startTour(next); };
        }
        $('td-replay').onclick = () => { synth.playClick(); game.startTour(index); };
        $('td-list').onclick = () => { synth.playClick(); game.goMenu(false); };
        showScreen('tour-done');
    },
    showViewer(index, hasBuild) {
        const L = LANDMARKS[index];
        const st = Save.tourStarsFor(L.id);
        $('viewer-title').textContent = L.name;
        $('viewer-sub').textContent = `${L.city}   ${starText(st)}`;
        $('btn-view-mine').classList.toggle('hidden', !hasBuild);
        const setRep = (on) => {
            game.setReplica(on);
            $('btn-view-replica').classList.toggle('primary', on);
            $('btn-view-mine').classList.toggle('primary', !on);
        };
        setRep(true);
        $('btn-view-mine').onclick = () => { synth.playClick(); setRep(false); };
        $('btn-view-replica').onclick = () => { synth.playClick(); setRep(true); };
        $('viewer-card').innerHTML = L.facts.map((f) => `<p>${f}</p>`).join('');
        $('viewer-card').classList.remove('hidden');
        $('btn-viewer-toggle').textContent = 'Hide info';
        showScreen('viewer');
    },
};

const game = new Game(ui, synth);
const renderer = new GameRenderer(canvas, game);

// --- Menu & modal button wiring ---
$('btn-tour').onclick = () => { synth.ensureStarted(); synth.playClick(); ui.showTourMap(); };
$('btn-endless').onclick = () => { synth.ensureStarted(); synth.playClick(); game.startRun(false); };
$('btn-daily').onclick = () => { synth.ensureStarted(); synth.playClick(); game.startRun(true); };
$('btn-records').onclick = () => {
    synth.ensureStarted(); synth.playClick();
    const r = Save.data.records;
    const rows = [
        ['Best score', r.best],
        ['Tallest tower', r.bestHeight],
        ['Longest streak', r.bestStreak],
        ['Highest sky', LAYERS[Math.max(0, Math.min(5, r.highestLayer))].name],
        ['Perfects', r.perfects],
        ['Blocks stacked', r.totalBlocks],
        ['Towers built', r.games],
    ];
    $('records-box').innerHTML = `
        <h2 class="panel-title">Records</h2>
        <div class="stat-grid">${rows.map(([k, v]) => `<div>${k}</div><div class="stat-val">${v}</div>`).join('')}</div>
        <button id="btn-rec-back" class="btn">Back</button>
    `;
    $('btn-rec-back').onclick = () => { synth.playClick(); ui.showMenu(); };
    showScreen('records');
};
$('btn-settings').onclick = () => {
    synth.ensureStarted(); synth.playClick();
    $('opt-sound').checked = Save.data.settings.sound;
    $('opt-music').checked = Save.data.settings.music;
    showScreen('settings');
};
$('opt-sound').onchange = (e) => {
    Save.data.settings.sound = e.target.checked;
    Save.persist();
    synth.setSettings(Save.data.settings.sound, Save.data.settings.music);
};
$('opt-music').onchange = (e) => {
    Save.data.settings.music = e.target.checked;
    Save.persist();
    synth.setSettings(Save.data.settings.sound, Save.data.settings.music);
};
$('btn-settings-back').onclick = () => { synth.playClick(); ui.showMenu(); };
$('btn-tour-back').onclick = () => { synth.playClick(); ui.showMenu(); };
$('hud-back').onclick = (e) => {
    e.stopPropagation();
    synth.playClick();
    game.goMenu(!game.tourMode);
};
$('btn-viewer-toggle').onclick = () => {
    synth.playClick();
    const card = $('viewer-card');
    const hidden = card.classList.toggle('hidden');
    $('btn-viewer-toggle').textContent = hidden ? 'Show info' : 'Hide info';
};
$('btn-viewer-back').onclick = () => {
    synth.playClick();
    if (viewerFromTourDone) {
        game.viewing = false;
        game.setReplica(false);
        showScreen('tour-done');
    } else {
        game.goMenu(false);
    }
};

// --- Canvas Pointer & Keyboard controls ---
let dragging = false;
let lastX = 0;
let pinchDist = 0;

canvas.addEventListener('pointerdown', (e) => {
    synth.ensureStarted();
    if (game.state === State.SHOWCASE) {
        dragging = true;
        lastX = e.clientX;
        canvas.setPointerCapture(e.pointerId);
        return;
    }
    if (game.state === State.READY || game.state === State.PLAYING || game.state === State.PAUSED) {
        game.onTap();
    }
});

canvas.addEventListener('pointermove', (e) => {
    if (!dragging || game.state !== State.SHOWCASE) return;
    game.dragShowcase(e.clientX - lastX, canvas.clientWidth);
    lastX = e.clientX;
});

canvas.addEventListener('pointerup', () => { dragging = false; });
canvas.addEventListener('pointercancel', () => { dragging = false; });

canvas.addEventListener('wheel', (e) => {
    if (game.state !== State.SHOWCASE) return;
    e.preventDefault();
    game.zoomShowcase(e.deltaY < 0 ? 1.12 : 0.89);
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
    if (game.state === State.SHOWCASE && e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const d = Math.hypot(dx, dy);
        if (pinchDist > 0 && d > 0) game.zoomShowcase(d / pinchDist);
        pinchDist = d;
    }
}, { passive: true });
canvas.addEventListener('touchend', () => { pinchDist = 0; }, { passive: true });

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
        if (game.state === State.READY || game.state === State.PLAYING || game.state === State.PAUSED) {
            e.preventDefault();
            synth.ensureStarted();
            game.onTap();
        }
    } else if (e.code === 'Escape') {
        if (game.state === State.READY || game.state === State.PLAYING || game.state === State.PAUSED || game.state === State.SHOWCASE) {
            game.goMenu(!game.tourMode);
        } else if (!$('tour-map').classList.contains('hidden') || !$('records').classList.contains('hidden') || !$('settings').classList.contains('hidden')) {
            ui.showMenu();
        }
    }
});

// --- Main loop ---
game.goMenu(true);
let lastTime = performance.now();
function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    renderer.render(dt);
    requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
