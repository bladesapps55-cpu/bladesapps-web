// WebGL 2.0 Renderer for Strata Web — bloom, AAA architectural facades, glass slabs, shockwave rings, and atmospheric sky.

import { Shaders } from './shaders.js';
import { BLOCK_H, START_SIZE, MAX_SPARKS, GOLD, rgb } from './game.js';
import { getLandmarkModel } from './models.js';

// Minimal 4x4 column-major matrix helpers
function mat4Identity(m) { m.fill(0); m[0] = m[5] = m[10] = m[15] = 1; return m; }
function mat4Mul(out, a, b) {
    for (let c = 0; c < 4; c++) {
        const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
        out[c * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
        out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
        out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
        out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
}
function mat4Ortho(out, l, r, b, t, n, f) {
    out.fill(0);
    out[0] = 2 / (r - l); out[5] = 2 / (t - b); out[10] = -2 / (f - n);
    out[12] = -(r + l) / (r - l); out[13] = -(t + b) / (t - b); out[14] = -(f + n) / (f - n); out[15] = 1;
}
function mat4LookAt(out, ex, ey, ez, cx, cy, cz) {
    let zx = ex - cx, zy = ey - cy, zz = ez - cz;
    const zl = Math.hypot(zx, zy, zz) || 1; zx /= zl; zy /= zl; zz /= zl;
    let xx = zz, xy = 0, xz = -zx;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * ex + xy * ey + xz * ez);
    out[13] = -(yx * ex + yy * ey + yz * ez);
    out[14] = -(zx * ex + zy * ey + zz * ez);
    out[15] = 1;
}
function mat4TranslateScale(out, x, y, z, sx, sy, sz) {
    out.fill(0);
    out[0] = sx; out[5] = sy; out[10] = sz; out[15] = 1;
    out[12] = x; out[13] = y; out[14] = z;
}
function mat4RotX(out, rad) {
    mat4Identity(out);
    const c = Math.cos(rad), s = Math.sin(rad);
    out[5] = c; out[6] = s; out[9] = -s; out[10] = c;
}
function mat4RotZ(out, rad) {
    mat4Identity(out);
    const c = Math.cos(rad), s = Math.sin(rad);
    out[0] = c; out[1] = s; out[4] = -s; out[5] = c;
}

export class GameRenderer {
    constructor(canvas, game) {
        this.canvas = canvas;
        this.game = game;
        const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: false });
        if (!gl) throw new Error('WebGL 2 is required to play Strata.');
        this.gl = gl;

        this.sky = this._prog(Shaders.QUAD_VS, Shaders.SKY_FS);
        this.fog = this._prog(Shaders.QUAD_VS, Shaders.FOG_FS);
        this.box = this._prog(Shaders.BOX_VS, Shaders.BOX_FS);
        this.glow = this._prog(Shaders.BOX_VS, Shaders.GLOW_FS);
        this.point = this._prog(Shaders.POINT_VS, Shaders.POINT_FS);
        this.ring = this._prog(Shaders.RING_VS, Shaders.RING_FS);
        this.blur = this._prog(Shaders.QUAD_VS, Shaders.BLUR_FS);
        this.composite = this._prog(Shaders.QUAD_VS, Shaders.COMPOSITE_FS);
        this.mesh = this._prog(Shaders.MESH_VS, Shaders.MESH_FS);

        this.meshVbos = new Map();
        this._buildBaseMeshes();

        this.width = 1; this.height = 1; this.aspect = 16 / 9;
        this.glowA = null; this.glowB = null;
        this.clock = 0;

        this.view = new Float32Array(16);
        this.proj = new Float32Array(16);
        this.vp = new Float32Array(16);
        this.towerM = new Float32Array(16);
        this.model = new Float32Array(16);
        this.tmpM = new Float32Array(16);
        this.rxM = new Float32Array(16);
        this.rzM = new Float32Array(16);
        this.sq = [1, 1, 1];
        this.light = [0.329, 0.819, 0.470];
        this.viewDir = [0, 0, 1];
        this.ambC = [0.5, 0.5, 0.5];
        this.sunC = [0.8, 0.8, 0.8];
        this.pedestalColor = [0, 0, 0]; rgb(0x123247, this.pedestalColor);
        this.goldColor = [0, 0, 0]; rgb(GOLD, this.goldColor);
        this.pieceGhost = [0.85, 0.93, 1.0];
        this.noClip = [-1e3, 1e3, -1e3, 1e3];
        this.pointData = new Float32Array(MAX_SPARKS * 8);
    }

    _prog(vsSrc, fsSrc) {
        const gl = this.gl;
        const compile = (type, src) => {
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
                throw new Error('Shader compile failed: ' + gl.getShaderInfoLog(s));
            }
            return s;
        };
        const id = gl.createProgram();
        gl.attachShader(id, compile(gl.VERTEX_SHADER, vsSrc));
        gl.attachShader(id, compile(gl.FRAGMENT_SHADER, fsSrc));
        gl.linkProgram(id);
        if (!gl.getProgramParameter(id, gl.LINK_STATUS)) {
            throw new Error('Program link failed: ' + gl.getProgramInfoLog(id));
        }
        const cache = new Map();
        return {
            id,
            u(name) {
                if (!cache.has(name)) cache.set(name, gl.getUniformLocation(id, name));
                return cache.get(name);
            },
        };
    }

    _makeTarget(w, h, withDepth) {
        const gl = this.gl;
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        let depth = null;
        if (withDepth) {
            depth = gl.createRenderbuffer();
            gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
            gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
            gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return { w, h, fbo, tex, depth };
    }

    _freeTarget(t) {
        if (!t) return;
        const gl = this.gl;
        gl.deleteFramebuffer(t.fbo);
        gl.deleteTexture(t.tex);
        if (t.depth) gl.deleteRenderbuffer(t.depth);
    }

    resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.floor(this.canvas.clientWidth * dpr));
        const h = Math.max(1, Math.floor(this.canvas.clientHeight * dpr));
        if (w === this.width && h === this.height && this.glowA) return;
        this.canvas.width = w;
        this.canvas.height = h;
        this.width = w; this.height = h;
        this.aspect = h / w;
        this._freeTarget(this.glowA);
        this._freeTarget(this.glowB);
        const gw = Math.max(1, Math.floor(w / 4)), gh = Math.max(1, Math.floor(h / 4));
        this.glowA = this._makeTarget(gw, gh, true);
        this.glowB = this._makeTarget(gw, gh, false);
    }

    _buildBaseMeshes() {
        const gl = this.gl;
        const faces = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
        const v = [], idx = [];
        faces.forEach((n, fi) => {
            const u = n[1] !== 0 ? [1, 0, 0] : [0, 1, 0];
            const w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
            for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
                for (let k = 0; k < 3; k++) v.push(0.5 * (n[k] + a * u[k] + b * w[k]));
                for (let k = 0; k < 3; k++) v.push(n[k]);
            }
            const base = fi * 4;
            idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
        });
        this.cubeVbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.cubeVbo);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);

        this.cubeIbo = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.cubeIbo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);

        this.quadVbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

        this.pointVbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.pointVbo);
        gl.bufferData(gl.ARRAY_BUFFER, MAX_SPARKS * 8 * 4, gl.DYNAMIC_DRAW);
    }

    _bindCube() {
        const gl = this.gl;
        gl.bindBuffer(gl.ARRAY_BUFFER, this.cubeVbo);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.cubeIbo);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
        gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3);
    }

    _bindQuad() {
        const gl = this.gl;
        gl.bindBuffer(gl.ARRAY_BUFFER, this.quadVbo);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
        gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3);
    }

    _meshVbo(i) {
        if (this.meshVbos.has(i)) return this.meshVbos.get(i);
        const gl = this.gl;
        const d = getLandmarkModel(i).data;
        const vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
        this.meshVbos.set(i, vbo);
        return vbo;
    }

    _bindMesh(i) {
        const gl = this.gl;
        gl.bindBuffer(gl.ARRAY_BUFFER, this._meshVbo(i));
        for (let loc = 0; loc < 4; loc++) {
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 48, loc * 12);
        }
    }

    _boxModel(parent, x, y, z, sx, sy, sz) {
        mat4TranslateScale(this.tmpM, x, y, z, sx, sy, sz);
        if (parent) mat4Mul(this.model, parent, this.tmpM);
        else this.model.set(this.tmpM);
    }

    _debrisModel(d) {
        const r = d.rot, s = [d.hx * 2, d.hy * 2, d.hz * 2];
        for (let j = 0; j < 3; j++) {
            for (let i = 0; i < 3; i++) this.model[j * 4 + i] = r[i * 3 + j] * s[j];
            this.model[j * 4 + 3] = 0;
        }
        this.model[12] = d.px; this.model[13] = d.py; this.model[14] = d.pz; this.model[15] = 1;
    }

    render(dt) {
        this.resize();
        this.clock += dt;
        this.game.update(dt, this.aspect);
        this._setupCamera();
        this._renderGlow();
        this._renderScene();
    }

    _setupCamera() {
        const g = this.game;
        const ang = g.camAngle, d = g.camDist;
        const ox = (9 * Math.cos(ang) + 9 * Math.sin(ang)) * d;
        const oz = (-9 * Math.sin(ang) + 9 * Math.cos(ang)) * d;
        const oy = 8 * d;
        const fy = g.camFocusY;
        mat4LookAt(this.view, ox, fy + oy, oz, 0, fy, 0);
        const len = Math.hypot(ox, oy, oz) || 1;
        this.viewDir[0] = ox / len; this.viewDir[1] = oy / len; this.viewDir[2] = oz / len;

        // Keep framing comfortable on both wide desktop and tall mobile screens.
        const effAspect = Math.min(2.1, Math.max(0.75, this.aspect));
        const halfH = g.camSize * 0.5 * effAspect;
        const halfW = halfH / this.aspect;
        mat4Ortho(this.proj, -halfW + g.shakeX, halfW + g.shakeX, -halfH + g.shakeY, halfH + g.shakeY, 0.1, 200);
        mat4Mul(this.vp, this.proj, this.view);

        const s = g.sky;
        const amb = Math.max(s.amb, 0.4), sun = Math.max(s.sun, 0.45);
        for (let i = 0; i < 3; i++) {
            this.ambC[i] = (s.bot[i] + (1 - s.bot[i]) * 0.5) * amb * 0.9;
            this.sunC[i] = (s.bot[i] + (1 - s.bot[i]) * 0.7) * sun * 0.75;
        }
        mat4RotX(this.rxM, g.towerRotX);
        mat4RotZ(this.rzM, g.towerRotZ);
        mat4Mul(this.towerM, this.rxM, this.rzM);
    }

    _forEachBox(drawFn, includeGhost) {
        const g = this.game;
        this._boxModel(null, 0, -15, 0, START_SIZE + 0.4, 30, START_SIZE + 0.4);
        drawFn(START_SIZE + 0.4, 30, START_SIZE + 0.4, this.pedestalColor, 0, 1, false, false);

        for (let i = 0; i < g.stack.length; i++) {
            const b = g.stack[i];
            if (b.piece >= 0) continue;
            g.squashOf(b, this.sq);
            const sx = b.size[0] * this.sq[0], sy = b.h * this.sq[1], sz = b.size[1] * this.sq[2];
            this._boxModel(this.towerM, b.pos[0], b.y + b.h * 0.5, b.pos[1], sx, sy, sz);
            const glv = (i === g.stack.length - 1) ? Math.max(g.glowOf(b), 0.55) : g.glowOf(b);
            drawFn(sx, sy, sz, b.color, glv, 1, false, true);
        }
        for (const d of g.debris) {
            this._debrisModel(d);
            drawFn(d.hx * 2, d.hy * 2, d.hz * 2, d.color, 0.25, 1, false, true);
        }
        if (g.bestMarkerVisible) {
            const half = START_SIZE * 0.5 + 0.35, len = half * 2 + 0.06, y = g.bestMarkerY;
            for (const s of [-1, 1]) {
                this._boxModel(this.towerM, 0, y, s * half, len, 0.04, 0.06);
                drawFn(len, 0.04, 0.06, this.goldColor, 2, 1, true, false);
                this._boxModel(this.towerM, s * half, y, 0, 0.06, 0.04, len);
                drawFn(0.06, 0.04, len, this.goldColor, 2, 1, true, false);
            }
        }
        if (g.hasMover && !g.tourMode && (includeGhost || g.moverAlpha > 0.5)) {
            this._boxModel(this.towerM, g.moverPos[0], g.moverY(), g.moverPos[1], g.moverSize[0], BLOCK_H, g.moverSize[1]);
            drawFn(g.moverSize[0], BLOCK_H, g.moverSize[1], g.moverColor, 0.65, g.moverAlpha, false, true);
        }
    }

    _drawPiece(p, clip, glow, alpha, ghost, ghostCol = this.pieceGhost) {
        const gl = this.gl, m = this.mesh;
        gl.uniformMatrix4fv(m.u('uModel'), false, this.model);
        gl.uniform4f(m.u('uClip'), clip[0], clip[1], clip[2], clip[3]);
        gl.uniform1f(m.u('uGlow'), glow);
        gl.uniform1f(m.u('uAlpha'), alpha);
        gl.uniform1f(m.u('uGhost'), ghost ? 1 : 0);
        gl.uniform3fv(m.u('uGhostCol'), ghostCol);
        gl.drawArrays(gl.TRIANGLES, p.first, p.count);
    }

    _drawMeshes(glowPass) {
        const g = this.game;
        if (!g.tourMode) return;
        const gl = this.gl, m = this.mesh;
        gl.useProgram(m.id);
        gl.uniformMatrix4fv(m.u('uVP'), false, this.vp);
        gl.uniform3fv(m.u('uL'), this.light);
        gl.uniform3fv(m.u('uV'), this.viewDir);
        gl.uniform3fv(m.u('uAmbCol'), this.ambC);
        gl.uniform3fv(m.u('uSunCol'), this.sunC);
        gl.uniform3fv(m.u('uSkyTop'), g.sky.top);
        gl.uniform3fv(m.u('uSkyBot'), g.sky.bot);
        gl.uniform1f(m.u('uNight'), Math.max(0, Math.min(1, (0.5 - g.sky.amb) / 0.35)));
        gl.uniform1f(m.u('uGlowPass'), glowPass ? 1 : 0);
        gl.uniform1f(m.u('uTime'), this.clock % 3600);
        const gv = (v) => glowPass ? Math.max(0, v - 0.3) * 0.35 : Math.min(v, 0.9) * 0.6;

        const idx = g.tourIndex;
        const pieces = getLandmarkModel(idx).pieces;
        this._bindMesh(idx);

        if (g.showReplica) {
            for (let k = 0; k < pieces.length; k++) {
                this._boxModel(this.towerM, 0, g.pieceBaseY(k), 0, 1, 1, 1);
                this._drawPiece(pieces[k], this.noClip, gv(0.1), 1, false);
            }
        } else {
            for (const b of g.stack) {
                if (b.piece < 0) continue;
                g.squashOf(b, this.sq);
                this._boxModel(this.towerM, b.off[0], b.y, b.off[1], this.sq[0], this.sq[1], this.sq[2]);
                this._drawPiece(pieces[b.piece], b.clip, gv(g.glowOf(b)), 1, false);
            }
        }
        const next = g.stack.length - 1;
        if (g.hasMover && next >= 0 && next < pieces.length) {
            const p = pieces[next];
            this._boxModel(this.towerM, g.moverPos[0] - p.cx, g.topY(), g.moverPos[1] - p.cz, 1, 1, 1);
            this._drawPiece(p, this.noClip, gv(0.35), 1, false);
        }
        if (!glowPass && g.showTargets()) {
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            gl.depthMask(false);
            for (let fi = next; fi < pieces.length; fi++) {
                this._boxModel(this.towerM, 0, g.pieceBaseY(fi), 0, 1, 1, 1);
                const cur = fi === next;
                this._drawPiece(pieces[fi], this.noClip, 0, cur ? 0.30 : 0.09, true, cur ? this.goldColor : this.pieceGhost);
            }
            gl.depthMask(true);
            gl.disable(gl.BLEND);
        }
        this._bindCube();
    }

    _drawRings(boost) {
        const rg = this.game.rings;
        if (rg.alive === 0) return;
        const gl = this.gl, r = this.ring;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.depthMask(false);
        gl.useProgram(r.id);
        this._bindQuad();
        gl.uniformMatrix4fv(r.u('uVP'), false, this.vp);
        for (let i = 0; i < rg.max; i++) {
            const d = rg.dur[i];
            if (d <= 0) continue;
            const u = Math.max(0, Math.min(1, rg.age[i] / d));
            const ease = 1 - (1 - u) * (1 - u);
            const alpha = (1 - u) * (1 - u) * 0.85 * boost;
            const rx = rg.sx[i] * (0.95 + ease * 1.15);
            const rz = rg.sz[i] * (0.95 + ease * 1.15);
            this._boxModel(this.towerM, rg.x[i], rg.y[i], rg.z[i], rx, 1, rz);
            gl.uniformMatrix4fv(r.u('uModel'), false, this.model);
            gl.uniform3f(r.u('uColor'), rg.color[i * 3], rg.color[i * 3 + 1], rg.color[i * 3 + 2]);
            gl.uniform1f(r.u('uProgress'), ease);
            gl.uniform1f(r.u('uAlpha'), alpha);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        gl.depthMask(true);
        gl.disable(gl.BLEND);
    }

    _drawSparks(targetWidth, boost) {
        const sp = this.game.sparks;
        if (sp.alive === 0) return;
        const gl = this.gl, pt = this.point;
        let n = 0, o = 0;
        for (let i = 0; i < sp.max; i++) {
            const life = sp.life[i];
            if (life <= 0) continue;
            const u = 1 - life / 0.8;
            this.pointData[o++] = sp.pos[i * 3];
            this.pointData[o++] = sp.pos[i * 3 + 1];
            this.pointData[o++] = sp.pos[i * 3 + 2];
            this.pointData[o++] = 1;
            this.pointData[o++] = 1 - 0.2 * u;
            this.pointData[o++] = 1 - 0.6 * u;
            this.pointData[o++] = (1 - u) * boost;
            this.pointData[o++] = 0.11 * sp.scale[i];
            n++;
        }
        if (n === 0) return;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.depthMask(false);
        gl.useProgram(pt.id);
        gl.uniformMatrix4fv(pt.u('uVP'), false, this.vp);
        gl.uniform1f(pt.u('uPx'), targetWidth / this.game.camSize);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.pointVbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pointData.subarray(0, n * 8));
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 12);
        gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 32, 28);
        gl.disableVertexAttribArray(3);
        gl.drawArrays(gl.POINTS, 0, n);
        gl.disableVertexAttribArray(2);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
    }

    _renderGlow() {
        const gl = this.gl, a = this.glowA, b = this.glowB;
        if (!a || !b) return;
        gl.bindFramebuffer(gl.FRAMEBUFFER, a.fbo);
        gl.viewport(0, 0, a.w, a.h);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        gl.useProgram(this.glow.id);
        gl.uniformMatrix4fv(this.glow.u('uVP'), false, this.vp);
        this._bindCube();
        this._forEachBox((sx, sy, sz, c, glowVal, alpha, unlit) => {
            const gv = unlit ? 0.9 : Math.max(0, glowVal - 0.3) * 1.1 * alpha;
            gl.uniformMatrix4fv(this.glow.u('uModel'), false, this.model);
            gl.uniform3fv(this.glow.u('uColor'), c);
            gl.uniform1f(this.glow.u('uGlow'), gv);
            gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
        }, false);
        this._drawMeshes(true);
        this._drawRings(1.2);
        this._drawSparks(a.w, 1.8);

        gl.disable(gl.DEPTH_TEST);
        gl.useProgram(this.blur.id);
        this._bindQuad();
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(this.blur.u('uTex'), 0);
        for (let pass = 0; pass < 2; pass++) {
            const spread = 1 + pass;
            gl.bindFramebuffer(gl.FRAMEBUFFER, b.fbo);
            gl.bindTexture(gl.TEXTURE_2D, a.tex);
            gl.uniform2f(this.blur.u('uDir'), spread / a.w, 0);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            gl.bindFramebuffer(gl.FRAMEBUFFER, a.fbo);
            gl.bindTexture(gl.TEXTURE_2D, b.tex);
            gl.uniform2f(this.blur.u('uDir'), 0, spread / a.h);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    _renderScene() {
        const gl = this.gl, s = this.game.sky;
        gl.viewport(0, 0, this.width, this.height);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        gl.depthMask(true);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        // Sky
        gl.useProgram(this.sky.id);
        this._bindQuad();
        gl.uniform3fv(this.sky.u('top_col'), s.top);
        gl.uniform3fv(this.sky.u('bottom_col'), s.bot);
        gl.uniform1f(this.sky.u('stars'), s.stars);
        gl.uniform1f(this.sky.u('aurora'), s.aurora);
        gl.uniform1f(this.sky.u('clouds'), s.clouds);
        gl.uniform1f(this.sky.u('earth'), s.earth);
        gl.uniform1f(this.sky.u('caustics'), s.caustics);
        gl.uniform1f(this.sky.u('climb'), s.climb);
        gl.uniform1f(this.sky.u('aspect'), 1 / this.aspect);
        gl.uniform1f(this.sky.u('TIME'), this.clock % 3600);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        // Tower & Buildings
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.useProgram(this.box.id);
        gl.uniformMatrix4fv(this.box.u('uVP'), false, this.vp);
        gl.uniform3fv(this.box.u('uL'), this.light);
        gl.uniform3fv(this.box.u('uV'), this.viewDir);
        gl.uniform3fv(this.box.u('uAmbCol'), this.ambC);
        gl.uniform3fv(this.box.u('uSunCol'), this.sunC);
        gl.uniform3fv(this.box.u('uSkyTop'), s.top);
        gl.uniform3fv(this.box.u('uSkyBot'), s.bot);
        this._bindCube();
        this._forEachBox((sx, sy, sz, c, glowVal, alpha, unlit, glass) => {
            if (alpha < 0.999) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
            gl.uniformMatrix4fv(this.box.u('uModel'), false, this.model);
            gl.uniform3f(this.box.u('uSize'), sx, sy, sz);
            gl.uniform3fv(this.box.u('uColor'), c);
            gl.uniform1f(this.box.u('uGlow'), glowVal);
            gl.uniform1f(this.box.u('uAlpha'), alpha);
            gl.uniform1f(this.box.u('uUnlit'), unlit ? 1 : 0);
            gl.uniform1f(this.box.u('uGlass'), glass ? 1 : 0.25);
            gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
            if (alpha < 0.999) gl.disable(gl.BLEND);
        }, true);
        this._drawMeshes(false);

        // Shockwave rings & sparks
        this._drawRings(1.0);
        this._drawSparks(this.width, 1.0);

        // Bloom composite
        if (this.glowA) {
            gl.disable(gl.DEPTH_TEST);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
            gl.useProgram(this.composite.id);
            this._bindQuad();
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, this.glowA.tex);
            gl.uniform1i(this.composite.u('uTex'), 0);
            gl.uniform1f(this.composite.u('uStrength'), 1.25);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }

        // Cloudline fog
        if (s.fogShown > 0.005) {
            gl.disable(gl.DEPTH_TEST);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            gl.useProgram(this.fog.id);
            this._bindQuad();
            gl.uniform1f(this.fog.u('amount'), s.fogShown * 0.45);
            gl.uniform1f(this.fog.u('climb'), s.climb);
            gl.uniform1f(this.fog.u('TIME'), this.clock % 3600);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        gl.disable(gl.BLEND);
    }
}
