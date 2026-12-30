// GLSL ES 3.00 shaders for WebGL 2.0 — direct port of Strata's AAA Android shaders.

const NOISE = `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot * p * 2.02 + vec2(13.7, 7.1);
        a *= 0.5;
    }
    return v;
}
`;

const ACES = `
vec3 aces(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}
`;

export const Shaders = {
    QUAD_VS: `#version 300 es
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
}`,

    SKY_FS: `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 frag;
uniform vec3 top_col;
uniform vec3 bottom_col;
uniform float stars;
uniform float aurora;
uniform float clouds;
uniform float earth;
uniform float caustics;
uniform float climb;
uniform float aspect;
uniform float TIME;
${NOISE}
void main() {
    vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
    float grad = pow(clamp(uv.y, 0.0, 1.0), 0.92);
    vec3 col = mix(top_col, bottom_col, grad);

    float horizon = exp(-pow((uv.y - 0.88) * 3.8, 2.0));
    col += bottom_col * horizon * 0.16 * (1.0 - earth * 0.7);

    float dayVis = clamp(1.0 - stars * 0.85 - caustics * 0.5, 0.0, 1.0);
    vec2 sunPos = vec2(0.76, 0.24);
    vec2 sd = (uv - sunPos) * vec2(aspect, 1.0);
    float sdist = length(sd);
    float sunHalo = exp(-sdist * 3.2) * 0.28 + exp(-sdist * 11.0) * 0.35;
    vec3 sunTint = mix(vec3(1.0, 0.95, 0.86), vec3(1.0, 0.72, 0.48), clamp(1.0 - clouds, 0.0, 1.0) * 0.45);
    col += sunTint * sunHalo * dayVis;

    if (stars > 0.005) {
        vec2 sp = (uv + vec2(0.0, -climb * 0.004)) * vec2(72.0 * aspect * 1.5, 112.0);
        float h = hash(floor(sp));
        vec2 f = fract(sp) - 0.5;
        float star = step(0.980, h) * smoothstep(0.24, 0.0, length(f));
        star *= 0.55 + 0.45 * sin(TIME * (1.2 + h * 3.2) + h * 60.0);
        vec3 starCol = mix(vec3(0.82, 0.9, 1.0), vec3(1.0, 0.92, 0.78), fract(h * 17.3));
        col += starCol * star * stars * 1.15;

        vec2 sp2 = (uv + vec2(0.17, -climb * 0.002)) * vec2(140.0 * aspect * 1.5, 210.0);
        float h2 = hash(floor(sp2));
        float s2 = step(0.990, h2) * smoothstep(0.28, 0.0, length(fract(sp2) - 0.5));
        col += vec3(0.85, 0.92, 1.0) * s2 * stars * 0.45;
    }

    if (aurora > 0.005) {
        float a = 0.0;
        for (int k = 0; k < 3; k++) {
            float fk = float(k);
            float wave = 0.055 * sin(uv.x * 4.8 + TIME * 0.24 + fk * 2.1) + 0.02 * cos(uv.x * 11.0 - TIME * 0.18 + fk);
            float y = 0.17 + fk * 0.085 + wave;
            float band = smoothstep(0.10, 0.0, abs(uv.y - y)) * smoothstep(0.0, 0.04, uv.y - y + 0.10);
            float rays = 0.45 + 0.55 * noise(vec2(uv.x * 14.0 + TIME * 0.32, fk * 7.0 + uv.y * 2.0));
            a += band * rays;
        }
        vec3 aurCol = mix(vec3(0.12, 1.0, 0.58), vec3(0.68, 0.28, 1.0), smoothstep(0.15, 0.85, uv.x));
        col += aurora * a * aurCol * 0.58;
    }

    if (clouds > 0.005) {
        vec2 cp = vec2(uv.x * 2.6 + TIME * 0.014, uv.y * 4.6 - climb * 0.009);
        float c1 = fbm(cp);
        float c2 = fbm(cp * 1.9 - vec2(TIME * 0.02, 0.0));
        float cloudMask = smoothstep(0.38, 0.72, c1 * 0.65 + c2 * 0.35);
        float litEdge = smoothstep(0.35, 0.68, fbm(cp + vec2(0.06, -0.05)));
        vec3 cloudCol = mix(mix(bottom_col, vec3(0.85, 0.92, 0.98), 0.7), vec3(1.0, 0.98, 0.95), litEdge);
        float vertFade = smoothstep(0.02, 0.22, uv.y) * smoothstep(0.98, 0.65, uv.y);
        col = mix(col, cloudCol, clouds * cloudMask * vertFade * 0.62);
    }

    if (caustics > 0.005) {
        float cs = noise(vec2(uv.x * 13.0 + TIME * 0.38, uv.y * 9.5 - TIME * 0.28));
        float cs2 = noise(vec2(uv.x * 19.0 - TIME * 0.25, uv.y * 13.0 + TIME * 0.2));
        float rib = pow(abs(sin((cs + cs2 * 0.5) * 7.5)), 22.0);
        col += caustics * rib * 0.045 * vec3(0.45, 0.92, 1.0) * (1.0 - uv.y * 0.45);
    }

    if (earth > 0.005) {
        vec2 e = vec2((uv.x - 0.5) * aspect, uv.y - 1.85);
        float d = length(e);
        float body = smoothstep(1.2, 1.19, d);
        float atmo = smoothstep(1.28, 1.195, d) * (1.0 - body);
        float cloudSwirl = fbm(e * 4.5 + vec2(TIME * 0.01, 0.0));
        vec3 ocean = mix(vec3(0.08, 0.36, 0.74), vec3(0.02, 0.07, 0.20), smoothstep(1.0, 1.19, 1.19 - (1.19 - d) * 4.0));
        vec3 planet = mix(ocean, vec3(0.85, 0.93, 1.0), smoothstep(0.52, 0.76, cloudSwirl) * 0.45);
        col = mix(col, planet, body * earth);
        col += atmo * earth * vec3(0.32, 0.66, 1.0) * 0.95;
    }

    float dither = (hash(gl_FragCoord.xy + fract(TIME)) - 0.5) / 255.0;
    frag = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}`,

    FOG_FS: `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 frag;
uniform float amount;
uniform float climb;
uniform float TIME;
${NOISE}
void main() {
    vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
    float n = fbm(vec2(uv.x * 2.4 + TIME * 0.055, uv.y * 3.8 + climb * 0.028));
    float band = smoothstep(0.14, 0.40, uv.y) * smoothstep(0.86, 0.54, uv.y);
    float alpha = smoothstep(0.40, 0.76, n) * band * amount * 0.85;
    frag = vec4(vec3(0.97, 0.99, 1.0), alpha);
}`,

    BOX_VS: `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
uniform mat4 uVP;
uniform mat4 uModel;
out vec3 vLocal;
out vec3 vNormal;
void main() {
    vLocal = aPos;
    vNormal = normalize(mat3(uModel) * aNormal);
    gl_Position = uVP * (uModel * vec4(aPos, 1.0));
}`,

    BOX_FS: `#version 300 es
precision highp float;
in vec3 vLocal;
in vec3 vNormal;
out vec4 frag;
uniform vec3 uSize;
uniform vec3 uColor;
uniform float uGlow;
uniform float uAlpha;
uniform float uUnlit;
uniform float uGlass;
uniform vec3 uL;
uniform vec3 uV;
uniform vec3 uSunCol;
uniform vec3 uAmbCol;
uniform vec3 uSkyTop;
uniform vec3 uSkyBot;
${ACES}
void main() {
    vec3 base = uColor;
    if (uUnlit > 0.5) {
        frag = vec4(min(base * 1.25, vec3(1.0)), uAlpha);
        return;
    }
    vec3 N = normalize(vNormal);
    vec3 V = normalize(uV);
    float ndl = max(dot(N, uL), 0.0);
    float fill = max(dot(N, normalize(vec3(-uL.x, 0.35, -uL.z))), 0.0);
    float hemi = N.y * 0.5 + 0.5;
    vec3 skyBounce = mix(uAmbCol * 0.72, mix(uAmbCol, uSkyBot, 0.25) * 1.15, hemi);
    vec3 col = base * (skyBounce + uSunCol * (ndl * 1.05 + fill * 0.22));

    vec3 e = (0.5 - abs(vLocal)) * uSize;
    float mn = min(e.x, min(e.y, e.z));
    float mx = max(e.x, max(e.y, e.z));
    float edge = e.x + e.y + e.z - mn - mx;
    float aa = max(fwidth(edge), 0.008);
    float rim = (1.0 - smoothstep(0.025, 0.075 + aa, edge)) * uGlass;
    col *= 1.0 - smoothstep(0.0, 0.75, edge) * 0.14 * uGlass;

    float topFace = smoothstep(0.7, 0.98, N.y) * uGlass;
    col += mix(base, vec3(1.0), 0.6) * topFace * 0.06;

    vec3 R = reflect(-V, N);
    vec3 envCol = mix(uSkyBot, uSkyTop, clamp(R.y * 0.5 + 0.5, 0.0, 1.0));
    vec3 H = normalize(uL + V);
    float ndh = max(dot(N, H), 0.0);
    float specSharp = pow(ndh, 110.0) * uGlass;
    float specBroad = pow(ndh, 24.0) * uGlass;
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.8) * uGlass;

    col += base * uGlow * 0.85;
    col += uSunCol * (specSharp * 0.85 + specBroad * 0.14);
    col += mix(envCol, vec3(1.0), 0.35) * fres * 0.36;
    col += mix(base, vec3(1.0), 0.58) * rim * 0.48;

    col = aces(col * 1.08);
    frag = vec4(col, uAlpha);
}`,

    MESH_VS: `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aCol;
layout(location = 3) in vec3 aAux;
uniform mat4 uVP;
uniform mat4 uModel;
out vec3 vLocal;
out vec3 vNormal;
out vec3 vCol;
out vec3 vAux;
out vec3 vWorld;
void main() {
    vLocal = aPos;
    vNormal = normalize(mat3(uModel) * aNormal);
    vCol = aCol;
    vAux = aAux;
    vec4 w = uModel * vec4(aPos, 1.0);
    vWorld = w.xyz;
    gl_Position = uVP * w;
}`,

    MESH_FS: `#version 300 es
precision highp float;
in vec3 vLocal;
in vec3 vNormal;
in vec3 vCol;
in vec3 vAux;
in vec3 vWorld;
out vec4 frag;
uniform vec4 uClip;
uniform vec3 uL;
uniform vec3 uV;
uniform vec3 uSunCol;
uniform vec3 uAmbCol;
uniform vec3 uSkyTop;
uniform vec3 uSkyBot;
uniform float uNight;
uniform float uAlpha;
uniform float uGhost;
uniform vec3 uGhostCol;
uniform float uGlowPass;
uniform float uGlow;
uniform float uTime;

float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x),
               mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float aaRect(vec2 f, vec2 fw, float x0, float x1, float y0, float y1) {
    float wx = smoothstep(x0 - fw.x, x0 + fw.x, f.x) * (1.0 - smoothstep(x1 - fw.x, x1 + fw.x, f.x));
    float wy = smoothstep(y0 - fw.y, y0 + fw.y, f.y) * (1.0 - smoothstep(y1 - fw.y, y1 + fw.y, f.y));
    return wx * wy;
}
${ACES}
void main() {
    if (vLocal.x < uClip.x || vLocal.x > uClip.y || vLocal.z < uClip.z || vLocal.z > uClip.w) discard;

    vec3 N = normalize(vNormal);
    vec3 V = normalize(uV);

    if (uGhost > 0.5) {
        float fres = pow(1.0 - abs(dot(N, V)), 1.85);
        float scan = 0.85 + 0.15 * sin(vWorld.y * 28.0 - uTime * 3.5);
        vec3 gcol = mix(uGhostCol * 0.85, vec3(1.0), fres * 0.55);
        frag = vec4(gcol, uAlpha * (0.36 + 0.64 * fres) * scan);
        return;
    }

    vec3 base = vCol;
    float mode = floor(vAux.z + 0.5);
    vec2 f = fract(vAux.xy);
    vec2 cell = floor(vAux.xy);
    vec2 fw = clamp(fwidth(vAux.xy) * 0.75, vec2(0.008), vec2(0.18));

    if (mode == 6.0) {
        float pulse = 0.94 + 0.06 * sin(uTime * 2.5 + vWorld.y * 2.0);
        vec3 emit = base * (uGlowPass > 0.5 ? 1.15 : 1.35) * pulse;
        frag = vec4(aces(emit), 1.0);
        return;
    }

    float win = 0.0;
    float sill = 0.0;
    bool curtain = false;

    if (mode == 1.0) {
        win = aaRect(f, fw, 0.25, 0.75, 0.18, 0.80);
        float frame = aaRect(f, fw, 0.20, 0.80, 0.12, 0.85);
        sill = clamp(frame - win, 0.0, 1.0) * smoothstep(0.24, 0.14, f.y);
        float mull = 1.0 - smoothstep(0.025, 0.045 + fw.x, abs(f.x - 0.5));
        win *= 1.0 - mull * 0.28;
    } else if (mode == 2.0) {
        vec2 q = f - vec2(0.5, 0.55);
        float rectPart = smoothstep(0.19 + fw.x, 0.19 - fw.x, abs(q.x)) * smoothstep(0.14 - fw.y, 0.14 + fw.y, f.y);
        float archDist = length(q * vec2(1.0, 1.25));
        float archPart = smoothstep(0.19 + max(fw.x, fw.y), 0.19 - max(fw.x, fw.y), archDist);
        win = f.y < 0.55 ? rectPart : archPart;
        float sillBand = aaRect(f, fw, 0.26, 0.74, 0.08, 0.15);
        sill = sillBand * (1.0 - win);
    } else if (mode == 3.0 || mode == 5.0) {
        curtain = true;
        float t = mode == 3.0 ? 0.055 : 0.085;
        win = aaRect(f, fw, t, 1.0 - t, t, 1.0 - t);
    } else if (mode == 4.0) {
        win = aaRect(f, fw, 0.33, 0.67, 0.06, 0.96);
    } else if (mode == 7.0) {
        win = smoothstep(0.38 - fw.y, 0.38 + fw.y, f.y) * (1.0 - smoothstep(0.85 - fw.y, 0.85 + fw.y, f.y));
        sill = smoothstep(0.30 - fw.y, 0.30 + fw.y, f.y) * (1.0 - smoothstep(0.38 - fw.y, 0.38 + fw.y, f.y));
    } else if (mode == 8.0) {
        curtain = true;
        float g = fract(vAux.x + vAux.y);
        float k = fract(vAux.x - vAux.y);
        float dfw = clamp(length(fw) * 1.1, 0.01, 0.18);
        float m1 = smoothstep(0.065 - dfw, 0.065 + dfw, g) * (1.0 - smoothstep(0.935 - dfw, 0.935 + dfw, g));
        float m2 = smoothstep(0.065 - dfw, 0.065 + dfw, k) * (1.0 - smoothstep(0.935 - dfw, 0.935 + dfw, k));
        win = m1 * m2;
    }

    float cellSeed = h21(cell + floor(vWorld.xz * 2.3 + vec2(0.13, 0.37)));
    float cellSeed2 = h21(cell * 1.73 + vec2(19.1, 7.3));

    float dusk = clamp(uNight + 0.18, 0.0, 1.0);
    float litChance = mix(0.14, 0.68, dusk);
    float litMask = step(1.0 - litChance, cellSeed) * win;
    float roomGrad = 0.72 + 0.38 * smoothstep(0.15, 0.85, f.y);
    vec3 warmTone = mix(vec3(1.0, 0.76, 0.42), vec3(1.0, 0.92, 0.74), cellSeed2);
    float lit = litMask * mix(0.28, 1.0, uNight) * roomGrad;

    if (uGlowPass > 0.5) {
        vec3 bloomOut = base * uGlow * 0.85 + warmTone * lit * 0.62;
        frag = vec4(bloomOut, 1.0);
        return;
    }

    float maxC = max(base.r, max(base.g, base.b));
    float minC = min(base.r, min(base.g, base.b));
    float sat = (maxC - minC) / max(maxC, 0.001);
    float isGold = smoothstep(0.35, 0.6, sat) * smoothstep(0.55, 0.78, base.r) * smoothstep(0.35, 0.6, base.g) * (1.0 - smoothstep(0.35, 0.55, base.b));
    float isMetal = clamp(isGold * 0.85 + (curtain ? (1.0 - win) * 0.65 : 0.0), 0.0, 1.0);

    float grain = (n2(vWorld.xz * 7.5 + vWorld.y * 5.5) - 0.5) * 0.075
                + (n2(vWorld.xy * 18.0 + vWorld.zy * 18.0) - 0.5) * 0.035;
    vec3 solidCol = base * (1.0 + grain * (1.0 - win));
    solidCol = mix(solidCol, min(solidCol * 1.18 + vec3(0.05), vec3(1.0)), sill * 0.75);

    vec3 R = reflect(-V, N);
    vec3 envSky = mix(uSkyBot, uSkyTop, clamp(R.y * 0.55 + 0.45, 0.0, 1.0));
    float paneVar = (cellSeed2 - 0.5) * 0.10;
    vec3 curtainPane = mix(base * (1.0 + paneVar), envSky, 0.32);
    vec3 mullionCol = mix(base, vec3(0.90, 0.93, 0.96), 0.52);
    vec3 recessedGlass = mix(vec3(0.08, 0.13, 0.20), envSky * 0.65, 0.38 + 0.15 * f.y);
    vec3 surf = curtain ? mix(mullionCol, curtainPane, win) : mix(solidCol, recessedGlass, win * 0.90);

    float seamAO = mix(0.80, 1.0, smoothstep(0.0, 0.09, vLocal.y));
    float topBoost = smoothstep(0.65, 0.98, N.y) * 0.08;

    vec3 amb = max(uAmbCol, vec3(0.40));
    vec3 sun = max(uSunCol, vec3(0.55));
    float hemi = N.y * 0.5 + 0.5;
    vec3 hemiLight = mix(amb * 0.76, mix(amb, uSkyTop * 0.5 + vec3(0.5), 0.22) * 1.12, hemi);

    float ndl = max(dot(N, uL), 0.0);
    float wrapNdl = clamp((dot(N, uL) + 0.25) / 1.25, 0.0, 1.0);
    float fill = max(dot(N, normalize(vec3(-uL.x, 0.32, -uL.z))), 0.0);
    vec3 fillCol = mix(uSkyBot, vec3(0.75, 0.85, 1.0), 0.45) * 0.32;

    vec3 col = surf * (hemiLight + sun * (ndl * 0.85 + wrapNdl * 0.22) + fillCol * fill) * seamAO;
    col += surf * topBoost;

    vec3 H = normalize(uL + V);
    float ndh = max(dot(N, H), 0.0);
    float glassy = curtain ? win : win * 0.85;
    float specPower = mix(42.0, 96.0, clamp(glassy + isMetal, 0.0, 1.0));
    float specAmt = 0.08 + 0.65 * glassy + 0.45 * isMetal;
    vec3 specCol = mix(uSunCol, mix(uSunCol, base, 0.55), isMetal);
    col += specCol * pow(ndh, specPower) * specAmt;

    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    col += envSky * fres * (0.06 + 0.34 * glassy + 0.22 * isMetal);

    float rimLight = pow(1.0 - max(dot(N, V), 0.0), 3.5) * smoothstep(-0.2, 0.8, N.y + 0.3);
    col += mix(uSkyBot, vec3(0.85, 0.92, 1.0), 0.4) * rimLight * (0.10 + 0.16 * uNight);

    col += base * uGlow * 0.38;
    col = mix(col, warmTone * 1.15, lit * 0.88);
    if (!gl_FrontFacing) col = base * 0.22;

    col = aces(col * 1.06);
    frag = vec4(col, uAlpha);
}`,

    GLOW_FS: `#version 300 es
precision mediump float;
in vec3 vLocal;
in vec3 vNormal;
out vec4 frag;
uniform vec3 uColor;
uniform float uGlow;
void main() {
    frag = vec4(uColor * uGlow, 1.0);
}`,

    POINT_VS: `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec4 aCol;
layout(location = 2) in float aSize;
uniform mat4 uVP;
uniform float uPx;
out vec4 vCol;
void main() {
    gl_Position = uVP * vec4(aPos, 1.0);
    gl_PointSize = max(1.5, aSize * uPx);
    vCol = aCol;
}`,

    POINT_FS: `#version 300 es
precision mediump float;
in vec4 vCol;
out vec4 frag;
void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.05, d);
    float hot = smoothstep(0.22, 0.0, d) * 0.45;
    float a = core * vCol.a;
    frag = vec4((vCol.rgb + vec3(hot)) * a, 1.0);
}`,

    RING_VS: `#version 300 es
layout(location = 0) in vec2 aPos;
uniform mat4 uVP;
uniform mat4 uModel;
out vec2 vUv;
void main() {
    vUv = aPos;
    gl_Position = uVP * (uModel * vec4(aPos.x, 0.0, aPos.y, 1.0));
}`,

    RING_FS: `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 frag;
uniform vec3 uColor;
uniform float uProgress;
uniform float uAlpha;
void main() {
    vec2 q = abs(vUv);
    float boxD = max(q.x, q.y) * 0.72 + length(q) * 0.28;
    float radius = mix(0.46, 0.98, uProgress);
    float thickness = mix(0.085, 0.025, uProgress);
    float ring = smoothstep(thickness, 0.0, abs(boxD - radius));
    float innerGlow = smoothstep(radius, radius - 0.16, boxD) * smoothstep(radius - 0.22, radius, boxD) * 0.35;
    float a = (ring + innerGlow) * uAlpha;
    if (a < 0.004) discard;
    frag = vec4(uColor * a * 1.35, a);
}`,

    BLUR_FS: `#version 300 es
precision mediump float;
in vec2 vUv;
out vec4 frag;
uniform sampler2D uTex;
uniform vec2 uDir;
void main() {
    vec3 c = texture(uTex, vUv).rgb * 0.2270270270;
    c += texture(uTex, vUv + uDir * 1.3846153846).rgb * 0.3162162162;
    c += texture(uTex, vUv - uDir * 1.3846153846).rgb * 0.3162162162;
    c += texture(uTex, vUv + uDir * 3.2307692308).rgb * 0.0702702703;
    c += texture(uTex, vUv - uDir * 3.2307692308).rgb * 0.0702702703;
    frag = vec4(c, 1.0);
}`,

    COMPOSITE_FS: `#version 300 es
precision mediump float;
in vec2 vUv;
out vec4 frag;
uniform sampler2D uTex;
uniform float uStrength;
void main() {
    frag = vec4(texture(uTex, vUv).rgb * uStrength, 1.0);
}`,
};
