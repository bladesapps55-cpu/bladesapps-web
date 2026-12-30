// ============================================================================
// TIMBERLAND RUMBLE v7.0 — LEVEL 1-4: RAPIDS RUSH (BEAVER RIVER HABITAT!)
// Modeled on SNES Donkey Kong Country 1-4 (Coral Capers), rebuilt as Barnaby's
// natural Canadian river habitat:
//  • Full Underwater Beaver Swimming (Paddle-Tail Swim Stroke + Hydro Tail-Dash!)
//  • Sunken Cedar Beaver Dam Tunnels, Mossy River Arches & Bubble Currents
//  • Animated River Pike & Spiky Snapping River Turtles
//  • Exact 50/50 Maple Syrup Jugs (34 River + 8 Alcove #1 + 8 Alcove #2)
//  • Hidden Artifact: Cedar Canoe Paddle (inside Sunken Dam Alcove #2!)
// ============================================================================
(() => {
    function createTerrainSegments() {
        return [
            {
                points: [
                    { x: 0,    y: 620 },
                    { x: 900,  y: 635 },
                    { x: 1850, y: 605 },
                    { x: 2800, y: 640 },
                    { x: 3750, y: 610 },
                    { x: 4700, y: 630 },
                    { x: 5650, y: 605 },
                    { x: 6600, y: 640 },
                    { x: 7550, y: 615 },
                    { x: 8500, y: 635 },
                    { x: 9600, y: 615 }
                ]
            }
        ];
    }

    function sampleTerrain(segments, x) {
        for (const seg of segments) {
            const pts = seg.points;
            if (x < pts[0].x || x > pts[pts.length - 1].x) continue;
            for (let i = 0; i < pts.length - 1; i++) {
                const a = pts[i], b = pts[i + 1];
                if (x >= a.x && x <= b.x) {
                    const span = Math.max(1, b.x - a.x);
                    const t = (x - a.x) / span;
                    const mu = (1 - Math.cos(t * Math.PI)) * 0.5;
                    const y = a.y + (b.y - a.y) * mu;
                    const dyDx = ((b.y - a.y) * Math.PI * 0.5 * Math.sin(t * Math.PI)) / span;
                    return { y, slope: dyDx };
                }
            }
        }
        return null;
    }

    function syrupLine(list, startX, endX, startY, endY, count) {
        for (let i = 0; i < count; i++) {
            const t = count === 1 ? 0.5 : i / (count - 1);
            list.push({
                x: Math.round(startX + (endX - startX) * t),
                y: Math.round(startY + (endY - startY) * t),
                got: false
            });
        }
    }

    function createCaveRooms() {
        return {
            rapids_alcove1: {
                id: 'rapids_alcove1',
                title: 'SUNKEN DAM ALCOVE #1 — BUBBLE GROTTO',
                subtitle: 'Hidden below the Cedar Log Arch! Scoop up the sunken Maple Syrup!',
                width: 1220,
                floorY: 585,
                entryX: 165,
                exitX: 1110,
                returnX: 3340,
                returnY: 360,
                theme: 'emerald',
                isUnderwater: true,
                tires: [],
                cannons: [],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 4; i++) a.push({ x: 320 + i * 160, y: 245 + (i % 2) * 45, got: false });
                    for (let i = 0; i < 4; i++) a.push({ x: 360 + i * 155, y: 435 - (i % 2) * 35, got: false });
                    return a; // Exact 8 jugs!
                })(),
                letters: [],
                artifact: null,
                discovered: false
            },
            rapids_alcove2: {
                id: 'rapids_alcove2',
                title: 'SUNKEN DAM ALCOVE #2 — BEAVER CANOE CACHE',
                subtitle: 'Secret river lodge chamber — Cedar Canoe Paddle inside!',
                width: 1260,
                floorY: 585,
                entryX: 165,
                exitX: 1140,
                returnX: 7380,
                returnY: 350,
                theme: 'crystal',
                isUnderwater: true,
                tires: [],
                cannons: [],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 4; i++) a.push({ x: 300 + i * 165, y: 240, got: false });
                    for (let i = 0; i < 4; i++) a.push({ x: 340 + i * 165, y: 425, got: false });
                    return a; // Exact 8 jugs!
                })(),
                letters: [],
                artifact: { id: 'paddle', x: 640, y: 325, got: false },
                discovered: false
            }
        };
    }

    function buildLevel4() {
        const segments = createTerrainSegments();
        const gy = (x) => {
            const s = sampleTerrain(segments, x);
            return s ? Math.round(s.y) : 620;
        };

        // Sunken Woven Beaver Dam Logs & Mossy River Stone Columns (creates true 2D underwater maze routes!)
        const riverBlocks = [
            // Upper & lower log barriers framing Section 1
            { x: 960,  y: 70,  w: 220, h: 170, kind: 'dam_log' },
            { x: 1580, y: 390, w: 230, h: 240, kind: 'rock' },
            { x: 2240, y: 70,  w: 240, h: 205, kind: 'dam_log' },
            // Split River Fork #1 around x = 2950..3550 (top = 'O', bottom = Sunken Alcove #1!)
            { x: 2940, y: 295, w: 460, h: 95,  kind: 'dam_log' },
            // Rapids Narrows leading to Midpoint Star Checkpoint
            { x: 4060, y: 70,  w: 210, h: 190, kind: 'rock' },
            { x: 4480, y: 410, w: 220, h: 220, kind: 'dam_log' },
            // Deep Timber Dam Tunnel past Star Checkpoint (x = 5450..6250)
            { x: 5480, y: 70,  w: 360, h: 185, kind: 'dam_log' },
            { x: 5960, y: 415, w: 320, h: 210, kind: 'rock' },
            // Split River Fork #2 around x = 6950..7600 (top = 'L', hidden lower log = Alcove #2!)
            { x: 6960, y: 300, w: 470, h: 92,  kind: 'dam_log' },
            // Final Rapids Sprint Obstacles
            { x: 8160, y: 70,  w: 230, h: 195, kind: 'dam_log' },
            { x: 8620, y: 395, w: 210, h: 235, kind: 'rock' }
        ];

        // Rising Bubble Streams & Gentle River Currents!
        const currents = [
            { x: 760,  y: 260, w: 110, h: 360, vx: 0.45, vy: -0.35 },
            { x: 2020, y: 240, w: 120, h: 380, vx: 0.55, vy: -0.30 },
            { x: 4280, y: 260, w: 120, h: 360, vx: 0.50, vy: -0.35 },
            { x: 6520, y: 220, w: 130, h: 400, vx: 0.60, vy: -0.35 },
            { x: 8420, y: 240, w: 120, h: 380, vx: 0.65, vy: -0.35 }
        ];

        // 2 Hidden Sunken Beaver Dam Bonus Portals (glowing hollow log entrances!)
        const bonusPortals = [
            { x: 3170, y: 505, caveId: 'rapids_alcove1', label: 'ALCOVE' },
            { x: 7190, y: 515, caveId: 'rapids_alcove2', label: 'ALCOVE' }
        ];

        // Star Checkpoint & Paw TAG Barrels bobbing gently in the water
        const specialBarrels = [
            { kind: 'tag',  x: 2650, y: 315, used: false },
            { kind: 'star', x: 4960, y: 330, used: false },
            { kind: 'tag',  x: 7860, y: 320, used: false }
        ];

        // Animated Underwater Enemies: River Pike (fast darting swimmers) & Snapping River Turtles (armored patrol!)
        const enemies = [
            { kind: 'pike',   x: 1150, y: 360, baseY: 360, minX: 880,  maxX: 1460, vx: -2.2, ampY: 26, alive: true, animT: 0 },
            { kind: 'turtle', x: 1860, y: 255, baseY: 255, minX: 1580, maxX: 2140, vx: -1.35, ampY: 18, spiky: true, alive: true, animT: 0.5 },
            { kind: 'pike',   x: 2520, y: 445, baseY: 445, minX: 2220, maxX: 2820, vx: -2.4, ampY: 22, alive: true, animT: 1.1 },
            { kind: 'turtle', x: 3160, y: 195, baseY: 195, minX: 2940, maxX: 3420, vx: 1.45, ampY: 14, spiky: true, alive: true, animT: 0.3 },
            { kind: 'pike',   x: 3780, y: 345, baseY: 345, minX: 3500, maxX: 4040, vx: -2.5, ampY: 32, alive: true, animT: 1.8 },
            { kind: 'turtle', x: 4320, y: 340, baseY: 340, minX: 4080, maxX: 4620, vx: -1.45, ampY: 24, spiky: true, alive: true, animT: 0.9 },
            { kind: 'pike',   x: 5340, y: 420, baseY: 420, minX: 5080, maxX: 5620, vx: -2.6, ampY: 26, alive: true, animT: 0.4 },
            { kind: 'pike',   x: 5820, y: 325, baseY: 325, minX: 5520, maxX: 6080, vx: 2.5,  ampY: 24, alive: true, animT: 2.0 },
            { kind: 'turtle', x: 6420, y: 270, baseY: 270, minX: 6160, maxX: 6720, vx: -1.55, ampY: 28, spiky: true, alive: true, animT: 1.4 },
            { kind: 'pike',   x: 7180, y: 195, baseY: 195, minX: 6940, maxX: 7440, vx: -2.6, ampY: 16, alive: true, animT: 0.7 },
            { kind: 'turtle', x: 7740, y: 425, baseY: 425, minX: 7480, maxX: 8040, vx: 1.6,  ampY: 22, spiky: true, alive: true, animT: 2.2 },
            { kind: 'pike',   x: 8420, y: 315, baseY: 315, minX: 8160, maxX: 8740, vx: -2.8, ampY: 34, alive: true, animT: 1.3 },
            { kind: 'turtle', x: 8960, y: 365, baseY: 365, minX: 8720, maxX: 9160, vx: -1.55, ampY: 24, spiky: true, alive: true, animT: 0.6 }
        ];

        // EXACT 34 Overworld River Maple Syrup Jugs (+ 8 Alcove #1 + 8 Alcove #2 = EXACT 50/50!)
        const acorns = [];
        syrupLine(acorns, 520,  860,  340, 260, 4); // 4 Opening dive
        syrupLine(acorns, 1180, 1480, 460, 320, 4); // 4 Under first dam log
        syrupLine(acorns, 1840, 2140, 190, 250, 4); // 4 High turtle swim
        syrupLine(acorns, 2980, 3360, 185, 185, 4); // 4 Upper Fork #1
        syrupLine(acorns, 3840, 4180, 440, 340, 4); // 4 Rapids glide
        syrupLine(acorns, 5280, 5660, 475, 360, 4); // 4 Past Star Checkpoint
        syrupLine(acorns, 6360, 6720, 210, 360, 4); // 4 Bubble stream dive
        syrupLine(acorns, 7020, 7380, 185, 185, 3); // 3 Upper Fork #2
        syrupLine(acorns, 8260, 8680, 320, 230, 3); // 3 Final river dash -> 34 total!

        const letters = [
            { char: 'G', x: 1680, y: 210, got: false },
            { char: 'O', x: 3170, y: 175, got: false },
            { char: 'L', x: 7190, y: 175, got: false },
            { char: 'D', x: 8880, y: 235, got: false }
        ];

        return {
            code: '1-4',
            name: 'Rapids Rush',
            theme: 'rapids',
            isUnderwater: true,
            length: 9600,
            spawnX: 190,
            spawnY: 340,
            treehouseX: null,
            treehouseY: null,
            exitX: 9320,
            exitY: gy(9320),
            exitSpun: false,
            exitSpinTimer: 0,
            checkpoint: null,
            segments,
            sampleTerrain: (x) => sampleTerrain(segments, x),
            riverBlocks,
            currents,
            vines: [],
            cannons: [],
            branches: [],
            cliffBluffs: [],
            bonusPortals,
            tires: [],
            caveRooms: createCaveRooms(),
            secretMounds: [],
            barrels: [],
            specialBarrels,
            buddyCrates: [],
            enemies,
            acorns,
            letters,
            ferns: [],
            secretsFound: 0,
            totalSecrets: 2
        };
    }

    window.buildLevel4 = buildLevel4;
})();