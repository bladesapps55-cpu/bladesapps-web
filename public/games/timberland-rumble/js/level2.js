// ============================================================================
// TIMBERLAND RUMBLE v5.0 — LEVEL 1-2: ROPEY RAMPAGE (HANDCRAFTED)
// Modeled beat-for-beat on SNES Donkey Kong Country 1-2 (Ropey Rampage):
//  • Dramatic Midnight Jungle Thunderstorm (rain + lightning flashes + thunder)
//    that breaks into a GOLDEN SUNRISE on the final stretch!
//  • 9 Silky Curved Swinging Jungle Vines across misty ravines
//  • Rolling Spikeballs (Army), Spiky Hornets (Zinger), & Hidden Ground-Slaps
//  • 2 Secret Bonus Caves (Bonus Blast Barrel Shortcut + Backside False Wall!)
// ============================================================================
(() => {
    function createTerrainSegments() {
        return [
            // STRETCH 1: Stormy Opening Ridge -> First Spikeball & 'G' -> Vine #1 Launch
            {
                points: [
                    { x: 0,    y: 545 },
                    { x: 380,  y: 545 },
                    { x: 760,  y: 515 },
                    { x: 1180, y: 530 },
                    { x: 1520, y: 505 }, // Launch lip for Vine #1!
                    { x: 1620, y: 505 }
                ]
            },
            // STRETCH 2: Treetop Knoll between Vine #1 and Double-Vine Ravine #2/#3
            {
                points: [
                    { x: 2040, y: 525 },
                    { x: 2380, y: 550 },
                    { x: 2740, y: 515 }, // Launch lip for Twin Vines #2 & #3!
                    { x: 2860, y: 515 }
                ]
            },
            // STRETCH 3: High Treetop Clearing ('O' + Hidden Bonus Cannon Shortcut!)
            {
                points: [
                    { x: 3680, y: 525 },
                    { x: 4060, y: 500 },
                    { x: 4460, y: 540 },
                    { x: 4780, y: 515 }  // Launch for Vine #4
                ]
            },
            // STRETCH 4: Midpoint Star Checkpoint -> Hornet Canopy -> False-Wall Bluff!
            {
                points: [
                    { x: 5240, y: 525 }, // Star Barrel Checkpoint!
                    { x: 5620, y: 545 },
                    { x: 6040, y: 515 },
                    { x: 6420, y: 575 },
                    { x: 7180, y: 575 }, // Lower backside hollow for Secret Cave #2 False Wall!
                    { x: 7420, y: 540 }  // Launch for Twin Storm-to-Sunrise Vines!
                ]
            },
            // STRETCH 5: GOLDEN SUNRISE FINALE! (Storm clears -> warm dawn rays!)
            {
                points: [
                    { x: 8220, y: 530 }, // Sunrise landing ridge!
                    { x: 8560, y: 505 }  // Final twin Sunrise Vines launch!
                ]
            },
            // STRETCH 6: Sunlit Dawn Exit Hilltop!
            {
                points: [
                    { x: 9380, y: 515 },
                    { x: 9740, y: 495 },
                    { x: 10200, y: 495 }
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
            list.push({ x: Math.round(startX + (endX - startX) * t), y: Math.round(baseY - Math.sin(t * Math.PI) * peakH), got: false });
        }
    }

    function createCaveRooms() {
        return {
            rope_bonus1: {
                id: 'rope_bonus1',
                title: 'BONUS CAVE #1 — THUNDER SHORTCUT VAULT',
                subtitle: 'Hidden below the O treetops! Grab the Maple Syrup!',
                width: 1240,
                floorY: 580,
                entryX: 160,
                exitX: 1125,
                returnX: 5340, // Authentic DKC Ropey Rampage shortcut right to the Star Checkpoint!
                returnY: 470,
                theme: 'crystal',
                tires: [
                    { x: 380, y: 580, squash: 0, power: 16.5 },
                    { x: 740, y: 580, squash: 0, power: 16.5 }
                ],
                cannons: [],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 6; i++) a.push({ x: 280 + i * 125, y: 310 + Math.sin(i * 0.9) * 40, got: false });
                    for (let i = 0; i < 4; i++) a.push({ x: 380 + i * 140, y: 465, got: false });
                    return a; // Exact 10 jugs!
                })(),
                letters: [],
                artifact: null,
                discovered: false
            },
            rope_bonus2: {
                id: 'rope_bonus2',
                title: 'BONUS CAVE #2 — STORMLIGHT GROTTO',
                subtitle: 'Hidden behind the storm cliff — Mountain Bike inside!',
                width: 1260,
                floorY: 585,
                entryX: 1040,
                exitX: 1145,
                returnX: 7070,
                returnY: 530,
                theme: 'emerald',
                tires: [
                    { x: 320, y: 585, squash: 0, power: 16.5 },
                    { x: 860, y: 585, squash: 0, power: 16.5 }
                ],
                cannons: [
                    { x: 430, y: 300, angle: -0.20, baseAngle: -0.20, sweep: 0.42, speed: 0.048, power: 15.5, cooldown: 0 }
                ],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 6; i++) {
                        const ang = (i / 6) * Math.PI * 2;
                        a.push({ x: Math.round(640 + Math.cos(ang) * 90), y: Math.round(285 + Math.sin(ang) * 70), got: false });
                    }
                    for (let i = 0; i < 4; i++) a.push({ x: 440 + i * 105, y: 515, got: false });
                    return a; // Exact 10 jugs!
                })(),
                letters: [
                    { char: 'L', x: 640, y: 285, got: false }
                ],
                artifact: { id: 'mtb', x: 255, y: 270, got: false },
                discovered: false
            }
        };
    }

    function buildLevel2() {
        const segments = createTerrainSegments();
        const gy = (x) => {
            const s = sampleTerrain(segments, x);
            return s ? Math.round(s.y) : 540;
        };

        // Lush Storm-Swaying Curved Jungle Vines across the canyons!
        const vines = [
            // Canyon 1 (x = 1620..2040): Single friendly teaching vine!
            { anchorX: 1830, anchorY: 110, length: 300, angle: 0.28, vel: 0, twang: 0, twangVel: 0 },
            // Canyon 2 (x = 2860..3680): Classic DKC double vine swing chain!
            { anchorX: 3110, anchorY: 105, length: 305, angle: 0.32, vel: 0, twang: 0, twangVel: 0 },
            { anchorX: 3440, anchorY: 100, length: 300, angle: -0.28, vel: 0, twang: 0, twangVel: 0 },
            // Canyon 3 (x = 4780..5240): Vine leading into the Midpoint Star Checkpoint!
            { anchorX: 5010, anchorY: 105, length: 300, angle: 0.25, vel: 0, twang: 0, twangVel: 0 },
            // High Bonus Vine above Hornet Valley (x = 5820)
            { anchorX: 5830, anchorY: 95,  length: 265, angle: -0.22, vel: 0, twang: 0, twangVel: 0 },
            // Canyon 4 (x = 7420..8220): Dramatic Storm-Break Twin Vines into Sunrise!
            { anchorX: 7675, anchorY: 105, length: 305, angle: 0.30, vel: 0, twang: 0, twangVel: 0 },
            { anchorX: 7985, anchorY: 100, length: 300, angle: -0.25, vel: 0, twang: 0, twangVel: 0 },
            // Canyon 5 (x = 8560..9380): Glorious Golden Sunrise Finale Twin Vines through 'D'!
            { anchorX: 8820, anchorY: 100, length: 300, angle: 0.32, vel: 0, twang: 0, twangVel: 0 },
            { anchorX: 9145, anchorY: 95,  length: 295, angle: -0.28, vel: 0, twang: 0, twangVel: 0 }
        ];

        // Treetop Canopy Branches
        const branches = [
            { x: 960,  y: 340, w: 230, hasTrunk: true },
            { x: 2220, y: 345, w: 245, hasTrunk: true },
            { x: 3920, y: 315, w: 260, hasTrunk: true }, // High canopy with 'O'!
            { x: 5560, y: 345, w: 220, hasTrunk: true },
            { x: 5980, y: 310, w: 235, hasTrunk: true }
        ];

        // Hidden Backside False-Wall Bluff (Secret Cave #2!)
        const cliffBluffs = [
            {
                id: 'rope_bonus2',
                x: 6460, w: 500, topY: 440, floorY: 575,
                rampLeft: true, rampW: 150,
                falseWall: true, smashed: false,
                entryX: 6945, entryY: 575, solidWallX: 6875
            }
        ];

        // Hidden Bonus Blast Barrel (Shortcut Cave #1 — tucked below 'O' treetops!)
        const bonusPortals = [
            { x: 4380, y: 470, caveId: 'rope_bonus1', label: 'BONUS' }
        ];

        const tires = [
            { x: 865,  y: gy(865),  squash: 0, power: 16.0 },
            { x: 3820, y: gy(3820), squash: 0, power: 16.4 },
            { x: 5470, y: gy(5470), squash: 0, power: 16.0 }
        ];

        const secretMounds = [
            { x: 2420, y: gy(2420), triggered: false, reward: 'heart_boost', hinted: false },
            { x: 6160, y: gy(6160), triggered: false, reward: 'steel_keg', hinted: false }
        ];

        const barrels = [
            { kind: 'oak', x: 580,  y: gy(580) - 26,  picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 580,  sy: gy(580) - 26,  rTimer: 0 },
            { kind: 'oak', x: 4040, y: 315 - 26,      picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 4040, sy: 315 - 26,      rTimer: 0 },
            { kind: 'oak', x: 7160, y: gy(7160) - 26, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 7160, sy: gy(7160) - 26, rTimer: 0 }
        ];

        const specialBarrels = [
            { kind: 'tag',  x: 2560, y: gy(2560) - 74, used: false },
            { kind: 'star', x: 5320, y: gy(5320) - 78, used: false },
            { kind: 'tag',  x: 8340, y: gy(8340) - 74, used: false }
        ];

        // Enemies: Rolling Spikeballs (Army), Spiky Hornets (Zinger), Timber Beetles, & Iron Ravens!
        const enemies = [
            { kind: 'spikeball', x: 1020, y: gy(1020), minX: 740,  maxX: 1320, vx: -1.6, baseSpd: 1.6, chargeSpd: 5.2, alive: true, animT: 0 },
            { kind: 'beetle',    x: 1380, y: gy(1380), minX: 1220, maxX: 1500, vx: -1.5, alive: true, animT: 0.4 },
            { kind: 'hornet',    x: 2010, y: 325, baseY: 325, minX: 1960, maxX: 2060, vx: 0.8, ampY: 42, spiky: true, alive: true, animT: 0 },
            { kind: 'spikeball', x: 2520, y: gy(2520), minX: 2140, maxX: 2700, vx: -1.7, baseSpd: 1.7, chargeSpd: 5.4, alive: true, animT: 1.1 },
            { kind: 'hornet',    x: 3280, y: 295, baseY: 295, minX: 3240, maxX: 3320, vx: 0.6, ampY: 54, spiky: true, alive: true, animT: 0.8 },
            { kind: 'beetle',    x: 4160, y: gy(4160), minX: 3860, maxX: 4320, vx: -1.6, alive: true, animT: 0.2 },
            { kind: 'spikeball', x: 4580, y: gy(4580), minX: 4380, maxX: 4720, vx: -1.8, baseSpd: 1.8, chargeSpd: 5.5, alive: true, animT: 2.0 },
            { kind: 'hornet',    x: 5790, y: 375, baseY: 375, minX: 5640, maxX: 5940, vx: 1.4, ampY: 22, spiky: true, alive: true, animT: 1.5 },
            { kind: 'raven',     x: 6160, y: 205, baseY: 205, minX: 5940, maxX: 6360, vx: -1.8, alive: true, animT: 0.5, dropCD: 95 },
            { kind: 'spikeball', x: 7220, y: gy(7220), minX: 7020, maxX: 7380, vx: -1.8, baseSpd: 1.8, chargeSpd: 5.5, alive: true, animT: 0.9 },
            { kind: 'hornet',    x: 7830, y: 310, baseY: 310, minX: 7790, maxX: 7870, vx: 0.7, ampY: 48, spiky: true, alive: true, animT: 2.2 },
            { kind: 'beetle',    x: 8420, y: gy(8420), minX: 8260, maxX: 8520, vx: -1.6, alive: true, animT: 1.4 },
            { kind: 'hornet',    x: 8980, y: 345, baseY: 345, minX: 8940, maxX: 9020, vx: 0.6, ampY: 44, spiky: true, alive: true, animT: 0.3 }
        ];

        // Exact 30 Overworld Maple Syrup Jugs (+ 10 Bonus Cave #1 + 10 Bonus Cave #2 = EXACT 50/50!)
        const acorns = [];
        syrupArc(acorns, 660, 1080, 445, 75, 4);   // 4
        syrupArc(acorns, 1680, 1980, 385, 85, 4);  // 4 Vine #1
        syrupArc(acorns, 2940, 3600, 375, 95, 5);  // 5 Twin Vines
        syrupArc(acorns, 3940, 4200, 255, 35, 3);  // 3 Treetop
        syrupArc(acorns, 4860, 5160, 380, 80, 3);  // 3 Vine #4
        syrupArc(acorns, 6600, 6900, 385, 35, 3);  // 3 Over bluff
        syrupArc(acorns, 7540, 8140, 375, 95, 4);  // 4 Storm-break vines
        syrupArc(acorns, 8700, 9280, 355, 105, 4); // 4 Sunrise finale -> 30 total!

        const letters = [
            { char: 'G', x: 1100, y: 265, got: false }, // Early treetop right before Vine #1
            { char: 'O', x: 4050, y: 225, got: false }, // High canopy right above Bonus Cannon #1
            { char: 'D', x: 8980, y: 215, got: false }  // Soaring over the Golden Sunrise twin vines!
            // 'L' is inside Secret Cave #2!
        ];

        const ferns = [];
        const fernXs = [260, 620, 1140, 1460, 2180, 2660, 3780, 4260, 4640, 5400, 5880, 6360, 7280, 8360, 9560, 10040];
        for (let i = 0; i < fernXs.length; i++) {
            ferns.push({ x: fernXs[i], y: gy(fernXs[i]) + 8, scale: 0.78 + (i % 3) * 0.16, flip: i % 2 === 1 });
        }

        return {
            code: '1-2',
            name: 'Ropey Rampage',
            theme: 'storm_sunrise',
            length: 10200,
            spawnX: 160,
            spawnY: gy(160) - 38,
            treehouseX: null,
            treehouseY: null,
            exitX: 9880,
            exitY: gy(9880),
            exitSpun: false,
            exitSpinTimer: 0,
            checkpoint: null,
            segments,
            sampleTerrain: (x) => sampleTerrain(segments, x),
            vines,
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

    window.buildLevel2 = buildLevel2;
})();
