// Procedural Web Audio API synthesizer matching Strata's 44.1 kHz studio sound engine.

const SCALE = [0, 2, 4, 7, 9];
const BASE_HZ = 392.0; // G4
const NOTE_COUNT = 15;
const LAYER_ROOTS = [0, 2, -3, -5, 4, 7];
const TAU = Math.PI * 2;

export class Synth {
    constructor() {
        this.ctx = null;
        this.soundEnabled = true;
        this.musicEnabled = true;
        this.notes = [];
        this.thunk = null;
        this.stone = null;
        this.crash = null;
        this.click = null;
        this.padBuf = null;
        this.padSrc = null;
        this.padGain = null;
        this.padRate = 1.0;
        this.ready = false;
    }

    ensureStarted() {
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            this.ctx = new AC();
            this._buildBuffers();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        this._syncPad();
    }

    _makeBuf(samples) {
        const buf = this.ctx.createBuffer(1, samples.length, this.ctx.sampleRate);
        buf.getChannelData(0).set(samples);
        return buf;
    }

    _noteHz(k) {
        const semis = SCALE[k % 5] + 12 * Math.floor(k / 5);
        return BASE_HZ * Math.pow(2, semis / 12);
    }

    _buildBuffers() {
        const sr = this.ctx.sampleRate;
        const bell = (hz, dur) => {
            const n = Math.floor(sr * dur);
            const out = new Float32Array(n);
            for (let i = 0; i < n; i++) {
                const t = i / sr;
                const env = Math.min(1, t * 500) * Math.exp(-t * 3.0);
                let v = Math.sin(TAU * hz * t) * 0.36 + Math.sin(TAU * hz * 1.0018 * t) * 0.22;
                v += Math.sin(TAU * hz * 2.0 * t) * 0.14 * Math.exp(-t * 5.5);
                v += Math.sin(TAU * hz * 2.76 * t) * 0.18 * Math.exp(-t * 8.5);
                v += Math.sin(TAU * hz * 5.4 * t) * 0.08 * Math.exp(-t * 17.0);
                out[i] = v * env;
            }
            return this._makeBuf(out);
        };

        this.notes = Array.from({ length: NOTE_COUNT }, (_, k) => bell(this._noteHz(k), 1.45));
        this.click = bell(1568.0, 0.11);

        // Glass thunk
        {
            const n = Math.floor(sr * 0.22);
            const out = new Float32Array(n);
            let phase = 0;
            for (let i = 0; i < n; i++) {
                const t = i / sr;
                const hz = 150 * Math.exp(-t * 9) + 60;
                phase += TAU * hz / sr;
                out[i] = (Math.sin(phase) * 0.8 + (Math.random() * 2 - 1) * 0.15 * Math.exp(-t * 60)) * Math.exp(-t * 16);
            }
            this.thunk = this._makeBuf(out);
        }

        // Architectural stone placement thud
        {
            const n = Math.floor(sr * 0.24);
            const out = new Float32Array(n);
            let phase = 0, lp = 0;
            for (let i = 0; i < n; i++) {
                const t = i / sr;
                const hz = 120 * Math.exp(-t * 11) + 52;
                phase += TAU * hz / sr;
                const raw = Math.random() * 2 - 1;
                lp += (raw - lp) * 0.22;
                out[i] = Math.sin(phase) * 0.65 * Math.exp(-t * 18) + lp * 0.42 * Math.exp(-t * 42) + Math.sin(TAU * 480 * t) * 0.12 * Math.exp(-t * 55);
            }
            this.stone = this._makeBuf(out);
        }

        // Crash
        {
            const n = Math.floor(sr * 1.2);
            const out = new Float32Array(n);
            let hp = 0, last = 0, boomPhase = 0;
            const tones = [2093, 2637, 3136, 3951];
            for (let i = 0; i < n; i++) {
                const t = i / sr;
                const noise = Math.random() * 2 - 1;
                hp = 0.7 * (hp + noise - last);
                last = noise;
                let tinkle = 0;
                for (const f of tones) tinkle += Math.sin(TAU * f * t + f) * Math.exp(-t * (5 + f / 900));
                boomPhase += TAU * (55 + 40 * Math.exp(-t * 6)) / sr;
                out[i] = hp * 0.35 * Math.exp(-t * 5) + tinkle * 0.08 + Math.sin(boomPhase) * Math.exp(-t * 4) * 0.6;
            }
            this.crash = this._makeBuf(out);
        }

        // Seamless 4s ambient pad
        {
            const dur = 4.0;
            const n = Math.floor(sr * dur);
            const out = new Float32Array(n);
            const freqs = [98.0, 98.25, 147.0, 196.0, 196.5, 293.75];
            for (let i = 0; i < n; i++) {
                const t = i / sr;
                let v = 0;
                for (const f of freqs) v += Math.sin(TAU * f * t);
                const swell = 0.75 + 0.25 * Math.sin(TAU * t / dur);
                out[i] = (v / freqs.length) * 0.5 * swell;
            }
            this.padBuf = this._makeBuf(out);
        }
        this.ready = true;
    }

    _db(v) { return Math.pow(10, v / 20); }

    _play(buf, volDb = 0, pitch = 1, delay = 0) {
        if (!this.soundEnabled || !this.ready || !buf || !this.ctx) return;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = Math.max(0.5, Math.min(2.0, pitch));
        const gain = this.ctx.createGain();
        gain.gain.value = this._db(volDb);
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(this.ctx.currentTime + delay);
    }

    _syncPad() {
        if (!this.ready || !this.ctx) return;
        if (this.musicEnabled) {
            if (!this.padSrc) {
                const src = this.ctx.createBufferSource();
                src.buffer = this.padBuf;
                src.loop = true;
                src.playbackRate.value = this.padRate;
                const gain = this.ctx.createGain();
                gain.gain.value = this._db(-15);
                src.connect(gain);
                gain.connect(this.ctx.destination);
                src.start();
                this.padSrc = src;
                this.padGain = gain;
            }
        } else if (this.padSrc) {
            try { this.padSrc.stop(); } catch (_) {}
            this.padSrc = null;
            this.padGain = null;
        }
    }

    setSettings(sound, music) {
        this.soundEnabled = sound;
        this.musicEnabled = music;
        this._syncPad();
    }

    playPerfect(streak) {
        const idx = Math.max(0, Math.min(NOTE_COUNT - 1, streak - 1));
        this._play(this.notes[idx], -4);
    }

    playChord(streak) {
        const root = Math.max(0, Math.min(NOTE_COUNT - 6, streak - 1));
        for (const k of [root, root + 2, root + 4, root + 5]) {
            this._play(this.notes[Math.min(k, NOTE_COUNT - 1)], -8);
        }
    }

    playPlace(q) { this._play(this.thunk, -6, 0.8 + q * 0.5); }
    playStonePlace(q) { this._play(this.stone, -5, 0.85 + q * 0.35); }
    playCrash() { this._play(this.crash, -2); }
    playClick() { this._play(this.click, -12); }

    playFanfare() {
        const chord = [5, 7, 9, 10, 12, 14];
        chord.forEach((n, idx) => {
            this._play(this.notes[Math.min(n, NOTE_COUNT - 1)], -6 - idx * 0.4, 1.0, idx * 0.085);
        });
    }

    setLayer(layer) {
        const target = Math.pow(2, LAYER_ROOTS[Math.max(0, Math.min(LAYER_ROOTS.length - 1, layer))] / 12);
        this.padRate = target;
        if (this.padSrc && this.ctx) {
            this.padSrc.playbackRate.cancelScheduledValues(this.ctx.currentTime);
            this.padSrc.playbackRate.linearRampToValueAtTime(target, this.ctx.currentTime + 2.5);
        }
    }
}
