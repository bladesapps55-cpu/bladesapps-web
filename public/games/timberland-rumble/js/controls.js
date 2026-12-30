// ============================================================================
// TIMBERLAND RUMBLE v4.0 — MODERN ANDROID PHONE TOUCH & GAMEPAD CONTROLS
// • Dynamic Floating Thumbstick (activates wherever left thumb touches!)
// • Optional Classic Fixed Stick mode • Translucent Glass Buttons
// • Zero-lag multi-touch pointer tracking + Keyboard + Gamepad support
// ============================================================================
(() => {
    const PREF_KEY = 'timberland_v4_ctrl_prefs';
    let prefs = (() => {
        try { return Object.assign({ floating: true, opacity: 'light', haptics: true }, JSON.parse(localStorage.getItem(PREF_KEY) || '{}')); }
        catch (e) { return { floating: true, opacity: 'light', haptics: true }; }
    })();
    function savePrefs() { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {} }

    const input = {
        joyX: 0,
        joyY: 0,
        jump: false,
        roll: false,
        onJumpPress: null,
        onJumpRelease: null,
        onRollPress: null,
        onTossPress: null,
        onTagPress: null,
        onPausePress: null,
        prefs,

        vibrate(ms = 14) {
            if (!prefs.haptics) return;
            try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
        },

        clearAll() {
            this.joyX = 0; this.joyY = 0; this.jump = false; this.roll = false;
            resetStickVisual();
            ['btn-act-jump', 'btn-act-roll', 'btn-act-toss', 'btn-act-tag'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.classList.remove('pressed');
            });
        },

        toggleStickMode() {
            prefs.floating = !prefs.floating;
            savePrefs();
            resetStickVisual();
            return prefs.floating ? 'FLOATING' : 'FIXED';
        },

        cycleOpacity() {
            const order = ['ghost', 'light', 'bold'];
            prefs.opacity = order[(order.indexOf(prefs.opacity) + 1) % order.length];
            savePrefs();
            applyOpacity();
            return this.getOpacityLabel();
        },

        getOpacityLabel() {
            return prefs.opacity === 'ghost' ? 'ULTRA GHOST' : (prefs.opacity === 'bold' ? 'BOLD' : 'LIGHT GLASS');
        },

        toggleHaptics() {
            prefs.haptics = !prefs.haptics;
            savePrefs();
            return prefs.haptics ? 'ON' : 'OFF';
        }
    };

    function applyOpacity() {
        const tl = document.getElementById('touch-layer');
        if (!tl) return;
        tl.classList.remove('alpha-ghost', 'alpha-light', 'alpha-bold');
        tl.classList.add('alpha-' + prefs.opacity);
    }

    // Auto-hide touch overlays on Desktop PC browsers (instantly reappear on touch!)
    function setDesktopMode(isDesktop) {
        const tl = document.getElementById('touch-layer');
        const kh = document.getElementById('desktop-key-hint');
        if (tl) tl.classList.toggle('desktop-hidden', isDesktop);
        if (kh) kh.classList.toggle('hidden', !isDesktop);
    }
    const isLikelyTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    setDesktopMode(!isLikelyTouch);
    window.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') setDesktopMode(false);
    }, { passive: true });

    // Dynamic Floating Virtual Thumbstick
    const leftZone = document.getElementById('left-touch-zone');
    const stickBase = document.getElementById('stick-base');
    const stickNub = document.getElementById('stick-nub');
    let stickPid = null;
    let originX = 0, originY = 0;
    const MAX_R = 46;

    function resetStickVisual() {
        stickPid = null;
        if (!stickBase || !stickNub) return;
        stickBase.classList.remove('active');
        stickBase.style.left = '';
        stickBase.style.top = '';
        stickBase.style.bottom = '';
        stickNub.style.transform = 'translate(0px, 0px)';
    }

    function updateStick(clientX, clientY) {
        const dx = clientX - originX;
        const dy = clientY - originY;
        const dist = Math.hypot(dx, dy);
        const clamped = Math.min(dist, MAX_R);
        const nx = dist > 1 ? (dx / dist) * clamped : 0;
        const ny = dist > 1 ? (dy / dist) * clamped : 0;

        stickNub.style.transform = `translate(${nx.toFixed(1)}px, ${ny.toFixed(1)}px)`;

        // Smooth non-linear deadzone for precision walk + instant sprint
        const rawX = nx / MAX_R;
        const rawY = ny / MAX_R;
        input.joyX = Math.abs(rawX) < 0.14 ? 0 : Math.sign(rawX) * Math.min(1, (Math.abs(rawX) - 0.14) / 0.72);
        input.joyY = Math.abs(rawY) < 0.18 ? 0 : Math.sign(rawY) * Math.min(1, (Math.abs(rawY) - 0.18) / 0.72);
    }

    if (leftZone && stickBase) {
        leftZone.addEventListener('pointerdown', (e) => {
            if (stickPid !== null) return;
            e.preventDefault();
            leftZone.setPointerCapture(e.pointerId);
            stickPid = e.pointerId;
            stickBase.classList.add('active');

            if (prefs.floating) {
                const zRect = leftZone.getBoundingClientRect();
                const lx = Math.max(70, Math.min(zRect.width - 70, e.clientX - zRect.left));
                const ly = Math.max(70, Math.min(zRect.height - 70, e.clientY - zRect.top));
                stickBase.style.left = `${lx - 63}px`;
                stickBase.style.top = `${ly - 63}px`;
                stickBase.style.bottom = 'auto';
                originX = zRect.left + lx;
                originY = zRect.top + ly;
            } else {
                const bRect = stickBase.getBoundingClientRect();
                originX = bRect.left + bRect.width * 0.5;
                originY = bRect.top + bRect.height * 0.5;
            }
            updateStick(e.clientX, e.clientY);
        }, { passive: false });

        leftZone.addEventListener('pointermove', (e) => {
            if (e.pointerId !== stickPid) return;
            e.preventDefault();
            updateStick(e.clientX, e.clientY);
        }, { passive: false });

        const releaseStick = (e) => {
            if (e.pointerId !== stickPid) return;
            input.joyX = 0; input.joyY = 0;
            resetStickVisual();
        };
        leftZone.addEventListener('pointerup', releaseStick);
        leftZone.addEventListener('pointercancel', releaseStick);
    }

    // Ergonomic Right Glass Buttons
    function bindActionBtn(id, onDown, onUp) {
        const el = document.getElementById(id);
        if (!el) return;
        let pid = null;
        el.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (pid !== null) return;
            pid = e.pointerId;
            el.setPointerCapture(pid);
            el.classList.add('pressed');
            input.vibrate(10);
            if (onDown) onDown();
        }, { passive: false });
        const up = (e) => {
            if (e.pointerId !== pid) return;
            pid = null;
            el.classList.remove('pressed');
            if (onUp) onUp();
        };
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
    }

    bindActionBtn('btn-act-jump',
        () => { input.jump = true; if (input.onJumpPress) input.onJumpPress(); },
        () => { input.jump = false; if (input.onJumpRelease) input.onJumpRelease(); }
    );
    bindActionBtn('btn-act-roll',
        () => { input.roll = true; if (input.onRollPress) input.onRollPress(); },
        () => { input.roll = false; }
    );
    bindActionBtn('btn-act-toss',
        () => { if (input.onTossPress) input.onTossPress(); },
        null
    );
    bindActionBtn('btn-act-tag',
        () => { if (input.onTagPress) input.onTagPress(); },
        null
    );

    // Keyboard Support (for testing on PC & Bluetooth keyboards)
    const keys = new Set();
    function syncKeys() {
        if (stickPid !== null) return;
        const l = keys.has('ArrowLeft') || keys.has('KeyA');
        const r = keys.has('ArrowRight') || keys.has('KeyD');
        const u = keys.has('ArrowUp') || keys.has('KeyW');
        const d = keys.has('ArrowDown') || keys.has('KeyS');
        input.joyX = (r ? 1 : 0) - (l ? 1 : 0);
        input.joyY = (d ? 1 : 0) - (u ? 1 : 0);
    }

    window.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
            e.preventDefault();
        }
        setDesktopMode(true);
        if (e.repeat) return;
        keys.add(e.code);
        syncKeys();
        if (e.code === 'Space' || e.code === 'KeyZ') {
            input.jump = true;
            if (input.onJumpPress) input.onJumpPress();
        } else if (e.code === 'KeyX' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
            input.roll = true;
            if (input.onRollPress) input.onRollPress();
        } else if (e.code === 'KeyE') {
            if (input.onTossPress) input.onTossPress();
        } else if (e.code === 'KeyF') {
            if (window.toggleGameFullscreen) window.toggleGameFullscreen();
        } else if (e.code === 'KeyC' || e.code === 'Tab') {
            e.preventDefault();
            if (input.onTagPress) input.onTagPress();
        } else if (e.code === 'Escape' || e.code === 'KeyP') {
            if (input.onPausePress) input.onPausePress();
        }
    });

    window.addEventListener('keyup', (e) => {
        keys.delete(e.code);
        syncKeys();
        if (e.code === 'Space' || e.code === 'KeyZ') {
            input.jump = false;
            if (input.onJumpRelease) input.onJumpRelease();
        } else if (e.code === 'KeyX' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
            input.roll = false;
        }
    });

    // Gamepad Polling
    let prevGp = { jump: false, roll: false, toss: false, tag: false, pause: false };
    input.pollGamepad = function () {
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        const gp = pads && pads[0];
        if (!gp) return;
        if (stickPid === null && keys.size === 0) {
            const ax = gp.axes[0] || 0;
            const ay = gp.axes[1] || 0;
            input.joyX = Math.abs(ax) > 0.18 ? ax : 0;
            input.joyY = Math.abs(ay) > 0.22 ? ay : 0;
        }
        const j = !!(gp.buttons[0] && gp.buttons[0].pressed);
        const r = !!(gp.buttons[2] && gp.buttons[2].pressed);
        const ts = !!(gp.buttons[3] && gp.buttons[3].pressed);
        const t = !!(gp.buttons[1] && gp.buttons[1].pressed);
        const p = !!(gp.buttons[9] && gp.buttons[9].pressed);
        if (j && !prevGp.jump) { input.jump = true; if (input.onJumpPress) input.onJumpPress(); }
        if (!j && prevGp.jump) { input.jump = false; if (input.onJumpRelease) input.onJumpRelease(); }
        if (r && !prevGp.roll) { input.roll = true; if (input.onRollPress) input.onRollPress(); }
        if (!r && prevGp.roll) { input.roll = false; }
        if (ts && !prevGp.toss && input.onTossPress) input.onTossPress();
        if (t && !prevGp.tag && input.onTagPress) input.onTagPress();
        if (p && !prevGp.pause && input.onPausePress) input.onPausePress();
        prevGp = { jump: j, roll: r, toss: ts, tag: t, pause: p };
    };

    applyOpacity();
    window.proInput = input;
})();
