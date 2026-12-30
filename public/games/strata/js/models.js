// Procedural 3D architectural mesh builder & World Tour landmarks (ported from Models.kt & WorldModels.kt).

import { LANDMARKS } from './tour.js';

const PI = Math.PI;
const GLASS = 0x7fb6cc;

export const Surf = {
    PLAIN: 0,
    WINDOWS: 1,
    ARCHED: 2,
    CURTAIN: 3,
    SLITS: 4,
    GRID: 5,
    LIGHT: 6,
    BANDS: 7,
    DIAGRID: 8,
};

class MB {
    constructor() {
        this.v = new Float32Array(1 << 15);
        this.n = 0;
        this.ox = 0; this.oy = 0; this.oz = 0;
        this.cr = 1; this.sr = 0;
        this.ksx = 1; this.ksz = 1;
        this.pieces = [];
    }

    at(x, y, z, rot = 0, sx = 1, sz = 1, f) {
        if (typeof rot === 'function') { f = rot; rot = 0; sx = 1; sz = 1; }
        else if (typeof sx === 'function') { f = sx; sx = 1; sz = 1; }
        const s = [this.ox, this.oy, this.oz, this.cr, this.sr, this.ksx, this.ksz];
        const wx = x * this.ksx, wz = z * this.ksz;
        this.ox += wx * this.cr + wz * this.sr;
        this.oy += y;
        this.oz += -wx * this.sr + wz * this.cr;
        const c = Math.cos(rot), sn = Math.sin(rot);
        const nc = this.cr * c - this.sr * sn;
        const ns = this.sr * c + this.cr * sn;
        this.cr = nc; this.sr = ns;
        this.ksx *= sx; this.ksz *= sz;
        f();
        [this.ox, this.oy, this.oz, this.cr, this.sr, this.ksx, this.ksz] = s;
    }

    four(f) { f(1, 1); f(1, -1); f(-1, -1); f(-1, 1); }

    ring(n, r, f) {
        for (let k = 0; k < n; k++) {
            const a = k * 2 * PI / n;
            this.at(Math.cos(a) * r, 0, Math.sin(a) * r, -a, 1, 1, () => f(a));
        }
    }

    piece(h, f) {
        const first = this.n / 12;
        f();
        const count = this.n / 12 - first;
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
        for (let i = first; i < first + count; i++) {
            const o = i * 12;
            const px = this.v[o], pz = this.v[o + 2];
            if (px < x0) x0 = px; if (px > x1) x1 = px;
            if (pz < z0) z0 = pz; if (pz > z1) z1 = pz;
        }
        if (count === 0) { x0 = -0.1; x1 = 0.1; z0 = -0.1; z1 = 0.1; }
        const o = first * 12;
        this.pieces.push({
            first, count, h,
            cx: (x0 + x1) / 2, cz: (z0 + z1) / 2,
            hx: Math.max(0.06, (x1 - x0) / 2), hz: Math.max(0.06, (z1 - z0) / 2),
            r: count > 0 ? this.v[o + 6] : 0.8,
            g: count > 0 ? this.v[o + 7] : 0.8,
            b: count > 0 ? this.v[o + 8] : 0.8,
        });
    }

    build() {
        const data = this.v.slice(0, this.n);
        const height = this.pieces.reduce((a, p) => a + p.h, 0);
        return { pieces: this.pieces, data, height };
    }

    _grow() {
        const nv = new Float32Array(this.v.length * 2);
        nv.set(this.v);
        this.v = nv;
    }

    _put(x, y, z, nx, ny, nz, c, u, vv, mode) {
        if (this.n + 12 > this.v.length) this._grow();
        const wx = x * this.ksx, wz = z * this.ksz;
        let mx = nx / this.ksx, mz = nz / this.ksz, my = ny;
        const l = Math.max(1e-6, Math.hypot(mx, my, mz));
        mx /= l; my /= l; mz /= l;
        const v = this.v;
        let n = this.n;
        v[n++] = this.ox + wx * this.cr + wz * this.sr;
        v[n++] = this.oy + y;
        v[n++] = this.oz - wx * this.sr + wz * this.cr;
        v[n++] = mx * this.cr + mz * this.sr;
        v[n++] = my;
        v[n++] = -mx * this.sr + mz * this.cr;
        v[n++] = ((c >> 16) & 255) / 255;
        v[n++] = ((c >> 8) & 255) / 255;
        v[n++] = (c & 255) / 255;
        v[n++] = u;
        v[n++] = vv;
        v[n++] = mode;
        this.n = n;
    }

    _tri(p, nn, c, uv, mode) {
        const ax = p[3] - p[0], ay = p[4] - p[1], az = p[5] - p[2];
        const bx = p[6] - p[0], by = p[7] - p[1], bz = p[8] - p[2];
        const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
        const hx = nn[0] + nn[3] + nn[6], hy = nn[1] + nn[4] + nn[7], hz = nn[2] + nn[5] + nn[8];
        const order = (cx * hx + cy * hy + cz * hz >= 0) ? [0, 1, 2] : [0, 2, 1];
        for (const k of order) {
            this._put(p[k * 3], p[k * 3 + 1], p[k * 3 + 2], nn[k * 3], nn[k * 3 + 1], nn[k * 3 + 2], c, uv[k * 2], uv[k * 2 + 1], mode);
        }
    }

    quad(a, b, c, d, hint, col, mode = 0, uw = 1, vh = 1) {
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
        let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
        if (nx * hint[0] + ny * hint[1] + nz * hint[2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const l = Math.hypot(nx, ny, nz);
        if (l < 1e-7) return;
        nx /= l; ny /= l; nz /= l;
        const nn = [nx, ny, nz, nx, ny, nz, nx, ny, nz];
        this._tri([a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]], nn, col, [0, 0, uw, 0, uw, vh], mode);
        this._tri([a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]], nn, col, [0, 0, uw, vh, 0, vh], mode);
    }

    _cells(len, unit) { return Math.max(1, Math.round(len / unit)); }

    tb(w0, d0, w1, d1, h, col, mode = 0, unit = 0.3, top = col, shx = 0, shz = 0) {
        const p = [
            [-w0 / 2, 0, -d0 / 2], [w0 / 2, 0, -d0 / 2], [w0 / 2, 0, d0 / 2], [-w0 / 2, 0, d0 / 2],
            [-w1 / 2 + shx, h, -d1 / 2 + shz], [w1 / 2 + shx, h, -d1 / 2 + shz],
            [w1 / 2 + shx, h, d1 / 2 + shz], [-w1 / 2 + shx, h, d1 / 2 + shz],
        ];
        const vh = this._cells(h, unit);
        this.quad(p[0], p[1], p[5], p[4], [0, 0, -1], col, mode, this._cells(w0, unit), vh);
        this.quad(p[1], p[2], p[6], p[5], [1, 0, 0], col, mode, this._cells(d0, unit), vh);
        this.quad(p[2], p[3], p[7], p[6], [0, 0, 1], col, mode, this._cells(w0, unit), vh);
        this.quad(p[3], p[0], p[4], p[7], [-1, 0, 0], col, mode, this._cells(d0, unit), vh);
        if (w1 > 0.005 && d1 > 0.005) this.quad(p[4], p[5], p[6], p[7], [0, 1, 0], top);
    }

    bx(w, d, h, col, mode = 0, unit = 0.3, top = col) {
        this.tb(w, d, w, d, h, col, mode, unit, top);
    }

    _norm(x, y, z) { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }

    cy(r0, r1, h, col, seg = 24, mode = 0, unit = 0.3, top = col, caps = true, smooth = seg > 8) {
        const uc = this._cells(2 * PI * Math.max(r0, r1), unit);
        const vh = this._cells(h, unit);
        const slope = (r0 - r1) / h;
        for (let i = 0; i < seg; i++) {
            const a0 = i * 2 * PI / seg, a1 = (i + 1) * 2 * PI / seg;
            const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
            const pts = [r0 * c0, 0, r0 * s0, r0 * c1, 0, r0 * s1, r1 * c1, h, r1 * s1, r1 * c0, h, r1 * s0];
            const u0 = uc * i / seg, u1 = uc * (i + 1) / seg;
            if (smooth) {
                const n0 = this._norm(c0, slope, s0), n1 = this._norm(c1, slope, s1);
                this._tri([pts[0], pts[1], pts[2], pts[3], pts[4], pts[5], pts[6], pts[7], pts[8]],
                    [n0[0], n0[1], n0[2], n1[0], n1[1], n1[2], n1[0], n1[1], n1[2]], col, [u0, 0, u1, 0, u1, vh], mode);
                this._tri([pts[0], pts[1], pts[2], pts[6], pts[7], pts[8], pts[9], pts[10], pts[11]],
                    [n0[0], n0[1], n0[2], n1[0], n1[1], n1[2], n0[0], n0[1], n0[2]], col, [u0, 0, u1, vh, u0, vh], mode);
            } else {
                const m = (a0 + a1) / 2;
                this.quad([pts[0], pts[1], pts[2]], [pts[3], pts[4], pts[5]], [pts[6], pts[7], pts[8]], [pts[9], pts[10], pts[11]],
                    [Math.cos(m), 0, Math.sin(m)], col, mode, uc / seg, vh);
            }
            if (caps && r1 > 0.004) {
                this._tri([0, h, 0, r1 * c0, h, r1 * s0, r1 * c1, h, r1 * s1], [0, 1, 0, 0, 1, 0, 0, 1, 0], top, [0, 0, 0, 0, 0, 0], 0);
            }
        }
    }

    sph(rx, ry, rz, col, lat0 = 0, lat1 = PI / 2, seg = 24, rings = 8, mode = 0, unit = 0.3) {
        const uc = this._cells(2 * PI * Math.max(rx, rz), unit);
        for (let j = 0; j < rings; j++) {
            const b0 = lat0 + (lat1 - lat0) * j / rings;
            const b1 = lat0 + (lat1 - lat0) * (j + 1) / rings;
            for (let i = 0; i < seg; i++) {
                const a0 = i * 2 * PI / seg, a1 = (i + 1) * 2 * PI / seg;
                const q = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
                const pts = [], nn = [];
                for (let k = 0; k < 4; k++) {
                    const [a, b] = q[k];
                    const cb = Math.cos(b), sb = Math.sin(b);
                    pts.push(rx * cb * Math.cos(a), ry * sb, rz * cb * Math.sin(a));
                    const nv = this._norm(cb * Math.cos(a) / rx, sb / ry, cb * Math.sin(a) / rz);
                    nn.push(nv[0], nv[1], nv[2]);
                }
                const u0 = uc * i / seg, u1 = uc * (i + 1) / seg;
                this._tri([pts[0], pts[1], pts[2], pts[3], pts[4], pts[5], pts[6], pts[7], pts[8]],
                    [nn[0], nn[1], nn[2], nn[3], nn[4], nn[5], nn[6], nn[7], nn[8]], col, [u0, j, u1, j, u1, j + 1], mode);
                this._tri([pts[0], pts[1], pts[2], pts[6], pts[7], pts[8], pts[9], pts[10], pts[11]],
                    [nn[0], nn[1], nn[2], nn[6], nn[7], nn[8], nn[9], nn[10], nn[11]], col, [u0, j, u1, j + 1, u0, j + 1], mode);
            }
        }
    }

    dome(r, col, hScale = 1, seg = 24) { this.sph(r, r * hScale, r, col, 0, PI / 2, seg, 8); }

    torus(rr, tube, col, seg = 32, tubeSeg = 8, arc = 2 * PI, upright = false) {
        const pt = (a, b) => {
            const cx = Math.cos(a), sx = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
            const r = rr + tube * cb;
            return upright
                ? [r * cx, r * sx, tube * sb, cb * cx, cb * sx, sb]
                : [r * cx, tube * sb, r * sx, cb * cx, sb, cb * sx];
        };
        for (let i = 0; i < seg; i++) for (let j = 0; j < tubeSeg; j++) {
            const a0 = arc * i / seg, a1 = arc * (i + 1) / seg;
            const b0 = 2 * PI * j / tubeSeg, b1 = 2 * PI * (j + 1) / tubeSeg;
            const q = [pt(a0, b0), pt(a1, b0), pt(a1, b1), pt(a0, b1)];
            this._tri([q[0][0], q[0][1], q[0][2], q[1][0], q[1][1], q[1][2], q[2][0], q[2][1], q[2][2]],
                [q[0][3], q[0][4], q[0][5], q[1][3], q[1][4], q[1][5], q[2][3], q[2][4], q[2][5]], col, [0, 0, 0, 0, 0, 0], 0);
            this._tri([q[0][0], q[0][1], q[0][2], q[2][0], q[2][1], q[2][2], q[3][0], q[3][1], q[3][2]],
                [q[0][3], q[0][4], q[0][5], q[2][3], q[2][4], q[2][5], q[3][3], q[3][4], q[3][5]], col, [0, 0, 0, 0, 0, 0], 0);
        }
    }

    beam(ax, ay, az, bx, by, bz, r, col) {
        let dx = bx - ax, dy = by - ay, dz = bz - az;
        const l = Math.hypot(dx, dy, dz);
        if (l < 1e-5) return;
        dx /= l; dy /= l; dz /= l;
        let ux, uy, uz;
        if (Math.abs(dy) < 0.9) { ux = dz; uy = 0; uz = -dx; } else { ux = 0; uy = -dz; uz = dy; }
        const ul = Math.hypot(ux, uy, uz) || 1;
        ux /= ul; uy /= ul; uz /= ul;
        const wx = dy * uz - dz * uy, wy = dz * ux - dx * uz, wz = dx * uy - dy * ux;
        const off = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
        for (let k = 0; k < 4; k++) {
            const o0 = off[k], o1 = off[(k + 1) % 4];
            const c = (o, x, y, z) => [x + (ux * o[0] + wx * o[1]) * r, y + (uy * o[0] + wy * o[1]) * r, z + (uz * o[0] + wz * o[1]) * r];
            const hx = ux * (o0[0] + o1[0]) + wx * (o0[1] + o1[1]);
            const hy = uy * (o0[0] + o1[0]) + wy * (o0[1] + o1[1]);
            const hz = uz * (o0[0] + o1[0]) + wz * (o0[1] + o1[1]);
            this.quad(c(o0, ax, ay, az), c(o1, ax, ay, az), c(o1, bx, by, bz), c(o0, bx, by, bz), [hx, hy, hz], col);
        }
    }

    disc(r, col, t, seg = 24) {
        for (let i = 0; i < seg; i++) {
            const a0 = i * 2 * PI / seg, a1 = (i + 1) * 2 * PI / seg;
            this._tri([0, 0, t, r * Math.cos(a0), r * Math.sin(a0), t, r * Math.cos(a1), r * Math.sin(a1), t],
                [0, 0, 1, 0, 0, 1, 0, 0, 1], col, [0, 0, 0, 0, 0, 0], 0);
            this.quad([r * Math.cos(a0), r * Math.sin(a0), 0], [r * Math.cos(a1), r * Math.sin(a1), 0],
                [r * Math.cos(a1), r * Math.sin(a1), t], [r * Math.cos(a0), r * Math.sin(a0), t],
                [Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2), 0], col);
        }
    }

    clockFace(y, z, r, rim = 0x1f2a36, face = 0xfffdf4) {
        this.at(0, y, z, () => {
            this.disc(r, rim, 0.02);
            this.at(0, 0, 0.02, () => this.disc(r * 0.85, face, 0.02));
            for (let k = 0; k < 12; k++) {
                const a = k * PI / 6;
                this.at(Math.sin(a) * r * 0.7, Math.cos(a) * r * 0.7 - r * 0.04, 0.045, () => this.bx(r * 0.07, 0.01, r * 0.08, rim));
            }
            this.beam(0, 0, 0.05, r * 0.35, r * 0.25, 0.05, r * 0.04, rim);
            this.beam(0, 0, 0.05, -r * 0.05, r * 0.62, 0.05, r * 0.03, rim);
        });
    }
}

// --- Landmark builders -------------------------------------------------------

function halifax(m) {
    const wh = 0xf4f0e4, st = 0x9a948a, rf = 0x5a6570, gr = 0x4f8f7d, gold = 0xe0b040;
    m.piece(0.3, () => { m.bx(3.1, 2.4, 0.16, st); m.at(0, 0.16, 0, () => m.bx(2.95, 2.25, 0.14, 0xb3ada2)); });
    m.piece(0.85, () => {
        m.bx(2.5, 1.75, 0.85, wh, Surf.WINDOWS, 0.42);
        for (let i = 0; i < 9; i++) for (const s of [-1, 1]) m.at(-1.24 + i * 0.31, 0, s * 1.02, () => m.cy(0.055, 0.05, 0.85, wh, 10));
    });
    m.piece(0.2, () => { m.bx(2.8, 2.2, 0.09, wh); m.at(0, 0.09, 0, () => m.bx(2.9, 2.3, 0.11, wh)); });
    m.piece(0.45, () => m.tb(2.8, 2.2, 1.5, 1.4, 0.45, rf));
    m.piece(0.55, () => m.bx(1.3, 1.3, 0.55, wh, Surf.WINDOWS, 0.43));
    m.piece(1.0, () => {
        m.bx(1.2, 1.2, 1.0, wh);
        m.four((a, b) => m.at(a * 0.58, 0, b * 0.58, () => m.bx(0.14, 0.14, 1.0, wh)));
        for (let k = 0; k < 4; k++) m.at(0, 0, 0, k * PI / 2, 1, 1, () => m.clockFace(0.5, 0.6, 0.4));
    });
    m.piece(0.18, () => { m.bx(1.36, 1.36, 0.08, wh); m.at(0, 0.08, 0, () => m.bx(1.46, 1.46, 0.1, wh)); });
    m.piece(0.75, () => {
        m.cy(0.42, 0.42, 0.75, wh, 8, Surf.ARCHED, 0.33);
        m.ring(8, 0.55, () => m.cy(0.05, 0.045, 0.75, wh, 8));
    });
    m.piece(0.14, () => m.cy(0.62, 0.66, 0.14, wh, 8));
    m.piece(0.5, () => m.cy(0.4, 0.4, 0.5, wh, 8, Surf.ARCHED, 0.31));
    m.piece(0.42, () => m.dome(0.44, gr));
    m.piece(0.55, () => {
        m.cy(0.08, 0.06, 0.14, wh, 10);
        m.at(0, 0.2, 0, () => m.sph(0.07, 0.07, 0.07, gold, -PI / 2, PI / 2, 12, 6));
        m.at(0, 0.24, 0, () => m.cy(0.018, 0.006, 0.32, gold, 6));
    });
}

function pyramids(m) {
    const pg = 0x8fc7c0;
    m.piece(0.3, () => {
        m.bx(3.3, 3.3, 0.3, 0xa59d8f);
        m.at(-1.15, 0.3, 1.15, () => m.tb(0.8, 0.8, 0.02, 0.02, 0.7, pg, Surf.GRID, 0.14));
        m.at(1.15, 0.3, 1.15, () => m.tb(0.95, 0.95, 0.02, 0.02, 0.85, pg, Surf.GRID, 0.14));
        m.at(1.15, 0.3, -1.15, () => m.tb(0.8, 0.8, 0.02, 0.02, 0.7, pg, Surf.GRID, 0.14));
    });
    const n = 9, h = 0.32, w0 = 2.3;
    for (let i = 0; i < n; i++) {
        const a = w0 * (1 - i / n), b = w0 * (1 - (i + 1) / n);
        m.piece(h, () => {
            m.tb(a, a, Math.max(b, 0.02), Math.max(b, 0.02), h, pg, Surf.GRID, 0.16);
            if (i < n - 1) m.at(0, h - 0.02, 0, () => m.tb(b + 0.03, b + 0.03, b, b, 0.02, 0xdfe7e6));
        });
    }
    m.piece(0.35, () => m.cy(0.025, 0.01, 0.35, 0xdfe7e6, 6));
}

function quebec(m) {
    const wallC = 0xad6644, cu = 0x5fa890, st = 0xb8ab98, trim = 0xe0d2b8;
    const wide = 3.0, tw = 1.6, tx = wide * 0.47, tz = wide * 0.33;
    const turrets = (f) => m.four((a, b) => m.at(a * tx, 0, b * tz, f));
    m.piece(0.5, () => { m.tb(wide + 0.3, wide * 0.78, wide + 0.15, wide * 0.73, 0.5, st); turrets(() => m.cy(0.5, 0.45, 0.5, st)); });
    for (let i = 0; i < 4; i++) m.piece(0.5, () => {
        m.bx(wide, wide * 0.7, 0.5, wallC, Surf.WINDOWS, 0.3);
        turrets(() => m.cy(0.4, 0.4, 0.5, wallC, 18, Surf.WINDOWS, 0.36));
        if (i === 3) m.at(0, 0.44, 0, () => { m.bx(wide + 0.1, wide * 0.7 + 0.1, 0.06, trim); turrets(() => m.cy(0.43, 0.43, 0.06, trim)); });
    });
    m.piece(1.0, () => { m.tb(wide + 0.05, wide * 0.72, tw + 0.3, tw * 0.9, 1.0, cu); turrets(() => m.cy(0.48, 0.01, 1.25, cu, 18)); });
    const tz2 = tw * 0.4;
    for (let i = 0; i < 6; i++) m.piece(0.5, () => {
        m.bx(tw, tw * 0.82, 0.5, wallC, Surf.WINDOWS, 0.3);
        m.four((a, b) => m.at(a * tw / 2, 0, b * tz2, () => m.cy(0.17, 0.17, 0.5, wallC, 12, Surf.WINDOWS, 0.3)));
    });
    m.piece(0.16, () => { m.bx(tw + 0.2, tw * 0.82 + 0.2, 0.16, trim); });
    m.piece(1.6, () => {
        m.tb(tw + 0.05, tw * 0.85, tw * 0.5, 0.14, 1.6, cu);
        m.four((a, b) => m.at(a * tw / 2, 0, b * tz2, () => m.cy(0.24, 0.01, 0.8, cu, 14)));
    });
    m.piece(0.6, () => { m.cy(0.015, 0.015, 0.6, 0xeeeeee, 6); m.at(0.16, 0.4, 0, () => m.bx(0.3, 0.015, 0.18, 0xd8232a)); });
}

function peace(m) {
    const sand = 0xcbb68c, cu = 0x5fa890, dk = 0xa69373;
    m.piece(0.5, () => { m.bx(3.2, 1.7, 0.5, sand, Surf.ARCHED, 0.3); m.bx(1.6, 2.2, 0.5, sand, Surf.ARCHED, 0.3); });
    m.piece(0.4, () => { m.tb(3.2, 1.7, 2.6, 0.9, 0.4, cu); m.tb(1.6, 2.2, 1.2, 1.6, 0.4, cu); });
    for (let i = 0; i < 8; i++) m.piece(0.55, () => {
        m.bx(1.1, 1.1, 0.55, sand, Surf.ARCHED, 0.27);
        m.four((a, b) => m.at(a * 0.55, 0, b * 0.55, () => m.bx(0.16, 0.16, 0.55, dk)));
    });
    m.piece(0.75, () => {
        m.bx(1.15, 1.15, 0.75, sand);
        m.four((a, b) => m.at(a * 0.57, 0, b * 0.57, () => m.bx(0.17, 0.17, 0.75, dk)));
        for (let k = 0; k < 4; k++) m.at(0, 0, 0, k * PI / 2, 1, 1, () => m.clockFace(0.38, 0.58, 0.3));
    });
    m.piece(0.4, () => { m.bx(1.25, 1.25, 0.4, sand, Surf.ARCHED, 0.2); m.four((a, b) => m.at(a * 0.6, 0.4, b * 0.6, () => m.cy(0.08, 0.01, 0.45, dk, 8))); });
    m.piece(0.65, () => m.tb(1.1, 1.1, 0.5, 0.5, 0.65, cu));
    m.piece(1.0, () => m.tb(0.5, 0.5, 0.02, 0.02, 1.0, cu));
    m.piece(0.55, () => { m.cy(0.015, 0.012, 0.55, 0xeeeeee, 6); m.at(0.15, 0.4, 0, () => m.bx(0.28, 0.015, 0.15, 0xd8232a)); });
}

function calgaryTower(m) {
    const con = 0xd7d1c6;
    m.piece(0.4, () => { m.bx(2.4, 2.4, 0.25, 0x9d978c); m.at(0, 0.25, 0, () => m.cy(0.9, 0.75, 0.15, con, 28)); });
    const n = 10;
    for (let i = 0; i < n; i++) {
        const a = 0.62 - 0.2 * i / n, b = 0.62 - 0.2 * (i + 1) / n;
        m.piece(0.55, () => m.cy(a, b, 0.55, con, 24, Surf.SLITS, 0.2));
    }
    m.piece(0.32, () => m.cy(0.42, 1.05, 0.32, con, 32));
    m.piece(0.32, () => m.cy(1.07, 1.07, 0.32, 0x3e5c73, 36, Surf.CURTAIN, 0.14));
    m.piece(0.24, () => { m.cy(1.1, 0.95, 0.12, 0xc8312b, 36); m.at(0, 0.12, 0, () => m.cy(0.95, 0.55, 0.12, con, 32)); });
    m.piece(0.45, () => { m.cy(0.24, 0.16, 0.3, con, 16); m.at(0, 0.3, 0, () => m.cy(0.2, 0.02, 0.15, 0xc8312b, 16)); });
    m.piece(0.4, () => { m.cy(0.07, 0.07, 0.1, 0x6a6a6a, 10); m.at(0, 0.1, 0, () => m.cy(0.12, 0.01, 0.3, 0xffa030, 10, Surf.LIGHT)); });
}

function needle(m) {
    const con = 0xcfc8bd, white = 0xf4f4f2, red = 0xd8402f;
    const n = 12, h = 0.6;
    const leg = (t) => 0.34 + 1.15 * Math.pow(1 - t, 2.2);
    const core = (t) => 0.27 + 0.2 * (1 - t);
    for (let i = 0; i < n; i++) {
        const a = i / n, b = (i + 1) / n;
        m.piece(h, () => {
            m.cy(core(a), core(b), h, con, 6);
            for (let j = 0; j < 3; j++) m.at(0, 0, 0, j * 2.0944, 1, 1, () => {
                const la = leg(a), lb = leg(b);
                m.at(la / 2, 0, 0, () => m.tb(la, 0.26, lb, 0.22, h, con, 0, 0.3, con, (lb - la) / 2, 0));
            });
        });
    }
    m.piece(0.35, () => m.cy(0.36, 1.0, 0.35, con, 36));
    m.piece(0.36, () => { m.at(0, 0.18, 0, () => m.torus(0.95, 0.19, white, 36, 10)); m.cy(0.95, 0.95, 0.36, white, 36); });
    m.piece(0.36, () => {
        m.cy(1.1, 1.1, 0.07, con, 36);
        m.at(0, 0.07, 0, () => m.cy(1.06, 1.06, 0.22, 0x6f9fb7, 36, Surf.CURTAIN, 0.14));
        m.at(0, 0.29, 0, () => m.cy(1.12, 1.12, 0.07, con, 36));
    });
    m.piece(0.3, () => { m.cy(1.0, 0.86, 0.12, 0x8f8a84, 32); m.at(0, 0.12, 0, () => m.cy(0.62, 0.4, 0.18, con, 24)); });
    for (let i = 0; i < 3; i++) m.piece(0.55, () => m.cy(0.27 - 0.02 * i, 0.25 - 0.02 * i, 0.55, con, 6));
    m.piece(0.34, () => {
        m.cy(0.22, 0.42, 0.1, con, 24);
        m.at(0, 0.1, 0, () => m.cy(0.42, 0.42, 0.14, 0x6f9fb7, 24, Surf.CURTAIN, 0.1));
        m.at(0, 0.24, 0, () => m.cy(0.42, 0.2, 0.1, con, 24));
    });
    for (let i = 0; i < 4; i++) m.piece(0.55, () => m.cy(0.11 - 0.022 * i, 0.095 - 0.022 * i, 0.55, i % 2 === 1 ? red : white, 10));
}

function empire(m) {
    const ls = 0xcfc4ad;
    for (let i = 0; i < 3; i++) m.piece(0.45, () => m.bx(3.0, 2.3, 0.45, ls, Surf.WINDOWS, 0.25));
    for (let i = 0; i < 2; i++) m.piece(0.4, () => m.bx(2.4, 1.9, 0.4, ls, Surf.SLITS, 0.14));
    for (let i = 0; i < 12; i++) m.piece(0.45, () => { m.bx(1.7, 1.3, 0.45, ls, Surf.SLITS, 0.13); m.bx(0.9, 1.6, 0.45, ls, Surf.SLITS, 0.13); });
    m.piece(0.4, () => m.bx(1.35, 1.1, 0.4, ls, Surf.SLITS, 0.13));
    m.piece(0.35, () => m.bx(1.05, 0.9, 0.35, ls, Surf.SLITS, 0.13));
    m.piece(0.3, () => m.bx(0.8, 0.7, 0.3, ls, Surf.SLITS, 0.12));
    m.piece(0.55, () => m.cy(0.32, 0.3, 0.55, ls, 8, Surf.SLITS, 0.09, ls, true, false));
    m.piece(0.4, () => m.cy(0.24, 0.2, 0.4, 0x8fb8c8, 8, Surf.CURTAIN, 0.08, 0x8fb8c8, true, false));
    m.piece(0.3, () => m.cy(0.2, 0.07, 0.3, 0xd9d2c0, 8, 0, 0.3, 0xd9d2c0, true, false));
    m.piece(0.7, () => m.cy(0.05, 0.02, 0.7, 0xbfbfbf, 8));
}

function chrysler(m) {
    const br = 0xd9d5cc, dk = 0x6d6f73, sil = 0xc9d3da;
    for (let i = 0; i < 3; i++) m.piece(0.42, () => m.bx(2.5, 2.3, 0.42, br, Surf.WINDOWS, 0.22));
    for (let i = 0; i < 2; i++) m.piece(0.42, () => m.bx(1.95, 1.75, 0.42, br, Surf.WINDOWS, 0.2));
    for (let i = 0; i < 10; i++) m.piece(0.45, () => {
        m.bx(1.15, 1.15, 0.45, br, Surf.SLITS, 0.13);
        m.four((a, b) => m.at(a * 0.53, 0, b * 0.53, () => m.bx(0.17, 0.17, 0.45, dk)));
    });
    let w = 1.12;
    for (let i = 0; i < 5; i++) {
        const b = w * 0.78, ww = w;
        m.piece(0.36, () => {
            m.tb(ww, ww, b, b, 0.36, sil);
            for (let side = 0; side < 4; side++) m.at(0, 0, 0, side * PI / 2, 1, 1, () => {
                m.at(0, 0, ww / 2 - 0.01, () => m.torus(ww * 0.36, 0.035, sil, 14, 5, PI, true));
                for (let x = -1; x <= 1; x++) m.at(x * ww * 0.2, 0.07, ww / 2 - 0.015, () => m.tb(0.1, 0.05, 0.01, 0.05, 0.15, 0xffd884, Surf.LIGHT));
            });
        });
        w = b;
    }
    const top = w;
    m.piece(0.6, () => m.tb(top, top, 0.1, 0.1, 0.6, sil));
    m.piece(0.9, () => m.cy(0.05, 0.008, 0.9, 0xe4ebef, 8));
}

function oneWtc(m) {
    const gl = 0x86b2cc, n = 16, h = 0.5, a = 0.85;
    m.piece(0.4, () => m.bx(2.3, 2.3, 0.4, 0x9b968c));
    for (let i = 0; i < 2; i++) m.piece(0.45, () => m.bx(2 * a, 2 * a, 0.45, 0xb9c9d2, Surf.SLITS, 0.12));
    const ringAt = (t) => {
        const c = [[a, a], [-a, a], [-a, -a], [a, -a]];
        const top = [[0, a], [-a, 0], [0, -a], [a, 0]];
        const out = [];
        for (let k = 0; k < 4; k++) for (const q of [(k + 3) % 4, k]) {
            out.push([c[k][0] + (top[q][0] - c[k][0]) * t, c[k][1] + (top[q][1] - c[k][1]) * t]);
        }
        return out;
    };
    for (let i = 0; i < n; i++) m.piece(h, () => {
        const lo = ringAt(i / n), hi = ringAt((i + 1) / n);
        for (let k = 0; k < 8; k++) {
            const p = lo[k], q = lo[(k + 1) % 8], u = hi[(k + 1) % 8], v = hi[k];
            const hint = [p[0] + q[0] + u[0] + v[0], 0.02, p[1] + q[1] + u[1] + v[1]];
            m.quad([p[0], 0, p[1]], [q[0], 0, q[1]], [u[0], h, u[1]], [v[0], h, v[1]], hint, gl, Surf.CURTAIN, Math.max(1, Math.abs(q[0] - p[0]) * 6), 3);
        }
        for (let k = 0; k < 8; k += 2) {
            m.quad([hi[k][0], h, hi[k][1]], [hi[k + 1][0], h, hi[k + 1][1]], [hi[(k + 4) % 8][0], h, hi[(k + 4) % 8][1]], [hi[(k + 5) % 8][0], h, hi[(k + 5) % 8][1]], [0, 1, 0], 0x9fb4c0);
        }
    });
    m.piece(0.2, () => m.cy(0.5, 0.5, 0.2, 0xd8dfe4, 24));
    m.piece(0.8, () => m.cy(0.07, 0.05, 0.8, 0xe9eef1, 8));
    m.piece(0.8, () => { m.cy(0.05, 0.01, 0.7, 0xe9eef1, 8); m.at(0, 0.7, 0, () => m.sph(0.05, 0.05, 0.05, 0xffffff, -PI / 2, PI / 2, 8, 4, Surf.LIGHT)); });
}

function spaceNeedle(m) {
    const wh = 0xf3f1ea, core = 0xcfcac0, n = 10, h = 0.6;
    const r = (t) => 0.26 + 0.85 * (1 - t) * (1 - t) + 0.16 * t * t * t;
    m.piece(0.25, () => m.cy(1.4, 1.35, 0.25, 0x9d978c, 28));
    for (let i = 0; i < n; i++) {
        const a = r(i / n), b = r((i + 1) / n);
        m.piece(h, () => {
            m.cy(0.15, 0.15, h, core, 6);
            for (let k = 0; k < 3; k++) {
                const g = k * 2 * PI / 3;
                for (const s of [-0.09, 0.09]) {
                    const ox = -Math.sin(g) * s, oz = Math.cos(g) * s;
                    m.beam(Math.cos(g) * a + ox, 0, Math.sin(g) * a + oz, Math.cos(g) * b + ox, h, Math.sin(g) * b + oz, 0.045, wh);
                }
                m.beam(0, h * 0.9, 0, Math.cos(g) * b, h * 0.9, Math.sin(g) * b, 0.025, wh);
            }
            if (i === 3) m.cy(0.62, 0.62, 0.1, wh, 20);
        });
    }
    m.piece(0.3, () => m.cy(0.4, 1.15, 0.3, wh, 36));
    m.piece(0.14, () => { m.cy(1.35, 1.35, 0.06, wh, 36); m.at(0, 0.06, 0, () => m.cy(1.1, 1.1, 0.08, 0xf0b04a, 36, Surf.LIGHT)); });
    m.piece(0.26, () => m.cy(1.02, 1.02, 0.26, GLASS, 36, Surf.CURTAIN, 0.13));
    m.piece(0.3, () => m.cy(1.12, 0.3, 0.3, wh, 36));
    m.piece(1.1, () => { m.cy(0.2, 0.16, 0.2, wh, 12); m.at(0, 0.2, 0, () => m.cy(0.06, 0.012, 0.9, 0xd8402f, 8)); });
}

function willis(m) {
    const bk = 0x39434d, t = 0.54;
    const tubes = [
        [-1, -1, 8], [1, 1, 8], [1, -1, 11], [-1, 1, 11],
        [0, -1, 15], [1, 0, 15], [0, 1, 15], [0, 0, 19], [-1, 0, 19],
    ];
    m.piece(0.3, () => m.bx(2.2, 2.2, 0.3, 0x8f8a80));
    for (let i = 0; i < 19; i++) m.piece(0.42, () => {
        for (const [tx, tz, top] of tubes) if (i < top) m.at(tx * t, 0, tz * t, () => {
            m.bx(t, t, 0.42, bk, Surf.CURTAIN, 0.14);
            if (i === 5 || i === 11 || i === 15 || i === 18) m.at(0, 0.12, 0, () => m.bx(t + 0.012, t + 0.012, 0.14, 0x14181c));
        });
    });
    m.piece(1.1, () => { for (const x of [-0.62, 0.08]) m.at(x, 0, 0, () => { m.cy(0.06, 0.05, 0.35, 0xe8e8e8, 8); m.at(0, 0.35, 0, () => m.cy(0.03, 0.01, 0.75, 0xe8e8e8, 6)); }); });
}

function transamerica(m) {
    const q = 0xeeebe2, n = 16, h = 0.5;
    const w = (i) => 2 * (1 - i / 21);
    m.piece(0.45, () => {
        m.bx(1.6, 1.6, 0.45, 0x5a646c, Surf.CURTAIN, 0.2);
        for (let side = 0; side < 4; side++) m.at(0, 0, 0, side * PI / 2, 1, 1, () => {
            for (let k = 0; k < 5; k++) { const x = -1 + k * 0.4; m.beam(x, 0, 1, x + 0.2, 0.45, 1, 0.035, q); m.beam(x + 0.4, 0, 1, x + 0.2, 0.45, 1, 0.035, q); }
        });
    });
    for (let i = 0; i < n; i++) m.piece(h, () => {
        m.tb(w(i), w(i), w(i + 1), w(i + 1), h, q, Surf.WINDOWS, 0.17);
        if (i >= 9) for (const s of [-1, 1]) m.at(s * w(i + 1) / 2, 0, 0, () => m.bx(0.26 + (i - 9) * 0.022, 0.3, h, q));
    });
    m.piece(0.7, () => m.tb(w(n), w(n), w(n) * 0.5, w(n) * 0.5, 0.7, 0xc8d0d4, Surf.SLITS, 0.1));
    m.piece(0.7, () => m.tb(w(n) * 0.5, w(n) * 0.5, 0.02, 0.02, 0.7, 0xdde4e8));
}

function lattice(m, tokyo) {
    const iron = 0x63391f, red = 0xe0502a, white = 0xf2f0ea;
    const col = (i) => !tokyo ? iron : (i % 2 === 0 ? red : white);
    const w = (y) => tokyo ? Math.max(0.05, 1.5 - 0.118 * y) : 1.5 * Math.exp(-0.27 * y) + 0.02;
    const legs = (y0, y1, s, c) => m.four((a, b) => {
        const pt = (y, i, j) => { const ww = w(y), l = ww * s; return [a * (ww - i * l), y - y0, b * (ww - j * l)]; };
        const q = [[0, 0], [1, 0], [1, 1], [0, 1]];
        for (let n = 0; n < 4; n++) {
            const p = q[n], t = q[(n + 1) % 4];
            const a0 = pt(y0, p[0], p[1]), a1 = pt(y1, p[0], p[1]), b0 = pt(y0, t[0], t[1]), b1 = pt(y1, t[0], t[1]);
            m.beam(a0[0], a0[1], a0[2], a1[0], a1[1], a1[2], 0.035, c);
            m.beam(a0[0], a0[1], a0[2], b1[0], b1[1], b1[2], 0.02, c);
            m.beam(b0[0], b0[1], b0[2], a1[0], a1[1], a1[2], 0.02, c);
            m.beam(a1[0], a1[1], a1[2], b1[0], b1[1], b1[2], 0.02, c);
        }
    });
    const full = (y0, y1, c) => {
        const q = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
        for (let n = 0; n < 4; n++) {
            const s = q[n], t = q[(n + 1) % 4];
            const p = (y, k) => [k[0] * w(y), y - y0, k[1] * w(y)];
            const a0 = p(y0, s), a1 = p(y1, s), b0 = p(y0, t), b1 = p(y1, t);
            m.beam(a0[0], a0[1], a0[2], a1[0], a1[1], a1[2], 0.03, c);
            m.beam(a0[0], a0[1], a0[2], b1[0], b1[1], b1[2], 0.018, c);
            m.beam(b0[0], b0[1], b0[2], a1[0], a1[1], a1[2], 0.018, c);
            m.beam(a1[0], a1[1], a1[2], b1[0], b1[1], b1[2], 0.018, c);
        }
    };
    let pi = 0;
    m.piece(0.5, () => { m.four((a, b) => m.at(a * 1.25, 0, b * 1.25, () => m.bx(0.72, 0.72, 0.14, 0xb9ab97))); legs(0, 0.5, 0.4, col(pi)); });
    pi++;
    for (let y = 0.5; y < 1.99; y += 0.5) { const yy = y; m.piece(0.5, () => legs(yy, yy + 0.5, 0.4, col(pi))); pi++; }
    const ww = w(2) * 2 + 0.16;
    m.piece(0.22, () => {
        m.bx(ww, ww, 0.07, col(0));
        m.at(0, 0.07, 0, () => m.bx(ww - 0.12, ww - 0.12, 0.1, 0x8fb8c8, Surf.CURTAIN, 0.12));
        m.at(0, 0.17, 0, () => m.bx(ww, ww, 0.05, col(0)));
        if (!tokyo) for (let k = 0; k < 4; k++) m.at(0, 0, 0, k * PI / 2, 1, 1, () => m.at(0, -0.8, w(1.4), () => m.torus(0.72, 0.035, iron, 18, 5, PI, true)));
    });
    for (let y = 2.0; y < 3.9; y += 0.5) { const yy = y; m.piece(0.5, () => legs(yy, yy + 0.5, 0.38, col(pi))); pi++; }
    const xx = w(4) * 2 + 0.14;
    m.piece(tokyo ? 0.5 : 0.2, () => {
        if (tokyo) { m.bx(xx + 0.1, xx + 0.1, 0.5, 0x9fc6d6, Surf.CURTAIN, 0.12); m.at(0, 0.5, 0, () => m.bx(xx + 0.14, xx + 0.14, 0.05, white)); }
        else { m.bx(xx, xx, 0.07, iron); m.at(0, 0.07, 0, () => m.bx(xx - 0.1, xx - 0.1, 0.08, 0x8fb8c8, Surf.CURTAIN, 0.1)); m.at(0, 0.15, 0, () => m.bx(xx, xx, 0.05, iron)); }
    });
    const top = tokyo ? 8.8 : 9.4;
    for (let y = 4.0; y < top - 0.01; y += 0.6) { const yy = y; m.piece(0.6, () => full(yy, yy + 0.6, col(pi))); pi++; }
    m.piece(0.3, () => { m.bx(0.36, 0.36, 0.06, col(pi)); m.at(0, 0.06, 0, () => m.bx(0.28, 0.28, 0.14, 0x8fb8c8)); m.at(0, 0.2, 0, () => m.cy(0.16, 0.05, 0.1, col(pi), 12)); });
    m.piece(0.7, () => m.cy(0.03, 0.012, 0.7, tokyo ? red : iron, 6));
}

function elizabeth(m) {
    const sand = 0xd0b57f, dk = 0xa58c5e, roof = 0x3d4f4a, gold = 0xe2b64a;
    m.piece(0.4, () => m.bx(1.5, 1.5, 0.4, dk, Surf.ARCHED, 0.3));
    for (let i = 0; i < 9; i++) m.piece(0.55, () => {
        m.bx(1.2, 1.2, 0.55, sand, Surf.ARCHED, 0.2);
        m.four((a, b) => m.at(a * 0.6, 0, b * 0.6, () => m.bx(0.13, 0.13, 0.55, dk)));
    });
    m.piece(1.05, () => {
        m.bx(1.38, 1.38, 1.05, sand);
        m.four((a, b) => m.at(a * 0.69, 0, b * 0.69, () => { m.bx(0.14, 0.14, 1.05, dk); m.at(0, 1.05, 0, () => m.cy(0.07, 0.01, 0.3, gold, 6)); }));
        for (let k = 0; k < 4; k++) m.at(0, 0, 0, k * PI / 2, 1, 1, () => { m.clockFace(0.52, 0.7, 0.48, 0x232323, 0xf4efe0); m.at(0, 0.52, 0.69, () => m.disc(0.53, gold, 0.01)); });
    });
    m.piece(0.6, () => { m.bx(1.3, 1.3, 0.6, sand, Surf.ARCHED, 0.22); m.four((a, b) => m.at(a * 0.65, 0, b * 0.65, () => m.bx(0.15, 0.15, 0.6, dk))); });
    m.piece(0.55, () => { m.tb(1.35, 1.35, 0.9, 0.9, 0.55, roof); m.four((a, b) => m.at(a * 0.62, 0, b * 0.62, () => m.cy(0.08, 0.01, 0.55, gold, 6))); });
    m.piece(0.55, () => { m.tb(0.9, 0.9, 0.45, 0.45, 0.55, roof); m.four((a, b) => m.at(a * 0.4, 0.1, b * 0.4, () => m.bx(0.12, 0.12, 0.25, gold))); });
    m.piece(0.9, () => { m.tb(0.45, 0.45, 0.02, 0.02, 0.9, roof); m.at(0, 0.85, 0, () => m.cy(0.05, 0.005, 0.3, gold, 6)); });
}

function pisa(m) {
    const wh = 0xefe9dc, sh = 0xcfc6b4, lean = 0.075;
    let y = 0;
    const p = (h, f) => { const x = y * lean; m.piece(h, () => m.at(x, 0, 0, f)); y += h; };
    p(0.2, () => m.cy(1.3, 1.25, 0.2, 0xa7a193, 30));
    p(0.75, () => { m.cy(0.78, 0.78, 0.75, wh, 26, Surf.ARCHED, 0.34); m.ring(15, 0.8, () => m.cy(0.05, 0.045, 0.75, wh, 8)); });
    p(0.12, () => m.cy(0.95, 0.95, 0.12, wh, 30));
    for (let i = 0; i < 6; i++) {
        p(0.52, () => { m.cy(0.66, 0.66, 0.52, sh, 26, Surf.ARCHED, 0.3); m.ring(20, 0.86, () => m.cy(0.035, 0.03, 0.52, wh, 6)); });
        p(0.12, () => m.cy(0.94, 0.94, 0.12, wh, 30));
    }
    p(0.55, () => { m.cy(0.62, 0.62, 0.55, wh, 24, Surf.ARCHED, 0.45); m.ring(12, 0.66, () => m.cy(0.04, 0.035, 0.55, wh, 6)); });
    p(0.14, () => m.cy(0.72, 0.72, 0.14, wh, 28));
    p(0.6, () => { m.cy(0.015, 0.015, 0.6, 0xeeeeee, 6); m.at(0.16, 0.4, 0, () => m.bx(0.3, 0.012, 0.18, 0xd8232a)); });
}

function taj(m) {
    const mb = 0xf4f0ea, sh = 0xddd5ca, dk = 0x8d7f74;
    const minarets = (f) => m.four((a, b) => m.at(a * 1.6, 0, b * 1.6, f));
    m.piece(0.3, () => m.bx(3.7, 3.7, 0.3, sh, Surf.ARCHED, 0.3, mb));
    for (let i = 0; i < 3; i++) m.piece(0.48, () => {
        m.cy(1.16, 1.16, 0.48, mb, 8, i < 2 ? Surf.ARCHED : Surf.PLAIN, 0.48, mb, true, false);
        for (let k = 0; k < 4; k++) m.at(0, 0, 0, k * PI / 2, 1, 1, () => {
            for (const s of [-1, 1]) m.at(s * 0.38, 0, 1.08, () => m.bx(0.16, 0.16, 0.48, mb));
            m.at(0, 0, 1.02, () => m.bx(0.6, 0.1, 0.48, i < 2 ? dk : mb));
        });
        minarets(() => m.cy(0.14 - 0.008 * i, 0.132 - 0.008 * i, 0.48, mb, 12));
    });
    m.piece(0.16, () => { m.cy(1.2, 1.2, 0.16, mb, 8, 0, 0.3, mb, true, false); minarets(() => m.cy(0.18, 0.18, 0.16, mb, 12)); });
    m.piece(0.45, () => {
        m.cy(0.56, 0.54, 0.45, mb, 24);
        m.four((a, b) => m.at(a * 0.72, 0, b * 0.72, () => { m.cy(0.17, 0.17, 0.2, mb, 12, Surf.ARCHED, 0.18); m.at(0, 0.2, 0, () => m.dome(0.2, mb, 1, 12)); }));
        minarets(() => { m.cy(0.1, 0.1, 0.2, mb, 10, Surf.ARCHED, 0.16); m.at(0, 0.2, 0, () => m.dome(0.13, mb, 1.1, 10)); });
    });
    m.piece(0.35, () => m.at(0, 0.35, 0, () => m.sph(0.68, 0.5, 0.68, mb, -0.78, 0, 26, 5)));
    m.piece(0.62, () => { m.sph(0.68, 0.62, 0.68, mb, 0, 1.25, 26, 7); m.at(0, 0.5, 0, () => m.cy(0.3, 0.06, 0.2, mb, 18)); });
    m.piece(0.45, () => { m.cy(0.03, 0.02, 0.3, 0xd9a83a, 8); m.at(0, 0.12, 0, () => m.sph(0.06, 0.06, 0.06, 0xd9a83a, -PI / 2, PI / 2, 10, 6)); m.at(0, 0.3, 0, () => m.cy(0.02, 0.004, 0.15, 0xd9a83a, 6)); });
}

function taipei(m) {
    const gl = 0x6fa697, st = 0xc9d6cf;
    m.piece(0.4, () => m.bx(2.8, 2.2, 0.4, 0xa9b0a8, Surf.WINDOWS, 0.25));
    for (let i = 0; i < 4; i++) m.piece(0.5, () => m.tb(1.75 - 0.12 * i, 1.75 - 0.12 * i, 1.63 - 0.12 * i, 1.63 - 0.12 * i, 0.5, gl, Surf.CURTAIN, 0.16));
    for (let i = 0; i < 8; i++) m.piece(0.68, () => {
        m.tb(1.12, 1.12, 1.42, 1.42, 0.6, gl, Surf.CURTAIN, 0.15);
        m.at(0, 0.6, 0, () => m.bx(1.46, 1.46, 0.08, st));
        for (let k = 0; k < 4; k++) m.at(0, 0, 0, k * PI / 2, 1, 1, () => m.at(0, 0.45, 0.7, () => m.bx(0.2, 0.06, 0.12, 0xd9c27a)));
    });
    m.piece(0.45, () => m.bx(0.85, 0.85, 0.45, gl, Surf.CURTAIN, 0.15));
    m.piece(0.4, () => m.tb(0.55, 0.55, 0.65, 0.65, 0.4, gl, Surf.CURTAIN, 0.13));
    m.piece(0.4, () => m.cy(0.24, 0.16, 0.4, st, 12));
    m.piece(0.9, () => m.cy(0.07, 0.015, 0.9, st, 8));
}

function burj(m) {
    const gl = 0xb7c6d2, n = 18, h = 0.5;
    for (let i = 0; i < n; i++) {
        const t = i / n;
        m.piece(h, () => {
            m.cy(0.42 - 0.22 * t, 0.42 - 0.22 * (t + 1 / n), h, gl, 6, Surf.CURTAIN, 0.12, gl, true, false);
            for (let j = 0; j < 3; j++) {
                const stepT = Math.floor(t * 3 + j / 3) / 3;
                const len = 1.45 * (1 - stepT) - 0.1;
                if (len > 0.15) m.at(0, 0, 0, j * 2.0944, 1, 1, () => {
                    m.at(len / 2, 0, 0, () => m.bx(len, 0.46, h, gl, Surf.CURTAIN, 0.12));
                    m.at(len, 0, 0, () => m.cy(0.23, 0.23, h, gl, 10, Surf.CURTAIN, 0.12));
                });
            }
        });
    }
    for (let i = 0; i < 4; i++) m.piece(0.55, () => m.cy(0.17 - 0.035 * i, 0.14 - 0.035 * i, 0.55, gl, 8, Surf.CURTAIN, 0.08, gl, true, false));
    m.piece(0.6, () => m.cy(0.03, 0.008, 0.6, 0xdddddd, 6));
}

function giza(m) {
    const st = 0xd9bd85, dk = 0xc4a56c, n = 14, h = 0.3, w0 = 3.4;
    m.piece(0.14, () => m.bx(3.7, 3.7, 0.14, 0xcdb27e));
    for (let i = 0; i < n; i++) m.piece(h, () => {
        const a = w0 * (1 - i / (n + 0.4)), step = w0 / (n + 0.4) / 3;
        for (let k = 0; k < 3; k++) m.at(0, k * h / 3, 0, () => m.bx(a - k * step, a - k * step, h / 3, (i + k) % 2 === 0 ? st : dk));
        if (i === 1) m.at(0, 0.05, a / 2, () => m.bx(0.24, 0.08, 0.2, 0x4a3a24));
    });
    m.piece(0.16, () => m.tb(0.12, 0.12, 0.02, 0.02, 0.16, st));
}

function castillo(m) {
    const st = 0xc9bfa6, dk = 0xa99e84, n = 9, h = 0.32;
    const w = (i) => 3.3 - 0.225 * i;
    m.piece(0.14, () => m.bx(3.8, 3.8, 0.14, 0x8ea268));
    for (let i = 0; i < n; i++) m.piece(h, () => {
        m.tb(w(i), w(i), w(i) - 0.1, w(i) - 0.1, h, st, 0, 0.3, dk);
        for (let k = 0; k < 4; k++) m.at(0, 0, 0, k * PI / 2, 1, 1, () => {
            const out = w(i) / 2, next = w(i + 1) / 2;
            for (let j = 0; j < 4; j++) { const a = out + 0.11 - (out - next) * j / 4; m.at(0, j * h / 4, a / 2 + 0.2, () => m.bx(0.62, a - 0.4, h / 4, j % 2 === 0 ? 0xd8cfb8 : dk)); }
            for (const s of [-1, 1]) m.beam(s * 0.36, 0.03, out + 0.1, s * 0.36, h + 0.03, next + 0.1, 0.045, st);
        });
    });
    m.piece(0.5, () => { m.bx(0.95, 0.95, 0.5, st); for (let k = 0; k < 4; k++) m.at(0, 0, 0, k * PI / 2, 1, 1, () => m.at(0, 0, 0.475, () => m.bx(0.26, 0.02, 0.36, 0x3f3626))); });
    m.piece(0.2, () => { m.bx(1.05, 1.05, 0.08, dk); m.at(0, 0.08, 0, () => m.bx(0.95, 0.95, 0.12, st)); });
}

const BUILDERS = {
    halifax,
    edmonton_pyramids: pyramids,
    quebec,
    ottawa: peace,
    calgary_tower: calgaryTower,
    toronto_needle: needle,
    newyork: empire,
    newyork_chrysler: chrysler,
    newyork_onewtc: oneWtc,
    seattle: spaceNeedle,
    chicago: willis,
    sanfrancisco: transamerica,
    paris: (m) => lattice(m, false),
    london: elizabeth,
    pisa,
    agra: taj,
    tokyo: (m) => lattice(m, true),
    taipei,
    dubai: burj,
    giza,
    chichenitza: castillo,
};

const cache = new Map();

export function getLandmarkModel(index) {
    if (cache.has(index)) return cache.get(index);
    const id = LANDMARKS[index].id;
    const m = new MB();
    const fn = BUILDERS[id];
    if (fn) fn(m);
    else m.piece(0.5, () => m.bx(2, 2, 0.5, 0x888888));
    const built = m.build();
    cache.set(index, built);
    return built;
}
