// ============================================================================
// TIMBERLAND RUMBLE v8.0 — LEVEL 2-2: MINECART MADNESS (HIGH-SPEED RAILS!)
// Modeled on SNES Donkey Kong Country 2-2 (Mine Cart Carnage):
//  • High-Speed Minecart Ride across Wooden Gold-Mine Trestles!
//  • Tap JUMP (hold for high arc) to leap broken trestles & oncoming wrecked carts!
//  • Wooden JUMP! warning signs before every gap + Boost/Brake stick control!
//  • Upper High-Rail Secret Track & Bonus Cave with GOLDEN PICKAXE Artifact!
//  • Exact 50/50 Maple Syrup Jugs (38 Main/Upper Rails + 12 Bonus Vault!)
// ============================================================================
(() => {
    function createTerrainSegments() {
        // Broken Trestle Rail Stretches — every single gap is 200-290px (100% clearable at base 7.4 speed!)
        return [
            // RAIL 1: Smooth warmup & first friendly rail hop! (gap 210px -> x=1790)
            { points: [{ x: 0, y: 530 }, { x: 960, y: 530 }, { x: 1580, y: 510 }] },
            // RAIL 2: Downhill rollercoaster dip! (gap 230px -> x=2980)
            { points: [{ x: 1790, y: 525 }, { x: 2280, y: 575 }, { x: 2750, y: 525 }] },
            // RAIL 3: First wrecked-cart jump & upper bonus rail entrance! (gap 240px -> x=4400)
            { points: [{ x: 2980, y: 530 }, { x: 3580, y: 505 }, { x: 4160, y: 515 }] },
            // RAIL 4: Star Checkpoint stretch! (gap 250px -> x=5850)
            { points: [{ x: 4400, y: 525 }, { x: 5020, y: 525 }, { x: 5600, y: 495 }] },
            // RAIL 5: Big canyon rollercoaster + Golden Pickaxe High Rail jump! (gap 260px -> x=7340)
            { points: [{ x: 5850, y: 525 }, { x: 6420, y: 575 }, { x: 7080, y: 505 }] },
            // RAIL 6: Fast twin-hop trestle sprint! (gap 250px -> x=8350, then 250px -> x=9240)
            { points: [{ x: 7340, y: 520 }, { x: 8100, y: 505 }] },
            { points: [{ x: 8350, y: 515 }, { x: 8990, y: 495 }] },
            // RAIL 7: Grand Finish Station & Exit Signpost!
            { points: [{ x: 9240, y: 510 }, { x: 9950, y: 510 }, { x: 10550, y: 510 }] }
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
            cart_bonus1: {
                id: 'cart_bonus1',
                title: 'GOLD RUSH VAULT — HIGH RAIL SECRET!',
                subtitle: 'Claim the Legendary GOLDEN PICKAXE & Maple Syrup!',
                width: 1260,
                floorY: 585,
                entryX: 165,
                exitX: 1135,
                returnX: 6960,
                returnY: 445,
                theme: 'crystal',
                tires: [
                    { x: 380, y: 585, squash: 0, power: 16.5 },
                    { x: 820, y: 585, squash: 0, power: 16.5 }
                ],
                cannons: [],
                acorns: (() => {
                    const a = [];
                    for (let i = 0; i < 6; i++) a.push({ x: 260 + i * 130, y: 290 + Math.sin(i * 0.8) * 30, got: false });
                    for (let i = 0; i < 6; i++) a.push({ x: 280 + i * 125, y: 475, got: false });
                    return a; // Exact 12 jugs!
                })(),
                letters: [],
                artifact: { id: 'pickaxe', x: 600, y: 220, got: false },
                discovered: false
            }
        };
    }

    function buildLevel2_2() {
        const segments = createTerrainSegments();
        const gy = (x) => {
            const s = sampleTerrain(segments, x);
            return s ? Math.round(s.y) : 520;
        };

        // Elevated Upper Express Wooden Trestle Rails (Jump up to ride the high track!)
        const branches = [
            { x: 3260, y: 365, w: 680, hasTrunk: false, isRail: true },
            { x: 6180, y: 355, w: 720, hasTrunk: false, isRail: true },
            { x: 7520, y: 365, w: 460, hasTrunk: false, isRail: true }
        ];

        // Wooden "JUMP!" Warning Signs planted cleanly before every rail chasm!
        const jumpSigns = [
            { x: 1470, y: gy(1470) },
            { x: 2640, y: gy(2640) },
            { x: 4050, y: gy(4050) },
            { x: 5490, y: gy(5490) },
            { x: 6970, y: gy(6970) },
            { x: 7990, y: gy(7990) },
            { x: 8880, y: gy(8880) }
        ];

        // Secret Bonus Barrel right at the end of the High Upper Rail #2 (leads to Golden Pickaxe Vault!)
        const bonusPortals = [
            { x: 6820, y: 270, caveId: 'cart_bonus1', label: 'PICKAXE' }
        ];

        // Mid-Track Tire Pads that bounce the Minecart straight onto the Upper Rails!
        const tires = [
            { x: 3160, y: gy(3160), squash: 0, power: 16.5 },
            { x: 6060, y: gy(6060), squash: 0, power: 16.8 }
        ];

        const specialBarrels = [
            { kind: 'tag',  x: 2340, y: gy(2340) - 85, used: false },
            { kind: 'star', x: 4920, y: gy(4920) - 85, used: false },
            { kind: 'tag',  x: 7740, y: 365 - 75,      used: false }
        ];

        // Rail-blocking enemies & swooping Clockwork Mine Owls (every one can be jumped OR stomped with cart!)
        const enemies = [
            { kind: 'mole',   x: 1120, y: gy(1120), minX: 980,  maxX: 1280, vx: -1.6, alive: true, animT: 0 },
            { kind: 'owl',    x: 2150, y: 390, baseY: 390, minX: 1960, maxX: 2340, vx: -1.8, ampY: 22, alive: true, animT: 0.4 },
            { kind: 'mole',   x: 3640, y: gy(3640), minX: 3440, maxX: 3860, vx: -1.9, alive: true, animT: 0.8 },
            { kind: 'owl',    x: 4680, y: 370, baseY: 370, minX: 4480, maxX: 4860, vx: -2.0, ampY: 24, alive: true, animT: 1.1 },
            { kind: 'mole',   x: 5340, y: gy(5340), minX: 5160, maxX: 5440, vx: -1.8, alive: true, animT: 0.5 },
            { kind: 'owl',    x: 6540, y: 240, baseY: 240, minX: 6320, maxX: 6720, vx: -2.0, ampY: 22, alive: true, animT: 0.2 },
            { kind: 'mole',   x: 7720, y: gy(7720), minX: 7520, maxX: 7900, vx: -2.1, alive: true, animT: 1.3 },
            { kind: 'owl',    x: 8680, y: 365, baseY: 365, minX: 8460, maxX: 8820, vx: -2.1, ampY: 24, alive: true, animT: 0.9 },
            { kind: 'mole',   x: 9640, y: gy(9640), minX: 9440, maxX: 9820, vx: -1.9, alive: true, animT: 0.6 }
        ];

        // EXACT 38 Overworld Maple Syrup Jugs (+ 12 Gold Rush Vault = EXACT 50/50!)
        const acorns = [];
        syrupArc(acorns, 660,  1020, 465, 28, 4);  // 4 Warmup rail
        syrupArc(acorns, 1520, 1840, 425, 72, 4);  // 4 Gap #1 leap arc
        syrupArc(acorns, 2120, 2480, 495, 25, 4);  // 4 Coaster valley
        syrupArc(acorns, 2680, 3040, 420, 75, 4);  // 4 Gap #2 leap arc
        syrupArc(acorns, 3360, 3840, 300, 28, 5);  // 5 Upper Rail #1
        syrupArc(acorns, 4100, 4460, 415, 75, 4);  // 4 Gap #3 leap arc
        syrupArc(acorns, 5540, 5910, 405, 80, 4);  // 4 Gap #4 leap arc
        syrupArc(acorns, 6260, 6680, 290, 25, 4);  // 4 Upper Rail #2 toward Pickaxe!
        syrupArc(acorns, 8040, 8420, 400, 78, 3);  // 3 Twin-hop gap #1
        syrupArc(acorns, 8920, 9260, 400, 78, 2);  // 2 Finale gap -> 38 total!

        const letters = [
            { char: 'G', x: 1685, y: 345, got: false },
            { char: 'O', x: 3600, y: 255, got: false },
            { char: 'L', x: 5725, y: 325, got: false },
            { char: 'D', x: 8680, y: 290, got: false }
        ];

        return {
            code: '2-2',
            name: 'Minecart Madness',
            theme: 'minecart',
            isMinecart: true,
            length: 10550,
            spawnX: 220,
            spawnY: gy(220) - 38,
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
            movingPlatforms: [],
            sawblades: [],
            jumpSigns,
            branches,
            cliffBluffs: [],
            bonusPortals,
            tires,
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
            totalSecrets: 1
        };
    }

    window.buildLevel2_2 = buildLevel2_2;
})();
