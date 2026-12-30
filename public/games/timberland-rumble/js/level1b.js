// ============================================================================
// TIMBERLAND RUMBLE v7.0 — LEVEL 1-B: BOSS — CHIEF IRONJAW!
// Modeled on SNES Donkey Kong Country 1-B (Very Gnawty's Lair):
//  • Torch-Lit Timber Hydro-Dam Boss Arena!
//  • Giant 4-Frame Animated Boss: Chief Ironjaw (5-Hit Escalating Showdown)
//  • Stomp his crown on recovery OR grab & hurl respawning Oak Barrels!
//  • Victory Reward: Hockey Stick & Mini Cup Artifact + World 1 Complete Trophy!
// ============================================================================
(() => {
    function createTerrainSegments() {
        return [
            {
                points: [
                    { x: 0,    y: 575 },
                    { x: 1700, y: 575 }
                ]
            }
        ];
    }

    function sampleTerrain(segments, x) {
        if (x < 0 || x > 1360) return null;
        return { y: 575, slope: 0 };
    }

    function buildLevel1B() {
        const segments = createTerrainSegments();

        // Two tactical side timber decks so players can dodge Chief Ironjaw's charge or line up stomps!
        const branches = [
            { x: 110,  y: 410, w: 185, hasTrunk: false },
            { x: 1065, y: 410, w: 185, hasTrunk: false }
        ];

        // Respawning Oak Barrels on both sides so you can EITHER stomp OR hurl barrels at Chief Ironjaw!
        const barrels = [
            { kind: 'oak', x: 190,  y: 382, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 190,  sy: 382, rTimer: 0 },
            { kind: 'oak', x: 1160, y: 382, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 1160, sy: 382, rTimer: 0 }
        ];

        const specialBarrels = [
            { kind: 'tag', x: 680, y: 265, used: false }
        ];

        const boss = {
            name: 'CHIEF IRONJAW',
            subtitle: 'WORLD 1 BOSS • DAM BRUTE',
            x: 1020,
            y: 575,
            vx: 0,
            vy: 0,
            facing: -1,
            hp: 5,
            maxHp: 5,
            state: 'intro', // intro | leap | recover | charge | hurt | defeated
            timer: 75,
            jumpsLeft: 3,
            invuln: 0,
            flash: 0,
            rewardArtifact: 'hockey'
        };

        return {
            code: '1-B',
            name: 'Chief Ironjaw',
            theme: 'boss_dam',
            isBoss: true,
            boss,
            length: 1360,
            spawnX: 250,
            spawnY: 535,
            treehouseX: null,
            treehouseY: null,
            exitX: 99999,
            exitY: 575,
            exitSpun: false,
            exitSpinTimer: 0,
            checkpoint: null,
            segments,
            sampleTerrain: (x) => sampleTerrain(segments, x),
            vines: [],
            cannons: [],
            branches,
            cliffBluffs: [],
            bonusPortals: [],
            tires: [],
            caveRooms: {},
            secretMounds: [],
            barrels,
            specialBarrels,
            buddyCrates: [],
            enemies: [],
            acorns: [],
            letters: [],
            ferns: [],
            secretsFound: 0,
            totalSecrets: 0
        };
    }

    window.buildLevel1B = buildLevel1B;
})();