// ============================================================================
// TIMBERLAND RUMBLE v7.0 — LEVEL 1-5: BARREL BLAST DAM (TIMBER HYDRO-DAM!)
// Modeled on SNES Donkey Kong Country 1-5 (Barrel Cannon Canyon):
//  • Towering Canadian Timber Hydro-Dam & Roaring Waterfall Canyon
//  • Chained Auto-Blast Barrels & Timed Aimed/Moving Blast Barrels over Gorges!
//  • Bouncy Tires, Spiky Hornets, Rolling Spikeballs, & Hidden False Wall Cave
//  • Exact 50/50 Maple Syrup Jugs (30 Canyon + 10 Bonus #1 + 10 Bonus #2)
// ============================================================================
(() => {
    function createTerrainSegments() {
        return [
            // STRETCH 1: Hydro-Dam Entry -> First Spikeball -> Opening Auto-Blast Chain #1
            {
                points: [
                    { x: 0,    y: 545 },
                    { x: 460,  y: 545 },
                    { x: 920,  y: 520 },
                    { x: 1260, y: 510 }  // Gorge #1 launch!
                ]
            },
            // STRETCH 2: Mid-Waterfall Island (between Barrel Chain #1 and #2)
            {
                points: [
                    { x: 2340, y: 530 },
                    { x: 2740, y: 515 },
                    { x: 3120, y: 535 }  // Gorge #2 launch!
                ]
            },
            // STRETCH 3: Star Checkpoint Dam Deck -> Backside False Wall Bluff (#1)
            {
                points: [
                    { x: 4520, y: 525 },
                    { x: 4980, y: 525 }, // Star Checkpoint!
                    { x: 5420, y: 575 },
                    { x: 6160, y: 575 }, // Backside hollow under False Wall #1!
                    { x: 6440, y: 530 }  // Gorge #3 (Grand Auto-Blast Waterfall Chain!)
                ]
            },
            // STRETCH 4: Upper Spillway Outcrop (between Chain #3 and Finale Chain #4)
            {
                points: [
                    { x: 7940, y: 515 },
                    { x: 8380, y: 515 }  // Gorge #4 Finale Barrel Chain!
                ]
            },
            // STRETCH 5: Dam Crest Exit Signpost!
            {
                points: [
                    { x: 9560, y: 505 },
                    { x: 10100, y: 495 },
                    { x: 10600, y: 495 }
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
            dam_bonus1: {
                id: 'dam_bonus1',
                title: 'SECRET CAVE #1 — SPILLWAY BLAST ROOM',
                subtitle: 'Hidden behind the Dam Bluff! Grab the L & Maple Syrup!',
                width: 1260,
                floorY: 585,
                entryX: 1030,
                exitX: 1140,
                returnX: 6040,
                returnY: 530,
                theme: 'crystal',
                tires: [
                    { x: 320, y: 585, squash: 0, power: 16.5 },
                    { x: 860, y: 585, squash: 0, power: 16.5 }
                ],
                cannons: [
                    { x: 430, y: 310, angle: -0.18, baseAngle: -0.18, sweep: 0.42, speed: 0.048, power: 15.6, cooldown: 0 }
                ],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 6; i++) {
                        const ang = (i / 6) * Math.PI * 2;
                        a.push({ x: Math.round(640 + Math.cos(ang) * 92), y: Math.round(285 + Math.sin(ang) * 72), got: false });
                    }
                    for (let i = 0; i < 4; i++) a.push({ x: 440 + i * 110, y: 515, got: false });
                    return a; // Exact 10 jugs!
                })(),
                letters: [
                    { char: 'L', x: 640, y: 285, got: false }
                ],
                artifact: null,
                discovered: false
            },
            dam_bonus2: {
                id: 'dam_bonus2',
                title: 'SECRET CAVE #2 — TURBINE TREASURY',
                subtitle: 'Secret high barrel shortcut above the Waterfall!',
                width: 1240,
                floorY: 580,
                entryX: 165,
                exitX: 1125,
                returnX: 8060,
                returnY: 460,
                theme: 'amber',
                tires: [
                    { x: 420, y: 580, squash: 0, power: 16.6 },
                    { x: 760, y: 580, squash: 0, power: 16.6 }
                ],
                cannons: [],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 6; i++) a.push({ x: 270 + i * 130, y: 300 + Math.sin(i * 0.9) * 38, got: false });
                    for (let i = 0; i < 4; i++) a.push({ x: 380 + i * 135, y: 470, got: false });
                    return a; // Exact 10 jugs!
                })(),
                letters: [],
                artifact: null,
                discovered: false
            }
        };
    }

    function buildLevel5() {
        const segments = createTerrainSegments();
        const gy = (x) => {
            const s = sampleTerrain(segments, x);
            return s ? Math.round(s.y) : 525;
        };

        // OVERWORLD BLAST BARREL CHAINS (DKC Barrel Cannon Canyon signature!)
        // • auto: true -> EXACT ballistic targetX/targetY launch so EVERY Auto-Blast lands dead-center!
        // • auto: false -> aimed / sweeping barrel with boosted ballistic launch (zero air-brake drag!)
        const cannons = [
            // GORGE #1 (x = 1260..2340): Friendly 3-barrel teaching chain -> lands solidly on Stretch 2 (x = 2460)!
            { x: 1460, y: 420, baseY: 420, angle: -0.62, baseAngle: -0.62, sweep: 0,    speed: 0,     power: 19.5, auto: true,  targetX: 1830, targetY: 325, flight: 28, moveY: 0,  moveSpd: 0,     cooldown: 0 },
            { x: 1830, y: 325, baseY: 325, angle: -0.14, baseAngle: -0.14, sweep: 0.24, speed: 0.036, power: 18.0, auto: false, flight: 24, moveY: 0,  moveSpd: 0,     cooldown: 0 },
            { x: 2145, y: 375, baseY: 375, angle: -0.58, baseAngle: -0.58, sweep: 0,    speed: 0,     power: 19.2, auto: true,  targetX: 2450, targetY: 455, flight: 26, moveY: 0,  moveSpd: 0,     cooldown: 0 },

            // GORGE #2 (x = 3120..4520): Classic DKC moving + timed Blast Barrels -> lands solidly on Stretch 3 (x = 4640)!
            { x: 3330, y: 410, baseY: 410, angle: -0.64, baseAngle: -0.64, sweep: 0,    speed: 0,     power: 19.8, auto: true,  targetX: 3710, targetY: 330, flight: 28, moveY: 0,  moveSpd: 0,     cooldown: 0 },
            { x: 3710, y: 330, baseY: 330, angle: -0.22, baseAngle: -0.22, sweep: 0.24, speed: 0.036, power: 18.2, auto: false, flight: 24, moveY: 36, moveSpd: 0.034, cooldown: 0 },
            { x: 4065, y: 345, baseY: 345, angle: -0.10, baseAngle: -0.10, sweep: 0.24, speed: 0.038, power: 17.8, auto: false, flight: 24, moveY: 0,  moveSpd: 0,     cooldown: 0 },
            { x: 4355, y: 395, baseY: 395, angle: -0.56, baseAngle: -0.56, sweep: 0,    speed: 0,     power: 19.2, auto: true,  targetX: 4650, targetY: 450, flight: 25, moveY: 0,  moveSpd: 0,     cooldown: 0 },

            // GORGE #3 (x = 6440..7940): Exhilarating 4-Barrel Roaring Waterfall Express -> lands solidly on Stretch 4 (x = 8060)!
            { x: 6650, y: 415, baseY: 415, angle: -0.68, baseAngle: -0.68, sweep: 0,    speed: 0,     power: 20.0, auto: true,  targetX: 7020, targetY: 300, flight: 28, moveY: 0,  moveSpd: 0,     cooldown: 0 },
            { x: 7020, y: 300, baseY: 300, angle: -0.34, baseAngle: -0.34, sweep: 0,    speed: 0,     power: 19.4, auto: true,  targetX: 7380, targetY: 335, flight: 26, moveY: 0,  moveSpd: 0,     cooldown: 0 },
            { x: 7380, y: 335, baseY: 335, angle: -0.16, baseAngle: -0.16, sweep: 0.26, speed: 0.038, power: 18.4, auto: false, flight: 25, moveY: 38, moveSpd: 0.035, cooldown: 0 },
            { x: 7735, y: 380, baseY: 380, angle: -0.56, baseAngle: -0.56, sweep: 0,    speed: 0,     power: 19.4, auto: true,  targetX: 8060, targetY: 445, flight: 26, moveY: 0,  moveSpd: 0,     cooldown: 0 },

            // GORGE #4 FINALE (x = 8380..9560): Grand Dam Finale Barrel Chain -> lands solidly on Stretch 5 (x = 9680)!
            { x: 8590, y: 405, baseY: 405, angle: -0.66, baseAngle: -0.66, sweep: 0,    speed: 0,     power: 20.0, auto: true,  targetX: 8960, targetY: 305, flight: 28, moveY: 0,  moveSpd: 0,     cooldown: 0 },
            { x: 8960, y: 305, baseY: 305, angle: -0.14, baseAngle: -0.14, sweep: 0.25, speed: 0.038, power: 18.6, auto: false, flight: 25, moveY: 34, moveSpd: 0.034, cooldown: 0 },
            { x: 9335, y: 365, baseY: 365, angle: -0.58, baseAngle: -0.58, sweep: 0,    speed: 0,     power: 19.6, auto: true,  targetX: 9690, targetY: 430, flight: 26, moveY: 0,  moveSpd: 0,     cooldown: 0 }
        ];

        const branches = [
            { x: 700,  y: 340, w: 230, hasTrunk: true },
            { x: 2560, y: 335, w: 240, hasTrunk: true },
            { x: 8040, y: 310, w: 230, hasTrunk: true }
        ];

        // Smashable Backside False Wall Bluff (#1)
        const cliffBluffs = [
            {
                id: 'dam_bonus1',
                x: 5450, w: 500, topY: 440, floorY: 575,
                rampLeft: true, rampW: 150,
                falseWall: true, smashed: false,
                entryX: 5935, entryY: 575, solidWallX: 5865
            }
        ];

        // High Secret Bonus Barrel #2 (fire upward from Gorge #3 barrel #3 or jump off high ledge!)
        const bonusPortals = [
            { x: 7560, y: 175, caveId: 'dam_bonus2', label: 'BONUS' }
        ];

        const tires = [
            { x: 620,  y: gy(620),  squash: 0, power: 16.2 },
            { x: 2480, y: gy(2480), squash: 0, power: 16.4 },
            { x: 7990, y: gy(7990), squash: 0, power: 16.8 }
        ];

        const secretMounds = [
            { x: 2860, y: gy(2860), triggered: false, reward: 'heart_boost', hinted: false },
            { x: 9780, y: gy(9780), triggered: false, reward: 'steel_keg', hinted: false }
        ];

        const barrels = [
            { kind: 'oak',   x: 420,  y: gy(420) - 26,  picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 420,  sy: gy(420) - 26,  rTimer: 0 },
            { kind: 'oak',   x: 6160, y: gy(6160) - 26, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 6160, sy: gy(6160) - 26, rTimer: 0 },
            { kind: 'steel', x: 8220, y: gy(8220) - 28, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 8220, sy: gy(8220) - 28, rTimer: 0 }
        ];

        const specialBarrels = [
            { kind: 'tag',  x: 2680, y: 335 - 70,      used: false },
            { kind: 'star', x: 4960, y: gy(4960) - 78, used: false },
            { kind: 'tag',  x: 8160, y: 310 - 70,      used: false }
        ];

        const enemies = [
            { kind: 'spikeball', x: 980,  y: gy(980),  minX: 740,  maxX: 1180, vx: -1.7, baseSpd: 1.7, chargeSpd: 5.2, alive: true, animT: 0 },
            { kind: 'hornet',    x: 1660, y: 240, baseY: 240, minX: 1620, maxX: 1700, vx: 0.7, ampY: 38, spiky: true, alive: true, animT: 0.4 },
            { kind: 'beetle',    x: 2760, y: gy(2760), minX: 2540, maxX: 3020, vx: -1.6, alive: true, animT: 0.9 },
            { kind: 'hornet',    x: 3900, y: 245, baseY: 245, minX: 3860, maxX: 3940, vx: 0.7, ampY: 44, spiky: true, alive: true, animT: 1.2 },
            { kind: 'raven',     x: 4740, y: 215, baseY: 215, minX: 4560, maxX: 4920, vx: -1.9, alive: true, animT: 0.2, dropCD: 95 },
            { kind: 'spikeball', x: 5740, y: 440,      minX: 5580, maxX: 5900, vx: -1.7, baseSpd: 1.7, chargeSpd: 5.0, alive: true, animT: 0.6 },
            { kind: 'beetle',    x: 6260, y: gy(6260), minX: 6040, maxX: 6390, vx: -1.65, alive: true, animT: 1.5 },
            { kind: 'hornet',    x: 7200, y: 245, baseY: 245, minX: 7160, maxX: 7240, vx: 0.7, ampY: 42, spiky: true, alive: true, animT: 0.8 },
            { kind: 'beetle',    x: 8220, y: gy(8220), minX: 8040, maxX: 8340, vx: -1.6, alive: true, animT: 0.3 },
            { kind: 'hornet',    x: 9160, y: 260, baseY: 260, minX: 9120, maxX: 9200, vx: 0.7, ampY: 46, spiky: true, alive: true, animT: 1.9 },
            { kind: 'raven',     x: 9820, y: 220, baseY: 220, minX: 9600, maxX: 10040, vx: -2.0, alive: true, animT: 0.5, dropCD: 95 }
        ];

        // EXACT 30 Overworld Maple Syrup Jugs (+ 10 Bonus #1 + 10 Bonus #2 = EXACT 50/50!)
        const acorns = [];
        syrupArc(acorns, 640,  1040, 445, 70, 4);  // 4 Opening dam
        syrupArc(acorns, 1520, 2120, 315, 70, 4);  // 4 Barrel Chain #1
        syrupArc(acorns, 2580, 2900, 275, 35, 3);  // 3 Mid-island canopy
        syrupArc(acorns, 3420, 4280, 310, 75, 5);  // 5 Barrel Chain #2
        syrupArc(acorns, 5580, 5880, 385, 35, 3);  // 3 Bluff crest
        syrupArc(acorns, 6740, 7660, 290, 75, 5);  // 5 Waterfall Express Chain #3
        syrupArc(acorns, 8680, 9320, 290, 80, 4);  // 4 Finale Chain #4
        syrupArc(acorns, 9680, 9960, 425, 45, 2);  // 2 Victory stretch -> 30 total!

        const letters = [
            { char: 'G', x: 815,  y: 255, got: false },
            { char: 'O', x: 3890, y: 225, got: false },
            { char: 'D', x: 9150, y: 210, got: false }
            // 'L' is hidden inside Bonus Cave #1!
        ];

        const ferns = [];
        const fernXs = [260, 520, 1140, 2440, 2980, 4660, 5140, 6280, 8060, 9720, 10240];
        for (let i = 0; i < fernXs.length; i++) {
            ferns.push({ x: fernXs[i], y: gy(fernXs[i]) + 8, scale: 0.78 + (i % 3) * 0.16, flip: i % 2 === 1 });
        }

        return {
            code: '1-5',
            name: 'Barrel Blast Dam',
            theme: 'dam_canyon',
            length: 10600,
            spawnX: 160,
            spawnY: gy(160) - 38,
            treehouseX: null,
            treehouseY: null,
            exitX: 10260,
            exitY: gy(10260),
            exitSpun: false,
            exitSpinTimer: 0,
            checkpoint: null,
            segments,
            sampleTerrain: (x) => sampleTerrain(segments, x),
            vines: [],
            cannons,
            branches,
            cliffBluffs,
            bonusPortals,
            tires,
            caveRooms: createCaveRooms(),
            secretMounds,
            barrels,
            specialBarrels,
            buddyCrates: [],
            enemies,
            acorns,
            letters,
            ferns,
            secretsFound: 0,
            totalSecrets: 2
        };
    }

    window.buildLevel5 = buildLevel5;
})();