// ============================================================================
// TIMBERLAND RUMBLE v9.0 — LEVEL 1-1 REMASTER: CANOPY HIJINXS (TRUE DKC FLOW!)
// Rebuilt from the ground up to match SNES Donkey Kong Country 1-1 rhythm:
//  • Dramatic Rollercoaster Hills & Dual High/Low Canopy Express Routes!
//  • Zero Empty Dead Zones — Constant Barrel Strikes, Bounce Chains & Secrets!
//  • Iconic Steep Steel Keg Bowling & SURFING Hill (x5+ Mega Strikes!)
//  • Thrilling Buck the Moose Stampede + 2 Smashable Backside Secret Caves!
//  • Exact 50/50 Maple Syrup Jugs (30 Overworld + 10 Cave #1 + 10 Cave #2)
// ============================================================================
(() => {
    function createTerrainSegments() {
        return [
            // STRETCH 1: Vault -> Beaver Dam Clearing -> Rolling Meadow -> Steep Steel Keg Bowling Hill -> Canyon #1!
            {
                points: [
                    { x: 0,    y: 555 },
                    { x: 240,  y: 555 }, // Smooth walk straight left into Barnaby's Syrup & Trophy Vault!
                    { x: 560,  y: 555 }, // Flat emerald clearing for Barnaby's Beaver Dam Lodge
                    { x: 820,  y: 492 }, // Opening crest — hurl Oak Barrel downhill for instant x3 Strike!
                    { x: 1180, y: 568 }, // Meadow valley dip
                    { x: 1460, y: 525 },
                    { x: 1700, y: 458 }, // Slap Knoll Peak — Downward Syrup Arrow & Steel Keg Mound!
                    { x: 2060, y: 520 }, // Sweeping downhill Steel Keg bowling & surfing slope!
                    { x: 2460, y: 590 }, // Valley floor — barrel smash zone!
                    { x: 2760, y: 565 },
                    { x: 2980, y: 515 }  // Canyon #1 Launch Lip (x = 2980..3190)
                ]
            },
            // STRETCH 2: Twin-Canopy Raven Valley -> Star Checkpoint Ridge -> Buck Stampede -> Mid-Jungle Bluff #1!
            {
                points: [
                    { x: 3190, y: 530 },
                    { x: 3520, y: 585 }, // Dramatic Raven Valley floor
                    { x: 3940, y: 590 },
                    { x: 4280, y: 520 }, // Climb to Star Checkpoint Knoll
                    { x: 4600, y: 485 }, // Star Checkpoint Crest!
                    { x: 4900, y: 495 }, // Buck the Moose Crate!
                    { x: 5260, y: 565 }, // Sweeping Moose Stampede Dip!
                    { x: 5580, y: 585 }, // Lower hollow leading straight into Backside Secret Cave #1!
                    { x: 6160, y: 585 },
                    { x: 6420, y: 540 }  // Canyon #2 Launch Lip (x = 6420..6640)
                ]
            },
            // STRETCH 3: Twilight Sunset Bluff #2 (Backside Cave #2) -> Dual-Path Twilight Sprint -> Grand Gorge!
            {
                points: [
                    { x: 6640, y: 590 },
                    { x: 7180, y: 590 }, // Smooth lower hollow under Sunset Bluff #2 (Hatchet Vault!)
                    { x: 7520, y: 545 }, // Twilight hill climb
                    { x: 7940, y: 565 }  // Grand Gorge Tire Launch (x = 7940..8190)
                ]
            },
            // STRETCH 4: Final Twilight Climb & Exit Signpost Hilltop!
            {
                points: [
                    { x: 8190, y: 555 },
                    { x: 8480, y: 515 },
                    { x: 8780, y: 488 },
                    { x: 9220, y: 495 }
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

    function acornArc(list, startX, endX, baseY, peakH, count) {
        for (let i = 0; i < count; i++) {
            const t = count === 1 ? 0.5 : i / (count - 1);
            const x = startX + (endX - startX) * t;
            const y = baseY - Math.sin(t * Math.PI) * peakH;
            list.push({ x: Math.round(x), y: Math.round(y), got: false });
        }
    }

    function createCaveRooms() {
        return {
            hoard: {
                id: 'hoard',
                title: "BARNABY'S SYRUP & TROPHY VAULT",
                subtitle: 'Recover all 1,000 Maple Syrups & 12 Artifacts to fill the Vault!',
                width: 1760,
                floorY: 565,
                entryX: 1550,
                exitX: 1660,
                returnX: 230,
                returnY: 515,
                theme: 'hoard',
                tires: [],
                cannons: [],
                acorns: [],
                letters: [],
                artifact: null,
                discovered: false
            },
            bonus1: {
                id: 'bonus1',
                title: 'SECRET CAVE #1 — BARREL BLAST GROTTO',
                subtitle: 'Smashed behind the Mid-Jungle Hill! Blast for the L & Maple Syrup!',
                width: 1280,
                floorY: 585,
                entryX: 1050,
                exitX: 1155,
                returnX: 6220,
                returnY: 545,
                theme: 'crystal',
                tires: [
                    { x: 890, y: 585, squash: 0, power: 16.5 },
                    { x: 310, y: 585, squash: 0, power: 16.5 }
                ],
                cannons: [
                    { x: 420, y: 310, angle: -0.25, baseAngle: -0.25, sweep: 0.45, speed: 0.045, power: 15.8, cooldown: 0 },
                    { x: 760, y: 265, angle: 0.20,  baseAngle: 0.20,  sweep: 0.45, speed: 0.05,  power: 15.2, cooldown: 0 }
                ],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 6; i++) {
                        const ang = (i / 6) * Math.PI * 2;
                        a.push({ x: Math.round(590 + Math.cos(ang) * 95), y: Math.round(285 + Math.sin(ang) * 75), got: false });
                    }
                    for (let i = 0; i < 4; i++) a.push({ x: 455 + i * 90, y: 515, got: false });
                    return a; // Exact 10 jugs!
                })(),
                letters: [
                    { char: 'L', x: 590, y: 285, got: false }
                ],
                artifact: null,
                discovered: false
            },
            bonus2: {
                id: 'bonus2',
                title: 'SECRET CAVE #2 — BACKSIDE CRYSTAL VAULT',
                subtitle: 'Smashed behind the Sunset Bluff — Lumberjack Hatchet inside!',
                width: 1240,
                floorY: 580,
                entryX: 1030,
                exitX: 1135,
                returnX: 7160,
                returnY: 550,
                theme: 'emerald',
                tires: [
                    { x: 770, y: 580, squash: 0, power: 17.0 },
                    { x: 500, y: 580, squash: 0, power: 17.0 },
                    { x: 260, y: 580, squash: 0, power: 17.0 }
                ],
                cannons: [],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 5; i++) a.push({ x: 280 + i * 115, y: 265 + Math.sin(i * 0.9) * 35, got: false });
                    for (let i = 0; i < 5; i++) a.push({ x: 310 + i * 115, y: 405, got: false });
                    return a; // Exact 10 jugs!
                })(),
                letters: [],
                artifact: { id: 'hatchet', x: 240, y: 255, got: false },
                discovered: false
            }
        };
    }

    function buildLevel1() {
        const segments = createTerrainSegments();
        const gy = (x) => {
            const s = sampleTerrain(segments, x);
            return s ? Math.round(s.y) : 550;
        };

        // CONNECTED MULTI-TIER CANOPY EXPRESS HIGHWAYS (True DKC High-Road / Low-Road Choice!)
        const branches = [
            // Beat 0: Dam Lodge Rooftop Secret Bough (bounce off Tire at x = 575!)
            { x: 165,  y: 265, w: 275, hasTrunk: true },
            // Beat 1: Opening Canopy Shortcut over Meadow Valley
            { x: 960,  y: 335, w: 225, hasTrunk: true },
            { x: 1270, y: 275, w: 235, hasTrunk: true },
            // Beat 2: High Canopy Express over the Steel Keg Bowling Hill -> Letter 'G'!
            { x: 1960, y: 295, w: 235, hasTrunk: true },
            { x: 2280, y: 235, w: 255, hasTrunk: true },
            { x: 2620, y: 310, w: 235, hasTrunk: true },
            // Beat 3: Raven Valley Soaring Canopy Highway -> Letter 'O'!
            { x: 3260, y: 345, w: 220, hasTrunk: true },
            { x: 3580, y: 275, w: 230, hasTrunk: true },
            { x: 3920, y: 235, w: 245, hasTrunk: true },
            { x: 4250, y: 315, w: 225, hasTrunk: true },
            // Beat 5: Twilight Canopy Express above the final sprint
            { x: 7260, y: 355, w: 235, hasTrunk: true },
            { x: 7590, y: 295, w: 225, hasTrunk: true },
            // Beat 6: Post-Exit Explorer Bough
            { x: 8970, y: 295, w: 215, hasTrunk: true }
        ];

        // OVERHANGING HILLSIDE CLIFF BLUFFS (Vault + 2 Smashable Backside False-Wall Secret Caves!)
        const cliffBluffs = [
            // 0. Far-Left Syrup & Trophy Vault (OPEN — walk straight left inside!)
            {
                id: 'hoard',
                x: -40, w: 205, topY: 360, floorY: 555,
                rampLeft: false, falseWall: false, smashed: true,
                entryX: 150, entryY: 555, solidWallX: 90
            },
            // 1. Mid-Jungle Raised Grassy Bluff — Smash backside with Buck or Oak Barrel!
            {
                id: 'bonus1',
                x: 5620, w: 500, topY: 445, floorY: 585,
                rampLeft: true, rampW: 155, falseWall: true, smashed: false,
                entryX: 6105, entryY: 585, solidWallX: 6035
            },
            // 2. Sunset Raised Grassy Bluff — Smash backside with Buck or Steel Keg!
            {
                id: 'bonus2',
                x: 6660, w: 420, topY: 455, floorY: 590,
                rampLeft: true, rampW: 130, falseWall: true, smashed: false,
                entryX: 7065, entryY: 590, solidWallX: 6995
            }
        ];

        // SPRINGY JUNGLE TIRES placed right at high-road launch spots & canyon lips!
        const tires = [
            { x: 575,  y: gy(575),  squash: 0, power: 16.8 }, // Launches to Lodge Rooftop Bough!
            { x: 1850, y: gy(1850), squash: 0, power: 16.6 }, // Launches onto Beat 2 Canopy Express!
            { x: 2910, y: gy(2910), squash: 0, power: 16.4 }, // Launches across Canyon #1 onto Raven Canopy!
            { x: 3790, y: gy(3790), squash: 0, power: 16.8 }, // Mid-valley bounce up to Letter 'O'!
            { x: 7865, y: gy(7865), squash: 0, power: 17.6 }, // Grand Gorge Vault through Letter 'D'!
            { x: 8915, y: gy(8915), squash: 0, power: 16.4 }  // Post-exit explorer launch!
        ];

        // HIDDEN GROUND-SLAP MOUNDS (Iconic Steel Keg at Slap Knoll + Heart Refill before Buck!)
        const secretMounds = [
            { x: 1700, y: gy(1700), triggered: false, reward: 'steel_keg',   hinted: false },
            { x: 4380, y: gy(4380), triggered: false, reward: 'heart_boost', hinted: false }
        ];

        // PLENTY OF INTERACTIVE BARRELS (True DKC constant bowling & smashing fun!)
        const barrels = [
            { kind: 'oak',   x: 780,  y: gy(780) - 26,  picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 780,  sy: gy(780) - 26,  rTimer: 0 },
            { kind: 'oak',   x: 1380, y: 275 - 26,      picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 1380, sy: 275 - 26,      rTimer: 0 },
            { kind: 'oak',   x: 2040, y: gy(2040) - 26, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 2040, sy: gy(2040) - 26, rTimer: 0 },
            { kind: 'oak',   x: 3340, y: gy(3340) - 26, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 3340, sy: gy(3340) - 26, rTimer: 0 },
            { kind: 'oak',   x: 6260, y: gy(6260) - 26, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 6260, sy: gy(6260) - 26, rTimer: 0 },
            { kind: 'steel', x: 7210, y: gy(7210) - 28, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 7210, sy: gy(7210) - 28, rTimer: 0 },
            { kind: 'oak',   x: 8320, y: gy(8320) - 26, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 8320, sy: gy(8320) - 26, rTimer: 0 }
        ];

        // STAR CHECKPOINT & PAW TAG BARRELS
        const specialBarrels = [
            { kind: 'tag',  x: 2730, y: 310 - 70,      used: false },
            { kind: 'star', x: 4600, y: gy(4600) - 78, used: false },
            { kind: 'tag',  x: 7420, y: 355 - 70,      used: false }
        ];

        // BUCK THE CHARGING MOOSE CRATE (right after Star Checkpoint!)
        const buddyCrates = [
            { x: 4860, y: gy(4860) - 38, broken: false }
        ];

        // LIVELY, RHYTHMIC DKC ENEMY SQUADS (Built for x3-x5 Roll-Chains, Bounce-Chains & Keg Strikes!)
        const enemies = [
            // Beat 1: Opening 3-Beetle bowling squad right below the Oak Barrel crest!
            { kind: 'beetle',    x: 960,  y: gy(960),  minX: 840,  maxX: 1120, vx: -1.6, alive: true, animT: 0 },
            { kind: 'beetle',    x: 1140, y: gy(1140), minX: 1000, maxX: 1320, vx: -1.7, alive: true, animT: 1.1 },
            { kind: 'beetle',    x: 1340, y: gy(1340), minX: 1200, maxX: 1520, vx: -1.6, alive: true, animT: 2.3 },
            { kind: 'raven',     x: 1540, y: 205, baseY: 205, minX: 1360, maxX: 1700, vx: -1.8, alive: true, animT: 0.4, dropCD: 100 },

            // Beat 2: Iconic 5-Enemy Steel Keg Bowling & Surfing Hill!
            { kind: 'beetle',    x: 2090, y: gy(2090), minX: 1940, maxX: 2240, vx: -1.65, alive: true, animT: 0.2 },
            { kind: 'beetle',    x: 2260, y: gy(2260), minX: 2120, maxX: 2420, vx: -1.75, alive: true, animT: 1.5 },
            { kind: 'beetle',    x: 2440, y: gy(2440), minX: 2300, maxX: 2600, vx: -1.70, alive: true, animT: 2.4 },
            { kind: 'beetle',    x: 2610, y: gy(2610), minX: 2470, maxX: 2760, vx: -1.80, alive: true, animT: 0.8 },
            { kind: 'spikeball', x: 2780, y: gy(2780), minX: 2640, maxX: 2920, vx: -1.6,  baseSpd: 1.6, chargeSpd: 4.8, alive: true, animT: 0.5 },
            { kind: 'raven',     x: 2410, y: 155, baseY: 155, minX: 2220, maxX: 2620, vx: -1.85, alive: true, animT: 0.9, dropCD: 95 },

            // Beat 3: Raven Valley — Bouncers & Swoopers along both High & Low roads!
            { kind: 'beetle',    x: 3480, y: gy(3480), minX: 3300, maxX: 3680, vx: -1.7, alive: true, animT: 0.3 },
            { kind: 'hopper',    x: 3720, y: gy(3720), minX: 3560, maxX: 3920, vx: -1.6, baseY: gy(3720), alive: true, animT: 1.2 },
            { kind: 'beetle',    x: 4040, y: gy(4040), minX: 3860, maxX: 4220, vx: -1.8, alive: true, animT: 2.0 },
            { kind: 'raven',     x: 3680, y: 195, baseY: 195, minX: 3460, maxX: 3920, vx: 1.9,  alive: true, animT: 0.7, dropCD: 105 },
            { kind: 'raven',     x: 4200, y: 185, baseY: 185, minX: 4000, maxX: 4440, vx: -1.9, alive: true, animT: 1.8, dropCD: 95 },

            // Beat 4: Buck the Moose Stampede Runway (6 juicy targets in rapid succession!)
            { kind: 'beetle',    x: 5080, y: gy(5080), minX: 4960, maxX: 5220, vx: -1.8, alive: true, animT: 0.1 },
            { kind: 'beetle',    x: 5240, y: gy(5240), minX: 5120, maxX: 5380, vx: -1.9, alive: true, animT: 1.3 },
            { kind: 'beetle',    x: 5400, y: gy(5400), minX: 5280, maxX: 5540, vx: -1.8, alive: true, animT: 2.5 },
            { kind: 'spikeball', x: 5860, y: 445,      minX: 5720, maxX: 6040, vx: -1.7, baseSpd: 1.7, chargeSpd: 5.0, alive: true, animT: 0.4 },
            { kind: 'beetle',    x: 6220, y: gy(6220), minX: 6120, maxX: 6360, vx: -1.8, alive: true, animT: 0.9 },

            // Beat 5: Twilight Rain Sprint (3-Enemy Bounce / Barrel Chain!)
            { kind: 'beetle',    x: 7340, y: gy(7340), minX: 7200, maxX: 7480, vx: -1.9, alive: true, animT: 0.6 },
            { kind: 'beetle',    x: 7520, y: gy(7520), minX: 7380, maxX: 7660, vx: -1.9, alive: true, animT: 1.8 },
            { kind: 'hopper',    x: 7700, y: gy(7700), minX: 7560, maxX: 7810, vx: -1.8, baseY: gy(7700), alive: true, animT: 2.2 },
            { kind: 'raven',     x: 7580, y: 215, baseY: 215, minX: 7360, maxX: 7820, vx: -2.0, alive: true, animT: 1.1, dropCD: 95 },

            // Beat 6: Final Hilltop Guard Squad before Exit Signpost!
            { kind: 'beetle',    x: 8460, y: gy(8460), minX: 8300, maxX: 8620, vx: -1.9, alive: true, animT: 0.4 },
            { kind: 'beetle',    x: 8640, y: gy(8640), minX: 8480, maxX: 8760, vx: -2.0, alive: true, animT: 1.5 },
            { kind: 'raven',     x: 8600, y: 245, baseY: 245, minX: 8380, maxX: 8820, vx: 1.95, alive: true, animT: 0.8, dropCD: 100 }
        ];

        // EXACT 30 Overworld Maple Syrup Jugs guiding every jump arc (+ 10 Cave #1 + 10 Cave #2 = EXACT 50/50!)
        const acorns = [];
        for (let i = 0; i < 3; i++) acorns.push({ x: 235 + i * 56, y: 212, got: false }); // 3 Dam Lodge roof
        acornArc(acorns, 940,  1440, 240, 52, 3);                                          // 3 Opening canopy shortcut
        acorns.push(                                                                       // 5 Iconic Downward Arrow at Slap Knoll!
            { x: 1700, y: 300, got: false },
            { x: 1700, y: 342, got: false },
            { x: 1666, y: 378, got: false },
            { x: 1700, y: 388, got: false },
            { x: 1734, y: 378, got: false }
        );
        acornArc(acorns, 2060, 2660, 470, 35, 4);                                          // 4 Steel Keg Bowling Hill!
        acornArc(acorns, 2940, 3260, 430, 105, 3);                                         // 3 Canyon #1 leap arc
        acornArc(acorns, 3580, 4040, 205, 45, 3);                                          // 3 Raven Canopy Express
        acornArc(acorns, 5060, 5480, 485, 45, 3);                                          // 3 Buck Stampede Runway!
        acornArc(acorns, 6390, 6670, 455, 105, 3);                                         // 3 Canyon #2 leap arc
        acornArc(acorns, 7890, 8240, 420, 170, 3);                                         // 3 Grand Gorge Vault -> 30 total!

        const letters = [
            { char: 'G', x: 2405, y: 170, got: false }, // High Canopy Express #1!
            { char: 'O', x: 4040, y: 165, got: false }, // Raven Valley Canopy Peak!
            { char: 'D', x: 8065, y: 215, got: false }  // Soaring apex of Grand Gorge Tire Vault!
            // 'L' is hidden inside Backside Secret Cave #1!
        ];

        const ferns = [];
        const fernXs = [540, 760, 1060, 1340, 1580, 2010, 2320, 2720, 3320, 3680, 4120, 4490, 4760, 5140, 5480, 6220, 7180, 7480, 7740, 8360, 8680, 9020];
        for (let i = 0; i < fernXs.length; i++) {
            const fx = fernXs[i];
            ferns.push({ x: fx, y: gy(fx) + 8, scale: 0.78 + (i % 3) * 0.16, flip: i % 2 === 1 });
        }

        return {
            code: '1-1',
            name: 'Canopy Hijinxs',
            theme: 'jungle_dusk',
            length: 9220,
            spawnX: 395,
            spawnY: gy(395) - 38,
            treehouseX: 395,
            treehouseY: gy(395),
            exitX: 8860,
            exitY: gy(8860),
            exitSpun: false,
            exitSpinTimer: 0,
            checkpoint: null,
            segments,
            sampleTerrain: (x) => sampleTerrain(segments, x),
            vines: [],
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
            totalSecrets: 3
        };
    }

    window.buildLevel1 = buildLevel1;
})();
