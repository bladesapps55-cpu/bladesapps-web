// ============================================================================
// TIMBERLAND RUMBLE v4.0 — DKC JUNGLE GROOVE AUDIO ENGINE (100% OFFLINE)
// Marimba melody + Tribal Bongo Percussion + Rising Acorn Chime Combos
// ============================================================================
(() => {
    class JungleAudio {
        constructor() {
            this.ctx = null;
            this.muted = false;
            this.musicTimer = null;
            this.step = 0;
            this.comboIndex = 0;
            this.comboTimeout = null;
            this.duskBlend = 0; // 0 = bright morning groove, 1 = moody twilight rain
        }

        init() {
            if (!this.ctx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (AC) this.ctx = new AC();
            }
            if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
        }

        setMuted(m) {
            this.muted = !!m;
            if (this.muted) this.stopMusic();
            else this.startMusic();
        }

        tone(freq, dur, type = 'triangle', vol = 0.14, slideTo = null, delay = 0) {
            if (this.muted) return;
            this.init();
            if (!this.ctx) return;
            const now = this.ctx.currentTime + delay;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(vol, now + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + dur + 0.02);
        }

        noise(dur, vol = 0.12, cutoff = 1200) {
            if (this.muted) return;
            this.init();
            if (!this.ctx) return;
            const len = Math.floor(this.ctx.sampleRate * dur);
            const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            const filt = this.ctx.createBiquadFilter();
            filt.type = 'lowpass';
            filt.frequency.value = cutoff;
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
            src.connect(filt); filt.connect(gain); gain.connect(this.ctx.destination);
            src.start();
        }

        // Authentic DKC Jungle Swing Groove (116 BPM marimba + bongo + bass)
        startMusic() {
            if (this.muted || this.musicTimer) return;
            this.init();
            const bassNotes = [110, 0, 110, 130.8, 146.8, 0, 130.8, 98, 110, 0, 110, 164.8, 146.8, 130.8, 110, 98];
            const marimbaDay = [440, 0, 523.2, 587.3, 0, 659.2, 587.3, 523.2, 440, 392, 440, 0, 523.2, 587.3, 659.2, 0];
            const marimbaDusk = [329.6, 0, 392, 440, 0, 493.9, 440, 392, 329.6, 293.7, 329.6, 0, 392, 440, 392, 0];

            this.musicTimer = setInterval(() => {
                if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
                const i = this.step % 16;
                // Tribal bongo pulse
                if (i % 4 === 0) this.tone(128, 0.09, 'sine', 0.11, 74);
                else if (i % 4 === 2) this.tone(215, 0.06, 'triangle', 0.06, 155);
                if (i % 2 === 1) this.noise(0.03, 0.025, 2400);

                // Warm jungle bass
                const b = bassNotes[i];
                if (b > 0) this.tone(b, 0.18, 'triangle', 0.09, b * 0.98);

                // Marimba lead (shifts smoothly into moody dusk harmonies!)
                const m = this.duskBlend > 0.55 ? marimbaDusk[i] : marimbaDay[i];
                if (m > 0) this.tone(m, 0.15, 'sine', 0.055);
                this.step++;
            }, 135);
        }

        stopMusic() {
            if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
        }

        sfxJump(high = false) {
            this.tone(high ? 290 : 230, 0.15, 'triangle', 0.16, high ? 620 : 490);
        }

        sfxRoll() {
            this.tone(200, 0.16, 'sawtooth', 0.09, 105);
            this.noise(0.11, 0.09, 950);
        }

        sfxGroundSlap() {
            this.tone(135, 0.22, 'sine', 0.24, 42);
            this.noise(0.18, 0.16, 650);
        }

        sfxStomp() {
            this.tone(320, 0.11, 'square', 0.11, 140);
            this.tone(520, 0.09, 'triangle', 0.12, 680, 0.04);
        }

        sfxBounce() {
            this.tone(180, 0.22, 'sine', 0.20, 560);
            this.tone(320, 0.18, 'triangle', 0.12, 740, 0.05);
        }

        sfxAcorn() {
            const scale = [587.3, 659.2, 784.0, 880.0, 1046.5, 1174.7];
            const f = scale[Math.min(this.comboIndex, scale.length - 1)];
            this.tone(f, 0.11, 'sine', 0.13);
            this.tone(f * 1.5, 0.09, 'triangle', 0.08, null, 0.035);
            this.comboIndex = Math.min(this.comboIndex + 1, scale.length - 1);
            if (this.comboTimeout) clearTimeout(this.comboTimeout);
            this.comboTimeout = setTimeout(() => { this.comboIndex = 0; }, 700);
        }

        sfxGoldLetter() {
            [523.2, 659.2, 784.0, 1046.5].forEach((f, idx) => this.tone(f, 0.16, 'triangle', 0.14, null, idx * 0.06));
        }

        sfxCrateSmash() {
            this.noise(0.24, 0.22, 1100);
            this.tone(170, 0.18, 'sawtooth', 0.14, 70);
            this.tone(440, 0.16, 'triangle', 0.14, 660, 0.08);
        }

        sfxWallBreak() {
            this.noise(0.32, 0.26, 850);
            this.tone(120, 0.28, 'sine', 0.24, 38);
            [523.2, 659.2, 784.0, 987.8, 1318.5].forEach((f, idx) => this.tone(f, 0.18, 'triangle', 0.12, null, 0.1 + idx * 0.06));
        }

        sfxSwap() {
            this.tone(350, 0.09, 'triangle', 0.13, 560);
            this.tone(560, 0.11, 'sine', 0.11, 780, 0.05);
        }

        sfxCheckpoint() {
            [440, 554.4, 659.2, 880].forEach((f, idx) => this.tone(f, 0.18, 'sine', 0.14, null, idx * 0.07));
        }

        sfxHurt() {
            this.tone(240, 0.22, 'sawtooth', 0.14, 82);
            this.noise(0.14, 0.12, 750);
        }

        sfxVictory() {
            const notes = [523.2, 587.3, 659.2, 784.0, 659.2, 1046.5];
            const times = [0, 0.09, 0.18, 0.27, 0.40, 0.50];
            notes.forEach((f, i) => this.tone(f, i === 5 ? 0.45 : 0.14, 'triangle', 0.16, null, times[i]));
        }
    }

    window.audio = new JungleAudio();
})();
