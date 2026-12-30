// ============================================================================
// TIMBERLAND RUMBLE v8.0 — LEVEL 2-1: SAWMILL SCRAMBLE (TIMBER MILL MINES!)
//  • Sunlit Canadian Logging Sawmill Canyon with Giant Cedar Timbers
//  • Smooth Moving Log-Carriage Platforms (Horizontal & Vertical!)
//  • Sliding Rotary Timber Sawblades, Helmeted Mine Moles & Clockwork Owls
//  • Buck the Moose Crate + 2 Hidden False-Wall / Bonus Caves
//  • Exact 50/50 Maple Syrup Jugs (30 Overworld + 10 Cave #1 + 10 Cave #2)
// ============================================================================
(() => {
    function createTerrainSegments() {
        return [
            // STRETCH 1: Sawmill Yard Entry -> First Sawblade -> Moving Log Carriage #1
            {
                points: [
                    { x: 0,    y: 550 },
                    { x: 520,  y: 550 },
                    { x: 980,  y: 525 },
                    { x: 1460, y: 535 },
                    { x: 1960, y: 520 }  // Sawpit Gorge #1 (x = 1960..2560) — Moving Log Carriage!
                ]
            },
            // STRETCH 2: Mid-Mill Deck -> Backside False Wall #1 -> Star Checkpoint!
            {
                points: [
                    { x: 2560, y: 525 },
                    { x: 2980, y: 575 },
                    { x: 3740, y: 575 }, // Backside hollow for False Wall #1 (x = 3000..3500)
                    { x: 4220, y: 530 },
                    { x: 4720, y: 520 }  // Star Checkpoint at x = 4460! Gorge #2 (x = 4720..5480)
                ]
            },
            // STRETCH 3: Upper Lumber Mill -> Buck the Moose Crate -> High Log-Elevator Run
            {
                points: [
                    { x: 5480, y: 525 },
                    { x: 6040, y: 545 },
                    { x: 6680, y: 520 },
                    { x: 7340, y: 540 },
                    { x: 7860, y: 525 }  // Gorge #3 (x = 7860..8560) — Dual Moving Carriages!
                ]
            },
            // STRETCH 4: Backside False Wall #2 -> Sawmill Exit Signpost!
            {
                points: [
                    { x: 8560, y: 575 },
                    { x: 9380, y: 575 }, // Backside hollow for False Wall #2 (x = 8600..9100)
                    { x: 9840, y: 520 },
                    { x: 10520, y: 515 }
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

    function syrupArc(list, startX, endX, baseY, peakH, count) {
        for (let i = 0; i < count; i++) {
            const t = count === 1 ? 0.5 : i / (count - 1);
            list.push({
                x: Math.round(startX + (endX - startX) * t),
                y: Math.round(baseY - Math.sin(t * Math.PI) * peakH),
                got: false
            });
        }
    }

    function createCaveRooms() {
        return {
            saw_bonus1: {
                id: 'saw_bonus1',
                title: 'SECRET CAVE #1 — SAWDUST VAULT',
                subtitle: 'Smashed behind the Sawmill Bluff! Grab the Maple Syrup!',
                width: 1240,
                floorY: 585,
                entryX: 1030,
                exitX: 1135,
                returnX: 3560,
                returnY: 530,
                theme: 'amber',
                tires: [
                    { x: 340, y: 585, squash: 0, power: 16.5 },
                    { x: 740, y: 585, squash: 0, power: 16.5 }
                ],
                cannons: [],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 6; i++) a.push({ x: 250 + i * 115, y: 295 + Math.sin(i * 0.9) * 32, got: false });
                    for (let i = 0; i < 4; i++) a.push({ x: 360 + i * 130, y: 470, got: false });
                    return a; // Exact 10 jugs!
                })(),
                letters: [],
                artifact: null,
                discovered: false
            },
            saw_bonus2: {
                id: 'saw_bonus2',
                title: 'SECRET CAVE #2 — LUMBERJACK STASH',
                subtitle: 'Smashed open with Buck or a Barrel! Grab the L & Syrup!',
                width: 1260,
                floorY: 585,
                entryX: 1030,
                exitX: 1140,
                returnX: 9170,
                returnY: 530,
                theme: 'crystal',
                tires: [
                    { x: 320, y: 585, squash: 0, power: 16.6 },
                    { x: 840, y: 585, squash: 0, power: 16.6 }
                ],
                cannons: [
                    { x: 430, y: 315, angle: -0.18, baseAngle: -0.18, sweep: 0.38, speed: 0.045, power: 15.6, cooldown: 0 }
                ],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 6; i++) {
                        const ang = (i / 6) * Math.PI * 2;
                        a.push({ x: Math.round(640 + Math.cos(ang) * 90), y: Math.round(285 + Math.sin(ang) * 70), got: false });
                    }
                    for (let i = 0; i < 4; i++) a.push({ x: 420 + i * 115, y: 515, got: false });
                    return a; // Exact 10 jugs!
                })(),
                letters: [
                    { char: 'L', x: 640, y: 285, got: false }
                ],
                artifact: null,
                discovered: false
            }
        };
    }

    function buildLevel2_1() {
        const segments = createTerrainSegments();
        const gy = (x) => {
            const s = sampleTerrain(segments, x);
            return s ? Math.round(s.y) : 535;
        };

        // Elevated Timber Mill Catwalks
        const branches = [
            { x: 760,  y: 355, w: 250, hasTrunk: true },
            { x: 1480, y: 355, w: 230, hasTrunk: true },
            { x: 3920, y: 360, w: 240, hasTrunk: true },
            { x: 6320, y: 350, w: 260, hasTrunk: true },
            { x: 7220, y: 335, w: 240, hasTrunk: true }
        ];

        // SIGNATURE WORLD 2-1 MECHANIC: Moving Cedar Log-Carriage Platforms!
        const movingPlatforms = [
            // Gorge #1 (x = 1960..2560): Wide horizontal log carriage gliding smoothly across sawpit!
            { x: 2260, y: 475, w: 210, baseX: 2260, baseY: 475, moveX: 165, moveY: 0,  spd: 0.028, phase: 0,   dx: 0, dy: 0, kind: 'carriage' },
            // High bonus vertical lift above Stretch 2
            { x: 4260, y: 370, w: 175, baseX: 4260, baseY: 370, moveX: 0,   moveY: 85, spd: 0.032, phase: 0.6, dx: 0, dy: 0, kind: 'carriage' },
            // Gorge #2 (x = 4720..5480): Synchronized pair of log carriages!
            { x: 4930, y: 475, w: 190, baseX: 4930, baseY: 475, moveX: 115, moveY: 22, spd: 0.030, phase: 0,   dx: 0, dy: 0, kind: 'carriage' },
            { x: 5270, y: 430, w: 190, baseX: 5270, baseY: 430, moveX: 115, moveY: -22,spd: 0.030, phase: 2.2, dx: 0, dy: 0, kind: 'carriage' },
            // Gorge #3 (x = 7860..8560): Vertical-oscillating twin mill lifts!
            { x: 8050, y: 455, w: 195, baseX: 8050, baseY: 455, moveX: 90,  moveY: 42, spd: 0.032, phase: 0.3, dx: 0, dy: 0, kind: 'carriage' },
            { x: 8370, y: 435, w: 195, baseX: 8370, baseY: 435, moveX: 90,  moveY: -42,spd: 0.032, phase: 2.6, dx: 0, dy: 0, kind: 'carriage' }
        ];

        // Spinning Timber Buzzsaws sliding gently along wooden tracks!
        const sawblades = [
            { x: 1220, y: gy(1220) - 8, r: 34, minX: 1080, maxX: 1380, vx: 2.2 },
            { x: 3820, y: gy(3820) - 8, r: 34, minX: 3680, maxX: 4040, vx: -2.4 },
            { x: 6960, y: gy(6960) - 8, r: 36, minX: 6760, maxX: 7200, vx: 2.6 },
            { x: 9660, y: gy(9660) - 8, r: 34, minX: 9480, maxX: 9840, vx: -2.5 }
        ];

        // 2 Smashable Backside False-Wall Bluffs!
        const cliffBluffs = [
            {
                id: 'saw_bonus1',
                x: 3000, w: 500, topY: 440, floorY: 575,
                rampLeft: true, rampW: 150,
                falseWall: true, smashed: false,
                entryX: 3485, entryY: 575, solidWallX: 3415
            },
            {
                id: 'saw_bonus2',
                x: 8600, w: 500, topY: 440, floorY: 575,
                rampLeft: true, rampW: 150,
                falseWall: true, smashed: false,
                entryX: 9085, entryY: 575, solidWallX: 9015
            }
        ];

        const tires = [
            { x: 660,  y: gy(660),  squash: 0, power: 16.4 },
            { x: 2740, y: gy(2740), squash: 0, power: 16.4 },
            { x: 6180, y: gy(6180), squash: 0, power: 16.8 },
            { x: 9480, y: gy(9480), squash: 0, power: 16.4 }
        ];

        const secretMounds = [
            { x: 1740, y: gy(1740), triggered: false, reward: 'steel_keg', hinted: false },
            { x: 6560, y: gy(6560), triggered: false, reward: 'heart_boost', hinted: false }
        ];

        const barrels = [
            { kind: 'oak',   x: 460,  y: gy(460) - 26,  picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 460,  sy: gy(460) - 26,  rTimer: 0 },
            { kind: 'oak',   x: 3640, y: gy(3640) - 26, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 3640, sy: gy(3640) - 26, rTimer: 0 },
            { kind: 'steel', x: 5720, y: gy(5720) - 28, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 5720, sy: gy(5720) - 28, rTimer: 0 },
            { kind: 'oak',   x: 9280, y: gy(9280) - 26, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 9280, sy: gy(9280) - 26, rTimer: 0 }
        ];

        const specialBarrels = [
            { kind: 'tag',  x: 1590, y: 355 - 70,      used: false },
            { kind: 'star', x: 4460, y: gy(4460) - 78, used: false },
            { kind: 'tag',  x: 7340, y: 335 - 70,      used: false }
        ];

        // Buck the Moose Crate right after the Star Checkpoint!
        const buddyCrates = [
            { x: 5880, y: gy(5880) - 42, broken: false }
        ];

        const enemies = [
            { kind: 'mole',      x: 880,  y: gy(880),  minX: 660,  maxX: 1050, vx: -1.7, alive: true, animT: 0 },
            { kind: 'owl',       x: 1620, y: 235, baseY: 235, minX: 1420, maxX: 1840, vx: -2.0, ampY: 28, alive: true, animT: 0.4 },
            { kind: 'mole',      x: 2840, y: gy(2840), minX: 2620, maxX: 2980, vx: -1.8, alive: true, animT: 0.8 },
            { kind: 'spikeball', x: 3260, y: 440,      minX: 3120, maxX: 3440, vx: -1.7, baseSpd: 1.7, chargeSpd: 5.0, alive: true, animT: 0.2 },
            { kind: 'owl',       x: 4120, y: 230, baseY: 230, minX: 3860, maxX: 4380, vx: -2.1, ampY: 32, alive: true, animT: 1.1 },
            { kind: 'mole',      x: 5640, y: gy(5640), minX: 5520, maxX: 5820, vx: -1.9, alive: true, animT: 0.5 },
            { kind: 'mole',      x: 6440, y: gy(6440), minX: 6220, maxX: 6720, vx: -2.0, alive: true, animT: 1.4 },
            { kind: 'owl',       x: 7520, y: 235, baseY: 235, minX: 7240, maxX: 7780, vx: -2.2, ampY: 30, alive: true, animT: 0.3 },
            { kind: 'spikeball', x: 8840, y: 440,      minX: 8720, maxX: 9040, vx: -1.8, baseSpd: 1.8, chargeSpd: 5.2, alive: true, animT: 0.7 },
            { kind: 'mole',      x: 9920, y: gy(9920), minX: 9740, maxX: 10180, vx: -2.0, alive: true, animT: 1.9 }
        ];

        // EXACT 30 Overworld Maple Syrup Jugs (+ 10 Cave #1 + 10 Cave #2 = EXACT 50/50!)
        const acorns = [];
        syrupArc(acorns, 780,  1000, 290, 35, 3);  // 3 Catwalk #1
        syrupArc(acorns, 1110, 1350, 440, 65, 3);  // 3 Over Sawblade #1
        syrupArc(acorns, 2060, 2460, 380, 65, 4);  // 4 Gorge #1 Log Carriage
        syrupArc(acorns, 3140, 3420, 380, 30, 3);  // 3 Bluff #1 Crest
        syrupArc(acorns, 4860, 5360, 360, 75, 5);  // 5 Gorge #2 Dual Carriages
        syrupArc(acorns, 6340, 6560, 285, 35, 3);  // 3 Lumber Catwalk
        syrupArc(acorns, 6800, 7140, 435, 70, 3);  // 3 Over Sawblade #3
        syrupArc(acorns, 7960, 8460, 355, 75, 4);  // 4 Gorge #3 Twin Lifts
        syrupArc(acorns, 9840, 10040, 435, 45, 2); // 2 Victory Dash -> 30 total!

        const letters = [
            { char: 'G', x: 885,  y: 265, got: false },
            { char: 'O', x: 5110, y: 295, got: false },
            { char: 'D', x: 9660, y: 345, got: false }
            // 'L' is hidden inside Secret Cave #2!
        ];

        const ferns = [];
        for (let x = 220; x < 10380; x += 480) {
            const g = sampleTerrain(segments, x);
            if (g) ferns.push({ x, y: g.y, scale: 0.8 + ((x * 7) % 5) * 0.08, flip: (x % 960 === 0) });
        }

        return {
            code: '2-1',
            name: 'Sawmill Scramble',
            theme: 'sawmill',
            length: 10520,
            spawnX: 210,
            spawnY: gy(210) - 38,
            treehouseX: null,
            treehouseY: null,
            exitX: 10240,
            exitY: gy(10240),
            exitSpun: false,
            exitSpinTimer: 0,
            checkpoint: null,
            segments,
            sampleTerrain: (x) => sampleTerrain(segments, x),
            vines: [],
            cannons: [],
            movingPlatforms,
            sawblades,
            branches,
            cliffBluffs,
            bonusPortals: [],
            tires,
            caveRooms: createCaveRooms(),
            secretMounds,
            barrels,
            specialBarrels,
            buddyCrates,
            enemies,
            acorns,
            letters,
            ferns,
            secretsFound: 0,
            totalSecrets: 2
        };
    }

    window.buildLevel2_1 = buildLevel2_1;
})();
