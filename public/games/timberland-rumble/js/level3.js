// ============================================================================
// TIMBERLAND RUMBLE v5.0 — LEVEL 1-3: CRITTER CAVERN (HANDCRAFTED)
// Modeled beat-for-beat on SNES Donkey Kong Country 1-3 (Reptile Rumble):
//  • First Full Subterranean Crystal & Timber Cavern Level!
//  • Bouncy Half-Buried Cavern Tires + Multi-Tiered Rocky Steps + Sunken Pits
//  • Slithering Cavern Vipers (Slippa), Hopping Critters, & Spiky Hornets (Zinger)
//  • 3 Classic Secret Bonus Caves (2 Smashable False Walls + 1 High Bonus Barrel!)
// ============================================================================
(() => {
    function createTerrainSegments() {
        return [
            // STRETCH 1: Cavern Entrance -> First Viper Pit -> Stepped Bluff #1 ('G' & False Wall #1!)
            {
                points: [
                    { x: 0,    y: 555 },
                    { x: 460,  y: 555 },
                    { x: 640,  y: 615 }, // Sunken Viper Pit #1!
                    { x: 960,  y: 615 },
                    { x: 1120, y: 550 },
                    { x: 1860, y: 585 }, // Lower cavern trail running into False Wall #1!
                    { x: 2220, y: 550 },
                    { x: 2560, y: 530 }  // Chasm #1 Tire Launch
                ]
            },
            // STRETCH 2: Multi-Tiered Tire Climb -> Spiky Hornet Guarding 'O' & High Bonus #2!
            {
                points: [
                    { x: 2820, y: 565 },
                    { x: 3200, y: 565 },
                    { x: 3480, y: 510 },
                    { x: 3820, y: 575 }, // Tire Valley #2
                    { x: 4220, y: 575 },
                    { x: 4560, y: 505 },
                    { x: 4880, y: 525 }  // Chasm #2 Launch
                ]
            },
            // STRETCH 3: Star Barrel Checkpoint -> Double Viper Pits ('L') -> False Wall #3 Bluff!
            {
                points: [
                    { x: 5160, y: 535 }, // Star Checkpoint!
                    { x: 5560, y: 535 },
                    { x: 5720, y: 610 }, // Sunken Viper Pit #2 ('L' above!)
                    { x: 6140, y: 610 },
                    { x: 6320, y: 535 },
                    { x: 6680, y: 575 },
                    { x: 7060, y: 585 },
                    { x: 7860, y: 585 }, // Backside hollow for False Wall #3!
                    { x: 8140, y: 555 }  // Chasm #3 Tire Launch!
                ]
            },
            // STRETCH 4: Final Stalactite Archway Dash -> 'D' Tire Vault -> Cavern Exit Signpost!
            {
                points: [
                    { x: 8460, y: 565 },
                    { x: 8880, y: 585 }, // High Tire Vault through 'D'!
                    { x: 9340, y: 535 },
                    { x: 9740, y: 510 },
                    { x: 10300, y: 510 }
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
            cavern_bonus1: {
                id: 'cavern_bonus1',
                title: 'BONUS CAVE #1 — STALACTITE DASH',
                subtitle: 'Smashed open beneath the G bluff! Grab the Syrup haul!',
                width: 1220,
                floorY: 575,
                entryX: 1020,
                exitX: 1125,
                returnX: 1850,
                returnY: 535,
                theme: 'amber',
                tires: [
                    { x: 640, y: 575, squash: 0, power: 16.2 }
                ],
                cannons: [],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 5; i++) a.push({ x: 250 + i * 140, y: 495 - (i % 2) * 44, got: false });
                    for (let i = 0; i < 3; i++) a.push({ x: 520 + i * 110, y: 295, got: false });
                    return a; // Exact 8 jugs!
                })(),
                letters: [],
                artifact: null,
                discovered: false
            },
            cavern_bonus2: {
                id: 'cavern_bonus2',
                title: 'BONUS CAVE #2 — AUTO-BLAST CRYSTAL CHAMBER',
                subtitle: 'Fire between the cavern blast barrels for Syrup gold!',
                width: 1280,
                floorY: 585,
                entryX: 165,
                exitX: 1155,
                returnX: 4620,
                returnY: 455,
                theme: 'crystal',
                tires: [
                    { x: 295, y: 585, squash: 0, power: 16.8 },
                    { x: 920, y: 585, squash: 0, power: 16.5 }
                ],
                cannons: [
                    { x: 410, y: 315, angle: -0.22, baseAngle: -0.22, sweep: 0.45, speed: 0.048, power: 15.8, cooldown: 0 },
                    { x: 760, y: 270, angle: 0.18,  baseAngle: 0.18,  sweep: 0.45, speed: 0.052, power: 15.4, cooldown: 0 }
                ],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 5; i++) {
                        const ang = (i / 5) * Math.PI * 2;
                        a.push({ x: Math.round(590 + Math.cos(ang) * 96), y: Math.round(285 + Math.sin(ang) * 74), got: false });
                    }
                    for (let i = 0; i < 3; i++) a.push({ x: 470 + i * 120, y: 515, got: false });
                    return a; // Exact 8 jugs!
                })(),
                letters: [],
                artifact: null,
                discovered: false
            },
            cavern_bonus3: {
                id: 'cavern_bonus3',
                title: 'BONUS CAVE #3 — BOUNCY TIRE TREASURY',
                subtitle: "Hidden behind False Wall #3 — Miner's Lantern inside!",
                width: 1260,
                floorY: 585,
                entryX: 1030,
                exitX: 1140,
                returnX: 7740,
                returnY: 535,
                theme: 'emerald',
                tires: [
                    { x: 780, y: 585, squash: 0, power: 17.2 },
                    { x: 520, y: 585, squash: 0, power: 17.2 },
                    { x: 260, y: 585, squash: 0, power: 17.2 }
                ],
                cannons: [],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 4; i++) a.push({ x: 320 + i * 140, y: 260 + Math.sin(i * 0.9) * 35, got: false });
                    for (let i = 0; i < 4; i++) a.push({ x: 350 + i * 140, y: 400, got: false });
                    return a; // Exact 8 jugs!
                })(),
                letters: [],
                artifact: { id: 'lantern', x: 235, y: 265, got: false },
                discovered: false
            }
        };
    }

    function buildLevel3() {
        const segments = createTerrainSegments();
        const gy = (x) => {
            const s = sampleTerrain(segments, x);
            return s ? Math.round(s.y) : 560;
        };

        // Timber Mine & Cavern Ledges (multi-tiered vertical cave steps!)
        const branches = [
            { x: 2940, y: 415, w: 225, hasTrunk: true },
            { x: 3260, y: 315, w: 235, hasTrunk: true },
            { x: 3960, y: 375, w: 215, hasTrunk: true },
            { x: 4280, y: 265, w: 230, hasTrunk: true }, // High ledge leading to Bonus Barrel #2!
            { x: 5820, y: 375, w: 220, hasTrunk: true }, // Above Viper Pit #2 ('L'!)
            { x: 6620, y: 385, w: 230, hasTrunk: true },
            { x: 8960, y: 345, w: 240, hasTrunk: true }  // Final vault platform!
        ];

        // 2 Smashable Backside False Cavern Walls (Reptile Rumble's classic barrel-wall secrets!)
        const cliffBluffs = [
            {
                id: 'cavern_bonus1',
                x: 1240, w: 495, topY: 445, floorY: 585,
                rampLeft: true, rampW: 150,
                falseWall: true, smashed: false,
                entryX: 1720, entryY: 585, solidWallX: 1650
            },
            {
                id: 'cavern_bonus3',
                x: 7140, w: 495, topY: 445, floorY: 585,
                rampLeft: true, rampW: 150,
                falseWall: true, smashed: false,
                entryX: 7620, entryY: 585, solidWallX: 7550
            }
        ];

        // Hidden High Bonus Blast Barrel #2 (bounce up from the 'O' tire tower!)
        const bonusPortals = [
            { x: 4455, y: 195, caveId: 'cavern_bonus2', label: 'BONUS' }
        ];

        // 11 Iconic Half-Buried & Tiered Cavern Rubber Tires!
        const tires = [
            { x: 800,  y: gy(800),  squash: 0, power: 16.5 }, // Launches out of Viper Pit #1!
            { x: 2490, y: gy(2490), squash: 0, power: 16.8 }, // Launches across Chasm #1!
            { x: 2880, y: gy(2880), squash: 0, power: 16.2 }, // Climbs onto Tier 1
            { x: 3180, y: gy(3180), squash: 0, power: 16.8 }, // Climbs onto Tier 2
            { x: 3910, y: gy(3910), squash: 0, power: 16.4 }, // Launches toward 'O'
            { x: 4160, y: gy(4160), squash: 0, power: 17.4 }, // Launches high up to Bonus #2 ledge!
            { x: 4820, y: gy(4820), squash: 0, power: 16.8 }, // Vaults Chasm #2 to Star Checkpoint!
            { x: 5930, y: gy(5930), squash: 0, power: 16.8 }, // Launches out of Viper Pit #2 to 'L'!
            { x: 8080, y: gy(8080), squash: 0, power: 17.0 }, // Vaults Chasm #3!
            { x: 8880, y: gy(8880), squash: 0, power: 17.4 }  // Final 'D' vault!
        ];

        const secretMounds = [
            { x: 3560, y: gy(3560), triggered: false, reward: 'heart_boost', hinted: false },
            { x: 6440, y: gy(6440), triggered: false, reward: 'steel_keg', hinted: false }
        ];

        // Barrels strategically placed near BOTH false walls & Spiky Hornets!
        const barrels = [
            { kind: 'oak',   x: 1965, y: gy(1965) - 26, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 1965, sy: gy(1965) - 26, rTimer: 0 },
            { kind: 'oak',   x: 3340, y: 315 - 26,      picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 3340, sy: 315 - 26,      rTimer: 0 },
            { kind: 'oak',   x: 7815, y: gy(7815) - 26, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 7815, sy: gy(7815) - 26, rTimer: 0 },
            { kind: 'steel', x: 8620, y: gy(8620) - 28, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 8620, sy: gy(8620) - 28, rTimer: 0 }
        ];

        const specialBarrels = [
            { kind: 'tag',  x: 3440, y: 315 - 70,      used: false },
            { kind: 'star', x: 5260, y: gy(5260) - 78, used: false },
            { kind: 'tag',  x: 8560, y: gy(8560) - 74, used: false }
        ];

        // Enemies: Slithering Cavern Vipers (Slippa), Hopping Critters, Spiky Hornets (Zinger), & Spikeballs!
        const enemies = [
            { kind: 'viper',     x: 740,  y: gy(740),  minX: 650,  maxX: 930,  vx: -1.45, alive: true, animT: 0 },
            { kind: 'hopper',    x: 1520, y: 445,      minX: 1410, maxX: 1690, vx: -1.4,  vy: 0, baseY: 445, hopCD: 55, alive: true, animT: 0 },
            { kind: 'viper',     x: 2200, y: gy(2200), minX: 2040, maxX: 2380, vx: -1.55, alive: true, animT: 1.2 },
            { kind: 'hornet',    x: 3080, y: 295, baseY: 295, minX: 3020, maxX: 3140, vx: 0.7, ampY: 38, spiky: true, alive: true, animT: 0.3 },
            { kind: 'hopper',    x: 3600, y: gy(3600), minX: 3460, maxX: 3740, vx: -1.5,  vy: 0, baseY: gy(3600), hopCD: 60, alive: true, animT: 0.6 },
            { kind: 'hornet',    x: 4160, y: 335, baseY: 335, minX: 4120, maxX: 4200, vx: 0.6, ampY: 58, spiky: true, alive: true, animT: 1.4 },
            { kind: 'viper',     x: 5820, y: gy(5820), minX: 5730, maxX: 6090, vx: -1.6,  alive: true, animT: 0.5 },
            { kind: 'viper',     x: 6020, y: gy(6020), minX: 5760, maxX: 6120, vx: 1.5,   alive: true, animT: 2.1 },
            { kind: 'hopper',    x: 6820, y: gy(6820), minX: 6680, maxX: 7020, vx: -1.55, vy: 0, baseY: gy(6820), hopCD: 50, alive: true, animT: 1.0 },
            { kind: 'spikeball', x: 7420, y: 445,      minX: 7300, maxX: 7600, vx: -1.65, baseSpd: 1.65, chargeSpd: 4.8, alive: true, animT: 0.8 },
            { kind: 'hornet',    x: 8260, y: 345, baseY: 345, minX: 8210, maxX: 8310, vx: 0.7, ampY: 52, spiky: true, alive: true, animT: 1.9 },
            { kind: 'viper',     x: 9440, y: gy(9440), minX: 9320, maxX: 9660, vx: -1.7,  alive: true, animT: 0.2 },
            { kind: 'hopper',    x: 9660, y: gy(9660), minX: 9500, maxX: 9800, vx: -1.6,  vy: 0, baseY: gy(9660), hopCD: 55, alive: true, animT: 1.6 }
        ];

        // Exact 26 Overworld Maple Syrup Jugs (+ 8 Bonus #1 + 8 Bonus #2 + 8 Bonus #3 = EXACT 50/50!)
        const acorns = [];
        syrupArc(acorns, 650, 960, 485, 85, 3);    // 3
        syrupArc(acorns, 1420, 1680, 385, 40, 2);  // 2
        syrupArc(acorns, 2500, 2860, 445, 125, 3); // 3
        syrupArc(acorns, 2960, 3220, 355, 45, 2);  // 2
        syrupArc(acorns, 3880, 4220, 465, 95, 3);  // 3
        syrupArc(acorns, 4830, 5200, 440, 125, 3); // 3
        syrupArc(acorns, 5740, 6140, 485, 95, 3);  // 3
        syrupArc(acorns, 7300, 7580, 385, 40, 2);  // 2
        syrupArc(acorns, 8100, 8480, 445, 130, 2); // 2
        syrupArc(acorns, 8920, 9320, 435, 145, 3); // 3 -> 26 total!

        const letters = [
            { char: 'G', x: 1550, y: 325, got: false }, // Above Bluff #1 (False Wall #1 sits right beneath its backside!)
            { char: 'O', x: 4060, y: 245, got: false }, // Guarded by vertical Hornet near Bonus #2!
            { char: 'L', x: 5930, y: 275, got: false }, // Above sunken Viper Pit #2 past Star Checkpoint!
            { char: 'D', x: 9080, y: 215, got: false }  // Final Cavern Tire Vault!
        ];

        return {
            code: '1-3',
            name: 'Critter Cavern',
            theme: 'cavern',
            length: 10300,
            spawnX: 160,
            spawnY: gy(160) - 38,
            treehouseX: null,
            treehouseY: null,
            exitX: 9960,
            exitY: gy(9960),
            exitSpun: false,
            exitSpinTimer: 0,
            checkpoint: null,
            segments,
            sampleTerrain: (x) => sampleTerrain(segments, x),
            vines: [],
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
            totalSecrets: 3
        };
    }

    window.buildLevel3 = buildLevel3;
})();
