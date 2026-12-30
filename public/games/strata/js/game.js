// Strata Web game engine: Endless Climb, Daily Tower, and World Tour with localStorage persistence.

import { LANDMARKS, starsForFit } from './tour.js';
import { getLandmarkModel } from './models.js';

export const BLOCK_H = 0.5;
export const START_SIZE = 3.0;
const PERFECT_TOL = 0.09;
const SLIDE_RANGE = 4.2;
const BASE_SPEED = 3.2;
const SPEED_STEP = 0.045;
const MAX_SPEED = 8.5;
const REGROW_STREAK = 5;
const REGROW_AMOUNT = 0.3;
const DEBRIS_LIFETIME = 6.0;
const MAX_DEBRIS = 70;
const HIT_STOP = 0.045;
const PRISM_DROPS = 5;
export const MAX_SPARKS = 320;
export const GOLD = 0xffcf6b;
export const PINK = 0xff9ff3;
export const ICE = 0xbfe8ff;
const TAU = Math.PI * 2;

export const State = { MENU: 0, READY: 1, PLAYING: 2, PAUSED: 3, DYING: 4, RESULTS: 5, SHOWCASE: 6 };
export const Special = { NONE: 0, PRISM: 1, ANCHOR: 2, GHOST: 3 };

export const LAYERS = [
    { name: 'Shallows', from: 0, rule: '', top: 0x0b4a66, bot: 0x06233a, stars: 0, aurora: 0, clouds: 0, earth: 0, caustics: 1, fog: 0, amb: 0.5, sun: 1.0, wind: 0, special: 0, gravity: 1 },
    { name: 'Cloudline', from: 15, rule: 'Clouds hide the edges', top: 0x5aa7de, bot: 0xcdeeff, stars: 0, aurora: 0, clouds: 0.6, earth: 0, caustics: 0, fog: 0.75, amb: 0.6, sun: 1.1, wind: 0, special: 0.05, gravity: 1 },
    { name: 'Golden hour', from: 35, rule: 'Wind gusts push the slab', top: 0x3b2a6e, bot: 0xf39060, stars: 0, aurora: 0, clouds: 0.25, earth: 0, caustics: 0, fog: 0, amb: 0.45, sun: 0.9, wind: 0.35, special: 0.06, gravity: 1 },
    { name: 'Nightfall', from: 60, rule: 'Your tower is the only light', top: 0x04051a, bot: 0x1a1d4a, stars: 1, aurora: 0, clouds: 0, earth: 0, caustics: 0, fog: 0, amb: 0.12, sun: 0.15, wind: 0.15, special: 0.07, gravity: 1 },
    { name: 'Aurora', from: 90, rule: 'Strange blocks appear', top: 0x020b10, bot: 0x0f3a40, stars: 0.8, aurora: 1, clouds: 0, earth: 0, caustics: 0, fog: 0, amb: 0.2, sun: 0.25, wind: 0.2, special: 0.16, gravity: 1 },
    { name: 'Orbit', from: 130, rule: 'Low gravity', top: 0x000000, bot: 0x090c26, stars: 1, aurora: 0, clouds: 0, earth: 1, caustics: 0, fog: 0, amb: 0.3, sun: 1.2, wind: 0, special: 0.1, gravity: 0.2 },
];

export function rgb(c, out, off = 0) {
    out[off] = ((c >> 16) & 255) / 255;
    out[off + 1] = ((c >> 8) & 255) / 255;
    out[off + 2] = (c & 255) / 255;
}

export function hsv(h, s, v, out) {
    const hh = (((h % 1) + 1) % 1) * 6;
    const i = Math.floor(hh);
    const f = hh - i;
    const p = v * (1 - s), q = v * (1 - s * f), tt = v * (1 - s * (1 - f));
    switch (i % 6) {
        case 0: out[0] = v; out[1] = tt; out[2] = p; break;
        case 1: out[0] = q; out[1] = v; out[2] = p; break;
        case 2: out[0] = p; out[1] = v; out[2] = tt; break;
        case 3: out[0] = p; out[1] = q; out[2] = v; break;
        case 4: out[0] = tt; out[1] = p; out[2] = v; break;
        default: out[0] = v; out[1] = p; out[2] = q; break;
    }
}

function lerp(a, b, k) { return a + (b - a) * k; }
function smoothK(rate, dt) { return 1 - Math.exp(-rate * dt); }
function sineInOut(u) { const c = Math.max(0, Math.min(1, u)); return -0.5 * (Math.cos(Math.PI * c) - 1); }
function elasticOut(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return Math.pow(2, -10 * u) * Math.sin((u - 0.075) * TAU / 0.3) + 1;
}

function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// --- Persistence (localStorage) ---------------------------------------------
const SAVE_KEY = 'strata_web_save_v1';

export const Save = {
    data: {
        records: { best: 0, bestHeight: 0, bestStreak: 0, highestLayer: 0, perfects: 0, totalBlocks: 0, games: 0 },
        dailyDate: '',
        dailyBest: 0,
        tourStars: {},
        tourBuilds: {},
        settings: { sound: true, music: true },
    },
    load() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                this.data = {
                    ...this.data,
                    ...parsed,
                    records: { ...this.data.records, ...(parsed.records || {}) },
                    settings: { ...this.data.settings, ...(parsed.settings || {}) },
                    tourStars: parsed.tourStars || {},
                    tourBuilds: parsed.tourBuilds || {},
                };
            }
        } catch (_) {}
    },
    persist() {
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (_) {}
    },
    todayStr() {
        const d = new Date();
        return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    },
    dailySeed() {
        const d = new Date();
        return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    },
    dailyBest() {
        return this.data.dailyDate === this.todayStr() ? this.data.dailyBest : 0;
    },
    tourStarsFor(id) { return this.data.tourStars[id] || 0; },
    tourBuildFor(id) { return this.data.tourBuilds[id] || null; },
    saveTourResult(id, stars, buildArr) {
        if (stars >= (this.data.tourStars[id] || 0)) {
            this.data.tourStars[id] = stars;
            this.data.tourBuilds[id] = Array.from(buildArr);
        }
        this.persist();
    },
    submitRun(run, isDaily) {
        const r = this.data.records;
        r.games++;
        r.totalBlocks += run.height;
        r.perfects += run.perfects;
        if (run.score > r.best) r.best = run.score;
        if (run.height > r.bestHeight) r.bestHeight = run.height;
        if (run.bestStreak > r.bestStreak) r.bestStreak = run.bestStreak;
        if (run.layer > r.highestLayer) r.highestLayer = run.layer;
        if (isDaily) {
            const today = this.todayStr();
            if (this.data.dailyDate !== today) { this.data.dailyDate = today; this.data.dailyBest = 0; }
            if (run.score > this.data.dailyBest) this.data.dailyBest = run.score;
        }
        this.persist();
    },
};

// --- Sparks & Rings ----------------------------------------------------------
class Sparks {
    constructor(max) {
        this.max = max;
        this.pos = new Float32Array(max * 3);
        this.vel = new Float32Array(max * 3);
        this.life = new Float32Array(max);
        this.scale = new Float32Array(max);
        this.next = 0;
        this.alive = 0;
    }
    clear() { this.life.fill(0); this.alive = 0; }
    emit(n, x, y, z, ex, ez) {
        const spread = 70 * Math.PI / 180;
        for (let k = 0; k < n; k++) {
            const i = this.next;
            this.next = (this.next + 1) % this.max;
            this.pos[i * 3] = x + (Math.random() * 2 - 1) * ex;
            this.pos[i * 3 + 1] = y + (Math.random() * 2 - 1) * 0.02;
            this.pos[i * 3 + 2] = z + (Math.random() * 2 - 1) * ez;
            const theta = Math.random() * spread;
            const phi = Math.random() * TAU;
            const sp = 1.5 + Math.random() * 2.5;
            this.vel[i * 3] = Math.sin(theta) * Math.cos(phi) * sp;
            this.vel[i * 3 + 1] = Math.cos(theta) * sp;
            this.vel[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * sp;
            this.life[i] = 0.8;
            this.scale[i] = 0.5 + Math.random() * 0.7;
        }
    }
    update(dt) {
        let n = 0;
        for (let i = 0; i < this.max; i++) {
            if (this.life[i] <= 0) continue;
            this.life[i] -= dt;
            this.vel[i * 3 + 1] -= 6 * dt;
            this.pos[i * 3] += this.vel[i * 3] * dt;
            this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
            this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
            if (this.life[i] > 0) n++;
        }
        this.alive = n;
    }
}

class Rings {
    constructor(max) {
        this.max = max;
        this.x = new Float32Array(max);
        this.y = new Float32Array(max);
        this.z = new Float32Array(max);
        this.sx = new Float32Array(max);
        this.sz = new Float32Array(max);
        this.color = new Float32Array(max * 3);
        this.age = new Float32Array(max);
        this.dur = new Float32Array(max);
        this.next = 0;
        this.alive = 0;
    }
    clear() { this.dur.fill(0); this.alive = 0; }
    emit(px, py, pz, rx, rz, rgbInt, duration) {
        const i = this.next;
        this.next = (this.next + 1) % this.max;
        this.x[i] = px; this.y[i] = py; this.z[i] = pz;
        this.sx[i] = rx; this.sz[i] = rz;
        rgb(rgbInt, this.color, i * 3);
        this.age[i] = 0; this.dur[i] = duration;
        this.alive = Math.max(this.alive, 1);
    }
    update(dt) {
        let n = 0;
        for (let i = 0; i < this.max; i++) {
            if (this.dur[i] <= 0) continue;
            this.age[i] += dt;
            if (this.age[i] >= this.dur[i]) this.dur[i] = 0; else n++;
        }
        this.alive = n;
    }
}

function rotate3(r, ax, ay, az) {
    const ang = Math.hypot(ax, ay, az);
    if (ang < 1e-6) return;
    const x = ax / ang, y = ay / ang, z = az / ang;
    const c = Math.cos(ang), s = Math.sin(ang), t = 1 - c;
    const q = [
        t * x * x + c, t * x * y - s * z, t * x * z + s * y,
        t * x * y + s * z, t * y * y + c, t * y * z - s * x,
        t * x * z - s * y, t * y * z + s * x, t * z * z + c,
    ];
    const o = new Float32Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        o[i * 3 + j] = q[i * 3] * r[j] + q[i * 3 + 1] * r[3 + j] + q[i * 3 + 2] * r[6 + j];
    }
    r.set(o);
}

// --- Game --------------------------------------------------------------------
export class Game {
    constructor(ui, synth) {
        this.ui = ui;
        this.synth = synth;
        this.state = State.MENU;
        this.daily = false;
        this.stack = [];
        this.hasMover = false;
        this.moverPos = [0, 0];
        this.moverSize = [START_SIZE, START_SIZE];
        this.moverColor = [1, 1, 1];
        this.moverAlpha = 1;
        this.moverSpecial = Special.NONE;
        this.axis = 0;
        this.dir = 1;
        this.speed = BASE_SPEED;
        this.score = 0;
        this.streak = 0;
        this.bestStreak = 0;
        this.perfects = 0;
        this.prismLeft = 0;
        this.layer = 0;
        this.passedBest = false;
        this.rng = Math.random;
        this.windPhase = 0;
        this.t = 0;
        this.hitStopLeft = 0;

        this.shake = 0; this.shakeX = 0; this.shakeY = 0;
        this.stress = 0;
        this.swayX = 0; this.swayY = 0; this.swayVX = 0; this.swayVY = 0;
        this.towerRotX = 0; this.towerRotZ = 0;
        this.camFocusY = 0; this.camSize = 11; this.camAngle = 0; this.camDist = 1;
        this.camOverride = false;
        this.bestMarkerY = 0; this.bestMarkerVisible = false;

        this.sky = {
            top: [0, 0, 0], bot: [0, 0, 0],
            stars: 0, aurora: 0, clouds: 0, earth: 0, caustics: 1, fog: 0, amb: 0.5, sun: 1, fogShown: 0, climb: 0,
        };
        this._setSky(LAYERS[0]);

        this.debris = [];
        this.sparks = new Sparks(MAX_SPARKS);
        this.rings = new Rings(12);

        this.dyingTime = 0;
        this.tweenStarted = false;
        this.tweenFrom = [0, 0, 0];
        this.tweenTo = [0, 0, 0];
        this.tweenStart = 0;
        this.resultsShown = false;

        // World Tour
        this.tourMode = false;
        this.tourIndex = 0;
        this.tourPieces = [];
        this.supLo = [-1, -1];
        this.supHi = [1, 1];
        this.fits = [];
        this.slideCenter = 0;
        this.showcaseTime = 0;
        this.showcaseHold = 0;
        this.showcaseZoom = 1;
        this.showReplica = false;
        this.viewing = false;
        this.tourStarsEarned = 0;
    }

    _setSky(L) {
        rgb(L.top, this.sky.top); rgb(L.bot, this.sky.bot);
        this.sky.stars = L.stars; this.sky.aurora = L.aurora; this.sky.clouds = L.clouds;
        this.sky.earth = L.earth; this.sky.caustics = L.caustics; this.sky.fog = L.fog;
        this.sky.amb = L.amb; this.sky.sun = L.sun;
    }

    goMenu(showMenu = true) {
        this.state = State.MENU;
        this.tourMode = false;
        this.viewing = false; this.showReplica = false;
        this.camDist = 1;
        this._clearTower();
        this._addFirstBlock();
        const r = mulberry32(99);
        for (let i = 0; i < 10; i++) {
            const top = this.stack[this.stack.length - 1];
            const p = (i % 3 === 2) ? [r() * 0.24 - 0.12, r() * 0.24 - 0.12] : [...top.pos];
            this._placeBlock(p, [...top.size], 1, Special.NONE, false);
        }
        this.camOverride = false;
        if (showMenu) this.ui.showMenu(); else this.ui.showTourMap();
    }

    startRun(isDaily) {
        this.tourMode = false;
        this.viewing = false; this.showReplica = false;
        this.camDist = 1;
        this.daily = isDaily;
        this.rng = isDaily ? mulberry32(Save.dailySeed()) : Math.random;
        this.windPhase = this.rng() * TAU;
        this._clearTower();
        this._addFirstBlock();
        this.score = 0; this.streak = 0; this.bestStreak = 0; this.perfects = 0; this.prismLeft = 0;
        this.layer = 0; this.stress = 0; this.speed = BASE_SPEED;
        this.passedBest = Save.data.records.bestHeight === 0;
        this.camOverride = false; this.camAngle = 0;
        this.axis = 1;
        this.ui.showHud();
        this.ui.setHint('Tap or press Space to drop');
        this._updateHud();
        this.synth.setLayer(0);
        this.state = State.READY;
        this._nextBlock();
    }

    startTour(index) {
        this.tourMode = true;
        this.tourIndex = Math.max(0, Math.min(LANDMARKS.length - 1, index));
        this.tourPieces = getLandmarkModel(this.tourIndex).pieces;
        this.supLo = [-1, -1]; this.supHi = [1, 1];
        this.fits = [];
        this.daily = false;
        this.rng = Math.random;
        this.windPhase = 0;
        this._clearTower();
        this._addFirstBlock();
        this.stack[0].color = [0.55, 0.53, 0.50];
        this.bestMarkerVisible = false;
        this.score = 0; this.streak = 0; this.bestStreak = 0; this.perfects = 0; this.prismLeft = 0;
        this.layer = 0; this.stress = 0;
        this.speed = BASE_SPEED * 0.85;
        this.passedBest = true;
        this.camOverride = false; this.camAngle = 0; this.camDist = 1;
        this.viewing = false; this.showReplica = false; this.showcaseZoom = 1; this.showcaseHold = 0;
        this.axis = 1; this.resultsShown = false;
        this.ui.showHud();
        this.ui.setHint('Line each piece up with the faint blueprint · Tap or Space to drop');
        this._updateHud();
        this.synth.setLayer(this._tourSky());
        this.state = State.READY;
        this._nextBlock();
    }

    viewLandmark(index) {
        const i = Math.max(0, Math.min(LANDMARKS.length - 1, index));
        const id = LANDMARKS[i].id;
        this.startTour(i);
        this.hasMover = false;
        const d = Save.tourBuildFor(id);
        const hasBuild = d && d.length === this.tourPieces.length * 6;
        if (hasBuild) {
            for (let k = 0; k < this.tourPieces.length; k++) {
                const p = this.tourPieces[k];
                const b = {
                    pos: [p.cx, p.cz], size: [p.hx * 2, p.hz * 2], special: Special.NONE, glow: 0.1,
                    color: [p.r, p.g, p.b], y: this.topY(), h: p.h, piece: k,
                    off: [d[k * 6], d[k * 6 + 1]],
                    clip: [d[k * 6 + 2], d[k * 6 + 3], d[k * 6 + 4], d[k * 6 + 5]],
                    bornAt: -100, squashX: 1, pulseAt: -100, pulseAmp: 0,
                };
                this.stack.push(b);
            }
        }
        this.state = State.SHOWCASE;
        this.resultsShown = true;
        this.viewing = true;
        this.showReplica = true;
        this.camDist = 2.6;
        this.camOverride = true;
        this.ui.showViewer(i, !!hasBuild);
    }

    setReplica(on) { this.showReplica = on; }

    _clearTower() {
        this.stack = [];
        this.hasMover = false;
        this.debris = [];
        this.sparks.clear();
        this.rings.clear();
        this.towerRotX = 0; this.towerRotZ = 0;
        this.swayX = 0; this.swayY = 0; this.swayVX = 0; this.swayVY = 0;
    }

    _addFirstBlock() {
        const c = [0, 0, 0];
        this._blockColor(0, Special.NONE, c);
        this.stack.push({
            pos: [0, 0], size: [START_SIZE, START_SIZE], special: Special.NONE, glow: 0.1,
            color: c, y: 0, h: BLOCK_H, piece: -1, off: [0, 0], clip: [-1e3, 1e3, -1e3, 1e3],
            bornAt: -100, squashX: 1, pulseAt: -100, pulseAmp: 0,
        });
        this.bestMarkerY = Save.data.records.bestHeight * BLOCK_H + BLOCK_H;
        this.bestMarkerVisible = Save.data.records.bestHeight > 3;
    }

    height() { return this.stack.length - 1; }
    topY() { if (!this.stack.length) return 0; const b = this.stack[this.stack.length - 1]; return b.y + b.h; }
    moverY() { return this.topY() + BLOCK_H * 0.5; }
    showTargets() { return this.tourMode && (this.state === State.READY || this.state === State.PLAYING || this.state === State.PAUSED); }

    pieceBaseY(i) {
        let y = BLOCK_H;
        for (let k = 0; k < i; k++) y += this.tourPieces[k].h;
        return y;
    }

    _blockColor(i, special, out) {
        if (special === Special.ANCHOR) rgb(GOLD, out);
        else if (special === Special.PRISM) hsv(this.t * 0.4, 0.6, 1, out);
        else hsv(0.53 + i * 0.019, 0.72, 0.95, out);
    }

    _nextBlock() {
        const top = this.stack[this.stack.length - 1];
        this.axis = 1 - this.axis;
        this.moverSize = [top.size[0], top.size[1]];
        this.moverPos = [top.pos[0], top.pos[1]];
        this.slideCenter = top.pos[this.axis];
        if (this.tourMode) {
            const p = this.tourPieces[this.stack.length - 1];
            this.moverSize = [p.hx * 2, p.hz * 2];
            this.moverPos = [p.cx, p.cz];
            this.slideCenter = this.axis === 0 ? p.cx : p.cz;
        }
        this.moverPos[this.axis] = this.slideCenter - SLIDE_RANGE;
        this.dir = 1;
        this.moverSpecial = this.tourMode ? Special.NONE : this._rollSpecial();
        if (this.tourMode) {
            const p = this.tourPieces[this.stack.length - 1];
            this.moverColor = [p.r, p.g, p.b];
        } else {
            this._blockColor(this.stack.length, this.moverSpecial, this.moverColor);
        }
        this.moverAlpha = 1;
        this.hasMover = true;
    }

    _rollSpecial() {
        if (this.height() < 6) return Special.NONE;
        if (this.rng() >= LAYERS[this.layer].special) return Special.NONE;
        const r = this.rng();
        if (r < 0.4) return Special.PRISM;
        if (r < 0.75 || this.layer < 1) return Special.ANCHOR;
        return Special.GHOST;
    }

    onTap() {
        if (this.state === State.READY) { this.state = State.PLAYING; this.ui.setHint(''); this._drop(); }
        else if (this.state === State.PLAYING) { this._drop(); }
        else if (this.state === State.PAUSED) { this.state = State.PLAYING; this.ui.setHint(''); }
    }

    dragShowcase(dxPx, viewW) {
        if (this.state !== State.SHOWCASE || viewW <= 0) return;
        this.camAngle -= (dxPx / viewW) * 4.2;
        this.showcaseHold = 2.5;
    }

    zoomShowcase(ratio) {
        if (this.state !== State.SHOWCASE || ratio <= 0) return;
        this.showcaseZoom = Math.max(0.6, Math.min(3.0, this.showcaseZoom * ratio));
        this.showcaseHold = 2.5;
    }

    _drop() {
        if (this.tourMode) { this._tourDrop(); return; }
        const top = this.stack[this.stack.length - 1];
        const off = this.moverPos[this.axis] - top.pos[this.axis];
        const topLen = top.size[this.axis];
        const newPos = [...this.moverPos];
        const newSize = [...this.moverSize];
        const special = this.moverSpecial;
        const perfect = Math.abs(off) <= PERFECT_TOL;

        if (perfect) {
            newPos[this.axis] = top.pos[this.axis];
            this.streak++; this.perfects++;
            this.bestStreak = Math.max(this.bestStreak, this.streak);
            if (this.streak >= REGROW_STREAK && newSize[this.axis] < START_SIZE) {
                newSize[this.axis] = Math.min(START_SIZE, newSize[this.axis] + REGROW_AMOUNT);
                this.ui.toast('Resonance! Block grows', '#ffcf6b');
                this.synth.playChord(this.streak);
            } else {
                this.ui.toast(this.streak === 1 ? 'Perfect' : `Perfect x${this.streak}`, '#ffcf6b');
                this.synth.playPerfect(this.streak);
            }
            this.stress = Math.max(0, this.stress - 0.15);
            this.hitStopLeft = HIT_STOP;
        } else {
            const overlap = topLen - Math.abs(off);
            if (overlap <= 0) { this._gameOver(); return; }
            this.streak = 0;
            newSize[this.axis] = overlap;
            newPos[this.axis] = top.pos[this.axis] + off * 0.5;
            this._shatter(newPos, newSize, off, overlap);
            const q = overlap / topLen;
            this.synth.playPlace(q);
            this.shake = Math.max(this.shake, (1 - q) * 0.35);
            this.stress += Math.abs(off) / START_SIZE;
        }

        const quality = perfect ? 1 : Math.max(0, Math.min(1, 1 - Math.abs(off) / topLen));
        this.hasMover = false;
        this._placeBlock(newPos, newSize, quality, special, perfect);

        const pts = this.prismLeft > 0 ? 2 : 1;
        this.score += pts;
        if (this.prismLeft > 0) this.prismLeft--;
        this._applySpecial(special);
        this.speed = Math.min(MAX_SPEED, this.speed + SPEED_STEP);
        this._checkLayer();
        this._checkBest();
        this._updateHud();
        this._nextBlock();
    }

    _tourDrop() {
        const fi = this.stack.length - 1;
        const p = this.tourPieces[fi];
        const c = [p.cx, p.cz], hw = [p.hx, p.hz];
        const a = this.axis, o2 = 1 - this.axis;
        let off = this.moverPos[a] - c[a];
        const mid = hw[a] * (this.supLo[a] + this.supHi[a]) * 0.5;
        if (Math.abs(off) <= PERFECT_TOL) off = 0;
        else if (Math.abs(off - mid) <= PERFECT_TOL) off = mid;

        const u = off / hw[a];
        const lo = [0, 0], hi = [0, 0];
        lo[a] = Math.max(this.supLo[a], u - 1); hi[a] = Math.min(this.supHi[a], u + 1);
        lo[o2] = Math.max(this.supLo[o2], -1); hi[o2] = Math.min(this.supHi[o2], 1);
        if (hi[a] - lo[a] < 0.2 || hi[o2] - lo[o2] < 0.2) { this._gameOver(); return; }

        const y = this.topY() + Math.min(p.h, 0.8) * 0.5;
        for (const side of [-1, 1]) {
            const edge = side < 0 ? lo[a] : hi[a];
            const end = u + side;
            const len = (end - edge) * side * hw[a];
            if (len > 0.03) {
                const pos = [0, 0], sz = [0, 0];
                pos[a] = c[a] + hw[a] * (edge + end) * 0.5; sz[a] = len * 0.92;
                pos[o2] = c[o2] + hw[o2] * (lo[o2] + hi[o2]) * 0.5; sz[o2] = hw[o2] * (hi[o2] - lo[o2]) * 0.92;
                const push = [0, Math.random() * 1.5, 0];
                push[a === 0 ? 0 : 2] = side * (0.8 + Math.random() * 1.7);
                this._spawnDebris(sz[0], Math.min(p.h, 0.8) * 0.9, sz[1], pos[0], y, pos[1], this.moverColor, push);
            }
        }

        const fa = Math.max(0, Math.min(hi[a], 1) - Math.max(lo[a], -1)) / 2;
        const fb = Math.max(0, Math.min(hi[o2], 1) - Math.max(lo[o2], -1)) / 2;
        const fit = Math.max(0, Math.min(1, fa * fb));
        this.fits.push(fit);
        const perfect = fit >= 0.9;
        if (perfect) {
            this.streak++; this.perfects++;
            this.bestStreak = Math.max(this.bestStreak, this.streak);
            this.ui.toast(this.streak > 1 ? `Perfect fit x${this.streak}` : 'Perfect fit', '#ffcf6b');
            this.synth.playPerfect(this.streak);
            this.hitStopLeft = HIT_STOP;
        } else {
            this.streak = 0;
            this.ui.toast(fit >= 0.75 ? 'Good fit' : 'Rough fit', fit >= 0.75 ? '#bfe8ff' : '#ff9ff3');
            this.synth.playStonePlace(fit);
            this.shake = Math.max(this.shake, (1 - fit) * 0.25);
        }

        this.hasMover = false;
        const kpos = [0, 0], ksz = [0, 0];
        for (let k = 0; k < 2; k++) { kpos[k] = c[k] + hw[k] * (lo[k] + hi[k]) * 0.5; ksz[k] = hw[k] * (hi[k] - lo[k]); }
        const offs = [0, 0]; offs[a] = off;
        this._placeBlock(kpos, ksz, fit, Special.NONE, perfect, p.h, (b) => {
            b.piece = fi;
            b.off = [offs[0], offs[1]];
            for (let k = 0; k < 2; k++) {
                b.clip[k * 2] = lo[k] <= -0.999 ? -1e3 : c[k] + hw[k] * lo[k] - offs[k];
                b.clip[k * 2 + 1] = hi[k] >= 0.999 ? 1e3 : c[k] + hw[k] * hi[k] - offs[k];
            }
            b.color = [p.r, p.g, p.b];
        });
        this.supLo = [lo[0], lo[1]]; this.supHi = [hi[0], hi[1]];
        this.score = fi + 1;
        this.speed = Math.min(MAX_SPEED * 0.6, this.speed + SPEED_STEP * 0.7);
        this._updateHud();
        const L = LANDMARKS[this.tourIndex];
        if (fi === Math.floor(this.tourPieces.length / 2)) this.ui.tourFact(L.city, L.facts[0]);
        if (fi === this.tourPieces.length - 1) this._finishTour(); else this._nextBlock();
    }

    _finishTour() {
        this.state = State.SHOWCASE;
        this.showcaseTime = 0; this.showcaseHold = 0; this.showcaseZoom = 1;
        this.resultsShown = false; this.viewing = false; this.showReplica = false;
        const avg = this.fits.length ? this.fits.reduce((a, b) => a + b, 0) / this.fits.length : 0;
        this.tourStarsEarned = starsForFit(avg);
        const buildArr = new Float32Array((this.stack.length - 1) * 6);
        for (let i = 1; i < this.stack.length; i++) {
            const b = this.stack[i], o = (i - 1) * 6;
            buildArr[o] = b.off[0]; buildArr[o + 1] = b.off[1];
            for (let k = 0; k < 4; k++) buildArr[o + 2 + k] = b.clip[k];
        }
        Save.saveTourResult(LANDMARKS[this.tourIndex].id, this.tourStarsEarned, buildArr);
        this._lightPulse();
        const topH = this.pieceBaseY(this.tourPieces.length);
        this.rings.emit(0, BLOCK_H + 0.05, 0, 3.2, 3.2, GOLD, 0.95);
        this.rings.emit(0, topH * 0.5, 0, 2.6, 2.6, ICE, 0.85);
        this.sparks.emit(65, 0, topH, 0, 1.2, 1.2);
        this.synth.playFanfare();
        this.ui.setHint('');
        this.camOverride = true;
    }

    _placeBlock(pos, size, quality, special, perfect, h = BLOCK_H, setup = null) {
        const y = this.topY() + h * 0.5;
        let glow = lerp(0.03, 0.35, quality * quality) + (1 - LAYERS[this.layer].amb) * 0.4;
        if (special === Special.PRISM) glow += 0.4;
        if (setup) glow *= 0.4;
        const c = [0, 0, 0];
        this._blockColor(this.stack.length, special, c);
        const b = {
            pos, size, special, glow, color: c,
            y: this.topY(), h, piece: -1, off: [0, 0], clip: [-1e3, 1e3, -1e3, 1e3],
            bornAt: this.t, squashX: 1 + 0.12 * (perfect ? 1 : 0.6), pulseAt: -100, pulseAmp: 0,
        };
        if (setup) setup(b);
        this.stack.push(b);
        if (perfect) {
            this._lightPulse();
            const sparkCount = Math.min(84, 36 + Math.min(this.streak, 8) * 6);
            this.sparks.emit(sparkCount, pos[0], y - BLOCK_H * 0.5, pos[1], size[0] * 0.5, size[1] * 0.5);
            const rc = special === Special.PRISM ? PINK : GOLD;
            this.rings.emit(pos[0], b.y + 0.02, pos[1], Math.max(size[0], 0.8) * 0.95, Math.max(size[1], 0.8) * 0.95, rc, 0.55);
            if (this.streak >= REGROW_STREAK) {
                this.rings.emit(pos[0], b.y + 0.04, pos[1], Math.max(size[0], 1.0) * 1.25, Math.max(size[1], 1.0) * 1.25, ICE, 0.72);
            }
        } else {
            this.sparks.emit(12, pos[0], y - BLOCK_H * 0.5, pos[1], size[0] * 0.5, size[1] * 0.5);
        }
        return b;
    }

    _applySpecial(special) {
        if (special === Special.PRISM) { this.prismLeft = PRISM_DROPS; this.ui.toast('Prism! Double points', '#ff9ff3'); this.synth.playChord(8); }
        else if (special === Special.ANCHOR) { this.stress = 0; this.ui.toast('Anchor · Tower steadied', '#ffcf6b'); }
        else if (special === Special.GHOST) { this.ui.toast('Ghost block', '#bfe8ff'); }
        this.ui.setBonus(this.prismLeft > 0 ? `Double points ×${this.prismLeft}` : '');
    }

    _shatter(newPos, newSize, off, overlap) {
        const cut = Math.abs(off), y = this.topY() + BLOCK_H * 0.5;
        const c = [0, 0, 0]; this._blockColor(this.stack.length, this.moverSpecial, c);
        const pieces = Math.max(1, Math.min(5, Math.floor(cut / 0.4) + 1));
        const other = 1 - this.axis;
        const across = newSize[other] > 1.2 ? 2 : 1;
        const pieceLen = cut / pieces, sgn = Math.sign(off);
        const start = newPos[this.axis] + sgn * overlap * 0.5;
        for (let i = 0; i < pieces; i++) for (let j = 0; j < across; j++) {
            const p = [...newPos];
            p[this.axis] = start + sgn * pieceLen * (i + 0.5);
            const w = newSize[other] / across;
            p[other] = newPos[other] - newSize[other] * 0.5 + w * (j + 0.5);
            const s = [0, 0]; s[this.axis] = pieceLen * 0.92; s[other] = w * 0.92;
            const push = [0, Math.random() * 1.5, 0];
            push[this.axis === 0 ? 0 : 2] = sgn * (0.8 + Math.random() * 1.7);
            this._spawnDebris(s[0], BLOCK_H * 0.9, s[1], p[0], y, p[1], c, push);
        }
    }

    _spawnDebris(sx, sy, sz, x, y, z, c, push) {
        while (this.debris.length >= MAX_DEBRIS) this.debris.shift();
        this.debris.push({
            px: x, py: y, pz: z, vx: push[0], vy: push[1], vz: push[2],
            wx: Math.random() * 6 - 3, wy: Math.random() * 6 - 3, wz: Math.random() * 6 - 3,
            hx: sx * 0.5, hy: sy * 0.5, hz: sz * 0.5,
            rot: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]),
            color: [c[0], c[1], c[2]], age: 0, gravity: LAYERS[this.layer].gravity,
        });
    }

    _lightPulse() {
        const n = this.stack.length, reach = Math.min(n, 40);
        for (let k = 0; k < reach; k++) {
            const b = this.stack[n - 1 - k];
            b.pulseAt = this.t + k * 0.025;
            b.pulseAmp = 1.6 * (1 - k / reach);
        }
    }

    _checkLayer() {
        let l = 0;
        for (let i = 0; i < LAYERS.length; i++) if (this.height() >= LAYERS[i].from) l = i;
        if (l !== this.layer) {
            this.layer = l;
            this.ui.announceLayer(LAYERS[l].name, LAYERS[l].rule);
            this.synth.setLayer(l);
            this.synth.playChord(5 + l);
        }
    }

    _checkBest() {
        if (this.passedBest) return;
        if (this.height() > Save.data.records.bestHeight) {
            this.passedBest = true;
            this.ui.toast('New best height!', '#ffcf6b');
            this.synth.playChord(10);
            this.shake = 0.15;
        }
    }

    _tourSky() { return [2, 4, 3][this.tourIndex % 3]; }

    _updateHud() {
        if (this.tourMode) {
            const L = LANDMARKS[this.tourIndex];
            const fit = this.fits.length ? Math.round(this.fits.reduce((a, b) => a + b, 0) / this.fits.length * 100) : -1;
            this.ui.setTourHud(L.city, L.name, this.height(), this.tourPieces.length, fit);
        } else {
            this.ui.setScore(this.score, this.height(), LAYERS[this.layer].name);
        }
    }

    _gameOver() {
        this.state = State.DYING;
        const y = this.topY() + BLOCK_H * 0.5;
        const push = [0, 0, 0]; push[this.axis === 0 ? 0 : 2] = this.dir * 2.5;
        this._spawnDebris(this.moverSize[0], BLOCK_H, this.moverSize[1], this.moverPos[0], y, this.moverPos[1], this.moverColor, push);
        this.hasMover = false; this.streak = 0;
        this.synth.playCrash();
        this.shake = 0.5;
        this.ui.setHint(''); this.ui.setBonus('');
        this.dyingTime = 0; this.tweenStarted = false; this.resultsShown = false;
    }

    glowOf(b) {
        const d = this.t - b.pulseAt;
        let add = 0;
        if (d >= 0 && d < 0.06) add = b.pulseAmp * d / 0.06;
        else if (d >= 0.06 && d < 0.41) add = b.pulseAmp * (1 - (d - 0.06) / 0.35);
        return b.glow + add;
    }

    squashOf(b, out) {
        const u = (this.t - b.bornAt) / 0.45;
        if (u >= 1) { out[0] = 1; out[1] = 1; out[2] = 1; return; }
        const e = elasticOut(u);
        out[0] = lerp(b.squashX, 1, e);
        out[1] = lerp(0.55, 1, e);
        out[2] = lerp(1.12, 1, e);
    }

    update(realDelta, aspect) {
        let dt = realDelta;
        if (this.hitStopLeft > 0) { this.hitStopLeft -= realDelta; dt = realDelta * 0.05; }
        this.t += dt;

        if (this.hasMover && (this.state === State.READY || this.state === State.PLAYING)) {
            const wind = this.tourMode ? 0 : LAYERS[this.layer].wind;
            const gust = 1 + wind * Math.sin(this.t * 1.3 + this.windPhase) * Math.sin(this.t * 0.37);
            this.moverPos[this.axis] += this.dir * this.speed * gust * dt;
            const off = this.moverPos[this.axis] - this.slideCenter;
            if (off > SLIDE_RANGE) { this.moverPos[this.axis] = this.slideCenter + SLIDE_RANGE; this.dir = -1; }
            else if (off < -SLIDE_RANGE) { this.moverPos[this.axis] = this.slideCenter - SLIDE_RANGE; this.dir = 1; }
            if (this.moverSpecial === Special.PRISM) hsv(this.t * 0.5, 0.65, 1, this.moverColor);
            else if (this.moverSpecial === Special.GHOST) this.moverAlpha = 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(this.t * 3.2), 3);
        } else if (this.state === State.MENU) {
            this.camAngle += dt * 0.15;
        }

        // Sway
        this.stress = Math.max(0, this.stress - dt * 0.02);
        const wind = this.tourMode ? 0 : LAYERS[this.layer].wind;
        const tx = Math.sin(this.t * 1.1) * this.stress * 0.6 + Math.sin(this.t * 0.7 + this.windPhase) * wind * 0.4;
        const ty = Math.cos(this.t * 0.9) * this.stress * 0.4;
        this.swayVX += (tx - this.swayX) * 8 * dt;
        this.swayVY += (ty - this.swayY) * 8 * dt;
        const damp = Math.max(0, 1 - 2.5 * dt);
        this.swayVX *= damp; this.swayVY *= damp;
        this.swayX += this.swayVX * dt; this.swayY += this.swayVY * dt;
        const h = Math.max(1, this.topY());
        const maxA = 0.25 / h;
        this.towerRotX = Math.max(-maxA, Math.min(maxA, this.swayY * 0.02));
        this.towerRotZ = Math.max(-maxA, Math.min(maxA, -this.swayX * 0.02));

        // Dying camera pull-back
        if (this.state === State.DYING) {
            this.dyingTime += dt;
            if (this.dyingTime >= 0.6) {
                if (!this.tweenStarted) {
                    this.tweenStarted = true;
                    this.camOverride = true;
                    const th = this.topY();
                    this.tweenFrom = [this.camSize, this.camFocusY, this.camAngle];
                    this.tweenTo = [Math.max(11, (th * 0.85 + 6) / Math.max(0.6, aspect)), th * 0.45, this.camAngle + 0.5];
                    this.tweenStart = this.dyingTime;
                }
                const e = this.dyingTime - this.tweenStart;
                this.camSize = lerp(this.tweenFrom[0], this.tweenTo[0], sineInOut(e / 1.5));
                this.camFocusY = lerp(this.tweenFrom[1], this.tweenTo[1], sineInOut(e / 1.5));
                this.camAngle = lerp(this.tweenFrom[2], this.tweenTo[2], sineInOut(e / 2.0));
                if (e >= 1.9 && !this.resultsShown) {
                    this.resultsShown = true;
                    this.state = State.RESULTS;
                    this.ui.hideHud();
                    if (this.tourMode) {
                        this.ui.showTourFailed(this.tourIndex, this.height(), this.tourPieces.length);
                    } else {
                        const run = { score: this.score, height: this.height(), perfects: this.perfects, bestStreak: this.bestStreak, layer: this.layer };
                        const newBest = run.score > Save.data.records.best;
                        const newDailyBest = this.daily && run.score > Save.dailyBest();
                        Save.submitRun(run, this.daily);
                        this.ui.showResults(run, newBest, newDailyBest, LAYERS[this.layer].name, this.daily);
                    }
                }
            }
        }

        // Showcase camera
        if (this.state === State.SHOWCASE) {
            this.showcaseTime += dt;
            const th = this.pieceBaseY(this.tourPieces.length);
            const k = smoothK(this.viewing ? 4.8 : 1.8, dt);
            const size = Math.max(10.5, (th * 0.85 + 7.5) / Math.max(0.6, aspect) * 1.25) / this.showcaseZoom;
            this.camSize = lerp(this.camSize, size, k);
            this.camFocusY = lerp(this.camFocusY, th * 0.5 - size * aspect * (this.viewing ? 0.04 : 0.14), k);
            if (this.showcaseHold > 0) this.showcaseHold -= dt; else this.camAngle += dt * 0.48;
            if (this.showcaseTime > 1.8 && !this.resultsShown) {
                this.resultsShown = true;
                this.ui.hideHud();
                const avg = this.fits.length ? this.fits.reduce((a, b) => a + b, 0) / this.fits.length : 0;
                this.ui.showTourComplete(this.tourIndex, this.tourStarsEarned, Math.round(avg * 100), LANDMARKS[this.tourIndex].facts[1]);
            }
        }

        // Standard camera follow
        if (!this.camOverride) {
            const inMenu = this.state === State.MENU;
            const targetY = this.topY() + (inMenu ? -3.2 : 2.0);
            this.camFocusY = lerp(this.camFocusY, targetY, smoothK(3.8, dt));
            this.camSize = lerp(this.camSize, inMenu ? 15.5 : 11.0, smoothK(2.6, dt));
        }

        if (this.shake > 0.001) {
            this.shakeX = (Math.random() * 2 - 1) * this.shake;
            this.shakeY = (Math.random() * 2 - 1) * this.shake;
            this.shake = Math.max(0, this.shake - dt * 1.8);
        } else { this.shakeX = 0; this.shakeY = 0; }

        // Sky blend
        const skyIdx = this.tourMode ? this._tourSky() : (this.state !== State.MENU ? this.layer : 0);
        const target = LAYERS[skyIdx];
        const sk = smoothK(0.95, dt);
        const tc = [0, 0, 0];
        rgb(target.top, tc); for (let i = 0; i < 3; i++) this.sky.top[i] += (tc[i] - this.sky.top[i]) * sk;
        rgb(target.bot, tc); for (let i = 0; i < 3; i++) this.sky.bot[i] += (tc[i] - this.sky.bot[i]) * sk;
        for (const prop of ['stars', 'aurora', 'clouds', 'earth', 'caustics', 'fog', 'amb', 'sun']) {
            this.sky[prop] += (target[prop] - this.sky[prop]) * sk;
        }
        this.sky.fogShown = (this.state === State.PLAYING || this.state === State.READY) ? this.sky.fog : 0;
        this.sky.climb = this.topY();

        // Debris
        for (let i = this.debris.length - 1; i >= 0; i--) {
            const d = this.debris[i];
            d.age += dt;
            if (d.age > DEBRIS_LIFETIME || d.py < -40) { this.debris.splice(i, 1); continue; }
            d.vy -= 9.8 * d.gravity * dt;
            d.px += d.vx * dt; d.py += d.vy * dt; d.pz += d.vz * dt;
            rotate3(d.rot, d.wx * dt, d.wy * dt, d.wz * dt);
        }

        this.sparks.update(dt);
        this.rings.update(dt);
    }
}
