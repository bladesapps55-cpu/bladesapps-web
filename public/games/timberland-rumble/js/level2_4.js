// ============================================================================
// TIMBERLAND RUMBLE v8.0 — LEVEL 2-4: LANTERN LIGHT MINE (GLOWING CAVERN!)
// Modeled on SNES Donkey Kong Country Torchlight Trouble:
//  • Deep Gold-Veined Subterranean Mine Lit by Barnaby's Warm Aura & Hanging Lanterns!
//  • Touch/Pass Glowing Brass Mine Lanterns to Flare Up the Entire Cavern!
//  • Clockwork Mine Owls, Helmeted Mine Moles, Cavern Vipers & Bouncy Tires
//  • 2 Hidden Secret Bonus Caves + Exact 50/50 Maple Syrup Jugs!
// ============================================================================
(() => {
    function createTerrainSegments() {
        return [
            // STRETCH 1: Lantern Shaft Entry -> First Glowing Mine Lanterns!
            {
                points: [
                    { x: 0,    y: 555 },
                    { x: 580,  y: 555 },
                    { x: 1180, y: 525 },
                    { x: 1840, y: 540 },
                    { x: 2320, y: 525 }  // Chasm #1 (x = 2320..2680) — Bouncy Tire + Lantern!
                ]
            },
            // STRETCH 2: Crystal Shaft -> Backside False Wall #1 -> Star Checkpoint!
            {
                points: [
                    { x: 2680, y: 535 },
                    { x: 3160, y: 580 },
                    { x: 3920, y: 580 }, // Backside hollow for False Wall #1
                    { x: 4460, y: 525 },
                    { x: 5020, y: 525 }  // Star Checkpoint at x = 4720! Chasm #2 (x = 5020..5680)
                ]
            },
            // STRETCH 3: Deep Owl Gallery -> Moving Mine Platforms -> Chasm #3!
            {
                points: [
                    { x: 5680, y: 530 },
                    { x: 6320, y: 505 },
                    { x: 6980, y: 540 },
                    { x: 7580, y: 520 }  // Chasm #3 (x = 7580..8260) — Twin Mine Platforms!
                ]
            },
            // STRETCH 4: Final Gold Vein Run -> Exit Signpost!
            {
                points: [
                    { x: 8260, y: 525 },
                    { x: 8920, y: 505 },
                    { x: 9640, y: 515 },
                    { x: 10380, y: 515 }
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
            mine_bonus1: {
                id: 'mine_bonus1',
                title: 'SECRET CAVE #1 — GLOWSTONE CHAMBER',
                subtitle: 'Hidden behind the Mine Bluff! Collect the L & Syrup!',
                width: 1260,
                floorY: 585,
                entryX: 1030,
                exitX: 1140,
                returnX: 3760,
                returnY: 535,
                theme: 'crystal',
                tires: [
                    { x: 330, y: 585, squash: 0, power: 16.5 },
                    { x: 840, y: 585, squash: 0, power: 16.5 }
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
            },
            mine_bonus2: {
                id: 'mine_bonus2',
                title: 'SECRET CAVE #2 — PROSPECTOR TREASURY',
                subtitle: 'High Lantern Ledge Secret! Grab all 10 Maple Syrups!',
                width: 1240,
                floorY: 585,
                entryX: 165,
                exitX: 1130,
                returnX: 6760,
                returnY: 465,
                theme: 'amber',
                tires: [
                    { x: 410, y: 585, squash: 0, power: 16.5 },
                    { x: 770, y: 585, squash: 0, power: 16.5 }
                ],
                cannons: [],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 6; i++) a.push({ x: 260 + i * 130, y: 300 + Math.sin(i * 0.85) * 34, got: false });
                    for (let i = 0; i < 4; i++) a.push({ x: 370 + i * 135, y: 470, got: false });
                    return a; // Exact 10 jugs!
                })(),
                letters: [],
                artifact: null,
                discovered: false
            }
        };
    }

    function buildLevel2_4() {
        const segments = createTerrainSegments();
        const gy = (x) => {
            const s = sampleTerrain(segments, x);
            return s ? Math.round(s.y) : 530;
        };

        // SIGNATURE WORLD 2-4 MECHANIC: Interactive Hanging Brass Mine Lanterns!
        // Passing close to any lantern flares up warm golden cavern light across the screen for 10 seconds!
        const lanterns = [
            { x: 460,  y: gy(460) - 92,  litTimer: 300 },
            { x: 1420, y: gy(1420) - 96, litTimer: 0 },
            { x: 2500, y: 375,           litTimer: 0 },
            { x: 3560, y: 355,           litTimer: 0 },
            { x: 4720, y: gy(4720) - 96, litTimer: 0 },
            { x: 5980, y: gy(5980) - 96, litTimer: 0 },
            { x: 7180, y: gy(7180) - 96, litTimer: 0 },
            { x: 8620, y: gy(8620) - 96, litTimer: 0 },
            { x: 9660, y: gy(9660) - 96, litTimer: 0 }
        ];

        const branches = [
            { x: 860,  y: 355, w: 240, hasTrunk: true },
            { x: 6440, y: 345, w: 260, hasTrunk: true },
            { x: 8840, y: 340, w: 250, hasTrunk: true }
        ];

        const movingPlatforms = [
            // Chasm #2 (x = 5020..5680): Smooth timber mine lift!
            { x: 5350, y: 470, w: 205, baseX: 5350, baseY: 470, moveX: 140, moveY: 22, spd: 0.030, phase: 0, dx: 0, dy: 0, kind: 'carriage' },
            // Chasm #3 (x = 7580..8260): Dual cavern lifts!
            { x: 7780, y: 475, w: 185, baseX: 7780, baseY: 475, moveX: 75,  moveY: 36, spd: 0.032, phase: 0.4, dx: 0, dy: 0, kind: 'carriage' },
            { x: 8080, y: 450, w: 185, baseX: 8080, baseY: 450, moveX: 75,  moveY: -36,spd: 0.032, phase: 2.6, dx: 0, dy: 0, kind: 'carriage' }
        ];

        // Smashable Backside False Wall Bluff (#1)
        const cliffBluffs = [
            {
                id: 'mine_bonus1',
                x: 3200, w: 500, topY: 445, floorY: 580,
                rampLeft: true, rampW: 150,
                falseWall: true, smashed: false,
                entryX: 3685, entryY: 580, solidWallX: 3615
            }
        ];

        // High Secret Bonus Barrel (#2) above Owl Gallery!
        const bonusPortals = [
            { x: 6690, y: 205, caveId: 'mine_bonus2', label: 'BONUS' }
        ];

        const tires = [
            { x: 740,  y: gy(740),  squash: 0, power: 16.4 },
            { x: 2240, y: gy(2240), squash: 0, power: 16.8 },
            { x: 6320, y: gy(6320), squash: 0, power: 16.8 },
            { x: 8740, y: gy(8740), squash: 0, power: 16.6 }
        ];

        const secretMounds = [
            { x: 1820, y: gy(1820), triggered: false, reward: 'steel_keg', hinted: false },
            { x: 9320, y: gy(9320), triggered: false, reward: 'heart_boost', hinted: false }
        ];

        const barrels = [
            { kind: 'oak',   x: 560,  y: gy(560) - 26,  picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 560,  sy: gy(560) - 26,  rTimer: 0 },
            { kind: 'oak',   x: 3840, y: gy(3840) - 26, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 3840, sy: gy(3840) - 26, rTimer: 0 },
            { kind: 'steel', x: 5880, y: gy(5880) - 28, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 5880, sy: gy(5880) - 28, rTimer: 0 }
        ];

        const specialBarrels = [
            { kind: 'tag',  x: 980,  y: 355 - 70,      used: false },
            { kind: 'star', x: 4720, y: gy(4720) - 78, used: false },
            { kind: 'tag',  x: 8960, y: 340 - 70,      used: false }
        ];

        const enemies = [
            { kind: 'mole',      x: 1180, y: gy(1180), minX: 980,  maxX: 1460, vx: -1.8, alive: true, animT: 0 },
            { kind: 'owl',       x: 1760, y: 260, baseY: 260, minX: 1520, maxX: 2040, vx: -2.0, ampY: 28, alive: true, animT: 0.4 },
            { kind: 'viper',     x: 2940, y: gy(2940), minX: 2740, maxX: 3160, vx: -1.8, alive: true, animT: 0.9 },
            { kind: 'spikeball', x: 3460, y: 445,      minX: 3320, maxX: 3640, vx: -1.7, baseSpd: 1.7, chargeSpd: 5.0, alive: true, animT: 0.2 },
            { kind: 'owl',       x: 4320, y: 250, baseY: 250, minX: 4060, maxX: 4580, vx: -2.1, ampY: 30, alive: true, animT: 1.1 },
            { kind: 'mole',      x: 6160, y: gy(6160), minX: 5840, maxX: 6420, vx: -2.0, alive: true, animT: 0.6 },
            { kind: 'owl',       x: 6960, y: 245, baseY: 245, minX: 6680, maxX: 7260, vx: -2.2, ampY: 32, alive: true, animT: 0.3 },
            { kind: 'viper',     x: 7340, y: gy(7340), minX: 7120, maxX: 7520, vx: -1.9, alive: true, animT: 1.4 },
            { kind: 'mole',      x: 8560, y: gy(8560), minX: 8340, maxX: 8820, vx: -2.0, alive: true, animT: 0.7 },
            { kind: 'owl',       x: 9480, y: 255, baseY: 255, minX: 9180, maxX: 9780, vx: -2.2, ampY: 30, alive: true, animT: 1.7 }
        ];

        // EXACT 30 Overworld Maple Syrup Jugs (+ 10 Cave #1 + 10 Cave #2 = EXACT 50/50!)
        const acorns = [];
        syrupArc(acorns, 880,  1080, 290, 30, 3);  // 3 Opening mine deck
        syrupArc(acorns, 1480, 1780, 445, 55, 3);  // 3 Lantern shaft
        syrupArc(acorns, 2320, 2660, 355, 75, 4);  // 4 Chasm #1 tire leap
        syrupArc(acorns, 3340, 3600, 385, 30, 3);  // 3 Bluff #1 crest
        syrupArc(acorns, 5120, 5560, 370, 70, 4);  // 4 Chasm #2 mine lift
        syrupArc(acorns, 6460, 6680, 280, 30, 3);  // 3 Owl Gallery deck
        syrupArc(acorns, 7660, 8180, 365, 75, 5);  // 5 Chasm #3 twin lifts
        syrupArc(acorns, 8860, 9080, 275, 30, 3);  // 3 Final gold vein deck
        syrupArc(acorns, 9660, 9880, 435, 45, 2);  // 2 Exit sprint -> 30 total!

        const letters = [
            { char: 'G', x: 980,  y: 255, got: false },
            { char: 'O', x: 5350, y: 315, got: false },
            { char: 'D', x: 8960, y: 245, got: false }
            // 'L' is hidden inside Secret Cave #1!
        ];

        return {
            code: '2-4',
            name: 'Lantern Light Mine',
            theme: 'lantern_mine',
            isDarkMine: true,
            length: 10380,
            spawnX: 210,
            spawnY: gy(210) - 38,
            treehouseX: null,
            treehouseY: null,
            exitX: 10080,
            exitY: gy(10080),
            exitSpun: false,
            exitSpinTimer: 0,
            checkpoint: null,
            segments,
            sampleTerrain: (x) => sampleTerrain(segments, x),
            vines: [],
            cannons: [],
            lanterns,
            movingPlatforms,
            sawblades: [],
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
            ferns: [],
            secretsFound: 0,
            totalSecrets: 2
        };
    }

    window.buildLevel2_4 = buildLevel2_4;
})();
