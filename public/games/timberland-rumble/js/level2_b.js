// ============================================================================
// TIMBERLAND RUMBLE v8.0 — LEVEL 2-B: BOSS — BARON BUZZSAW!
// World 2 Finale inside the Grand Sawmill Timber Foundry:
//  • Giant 4-Frame Animated Hovering Steampunk Saw Boss (5-HP Escalating!)
//  • Phase Pattern: Hover & Drop Sparks -> High-Speed Sawmill Swoop ->
//    Overheated Steam Cooldown (Vulnerable!)
//  • Stomp Baron Buzzsaw's rounded Brass Cap OR Hurl Respawning Oak Barrels!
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

    function buildLevel2B() {
        const segments = createTerrainSegments();

        // Elevated Foundry Catwalks on both sides for dodging swoops & lining up barrel throws!
        const branches = [
            { x: 105,  y: 410, w: 190, hasTrunk: false },
            { x: 1065, y: 410, w: 190, hasTrunk: false }
        ];

        // Respawning Oak Barrels on both catwalks!
        const barrels = [
            { kind: 'oak', x: 190,  y: 382, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 190,  sy: 382, rTimer: 0 },
            { kind: 'oak', x: 1160, y: 382, picked: false, rolling: false, vx: 0, vy: 0, rot: 0, alive: true, respawns: true, sx: 1160, sy: 382, rTimer: 0 }
        ];

        const specialBarrels = [
            { kind: 'tag', x: 680, y: 255, used: false }
        ];

        const boss = {
            kind: 'buzzsaw',
            name: 'BARON BUZZSAW',
            subtitle: 'WORLD 2 BOSS • MILL TYRANT',
            x: 1020,
            y: 310,
            vx: 0,
            vy: 0,
            facing: -1,
            hp: 5,
            maxHp: 5,
            state: 'intro', // intro | hover | swoop | overheat | hurt | defeated
            timer: 75,
            swoopsLeft: 2,
            sparkCD: 45,
            invuln: 0,
            flash: 0,
            rewardArtifact: null
        };

        return {
            code: '2-B',
            name: 'Baron Buzzsaw',
            theme: 'boss_sawmill',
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
            movingPlatforms: [],
            sawblades: [],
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

    window.buildLevel2B = buildLevel2B;
})();
