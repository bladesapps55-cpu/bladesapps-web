// ============================================================================
// TIMBERLAND RUMBLE v8.0 — LEVEL 2-3: LOG FLUME FALLS (BEAVER WATERFALL RUN!)
//  • Sparkling Mountain Waterfall Canyon with Cedar Log Flume Water Chutes!
//  • High-Speed Splashing Flume Slides + Bobbing Cedar Log Rafts over Falls!
//  • Secret Cave hidden RIGHT BEHIND a Shimmering Waterfall Curtain ->
//    Awards the Legendary CAMPFIRE KETTLE Artifact!
//  • Exact 50/50 Maple Syrup Jugs (30 Canyon + 10 Waterfall Cave + 10 Bonus #2)
// ============================================================================
(() => {
    function createTerrainSegments() {
        return [
            // STRETCH 1: Upper Creek Flume Entry -> Continuous Downhill Cedar Flume #1 pouring into Gorge #1!
            {
                points: [
                    { x: 0,    y: 475 },
                    { x: 460,  y: 475 },
                    { x: 1180, y: 525 },
                    { x: 1860, y: 550 }  // Flume #1 pours directly over this cliff into Waterfall Pool #1!
                ]
            },
            // STRETCH 2: Waterfall Bluff -> Secret Waterfall Grotto (drains right off left lip into Pool #1!) -> Star Checkpoint!
            {
                points: [
                    { x: 2680, y: 530 },
                    { x: 3320, y: 530 },
                    { x: 3960, y: 505 },
                    { x: 4640, y: 535 }  // Star Checkpoint at x = 4420! Waterfall Pool #2 (x = 4640..5520)
                ]
            },
            // STRETCH 3: Grand Cedar Flume Express -> Continuous Downhill Chute #2 pouring into Gorge #3!
            {
                points: [
                    { x: 5520, y: 470 },
                    { x: 6360, y: 515 },
                    { x: 7080, y: 540 },
                    { x: 7660, y: 555 }  // Flume #2 pours directly over this cliff into Waterfall Pool #3!
                ]
            },
            // STRETCH 4: Lower Gorge -> False Wall #2 -> Flume Finish Basin!
            {
                points: [
                    { x: 8560, y: 575 },
                    { x: 9380, y: 575 }, // Backside hollow for Cave #2
                    { x: 9880, y: 515 },
                    { x: 10540, y: 510 }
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
            flume_waterfall: {
                id: 'flume_waterfall',
                title: 'BEHIND THE WATERFALL — CAMPER GROTTO!',
                subtitle: 'Hidden behind the roaring falls! Claim the CAMPFIRE KETTLE!',
                width: 1260,
                floorY: 585,
                entryX: 165,
                exitX: 1135,
                returnX: 3120,
                returnY: 480,
                theme: 'crystal',
                tires: [
                    { x: 370, y: 585, squash: 0, power: 16.5 },
                    { x: 820, y: 585, squash: 0, power: 16.5 }
                ],
                cannons: [],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 6; i++) a.push({ x: 250 + i * 130, y: 295 + Math.sin(i * 0.9) * 30, got: false });
                    for (let i = 0; i < 4; i++) a.push({ x: 350 + i * 140, y: 470, got: false });
                    return a; // Exact 10 jugs!
                })(),
                letters: [],
                artifact: { id: 'kettle', x: 600, y: 215, got: false },
                discovered: false
            },
            flume_bonus2: {
                id: 'flume_bonus2',
                title: 'SECRET CAVE #2 — BEAVER SLUICE CACHE',
                subtitle: 'Smashed behind the Gorge Cliff! Grab the L & Syrup!',
                width: 1240,
                floorY: 585,
                entryX: 1030,
                exitX: 1135,
                returnX: 9170,
                returnY: 530,
                theme: 'amber',
                tires: [
                    { x: 340, y: 585, squash: 0, power: 16.5 },
                    { x: 820, y: 585, squash: 0, power: 16.5 }
                ],
                cannons: [
                    { x: 440, y: 315, angle: -0.18, baseAngle: -0.18, sweep: 0.40, speed: 0.045, power: 15.6, cooldown: 0 }
                ],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 6; i++) {
                        const ang = (i / 6) * Math.PI * 2;
                        a.push({ x: Math.round(640 + Math.cos(ang) * 90), y: Math.round(285 + Math.sin(ang) * 68), got: false });
                    }
                    for (let i = 0; i < 4; i++) a.push({ x: 430 + i * 110, y: 515, got: false });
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

    function buildLevel2_3() {
        const segments = createTerrainSegments();
        const gy = (x) => {
            const s = sampleTerrain(segments, x);
            return s ? Math.round(s.y) : 525;
        };

        // Rushing Cedar Log Flume Speed Chutes! Each starts at a Wooden Sluice Headgate and pours cleanly over a cliff into a canyon waterfall pool!
        const flumeStreams = [
            { x: 480,  w: 1380, boostX: 2.8, pourEndX: 1860 },
            { x: 5620, w: 2040, boostX: 3.0, pourEndX: 7660 }
        ];

        // Shimmering Animated Canyon Waterfalls:
        // • Waterfall #1 (x = 2820): pours into a carved stone Catch Basin that drains visibly off the left cliff lip (x = 2680) into Pool #1, hiding the Campfire Kettle Grotto!
        // • Waterfalls #2 & #3: plunge straight down into open canyon Waterfall Pools #2 & #3!
        const waterfalls = [
            { x: 2820, y: -10, w: 185, h: 542, secretCaveId: 'flume_waterfall', drainLeftX: 2680 },
            { x: 5000, y: -10, w: 165, h: 740, secretCaveId: null },
            { x: 8010, y: -10, w: 175, h: 740, secretCaveId: null }
        ];

        // Bobbing Cedar Log Rafts gliding & floating across the rushing waterfall pools!
        const movingPlatforms = [
            // Pool #1 (x = 1860..2680)
            { x: 2070, y: 520, w: 195, baseX: 2070, baseY: 520, moveX: 85,  moveY: 16, spd: 0.036, phase: 0,   dx: 0, dy: 0, kind: 'raft' },
            { x: 2460, y: 495, w: 195, baseX: 2460, baseY: 495, moveX: 85,  moveY: 18, spd: 0.036, phase: 2.1, dx: 0, dy: 0, kind: 'raft' },
            // Pool #2 (x = 4640..5520)
            { x: 4860, y: 510, w: 190, baseX: 4860, baseY: 510, moveX: 85,  moveY: 16, spd: 0.038, phase: 0.4, dx: 0, dy: 0, kind: 'raft' },
            { x: 5260, y: 475, w: 195, baseX: 5260, baseY: 475, moveX: 90,  moveY: 18, spd: 0.038, phase: 2.5, dx: 0, dy: 0, kind: 'raft' },
            // Pool #3 (x = 7660..8560)
            { x: 7890, y: 505, w: 195, baseX: 7890, baseY: 505, moveX: 95,  moveY: 18, spd: 0.040, phase: 0.2, dx: 0, dy: 0, kind: 'raft' },
            { x: 8310, y: 495, w: 195, baseX: 8310, baseY: 495, moveX: 95,  moveY: 18, spd: 0.040, phase: 2.8, dx: 0, dy: 0, kind: 'raft' }
        ];

        const branches = [
            { x: 960,  y: 350, w: 230, hasTrunk: true },
            { x: 3780, y: 345, w: 240, hasTrunk: true },
            { x: 6420, y: 350, w: 250, hasTrunk: true }
        ];

        // Fun swinging vine over Waterfall Pool #3 bonus syrup arc!
        const vines = [
            { anchorX: 8110, anchorY: 110, length: 245, angle: 0.22, vel: 0, twang: 0, twangVel: 0 }
        ];

        // Smashable Backside False Wall Bluff (#2)
        const cliffBluffs = [
            {
                id: 'flume_bonus2',
                x: 8600, w: 500, topY: 440, floorY: 575,
                rampLeft: true, rampW: 150,
                falseWall: true, smashed: false,
                entryX: 9085, entryY: 575, solidWallX: 9015
            }
        ];

        const tires = [
            { x: 860,  y: gy(860),  squash: 0, power: 16.4 },
            { x: 3660, y: gy(3660), squash: 0, power: 16.4 },
            { x: 6280, y: gy(6280), squash: 0, power: 16.6 }
        ];

        const secretMounds = [
            { x: 4080, y: gy(4080), triggered: false, reward: 'heart_boost', hinted: false },
            { x: 9620, y: gy(9620), triggered: false, reward: 'steel_keg', hinted: false }
        ];

        const barrels = [
            { kind: 'oak',   x: 340,  y: gy(340) - 26,  picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 340,  sy: gy(340) - 26,  rTimer: 0 },
            { kind: 'steel', x: 5820, y: gy(5820) - 28, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 5820, sy: gy(5820) - 28, rTimer: 0 },
            { kind: 'oak',   x: 9260, y: gy(9260) - 26, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 9260, sy: gy(9260) - 26, rTimer: 0 }
        ];

        const specialBarrels = [
            { kind: 'tag',  x: 3900, y: 345 - 70,      used: false },
            { kind: 'star', x: 4420, y: gy(4420) - 78, used: false },
            { kind: 'tag',  x: 6540, y: 350 - 70,      used: false }
        ];

        const enemies = [
            { kind: 'beetle',    x: 1380, y: gy(1380), minX: 1120, maxX: 1680, vx: -1.7, alive: true, animT: 0 },
            { kind: 'hornet',    x: 2260, y: 335, baseY: 335, minX: 2140, maxX: 2380, vx: 0.9, ampY: 32, spiky: true, alive: true, animT: 0.3 },
            { kind: 'mole',      x: 3520, y: gy(3520), minX: 3340, maxX: 3780, vx: -1.8, alive: true, animT: 0.7 },
            { kind: 'owl',       x: 5060, y: 290, baseY: 290, minX: 4820, maxX: 5300, vx: -2.0, ampY: 30, alive: true, animT: 0.4 },
            { kind: 'spikeball', x: 6820, y: gy(6820), minX: 6540, maxX: 7160, vx: -1.8, baseSpd: 1.8, chargeSpd: 5.2, alive: true, animT: 1.1 },
            { kind: 'beetle',    x: 7420, y: gy(7420), minX: 7220, maxX: 7600, vx: -1.7, alive: true, animT: 0.2 },
            { kind: 'hornet',    x: 8100, y: 365, baseY: 365, minX: 8000, maxX: 8200, vx: 0.8, ampY: 34, spiky: true, alive: true, animT: 1.5 },
            { kind: 'spikeball', x: 8840, y: 440,      minX: 8700, maxX: 9040, vx: -1.8, baseSpd: 1.8, chargeSpd: 5.2, alive: true, animT: 0.6 },
            { kind: 'owl',       x: 9820, y: 255, baseY: 255, minX: 9580, maxX: 10060, vx: -2.1, ampY: 28, alive: true, animT: 0.9 }
        ];

        // EXACT 30 Overworld Maple Syrup Jugs (+ 10 Waterfall Cave + 10 Bonus #2 = EXACT 50/50!)
        const acorns = [];
        syrupArc(acorns, 660,  1140, 445, 35, 4);  // 4 Flume Chute #1 rush
        syrupArc(acorns, 1980, 2560, 415, 70, 4);  // 4 Waterfall Pool #1 rafts
        syrupArc(acorns, 3800, 4000, 280, 30, 3);  // 3 Mid-canyon canopy
        syrupArc(acorns, 4760, 5380, 395, 75, 5);  // 5 Waterfall Pool #2 rafts
        syrupArc(acorns, 5860, 6340, 440, 45, 4);  // 4 Grand Flume Express
        syrupArc(acorns, 6440, 6660, 285, 30, 3);  // 3 Upper branch
        syrupArc(acorns, 7840, 8380, 370, 85, 5);  // 5 Waterfall Pool #3 vine/rafts
        syrupArc(acorns, 9820, 10040, 435, 45, 2); // 2 Finish basin -> 30 total!

        const letters = [
            { char: 'G', x: 1075, y: 260, got: false },
            { char: 'O', x: 5060, y: 345, got: false },
            { char: 'D', x: 8110, y: 265, got: false }
            // 'L' is hidden inside Secret Cave #2!
        ];

        const ferns = [];
        for (let x = 220; x < 10380; x += 500) {
            const g = sampleTerrain(segments, x);
            if (g) ferns.push({ x, y: g.y, scale: 0.8 + ((x * 5) % 5) * 0.08, flip: (x % 1000 === 0) });
        }

        return {
            code: '2-3',
            name: 'Log Flume Falls',
            theme: 'logflume',
            length: 10540,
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
            vines,
            cannons: [],
            flumeStreams,
            waterfalls,
            movingPlatforms,
            sawblades: [],
            branches,
            cliffBluffs,
            bonusPortals: [],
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

    window.buildLevel2_3 = buildLevel2_3;
})();
