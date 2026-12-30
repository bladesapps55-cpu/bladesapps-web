/* ==========================================================================
   Chroma Slide — 80 Solver-Verified Levels (8 Chapters, 4x4 up to 8x8)
   ========================================================================== */
(function () {
  const g = (edge, start, len, color, id) => ({
    id: id || `${edge}_${start}_${color}`, edge, startIndex: start, length: len, color
  });
  const b = (id, shape, color, row, col, opts = {}) => ({
    id, shape, color, row, col,
    axisConstraint: opts.axis || "FREE",
    iceCount: opts.ice || 0,
    keyId: opts.key ?? null,
    lockId: opts.lock ?? null,
    innerColor: opts.inner || null
  });
  const w = (...coords) => coords.map(([row, col]) => ({ row, col }));

  window.CHROMA_CHAPTERS = [
    { number: 1, title: "Warm-Up", subtitle: "Slide blocks into matching gates", start: 1, end: 8 },
    { number: 2, title: "Corners & Stone", subtitle: "L-shapes, T-blocks & stone alcoves", start: 9, end: 16 },
    { number: 3, title: "One-Way Lanes", subtitle: "Directional arrow traffic jams", start: 17, end: 24 },
    { number: 4, title: "Deep Freeze", subtitle: "Strategic thaw-order puzzles", start: 25, end: 34 },
    { number: 5, title: "Lock & Key", subtitle: "Break forged chains with golden keys", start: 35, end: 44 },
    { number: 6, title: "Prism Mastery", subtitle: "Layered 2-shell prism blocks", start: 45, end: 56 },
    { number: 7, title: "Grandmaster Vault", subtitle: "Dense multi-mechanic gauntlets", start: 57, end: 68 },
    { number: 8, title: "Chroma Labyrinth", subtitle: "Expert 7x7 & 8x8 brain-teasers", start: 69, end: 80 },
  ];

  window.CHROMA_LEVELS = [
    {
      id: 1, name: "First Slide", chapter: 1, chapterTitle: "Warm-Up",
      rows: 4, cols: 4, walls: [],
      gates: [g("UP",1,2,"CORAL_RED"), g("RIGHT",1,2,"COBALT_BLUE")],
      blocks: [b("r1","BAR_1X2","CORAL_RED",2,1), b("b1","BAR_2X1","COBALT_BLUE",1,0)],
      timeLimitSeconds: 60, isHard: false, hintText: "Slide each block into its matching colored gate!"
    },
    {
      id: 2, name: "Cross Traffic", chapter: 1, chapterTitle: "Warm-Up",
      rows: 4, cols: 4, walls: [],
      gates: [g("UP",1,2,"CORAL_RED"), g("DOWN",1,2,"COBALT_BLUE"), g("RIGHT",1,2,"EMERALD_GREEN")],
      blocks: [b("b1","BAR_1X2","COBALT_BLUE",0,1), b("g1","BAR_2X1","EMERALD_GREEN",1,1), b("r1","BAR_1X2","CORAL_RED",3,1)],
      timeLimitSeconds: 65, isHard: false, hintText: null
    },
    {
      id: 3, name: "Three Colors", chapter: 1, chapterTitle: "Warm-Up",
      rows: 4, cols: 4, walls: [],
      gates: [g("UP",0,2,"CORAL_RED"), g("DOWN",2,2,"COBALT_BLUE"), g("LEFT",1,2,"EMERALD_GREEN"), g("RIGHT",1,2,"AMBER_GOLD")],
      blocks: [b("r1","BAR_1X2","CORAL_RED",3,0), b("b1","BAR_1X2","COBALT_BLUE",0,2), b("g1","SINGLE_1X1","EMERALD_GREEN",1,2), b("y1","BAR_2X1","AMBER_GOLD",1,1)],
      timeLimitSeconds: 70, isHard: false, hintText: null
    },
    {
      id: 4, name: "Big Square", chapter: 1, chapterTitle: "Warm-Up",
      rows: 4, cols: 4, walls: [],
      gates: [g("UP",1,2,"CORAL_RED"), g("LEFT",1,2,"COBALT_BLUE"), g("RIGHT",0,2,"EMERALD_GREEN"), g("DOWN",0,2,"AMBER_GOLD")],
      blocks: [b("r1","SQUARE_2X2","CORAL_RED",1,1), b("b1","BAR_2X1","COBALT_BLUE",0,0), b("g1","BAR_2X1","EMERALD_GREEN",2,3), b("y1","BAR_1X2","AMBER_GOLD",0,1)],
      timeLimitSeconds: 75, isHard: false, hintText: null
    },
    {
      id: 5, name: "Narrow Exit", chapter: 1, chapterTitle: "Warm-Up",
      rows: 5, cols: 5, walls: [],
      gates: [g("RIGHT",2,1,"CORAL_RED"), g("UP",1,2,"COBALT_BLUE"), g("DOWN",2,2,"EMERALD_GREEN"), g("LEFT",1,2,"AMBER_GOLD")],
      blocks: [b("r1","BAR_1X3","CORAL_RED",2,1), b("b1","BAR_2X1","COBALT_BLUE",0,3), b("g1","SQUARE_2X2","EMERALD_GREEN",0,1), b("y1","BAR_1X2","AMBER_GOLD",3,2), b("r2","SINGLE_1X1","CORAL_RED",4,0)],
      timeLimitSeconds: 80, isHard: false, hintText: "Long bars can slide end-first through 1-wide gates!"
    },
    {
      id: 6, name: "Four-Way Jam", chapter: 1, chapterTitle: "Warm-Up",
      rows: 5, cols: 5, walls: [],
      gates: [g("UP",1,2,"CORAL_RED"), g("RIGHT",2,2,"COBALT_BLUE"), g("RIGHT",0,2,"EMERALD_GREEN"), g("DOWN",2,2,"AMBER_GOLD")],
      blocks: [b("b1","BAR_3X1","CORAL_RED",1,3), b("b2","BAR_1X3","COBALT_BLUE",0,1), b("b3","SQUARE_2X2","EMERALD_GREEN",1,0), b("b4","SQUARE_2X2","AMBER_GOLD",3,1), b("b5","SINGLE_1X1","AMBER_GOLD",2,4), b("b6","SINGLE_1X1","EMERALD_GREEN",3,4), b("b7","BAR_2X1","COBALT_BLUE",3,0)],
      timeLimitSeconds: 90, isHard: false, hintText: null
    },
    {
      id: 7, name: "Boxed In", chapter: 1, chapterTitle: "Warm-Up",
      rows: 5, cols: 5, walls: [],
      gates: [g("LEFT",2,2,"CORAL_RED"), g("RIGHT",1,2,"COBALT_BLUE"), g("UP",1,2,"EMERALD_GREEN"), g("DOWN",3,2,"AMBER_GOLD")],
      blocks: [b("b1","SQUARE_2X2","CORAL_RED",2,2), b("b2","BAR_1X3","COBALT_BLUE",0,2), b("b3","BAR_1X2","EMERALD_GREEN",2,0), b("b4","BAR_1X2","AMBER_GOLD",3,0), b("b5","BAR_1X2","EMERALD_GREEN",1,1), b("b6","BAR_2X1","CORAL_RED",2,4), b("b7","SINGLE_1X1","EMERALD_GREEN",4,1), b("b8","SINGLE_1X1","EMERALD_GREEN",4,0)],
      timeLimitSeconds: 95, isHard: false, hintText: null
    },
    {
      id: 8, name: "Warm-Up Finale", chapter: 1, chapterTitle: "Warm-Up",
      rows: 5, cols: 5, walls: [],
      gates: [g("DOWN",0,2,"CORAL_RED"), g("UP",2,2,"COBALT_BLUE"), g("RIGHT",2,2,"EMERALD_GREEN"), g("DOWN",3,2,"AMBER_GOLD")],
      blocks: [b("b1","SINGLE_1X1","CORAL_RED",0,1), b("b2","BAR_3X1","COBALT_BLUE",2,4), b("b3","SINGLE_1X1","EMERALD_GREEN",1,4), b("b4","SQUARE_2X2","AMBER_GOLD",2,2), b("b5","SINGLE_1X1","CORAL_RED",2,0), b("b6","BAR_2X1","AMBER_GOLD",1,1), b("b7","BAR_1X2","COBALT_BLUE",1,2), b("b8","SINGLE_1X1","EMERALD_GREEN",3,0), b("b9","SINGLE_1X1","AMBER_GOLD",4,0)],
      timeLimitSeconds: 100, isHard: true, hintText: null
    },
    {
      id: 9, name: "Meet the L-Block", chapter: 2, chapterTitle: "Corners & Stone",
      rows: 5, cols: 5, walls: w([2,0], [2,1], [4,3]),
      gates: [g("RIGHT",1,2,"CORAL_RED"), g("DOWN",1,2,"COBALT_BLUE"), g("UP",1,2,"EMERALD_GREEN"), g("UP",3,2,"AMBER_GOLD")],
      blocks: [b("b1","L_TR","CORAL_RED",3,0), b("b2","BAR_3X1","COBALT_BLUE",1,4), b("b3","L_BR","EMERALD_GREEN",0,0), b("b4","BAR_1X2","AMBER_GOLD",2,2), b("b5","BAR_2X1","EMERALD_GREEN",3,2), b("b6","L_BR","CORAL_RED",0,2)],
      timeLimitSeconds: 95, isHard: false, hintText: "L-blocks need a 2-wide gate and a clear path for both arms."
    },
    {
      id: 10, name: "Stone Pillar", chapter: 2, chapterTitle: "Corners & Stone",
      rows: 5, cols: 5, walls: w([0,4], [1,4]),
      gates: [g("UP",1,2,"CORAL_RED"), g("RIGHT",3,2,"COBALT_BLUE"), g("DOWN",0,2,"EMERALD_GREEN"), g("DOWN",3,2,"AMBER_GOLD")],
      blocks: [b("b1","SQUARE_2X2","CORAL_RED",1,1), b("b2","BAR_1X2","COBALT_BLUE",3,0), b("b3","BAR_3X1","EMERALD_GREEN",0,3), b("b4","BAR_1X2","AMBER_GOLD",0,1), b("b5","BAR_1X2","EMERALD_GREEN",4,2), b("b6","BAR_2X1","AMBER_GOLD",1,0), b("b7","BAR_2X1","AMBER_GOLD",3,4)],
      timeLimitSeconds: 98, isHard: false, hintText: null
    },
    {
      id: 11, name: "Corner Alcove", chapter: 2, chapterTitle: "Corners & Stone",
      rows: 5, cols: 5, walls: w([0,0], [0,4], [4,0]),
      gates: [g("UP",1,2,"CORAL_RED"), g("LEFT",1,2,"COBALT_BLUE"), g("DOWN",2,2,"EMERALD_GREEN"), g("RIGHT",2,2,"AMBER_GOLD")],
      blocks: [b("b1","L_TR","CORAL_RED",1,3), b("b2","BAR_1X2","COBALT_BLUE",3,2), b("b3","BAR_2X1","EMERALD_GREEN",2,1), b("b4","BAR_1X3","AMBER_GOLD",1,0), b("b5","BAR_2X1","CORAL_RED",3,4), b("b6","BAR_1X2","AMBER_GOLD",0,2), b("b7","BAR_1X3","AMBER_GOLD",4,1)],
      timeLimitSeconds: 101, isHard: false, hintText: null
    },
    {
      id: 12, name: "Twin Hooks", chapter: 2, chapterTitle: "Corners & Stone",
      rows: 5, cols: 5, walls: w([0,0], [0,4]),
      gates: [g("DOWN",3,2,"CORAL_RED"), g("LEFT",1,2,"COBALT_BLUE"), g("RIGHT",0,2,"EMERALD_GREEN"), g("LEFT",3,2,"AMBER_GOLD")],
      blocks: [b("b1","L_TR","CORAL_RED",1,1), b("b2","SQUARE_2X2","COBALT_BLUE",3,2), b("b3","BAR_1X2","EMERALD_GREEN",2,3), b("b4","BAR_1X2","AMBER_GOLD",0,2), b("b5","BAR_2X1","CORAL_RED",2,0), b("b6","BAR_2X1","COBALT_BLUE",3,4), b("b7","BAR_1X2","COBALT_BLUE",1,3)],
      timeLimitSeconds: 104, isHard: false, hintText: null
    },
    {
      id: 13, name: "The Corridor", chapter: 2, chapterTitle: "Corners & Stone",
      rows: 5, cols: 5, walls: w([0,0], [0,1], [4,4]),
      gates: [g("UP",3,2,"CORAL_RED"), g("LEFT",3,2,"COBALT_BLUE"), g("DOWN",3,2,"EMERALD_GREEN"), g("RIGHT",0,2,"AMBER_GOLD")],
      blocks: [b("b1","L_BR","CORAL_RED",3,0), b("b2","L_BR","COBALT_BLUE",2,2), b("b3","BAR_3X1","EMERALD_GREEN",0,3), b("b4","BAR_2X1","AMBER_GOLD",2,1), b("b5","BAR_1X2","AMBER_GOLD",1,0), b("b6","BAR_2X1","CORAL_RED",0,2)],
      timeLimitSeconds: 107, isHard: false, hintText: null
    },
    {
      id: 14, name: "T-Junction", chapter: 2, chapterTitle: "Corners & Stone",
      rows: 5, cols: 5, walls: w([3,1], [4,0]),
      gates: [g("UP",0,2,"CORAL_RED"), g("UP",2,2,"COBALT_BLUE"), g("RIGHT",0,2,"EMERALD_GREEN"), g("DOWN",2,2,"AMBER_GOLD")],
      blocks: [b("b1","BAR_1X2","CORAL_RED",4,2), b("b2","BAR_1X2","COBALT_BLUE",1,0), b("b3","BAR_2X1","EMERALD_GREEN",0,2), b("b4","BAR_2X1","AMBER_GOLD",1,3), b("b5","BAR_1X2","EMERALD_GREEN",2,0), b("b6","BAR_2X1","CORAL_RED",0,4), b("b7","L_TL","CORAL_RED",3,3), b("b8","BAR_2X1","AMBER_GOLD",2,2)],
      timeLimitSeconds: 110, isHard: false, hintText: null
    },
    {
      id: 15, name: "Octagon Tray", chapter: 2, chapterTitle: "Corners & Stone",
      rows: 5, cols: 5, walls: w([1,4], [2,3], [2,4]),
      gates: [g("DOWN",1,2,"CORAL_RED"), g("LEFT",3,2,"COBALT_BLUE"), g("LEFT",0,2,"EMERALD_GREEN"), g("DOWN",3,2,"AMBER_GOLD")],
      blocks: [b("b1","BAR_1X2","CORAL_RED",2,1), b("b2","L_TR","COBALT_BLUE",1,0), b("b3","BAR_1X2","EMERALD_GREEN",4,1), b("b4","BAR_2X1","AMBER_GOLD",3,3), b("b5","BAR_2X1","AMBER_GOLD",0,2), b("b6","BAR_2X1","AMBER_GOLD",0,3), b("b7","BAR_1X2","EMERALD_GREEN",3,1), b("b8","BAR_2X1","EMERALD_GREEN",3,4)],
      timeLimitSeconds: 113, isHard: false, hintText: null
    },
    {
      id: 16, name: "Stone Maze Boss", chapter: 2, chapterTitle: "Corners & Stone",
      rows: 5, cols: 5, walls: w([0,4], [4,0]),
      gates: [g("DOWN",3,2,"CORAL_RED"), g("RIGHT",2,2,"COBALT_BLUE"), g("LEFT",1,2,"EMERALD_GREEN"), g("UP",2,2,"AMBER_GOLD")],
      blocks: [b("b1","L_BL","CORAL_RED",2,3), b("b2","L_TL","COBALT_BLUE",3,1), b("b3","L_BL","EMERALD_GREEN",1,1), b("b4","BAR_2X1","AMBER_GOLD",0,1), b("b5","BAR_1X2","COBALT_BLUE",4,3), b("b6","L_TR","AMBER_GOLD",1,3), b("b7","BAR_1X2","AMBER_GOLD",0,2), b("b8","BAR_2X1","EMERALD_GREEN",0,0)],
      timeLimitSeconds: 116, isHard: true, hintText: null
    },
    {
      id: 17, name: "One-Way Street", chapter: 3, chapterTitle: "One-Way Lanes",
      rows: 5, cols: 5, walls: w([0,0], [4,0]),
      gates: [g("UP",2,2,"CORAL_RED"), g("DOWN",3,2,"COBALT_BLUE"), g("RIGHT",0,2,"EMERALD_GREEN"), g("DOWN",1,2,"AMBER_GOLD")],
      blocks: [b("b1","L_BR","CORAL_RED",3,1), b("b2","L_TL","COBALT_BLUE",1,3,{axis:"VERTICAL_ONLY"}), b("b3","SQUARE_2X2","EMERALD_GREEN",3,3), b("b4","BAR_2X1","AMBER_GOLD",0,2), b("b5","SQUARE_2X2","AMBER_GOLD",1,0), b("b6","BAR_1X2","CORAL_RED",0,3)],
      timeLimitSeconds: 105, isHard: false, hintText: "Arrow blocks only slide along their marked direction!"
    },
    {
      id: 18, name: "Railroad Crossing", chapter: 3, chapterTitle: "One-Way Lanes",
      rows: 5, cols: 5, walls: w([0,0], [0,4]),
      gates: [g("DOWN",0,2,"CORAL_RED"), g("LEFT",1,2,"COBALT_BLUE"), g("RIGHT",2,2,"EMERALD_GREEN"), g("UP",0,2,"AMBER_GOLD")],
      blocks: [b("b1","BAR_3X1","CORAL_RED",1,1), b("b2","L_TL","COBALT_BLUE",0,2), b("b3","BAR_2X1","EMERALD_GREEN",3,0), b("b4","BAR_2X1","AMBER_GOLD",3,4), b("b5","BAR_1X2","EMERALD_GREEN",2,2,{axis:"HORIZONTAL_ONLY"}), b("b6","L_TL","COBALT_BLUE",3,2), b("b7","BAR_2X1","CORAL_RED",1,4), b("b8","BAR_2X1","EMERALD_GREEN",1,0)],
      timeLimitSeconds: 109, isHard: false, hintText: null
    },
    {
      id: 19, name: "Lane Shifter", chapter: 3, chapterTitle: "One-Way Lanes",
      rows: 5, cols: 5, walls: w([0,4], [4,0]),
      gates: [g("UP",2,2,"CORAL_RED"), g("RIGHT",3,2,"COBALT_BLUE"), g("DOWN",3,2,"EMERALD_GREEN"), g("RIGHT",1,2,"AMBER_GOLD")],
      blocks: [b("b1","L_BR","CORAL_RED",3,2), b("b2","SQUARE_2X2","COBALT_BLUE",1,2), b("b3","BAR_2X1","EMERALD_GREEN",2,1), b("b4","BAR_1X2","AMBER_GOLD",3,3), b("b5","BAR_3X1","EMERALD_GREEN",0,0), b("b6","BAR_1X2","AMBER_GOLD",0,1), b("b7","BAR_2X1","COBALT_BLUE",1,4)],
      timeLimitSeconds: 113, isHard: false, hintText: null
    },
    {
      id: 20, name: "Six-by-Six Debut", chapter: 3, chapterTitle: "One-Way Lanes",
      rows: 6, cols: 6, walls: w([0,0], [5,0]),
      gates: [g("UP",3,3,"CORAL_RED"), g("RIGHT",3,2,"COBALT_BLUE"), g("DOWN",4,2,"EMERALD_GREEN"), g("LEFT",4,2,"AMBER_GOLD"), g("RIGHT",0,2,"VIOLET_PURPLE")],
      blocks: [b("b1","BAR_3X1","CORAL_RED",2,2), b("b2","BAR_1X2","COBALT_BLUE",2,4), b("b3","L_BL","EMERALD_GREEN",0,2), b("b4","BAR_1X2","AMBER_GOLD",1,4), b("b5","BAR_1X3","VIOLET_PURPLE",5,2), b("b6","BAR_1X2","VIOLET_PURPLE",3,3), b("b7","L_TR","EMERALD_GREEN",2,0), b("b8","BAR_2X1","VIOLET_PURPLE",4,5), b("b9","L_BL","CORAL_RED",0,0)],
      timeLimitSeconds: 117, isHard: false, hintText: null
    },
    {
      id: 21, name: "Express Rails", chapter: 3, chapterTitle: "One-Way Lanes",
      rows: 6, cols: 6, walls: w([0,5], [3,2]),
      gates: [g("RIGHT",3,2,"CORAL_RED"), g("LEFT",0,3,"COBALT_BLUE"), g("LEFT",3,3,"EMERALD_GREEN"), g("UP",2,2,"AMBER_GOLD"), g("UP",4,2,"VIOLET_PURPLE")],
      blocks: [b("b1","L_BL","CORAL_RED",1,0), b("b2","L_BL","COBALT_BLUE",3,0), b("b3","L_TR","EMERALD_GREEN",1,3), b("b4","SQUARE_2X2","AMBER_GOLD",2,4), b("b5","BAR_2X1","VIOLET_PURPLE",1,2), b("b6","L_TR","EMERALD_GREEN",4,3), b("b7","L_BL","COBALT_BLUE",4,1), b("b8","BAR_1X2","EMERALD_GREEN",0,0)],
      timeLimitSeconds: 121, isHard: false, hintText: null
    },
    {
      id: 22, name: "Narrow Gauge", chapter: 3, chapterTitle: "One-Way Lanes",
      rows: 6, cols: 6, walls: w([0,4], [5,5]),
      gates: [g("LEFT",2,2,"CORAL_RED"), g("RIGHT",2,3,"COBALT_BLUE"), g("RIGHT",0,2,"EMERALD_GREEN"), g("UP",0,2,"AMBER_GOLD"), g("UP",2,3,"VIOLET_PURPLE")],
      blocks: [b("b1","BAR_1X2","CORAL_RED",4,2), b("b2","BAR_2X1","COBALT_BLUE",0,5), b("b3","BAR_1X2","EMERALD_GREEN",1,2,{axis:"HORIZONTAL_ONLY"}), b("b4","BAR_2X1","AMBER_GOLD",2,1), b("b5","L_TL","VIOLET_PURPLE",2,4), b("b6","L_TL","AMBER_GOLD",4,0), b("b7","BAR_1X2","COBALT_BLUE",3,3,{axis:"HORIZONTAL_ONLY"}), b("b8","L_TR","COBALT_BLUE",0,0), b("b9","BAR_2X1","AMBER_GOLD",4,4)],
      timeLimitSeconds: 125, isHard: false, hintText: null
    },
    {
      id: 23, name: "Switchyard", chapter: 3, chapterTitle: "One-Way Lanes",
      rows: 6, cols: 6, walls: w([0,0], [0,5]),
      gates: [g("RIGHT",1,2,"CORAL_RED"), g("LEFT",4,2,"COBALT_BLUE"), g("UP",0,3,"EMERALD_GREEN"), g("LEFT",0,3,"AMBER_GOLD"), g("UP",3,2,"VIOLET_PURPLE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",3,4), b("b2","BAR_2X1","COBALT_BLUE",4,1), b("b3","BAR_2X1","EMERALD_GREEN",1,3), b("b4","BAR_2X1","AMBER_GOLD",3,0), b("b5","L_TR","VIOLET_PURPLE",4,2), b("b6","BAR_1X3","COBALT_BLUE",0,1), b("b7","BAR_2X1","EMERALD_GREEN",1,1), b("b8","L_TL","EMERALD_GREEN",2,4), b("b9","BAR_2X1","AMBER_GOLD",1,2), b("b10","BAR_1X2","CORAL_RED",5,4)],
      timeLimitSeconds: 129, isHard: false, hintText: null
    },
    {
      id: 24, name: "Gridlock Boss", chapter: 3, chapterTitle: "One-Way Lanes",
      rows: 6, cols: 6, walls: w([0,5], [1,3]),
      gates: [g("RIGHT",1,2,"CORAL_RED"), g("RIGHT",3,2,"COBALT_BLUE"), g("DOWN",4,2,"EMERALD_GREEN"), g("UP",2,3,"AMBER_GOLD"), g("LEFT",1,2,"VIOLET_PURPLE")],
      blocks: [b("b1","L_BL","CORAL_RED",4,0), b("b2","L_TL","COBALT_BLUE",4,2), b("b3","L_TR","EMERALD_GREEN",2,3), b("b4","L_TR","AMBER_GOLD",2,1), b("b5","BAR_2X1","VIOLET_PURPLE",4,4), b("b6","L_TL","EMERALD_GREEN",1,4), b("b7","BAR_1X2","CORAL_RED",0,3), b("b8","BAR_3X1","EMERALD_GREEN",2,0), b("b9","BAR_1X2","CORAL_RED",0,1), b("b10","BAR_1X2","VIOLET_PURPLE",3,4)],
      timeLimitSeconds: 133, isHard: true, hintText: null
    },
    {
      id: 25, name: "Icebreaker", chapter: 4, chapterTitle: "Deep Freeze",
      rows: 6, cols: 6, walls: w([0,5], [5,5]),
      gates: [g("UP",2,2,"CORAL_RED"), g("UP",0,2,"COBALT_BLUE"), g("LEFT",1,2,"EMERALD_GREEN"), g("RIGHT",2,2,"AMBER_GOLD"), g("DOWN",0,2,"VIOLET_PURPLE")],
      blocks: [b("b1","L_BL","CORAL_RED",2,0), b("b2","L_TL","COBALT_BLUE",1,1), b("b3","L_TR","EMERALD_GREEN",3,3), b("b4","BAR_1X2","AMBER_GOLD",4,1,{ice:2}), b("b5","BAR_3X1","VIOLET_PURPLE",0,4), b("b6","BAR_2X1","EMERALD_GREEN",3,5), b("b7","L_BL","EMERALD_GREEN",4,3,{ice:3}), b("b8","BAR_2X1","EMERALD_GREEN",4,0), b("b9","BAR_2X1","VIOLET_PURPLE",1,0), b("b10","BAR_1X2","VIOLET_PURPLE",0,0)],
      timeLimitSeconds: 115, isHard: false, hintText: "Frozen blocks thaw as you clear other blocks off the board."
    },
    {
      id: 26, name: "Frostbite", chapter: 4, chapterTitle: "Deep Freeze",
      rows: 6, cols: 6, walls: w([0,5], [5,0]),
      gates: [g("UP",3,2,"CORAL_RED"), g("LEFT",3,2,"COBALT_BLUE"), g("DOWN",2,3,"EMERALD_GREEN"), g("LEFT",0,3,"AMBER_GOLD"), g("RIGHT",2,2,"VIOLET_PURPLE")],
      blocks: [b("b1","BAR_3X1","CORAL_RED",1,4,{ice:3}), b("b2","BAR_2X1","COBALT_BLUE",2,1), b("b3","BAR_3X1","EMERALD_GREEN",0,0,{ice:2}), b("b4","BAR_3X1","AMBER_GOLD",1,2), b("b5","BAR_2X1","VIOLET_PURPLE",4,1), b("b6","BAR_1X2","AMBER_GOLD",0,2), b("b7","L_BL","AMBER_GOLD",3,4), b("b8","L_BR","AMBER_GOLD",4,3), b("b9","BAR_2X1","AMBER_GOLD",0,1), b("b10","BAR_3X1","EMERALD_GREEN",1,3)],
      timeLimitSeconds: 118, isHard: false, hintText: null
    },
    {
      id: 27, name: "Glacier Gate", chapter: 4, chapterTitle: "Deep Freeze",
      rows: 6, cols: 6, walls: w([2,1], [4,5]),
      gates: [g("RIGHT",0,3,"CORAL_RED"), g("DOWN",0,3,"COBALT_BLUE"), g("LEFT",4,2,"EMERALD_GREEN"), g("DOWN",4,2,"AMBER_GOLD"), g("UP",1,3,"VIOLET_PURPLE")],
      blocks: [b("b1","L_TL","CORAL_RED",0,0,{ice:3}), b("b2","L_TL","COBALT_BLUE",0,3), b("b3","L_TR","EMERALD_GREEN",3,1), b("b4","BAR_2X1","AMBER_GOLD",3,3), b("b5","BAR_2X1","VIOLET_PURPLE",4,4), b("b6","BAR_2X1","AMBER_GOLD",3,0), b("b7","L_BL","COBALT_BLUE",1,4), b("b8","BAR_2X1","VIOLET_PURPLE",1,3), b("b9","BAR_1X2","CORAL_RED",5,1,{ice:2})],
      timeLimitSeconds: 121, isHard: false, hintText: null
    },
    {
      id: 28, name: "Frozen Arrows", chapter: 4, chapterTitle: "Deep Freeze",
      rows: 6, cols: 6, walls: w([0,5], [5,0]),
      gates: [g("LEFT",1,2,"CORAL_RED"), g("DOWN",4,2,"COBALT_BLUE"), g("RIGHT",2,3,"EMERALD_GREEN"), g("UP",2,2,"AMBER_GOLD"), g("DOWN",2,2,"VIOLET_PURPLE")],
      blocks: [b("b1","L_BL","CORAL_RED",3,0,{ice:3}), b("b2","L_TR","COBALT_BLUE",1,2), b("b3","BAR_1X3","EMERALD_GREEN",5,3), b("b4","BAR_2X1","AMBER_GOLD",3,3,{axis:"VERTICAL_ONLY"}), b("b5","BAR_1X2","VIOLET_PURPLE",0,1,{ice:2}), b("b6","L_BL","EMERALD_GREEN",4,1), b("b7","L_BR","COBALT_BLUE",0,4), b("b8","L_BL","AMBER_GOLD",3,4), b("b9","BAR_1X3","EMERALD_GREEN",2,3), b("b10","L_TR","VIOLET_PURPLE",1,0)],
      timeLimitSeconds: 124, isHard: false, hintText: null
    },
    {
      id: 29, name: "Ice & Stone", chapter: 4, chapterTitle: "Deep Freeze",
      rows: 6, cols: 6, walls: w([1,2], [2,0]),
      gates: [g("DOWN",2,2,"CORAL_RED"), g("LEFT",4,2,"COBALT_BLUE"), g("UP",0,2,"EMERALD_GREEN"), g("RIGHT",2,3,"AMBER_GOLD"), g("UP",2,3,"VIOLET_PURPLE")],
      blocks: [b("b1","BAR_1X2","CORAL_RED",2,3,{ice:2}), b("b2","BAR_1X2","COBALT_BLUE",5,3), b("b3","BAR_1X2","EMERALD_GREEN",4,1), b("b4","BAR_1X2","AMBER_GOLD",1,3), b("b5","BAR_1X2","VIOLET_PURPLE",0,4), b("b6","SQUARE_2X2","AMBER_GOLD",3,3), b("b7","BAR_1X3","COBALT_BLUE",3,0,{ice:3}), b("b8","BAR_3X1","CORAL_RED",1,5,{ice:4}), b("b9","BAR_2X1","CORAL_RED",0,1)],
      timeLimitSeconds: 127, isHard: false, hintText: null
    },
    {
      id: 30, name: "Permafrost", chapter: 4, chapterTitle: "Deep Freeze",
      rows: 6, cols: 6, walls: w([0,0], [0,5]),
      gates: [g("RIGHT",3,2,"CORAL_RED"), g("LEFT",2,3,"COBALT_BLUE"), g("RIGHT",1,2,"EMERALD_GREEN"), g("UP",3,2,"AMBER_GOLD"), g("DOWN",2,3,"VIOLET_PURPLE")],
      blocks: [b("b1","L_BL","CORAL_RED",0,2), b("b2","BAR_2X1","COBALT_BLUE",2,2), b("b3","BAR_1X2","EMERALD_GREEN",2,0,{ice:4}), b("b4","BAR_2X1","AMBER_GOLD",4,1), b("b5","BAR_1X3","VIOLET_PURPLE",3,3), b("b6","BAR_1X3","CORAL_RED",2,3), b("b7","BAR_1X2","AMBER_GOLD",4,4), b("b8","BAR_2X1","CORAL_RED",4,0), b("b9","L_BR","EMERALD_GREEN",4,2), b("b10","BAR_2X1","COBALT_BLUE",0,4,{ice:3}), b("b11","L_BL","VIOLET_PURPLE",0,0,{ice:2})],
      timeLimitSeconds: 130, isHard: false, hintText: null
    },
    {
      id: 31, name: "Avalanche", chapter: 4, chapterTitle: "Deep Freeze",
      rows: 6, cols: 6, walls: w([0,0], [5,5]),
      gates: [g("UP",4,2,"CORAL_RED"), g("DOWN",0,2,"COBALT_BLUE"), g("LEFT",1,3,"EMERALD_GREEN"), g("RIGHT",2,2,"AMBER_GOLD"), g("DOWN",3,3,"VIOLET_PURPLE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",2,0,{ice:2}), b("b2","L_BR","COBALT_BLUE",2,4), b("b3","BAR_2X1","EMERALD_GREEN",2,1), b("b4","SQUARE_2X2","AMBER_GOLD",4,3), b("b5","L_TR","VIOLET_PURPLE",1,3,{axis:"VERTICAL_ONLY"}), b("b6","BAR_2X1","EMERALD_GREEN",4,0,{ice:4}), b("b7","BAR_1X2","COBALT_BLUE",0,2), b("b8","L_BL","VIOLET_PURPLE",4,1), b("b9","BAR_2X1","EMERALD_GREEN",1,5,{axis:"HORIZONTAL_ONLY",ice:3})],
      timeLimitSeconds: 133, isHard: false, hintText: null
    },
    {
      id: 32, name: "Cold Snap", chapter: 4, chapterTitle: "Deep Freeze",
      rows: 6, cols: 6, walls: w([0,0], [0,5]),
      gates: [g("RIGHT",4,2,"CORAL_RED"), g("LEFT",1,3,"COBALT_BLUE"), g("RIGHT",1,2,"EMERALD_GREEN"), g("DOWN",1,3,"AMBER_GOLD"), g("UP",3,2,"VIOLET_PURPLE")],
      blocks: [b("b1","L_TR","CORAL_RED",2,2), b("b2","BAR_1X3","COBALT_BLUE",1,0,{axis:"HORIZONTAL_ONLY",ice:4}), b("b3","L_BR","EMERALD_GREEN",3,4), b("b4","L_TL","AMBER_GOLD",1,4), b("b5","L_BL","VIOLET_PURPLE",4,2), b("b6","SQUARE_2X2","AMBER_GOLD",2,0,{ice:3}), b("b7","BAR_1X2","CORAL_RED",0,1), b("b8","BAR_1X2","CORAL_RED",0,3,{ice:2}), b("b9","L_BL","EMERALD_GREEN",4,0)],
      timeLimitSeconds: 136, isHard: false, hintText: null
    },
    {
      id: 33, name: "Subzero Lock", chapter: 4, chapterTitle: "Deep Freeze",
      rows: 6, cols: 6, walls: w([5,0], [5,5]),
      gates: [g("LEFT",1,3,"CORAL_RED"), g("UP",2,2,"COBALT_BLUE"), g("RIGHT",3,2,"EMERALD_GREEN"), g("RIGHT",1,2,"AMBER_GOLD"), g("DOWN",4,2,"VIOLET_PURPLE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",3,3), b("b2","BAR_1X2","COBALT_BLUE",2,3), b("b3","L_TR","EMERALD_GREEN",4,4,{ice:3}), b("b4","T_DOWN","AMBER_GOLD",0,3,{ice:4}), b("b5","BAR_2X1","VIOLET_PURPLE",4,1), b("b6","BAR_2X1","CORAL_RED",2,5,{ice:2}), b("b7","L_BR","COBALT_BLUE",0,0), b("b8","BAR_2X1","CORAL_RED",2,1), b("b9","BAR_2X1","VIOLET_PURPLE",3,0), b("b10","BAR_1X2","AMBER_GOLD",0,1), b("b11","L_BR","CORAL_RED",4,2)],
      timeLimitSeconds: 139, isHard: false, hintText: null
    },
    {
      id: 34, name: "Blizzard Boss", chapter: 4, chapterTitle: "Deep Freeze",
      rows: 6, cols: 6, walls: w([5,0], [5,5]),
      gates: [g("DOWN",0,3,"CORAL_RED"), g("RIGHT",0,2,"COBALT_BLUE"), g("LEFT",0,2,"EMERALD_GREEN"), g("UP",2,2,"AMBER_GOLD"), g("RIGHT",3,2,"VIOLET_PURPLE")],
      blocks: [b("b1","BAR_3X1","CORAL_RED",0,4), b("b2","BAR_1X3","COBALT_BLUE",1,1,{ice:3}), b("b3","BAR_1X2","EMERALD_GREEN",3,3), b("b4","BAR_2X1","AMBER_GOLD",3,0,{ice:2}), b("b5","L_TR","VIOLET_PURPLE",4,3), b("b6","BAR_1X2","VIOLET_PURPLE",5,1,{ice:4}), b("b7","L_TL","EMERALD_GREEN",3,1), b("b8","BAR_1X3","COBALT_BLUE",0,0), b("b9","BAR_1X2","COBALT_BLUE",2,0)],
      timeLimitSeconds: 142, isHard: true, hintText: null
    },
    {
      id: 35, name: "Golden Key", chapter: 5, chapterTitle: "Lock & Key",
      rows: 6, cols: 6, walls: w([0,0], [0,1], [5,0], [5,5]),
      gates: [g("RIGHT",1,2,"CORAL_RED"), g("DOWN",1,3,"COBALT_BLUE"), g("LEFT",3,2,"EMERALD_GREEN"), g("RIGHT",3,3,"AMBER_GOLD"), g("UP",3,2,"VIOLET_PURPLE")],
      blocks: [b("b1","BAR_1X2","CORAL_RED",5,1), b("b2","T_UP","COBALT_BLUE",3,0), b("b3","BAR_1X3","EMERALD_GREEN",2,1), b("b4","L_TR","AMBER_GOLD",1,4), b("b5","BAR_3X1","VIOLET_PURPLE",3,3), b("b6","BAR_2X1","COBALT_BLUE",4,4), b("b7","BAR_2X1","CORAL_RED",0,2,{lock:1}), b("b8","BAR_1X2","VIOLET_PURPLE",1,0), b("b9","BAR_2X1","VIOLET_PURPLE",3,5,{key:1})],
      timeLimitSeconds: 125, isHard: false, hintText: "Clear the Golden Key block to shatter the forged chains!"
    },
    {
      id: 36, name: "Chained Guard", chapter: 5, chapterTitle: "Lock & Key",
      rows: 6, cols: 6, walls: w([0,2], [1,0]),
      gates: [g("UP",4,2,"CORAL_RED"), g("LEFT",0,3,"COBALT_BLUE"), g("DOWN",4,2,"EMERALD_GREEN"), g("RIGHT",1,2,"AMBER_GOLD"), g("RIGHT",3,3,"VIOLET_PURPLE")],
      blocks: [b("b1","L_TR","CORAL_RED",4,2), b("b2","BAR_1X3","COBALT_BLUE",3,3,{key:1}), b("b3","L_BL","EMERALD_GREEN",1,3), b("b4","L_BR","AMBER_GOLD",1,1), b("b5","BAR_1X2","VIOLET_PURPLE",3,1), b("b6","BAR_1X2","EMERALD_GREEN",1,2,{lock:1}), b("b7","BAR_1X2","AMBER_GOLD",5,0), b("b8","BAR_2X1","AMBER_GOLD",4,4), b("b9","L_BR","CORAL_RED",3,0)],
      timeLimitSeconds: 129, isHard: false, hintText: null
    },
    {
      id: 37, name: "Double Lock", chapter: 5, chapterTitle: "Lock & Key",
      rows: 6, cols: 6, walls: w([0,5], [1,4], [2,2]),
      gates: [g("DOWN",0,3,"CORAL_RED"), g("RIGHT",3,2,"COBALT_BLUE"), g("UP",1,2,"EMERALD_GREEN"), g("LEFT",3,3,"AMBER_GOLD"), g("DOWN",4,2,"VIOLET_PURPLE")],
      blocks: [b("b1","L_TL","CORAL_RED",0,2), b("b2","L_BR","COBALT_BLUE",4,0), b("b3","L_TR","EMERALD_GREEN",1,0), b("b4","BAR_1X2","AMBER_GOLD",4,4), b("b5","BAR_3X1","VIOLET_PURPLE",2,3,{key:1}), b("b6","L_TR","VIOLET_PURPLE",3,1), b("b7","BAR_1X2","COBALT_BLUE",5,2), b("b8","BAR_1X2","COBALT_BLUE",0,0,{lock:1}), b("b9","BAR_3X1","CORAL_RED",1,5)],
      timeLimitSeconds: 133, isHard: false, hintText: null
    },
    {
      id: 38, name: "Key in the Ice", chapter: 5, chapterTitle: "Lock & Key",
      rows: 6, cols: 6, walls: w([0,5], [2,4], [5,4], [5,5]),
      gates: [g("UP",1,2,"CORAL_RED"), g("RIGHT",2,3,"COBALT_BLUE"), g("DOWN",3,2,"EMERALD_GREEN"), g("LEFT",4,2,"AMBER_GOLD"), g("UP",3,2,"VIOLET_PURPLE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",2,2), b("b2","L_TR","COBALT_BLUE",3,0), b("b3","BAR_2X1","EMERALD_GREEN",1,3,{ice:2}), b("b4","L_TR","AMBER_GOLD",0,1), b("b5","L_TR","VIOLET_PURPLE",4,3), b("b6","BAR_2X1","CORAL_RED",1,5,{key:1}), b("b7","BAR_1X3","COBALT_BLUE",5,0), b("b8","BAR_2X1","VIOLET_PURPLE",0,0,{lock:1}), b("b9","BAR_1X2","AMBER_GOLD",2,0), b("b10","L_TL","CORAL_RED",0,3), b("b11","BAR_2X1","EMERALD_GREEN",3,5)],
      timeLimitSeconds: 137, isHard: false, hintText: null
    },
    {
      id: 39, name: "Arrow Vault", chapter: 5, chapterTitle: "Lock & Key",
      rows: 6, cols: 6, walls: w([0,5], [5,0]),
      gates: [g("DOWN",2,3,"CORAL_RED"), g("RIGHT",4,2,"COBALT_BLUE"), g("LEFT",1,2,"EMERALD_GREEN"), g("UP",2,2,"AMBER_GOLD"), g("RIGHT",1,2,"VIOLET_PURPLE")],
      blocks: [b("b1","L_BR","CORAL_RED",0,0,{ice:3}), b("b2","L_TL","COBALT_BLUE",3,4), b("b3","L_BR","EMERALD_GREEN",1,2,{axis:"HORIZONTAL_ONLY",lock:1}), b("b4","BAR_1X2","AMBER_GOLD",5,4), b("b5","BAR_1X2","VIOLET_PURPLE",0,2), b("b6","L_TL","EMERALD_GREEN",3,1), b("b7","BAR_1X3","COBALT_BLUE",1,3), b("b8","BAR_1X2","COBALT_BLUE",5,1,{key:1}), b("b9","BAR_1X2","EMERALD_GREEN",2,4,{ice:2})],
      timeLimitSeconds: 141, isHard: false, hintText: null
    },
    {
      id: 40, name: "Twin Keys", chapter: 5, chapterTitle: "Lock & Key",
      rows: 7, cols: 7, walls: w([0,1], [6,0], [6,6]),
      gates: [g("LEFT",0,3,"CORAL_RED"), g("LEFT",4,3,"COBALT_BLUE"), g("DOWN",3,2,"EMERALD_GREEN"), g("UP",2,2,"AMBER_GOLD"), g("RIGHT",1,3,"VIOLET_PURPLE"), g("UP",4,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_3X1","CORAL_RED",2,1), b("b2","T_DOWN","COBALT_BLUE",3,4,{key:1}), b("b3","L_TL","EMERALD_GREEN",0,5), b("b4","L_TL","AMBER_GOLD",5,2), b("b5","L_TL","VIOLET_PURPLE",1,2), b("b6","BAR_2X1","TANGERINE_ORANGE",2,0,{lock:1}), b("b7","BAR_2X1","VIOLET_PURPLE",4,0), b("b8","L_TL","AMBER_GOLD",0,3,{ice:2,key:2}), b("b9","BAR_1X2","CORAL_RED",4,2), b("b10","L_BL","EMERALD_GREEN",4,5,{lock:2}), b("b11","BAR_1X2","COBALT_BLUE",2,5)],
      timeLimitSeconds: 145, isHard: false, hintText: null
    },
    {
      id: 41, name: "Iron Corridor", chapter: 5, chapterTitle: "Lock & Key",
      rows: 7, cols: 7, walls: w([0,5], [0,6], [3,6], [6,6]),
      gates: [g("RIGHT",1,2,"CORAL_RED"), g("DOWN",4,2,"COBALT_BLUE"), g("UP",1,3,"EMERALD_GREEN"), g("LEFT",4,3,"AMBER_GOLD"), g("LEFT",1,2,"VIOLET_PURPLE"), g("DOWN",1,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_BR","CORAL_RED",2,2,{lock:1}), b("b2","BAR_3X1","COBALT_BLUE",0,3,{ice:2}), b("b3","BAR_1X2","EMERALD_GREEN",6,0,{ice:3}), b("b4","L_TR","AMBER_GOLD",4,5,{axis:"HORIZONTAL_ONLY"}), b("b5","L_TL","VIOLET_PURPLE",0,1,{key:1}), b("b6","BAR_1X2","TANGERINE_ORANGE",6,2), b("b7","L_BR","TANGERINE_ORANGE",4,2), b("b8","BAR_2X1","TANGERINE_ORANGE",2,4), b("b9","L_BR","VIOLET_PURPLE",2,0,{key:2}), b("b10","BAR_1X2","CORAL_RED",5,0), b("b11","BAR_2X1","CORAL_RED",1,5,{axis:"HORIZONTAL_ONLY",lock:2})],
      timeLimitSeconds: 149, isHard: false, hintText: null
    },
    {
      id: 42, name: "Chain Reaction", chapter: 5, chapterTitle: "Lock & Key",
      rows: 7, cols: 7, walls: w([0,0], [6,6]),
      gates: [g("DOWN",4,3,"CORAL_RED"), g("DOWN",1,2,"COBALT_BLUE"), g("UP",3,3,"EMERALD_GREEN"), g("RIGHT",0,3,"AMBER_GOLD"), g("RIGHT",4,3,"VIOLET_PURPLE"), g("LEFT",2,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_3X1","CORAL_RED",3,5,{axis:"VERTICAL_ONLY"}), b("b2","L_BL","COBALT_BLUE",1,4), b("b3","T_UP","EMERALD_GREEN",5,0), b("b4","BAR_1X2","AMBER_GOLD",2,1,{axis:"HORIZONTAL_ONLY",ice:2,key:1}), b("b5","BAR_1X2","VIOLET_PURPLE",5,2,{key:2}), b("b6","SQUARE_2X2","TANGERINE_ORANGE",3,2,{lock:2}), b("b7","L_TL","COBALT_BLUE",3,0,{lock:1}), b("b8","BAR_1X3","AMBER_GOLD",0,2), b("b9","BAR_3X1","CORAL_RED",1,6), b("b10","BAR_2X1","COBALT_BLUE",4,0), b("b11","BAR_2X1","TANGERINE_ORANGE",5,4)],
      timeLimitSeconds: 153, isHard: false, hintText: null
    },
    {
      id: 43, name: "Skeleton Key", chapter: 5, chapterTitle: "Lock & Key",
      rows: 7, cols: 7, walls: w([1,1], [6,0], [6,6]),
      gates: [g("RIGHT",0,2,"CORAL_RED"), g("LEFT",2,2,"COBALT_BLUE"), g("RIGHT",3,2,"EMERALD_GREEN"), g("LEFT",4,3,"AMBER_GOLD"), g("DOWN",4,2,"VIOLET_PURPLE"), g("UP",0,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","T_DOWN","CORAL_RED",3,1,{ice:3}), b("b2","L_BL","COBALT_BLUE",4,4), b("b3","BAR_1X3","EMERALD_GREEN",0,3), b("b4","L_BR","AMBER_GOLD",3,0,{lock:1}), b("b5","SQUARE_2X2","VIOLET_PURPLE",1,3), b("b6","BAR_1X2","TANGERINE_ORANGE",3,5), b("b7","L_BR","COBALT_BLUE",1,5), b("b8","BAR_1X3","EMERALD_GREEN",6,3), b("b9","L_TL","EMERALD_GREEN",5,0,{key:1}), b("b10","BAR_2X1","VIOLET_PURPLE",4,6,{lock:2}), b("b11","BAR_1X2","TANGERINE_ORANGE",2,1,{key:2}), b("b12","L_TR","CORAL_RED",5,2,{ice:2}), b("b13","BAR_1X2","VIOLET_PURPLE",4,3)],
      timeLimitSeconds: 157, isHard: false, hintText: null
    },
    {
      id: 44, name: "Master Vault Boss", chapter: 5, chapterTitle: "Lock & Key",
      rows: 7, cols: 7, walls: w([0,2], [0,6], [6,4], [6,6]),
      gates: [g("DOWN",2,2,"CORAL_RED"), g("RIGHT",0,3,"COBALT_BLUE"), g("LEFT",3,3,"EMERALD_GREEN"), g("UP",4,2,"AMBER_GOLD"), g("UP",1,2,"VIOLET_PURPLE"), g("LEFT",0,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",4,4), b("b2","BAR_2X1","COBALT_BLUE",2,5,{key:2}), b("b3","BAR_1X2","EMERALD_GREEN",1,4,{key:1}), b("b4","L_TL","AMBER_GOLD",5,2,{ice:2}), b("b5","BAR_2X1","VIOLET_PURPLE",2,4), b("b6","BAR_2X1","TANGERINE_ORANGE",3,2), b("b7","BAR_3X1","VIOLET_PURPLE",1,3), b("b8","BAR_3X1","EMERALD_GREEN",2,1), b("b9","SQUARE_2X2","CORAL_RED",5,0), b("b10","BAR_2X1","TANGERINE_ORANGE",2,0), b("b11","L_TR","TANGERINE_ORANGE",5,5), b("b12","BAR_1X2","CORAL_RED",4,5,{lock:1}), b("b13","BAR_2X1","AMBER_GOLD",0,0,{lock:2})],
      timeLimitSeconds: 161, isHard: true, hintText: null
    },
    {
      id: 45, name: "Double Shell", chapter: 6, chapterTitle: "Prism Mastery",
      rows: 6, cols: 6, walls: w([0,0], [5,0]),
      gates: [g("RIGHT",4,2,"CORAL_RED"), g("LEFT",1,2,"COBALT_BLUE"), g("UP",1,3,"EMERALD_GREEN"), g("DOWN",1,3,"AMBER_GOLD"), g("LEFT",3,2,"VIOLET_PURPLE")],
      blocks: [b("b1","T_UP","CORAL_RED",2,1), b("b2","L_BL","COBALT_BLUE",0,0), b("b3","L_BL","EMERALD_GREEN",3,4,{inner:"CORAL_RED"}), b("b4","L_TR","AMBER_GOLD",0,3,{inner:"COBALT_BLUE"}), b("b5","L_TR","VIOLET_PURPLE",2,0), b("b6","BAR_2X1","COBALT_BLUE",1,5), b("b7","BAR_2X1","CORAL_RED",4,1), b("b8","L_TR","CORAL_RED",4,2), b("b9","BAR_1X2","VIOLET_PURPLE",5,4)],
      timeLimitSeconds: 135, isHard: false, hintText: "Layered blocks shed their outer shell first, revealing an inner core!"
    },
    {
      id: 46, name: "Prism Core", chapter: 6, chapterTitle: "Prism Mastery",
      rows: 6, cols: 6, walls: w([0,0], [3,3], [5,0]),
      gates: [g("LEFT",1,2,"CORAL_RED"), g("RIGHT",1,3,"COBALT_BLUE"), g("LEFT",3,2,"EMERALD_GREEN"), g("DOWN",4,2,"AMBER_GOLD"), g("RIGHT",4,2,"VIOLET_PURPLE")],
      blocks: [b("b1","L_TR","CORAL_RED",4,2), b("b2","T_UP","COBALT_BLUE",1,1), b("b3","L_TR","EMERALD_GREEN",4,4), b("b4","L_TR","AMBER_GOLD",0,3), b("b5","L_BR","VIOLET_PURPLE",1,4,{inner:"CORAL_RED"}), b("b6","BAR_2X1","CORAL_RED",2,0), b("b7","BAR_2X1","VIOLET_PURPLE",0,5,{inner:"EMERALD_GREEN"}), b("b8","L_TR","VIOLET_PURPLE",0,1), b("b9","BAR_2X1","AMBER_GOLD",3,1)],
      timeLimitSeconds: 139, isHard: false, hintText: null
    },
    {
      id: 47, name: "Shred & Reveal", chapter: 6, chapterTitle: "Prism Mastery",
      rows: 6, cols: 6, walls: w([0,0], [1,0], [4,5], [5,0]),
      gates: [g("LEFT",3,3,"CORAL_RED"), g("RIGHT",0,3,"COBALT_BLUE"), g("DOWN",0,3,"EMERALD_GREEN"), g("UP",3,3,"AMBER_GOLD"), g("DOWN",3,2,"VIOLET_PURPLE")],
      blocks: [b("b1","L_TL","CORAL_RED",3,2,{inner:"AMBER_GOLD"}), b("b2","L_TR","COBALT_BLUE",1,2), b("b3","BAR_1X2","EMERALD_GREEN",4,1), b("b4","BAR_1X3","AMBER_GOLD",5,1), b("b5","BAR_2X1","VIOLET_PURPLE",1,4), b("b6","BAR_1X2","VIOLET_PURPLE",0,1), b("b7","BAR_2X1","AMBER_GOLD",2,0), b("b8","L_TR","CORAL_RED",3,4,{inner:"AMBER_GOLD"}), b("b9","BAR_2X1","AMBER_GOLD",2,1)],
      timeLimitSeconds: 143, isHard: false, hintText: null
    },
    {
      id: 48, name: "Frosted Prism", chapter: 6, chapterTitle: "Prism Mastery",
      rows: 6, cols: 6, walls: w([5,0], [5,5]),
      gates: [g("UP",1,2,"CORAL_RED"), g("LEFT",2,2,"COBALT_BLUE"), g("RIGHT",3,2,"EMERALD_GREEN"), g("DOWN",2,2,"AMBER_GOLD"), g("UP",3,2,"VIOLET_PURPLE")],
      blocks: [b("b1","BAR_3X1","CORAL_RED",3,4), b("b2","BAR_1X2","COBALT_BLUE",3,1), b("b3","L_BL","EMERALD_GREEN",3,2), b("b4","L_TL","AMBER_GOLD",0,3,{ice:3}), b("b5","BAR_2X1","VIOLET_PURPLE",0,1), b("b6","SQUARE_2X2","COBALT_BLUE",1,2), b("b7","L_BR","VIOLET_PURPLE",4,1,{ice:2,inner:"CORAL_RED"}), b("b8","BAR_2X1","COBALT_BLUE",1,5), b("b9","BAR_2X1","VIOLET_PURPLE",0,0,{inner:"AMBER_GOLD"})],
      timeLimitSeconds: 147, isHard: false, hintText: null
    },
    {
      id: 49, name: "Keyed Prism", chapter: 6, chapterTitle: "Prism Mastery",
      rows: 6, cols: 6, walls: w([1,0], [1,1], [1,2]),
      gates: [g("RIGHT",0,3,"CORAL_RED"), g("UP",3,3,"COBALT_BLUE"), g("DOWN",2,2,"EMERALD_GREEN"), g("LEFT",2,2,"AMBER_GOLD"), g("DOWN",0,2,"VIOLET_PURPLE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",1,4,{key:1}), b("b2","BAR_1X2","COBALT_BLUE",3,0), b("b3","BAR_3X1","EMERALD_GREEN",1,3,{lock:1}), b("b4","SQUARE_2X2","AMBER_GOLD",4,1), b("b5","BAR_1X2","VIOLET_PURPLE",0,0,{ice:2,inner:"EMERALD_GREEN"}), b("b6","L_TR","VIOLET_PURPLE",4,4), b("b7","L_BL","CORAL_RED",2,4), b("b8","BAR_1X3","AMBER_GOLD",0,3,{ice:3,inner:"CORAL_RED"}), b("b9","BAR_2X1","AMBER_GOLD",4,0,{inner:"COBALT_BLUE"})],
      timeLimitSeconds: 151, isHard: false, hintText: null
    },
    {
      id: 50, name: "Full Spectrum", chapter: 6, chapterTitle: "Prism Mastery",
      rows: 7, cols: 7, walls: w([4,2], [4,5], [6,0], [6,6]),
      gates: [g("UP",2,2,"CORAL_RED"), g("LEFT",1,2,"COBALT_BLUE"), g("UP",5,2,"EMERALD_GREEN"), g("DOWN",0,3,"AMBER_GOLD"), g("LEFT",3,2,"VIOLET_PURPLE"), g("DOWN",4,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_BL","CORAL_RED",1,5,{ice:2}), b("b2","L_TR","COBALT_BLUE",0,2), b("b3","BAR_2X1","EMERALD_GREEN",5,1), b("b4","L_BL","AMBER_GOLD",2,3,{inner:"TANGERINE_ORANGE"}), b("b5","BAR_2X1","VIOLET_PURPLE",5,4,{inner:"EMERALD_GREEN"}), b("b6","L_TR","TANGERINE_ORANGE",2,0,{inner:"CORAL_RED"}), b("b7","L_TR","AMBER_GOLD",1,3), b("b8","BAR_1X2","CORAL_RED",4,0,{ice:3,key:1}), b("b9","L_TR","TANGERINE_ORANGE",0,0), b("b10","BAR_1X2","AMBER_GOLD",5,5,{lock:1}), b("b11","BAR_2X1","EMERALD_GREEN",5,2), b("b12","BAR_1X2","VIOLET_PURPLE",3,5,{axis:"HORIZONTAL_ONLY"})],
      timeLimitSeconds: 155, isHard: false, hintText: null
    },
    {
      id: 51, name: "Refraction", chapter: 6, chapterTitle: "Prism Mastery",
      rows: 7, cols: 7, walls: w([0,6], [6,6]),
      gates: [g("DOWN",0,2,"CORAL_RED"), g("LEFT",3,2,"COBALT_BLUE"), g("RIGHT",1,2,"EMERALD_GREEN"), g("UP",0,2,"AMBER_GOLD"), g("RIGHT",4,3,"VIOLET_PURPLE"), g("LEFT",5,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",3,1,{axis:"VERTICAL_ONLY",ice:3}), b("b2","SQUARE_2X2","COBALT_BLUE",4,3), b("b3","BAR_1X3","EMERALD_GREEN",2,2), b("b4","L_TR","AMBER_GOLD",3,5), b("b5","BAR_1X3","VIOLET_PURPLE",1,0), b("b6","T_DOWN","TANGERINE_ORANGE",0,3), b("b7","BAR_1X3","EMERALD_GREEN",6,1,{ice:2,inner:"TANGERINE_ORANGE"}), b("b8","BAR_3X1","CORAL_RED",3,2), b("b9","BAR_1X2","COBALT_BLUE",0,1), b("b10","BAR_2X1","VIOLET_PURPLE",1,6,{inner:"TANGERINE_ORANGE"}), b("b11","BAR_2X1","AMBER_GOLD",3,0,{key:1}), b("b12","L_BL","VIOLET_PURPLE",5,4,{inner:"EMERALD_GREEN"}), b("b13","BAR_1X2","COBALT_BLUE",3,3,{axis:"HORIZONTAL_ONLY",lock:1})],
      timeLimitSeconds: 159, isHard: false, hintText: null
    },
    {
      id: 52, name: "Chroma Split", chapter: 6, chapterTitle: "Prism Mastery",
      rows: 7, cols: 7, walls: w([1,0], [4,6], [6,2]),
      gates: [g("RIGHT",4,3,"CORAL_RED"), g("LEFT",4,3,"COBALT_BLUE"), g("DOWN",3,2,"EMERALD_GREEN"), g("LEFT",1,3,"AMBER_GOLD"), g("UP",5,2,"VIOLET_PURPLE"), g("RIGHT",0,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",1,2,{lock:1}), b("b2","L_TR","COBALT_BLUE",3,4,{inner:"CORAL_RED"}), b("b3","L_BL","EMERALD_GREEN",0,3), b("b4","BAR_2X1","AMBER_GOLD",5,4,{key:1}), b("b5","BAR_2X1","VIOLET_PURPLE",1,5), b("b6","L_BL","TANGERINE_ORANGE",4,1,{ice:2,inner:"CORAL_RED"}), b("b7","SQUARE_2X2","TANGERINE_ORANGE",3,0), b("b8","BAR_2X1","TANGERINE_ORANGE",5,3), b("b9","L_TL","EMERALD_GREEN",5,5,{ice:3}), b("b10","BAR_1X2","VIOLET_PURPLE",0,1), b("b11","BAR_2X1","VIOLET_PURPLE",2,6,{axis:"VERTICAL_ONLY"}), b("b12","L_BR","TANGERINE_ORANGE",5,0,{inner:"VIOLET_PURPLE"}), b("b13","BAR_2X1","EMERALD_GREEN",2,3)],
      timeLimitSeconds: 163, isHard: false, hintText: null
    },
    {
      id: 53, name: "Crystal Lock", chapter: 6, chapterTitle: "Prism Mastery",
      rows: 7, cols: 7, walls: w([5,0], [5,6], [6,0], [6,2]),
      gates: [g("LEFT",0,2,"CORAL_RED"), g("UP",2,2,"COBALT_BLUE"), g("DOWN",4,3,"EMERALD_GREEN"), g("LEFT",3,2,"AMBER_GOLD"), g("RIGHT",0,3,"VIOLET_PURPLE"), g("RIGHT",3,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_TR","CORAL_RED",3,3,{key:1}), b("b2","L_TL","COBALT_BLUE",3,1,{ice:2}), b("b3","T_UP","EMERALD_GREEN",4,3,{inner:"TANGERINE_ORANGE"}), b("b4","BAR_1X3","AMBER_GOLD",2,3), b("b5","T_UP","VIOLET_PURPLE",0,0), b("b6","BAR_1X2","TANGERINE_ORANGE",0,2), b("b7","BAR_1X2","CORAL_RED",5,1,{inner:"VIOLET_PURPLE"}), b("b8","L_TR","CORAL_RED",0,4,{axis:"HORIZONTAL_ONLY",lock:1}), b("b9","BAR_2X1","AMBER_GOLD",3,6,{inner:"COBALT_BLUE"}), b("b10","BAR_1X2","TANGERINE_ORANGE",4,0,{inner:"EMERALD_GREEN"}), b("b11","BAR_3X1","COBALT_BLUE",0,6,{ice:3})],
      timeLimitSeconds: 167, isHard: false, hintText: null
    },
    {
      id: 54, name: "Faceted Jam", chapter: 6, chapterTitle: "Prism Mastery",
      rows: 7, cols: 7, walls: w([0,0], [1,0]),
      gates: [g("LEFT",4,2,"CORAL_RED"), g("RIGHT",3,3,"COBALT_BLUE"), g("DOWN",3,2,"EMERALD_GREEN"), g("RIGHT",1,2,"AMBER_GOLD"), g("UP",1,3,"VIOLET_PURPLE"), g("DOWN",0,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","SQUARE_2X2","CORAL_RED",2,0,{lock:1}), b("b2","L_BL","COBALT_BLUE",0,5,{ice:2}), b("b3","BAR_3X1","EMERALD_GREEN",2,3,{axis:"VERTICAL_ONLY",key:1}), b("b4","L_TR","AMBER_GOLD",5,0), b("b5","BAR_1X2","VIOLET_PURPLE",2,4), b("b6","BAR_2X1","TANGERINE_ORANGE",4,5,{ice:3,inner:"COBALT_BLUE"}), b("b7","L_BL","COBALT_BLUE",0,1,{inner:"TANGERINE_ORANGE"}), b("b8","BAR_2X1","EMERALD_GREEN",0,4), b("b9","BAR_1X3","AMBER_GOLD",4,0), b("b10","BAR_2X1","EMERALD_GREEN",3,6), b("b11","BAR_2X1","EMERALD_GREEN",0,3,{inner:"TANGERINE_ORANGE"}), b("b12","L_BR","COBALT_BLUE",5,4), b("b13","BAR_1X2","VIOLET_PURPLE",5,2,{inner:"COBALT_BLUE"})],
      timeLimitSeconds: 171, isHard: false, hintText: null
    },
    {
      id: 55, name: "Spectrum Gauntlet", chapter: 6, chapterTitle: "Prism Mastery",
      rows: 7, cols: 7, walls: w([0,6], [6,0], [6,6]),
      gates: [g("DOWN",1,2,"CORAL_RED"), g("RIGHT",3,2,"COBALT_BLUE"), g("UP",3,2,"EMERALD_GREEN"), g("RIGHT",1,2,"AMBER_GOLD"), g("LEFT",0,3,"VIOLET_PURPLE"), g("LEFT",4,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_BL","CORAL_RED",2,5,{ice:3,inner:"TANGERINE_ORANGE"}), b("b2","SQUARE_2X2","COBALT_BLUE",5,1,{inner:"CORAL_RED"}), b("b3","L_BL","EMERALD_GREEN",0,3), b("b4","BAR_1X2","AMBER_GOLD",5,3), b("b5","T_DOWN","VIOLET_PURPLE",3,1), b("b6","BAR_2X1","TANGERINE_ORANGE",1,1,{inner:"COBALT_BLUE"}), b("b7","BAR_3X1","CORAL_RED",3,0,{key:1}), b("b8","BAR_1X3","VIOLET_PURPLE",2,2), b("b9","BAR_2X1","TANGERINE_ORANGE",0,5,{lock:1}), b("b10","BAR_3X1","EMERALD_GREEN",4,5,{ice:2}), b("b11","L_TR","AMBER_GOLD",0,2,{inner:"VIOLET_PURPLE"}), b("b12","BAR_1X2","AMBER_GOLD",4,3)],
      timeLimitSeconds: 175, isHard: true, hintText: null
    },
    {
      id: 56, name: "Prism Citadel Boss", chapter: 6, chapterTitle: "Prism Mastery",
      rows: 7, cols: 7, walls: w([0,0], [2,1], [6,0], [6,6]),
      gates: [g("RIGHT",0,2,"CORAL_RED"), g("UP",3,2,"COBALT_BLUE"), g("UP",1,2,"EMERALD_GREEN"), g("LEFT",2,2,"AMBER_GOLD"), g("UP",5,2,"VIOLET_PURPLE"), g("DOWN",1,3,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_1X2","CORAL_RED",5,5,{lock:1}), b("b2","BAR_2X1","COBALT_BLUE",2,0), b("b3","L_BL","EMERALD_GREEN",3,4,{ice:3,inner:"VIOLET_PURPLE"}), b("b4","BAR_1X2","AMBER_GOLD",0,4,{ice:2}), b("b5","SQUARE_2X2","VIOLET_PURPLE",1,4,{inner:"CORAL_RED"}), b("b6","SQUARE_2X2","TANGERINE_ORANGE",0,2), b("b7","BAR_3X1","EMERALD_GREEN",4,3), b("b8","BAR_2X1","VIOLET_PURPLE",3,6), b("b9","L_TL","COBALT_BLUE",3,1,{key:1}), b("b10","BAR_2X1","VIOLET_PURPLE",5,4,{inner:"TANGERINE_ORANGE"}), b("b11","L_TL","VIOLET_PURPLE",5,0,{inner:"CORAL_RED"}), b("b12","BAR_2X1","COBALT_BLUE",2,3,{axis:"VERTICAL_ONLY"})],
      timeLimitSeconds: 179, isHard: true, hintText: null
    },
    {
      id: 57, name: "Vault Entry", chapter: 7, chapterTitle: "Grandmaster Vault",
      rows: 7, cols: 7, walls: w([0,0], [2,2], [6,6]),
      gates: [g("RIGHT",4,2,"CORAL_RED"), g("RIGHT",0,2,"COBALT_BLUE"), g("UP",3,2,"EMERALD_GREEN"), g("UP",5,2,"AMBER_GOLD"), g("LEFT",1,2,"VIOLET_PURPLE"), g("DOWN",4,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_1X3","CORAL_RED",5,0,{axis:"HORIZONTAL_ONLY"}), b("b2","SQUARE_2X2","COBALT_BLUE",1,0,{inner:"AMBER_GOLD"}), b("b3","L_BR","EMERALD_GREEN",4,3,{ice:3}), b("b4","L_TL","AMBER_GOLD",2,3), b("b5","L_BL","VIOLET_PURPLE",3,5,{inner:"AMBER_GOLD"}), b("b6","BAR_1X2","TANGERINE_ORANGE",6,2,{ice:4,key:1}), b("b7","L_BL","EMERALD_GREEN",0,5,{key:2}), b("b8","BAR_1X2","AMBER_GOLD",0,1,{lock:2}), b("b9","L_TR","AMBER_GOLD",0,4,{inner:"EMERALD_GREEN"}), b("b10","BAR_1X2","VIOLET_PURPLE",6,0,{lock:1}), b("b11","L_TR","AMBER_GOLD",3,1,{ice:5}), b("b12","BAR_1X2","COBALT_BLUE",6,4)],
      timeLimitSeconds: 160, isHard: false, hintText: null
    },
    {
      id: 58, name: "Tight Quarters", chapter: 7, chapterTitle: "Grandmaster Vault",
      rows: 7, cols: 7, walls: w([0,5], [0,6], [2,4], [6,0]),
      gates: [g("UP",3,2,"CORAL_RED"), g("RIGHT",1,3,"COBALT_BLUE"), g("DOWN",3,2,"EMERALD_GREEN"), g("LEFT",4,2,"AMBER_GOLD"), g("LEFT",1,3,"VIOLET_PURPLE"), g("DOWN",0,3,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",1,3), b("b2","BAR_2X1","COBALT_BLUE",3,0,{inner:"TANGERINE_ORANGE"}), b("b3","L_BL","EMERALD_GREEN",0,0,{inner:"COBALT_BLUE"}), b("b4","L_BL","AMBER_GOLD",4,0), b("b5","BAR_1X2","VIOLET_PURPLE",4,4,{ice:4}), b("b6","SQUARE_2X2","TANGERINE_ORANGE",2,5,{key:1}), b("b7","L_BR","CORAL_RED",2,1), b("b8","L_BL","EMERALD_GREEN",5,1), b("b9","BAR_1X2","AMBER_GOLD",0,3), b("b10","L_BL","EMERALD_GREEN",5,5), b("b11","BAR_1X2","COBALT_BLUE",5,4), b("b12","BAR_2X1","VIOLET_PURPLE",0,2,{lock:1}), b("b13","BAR_1X2","EMERALD_GREEN",3,3,{ice:3})],
      timeLimitSeconds: 163, isHard: false, hintText: null
    },
    {
      id: 59, name: "Crossfire", chapter: 7, chapterTitle: "Grandmaster Vault",
      rows: 7, cols: 7, walls: w([1,2], [3,3], [3,6]),
      gates: [g("DOWN",3,3,"CORAL_RED"), g("DOWN",0,3,"COBALT_BLUE"), g("UP",1,2,"EMERALD_GREEN"), g("LEFT",4,3,"AMBER_GOLD"), g("RIGHT",0,2,"VIOLET_PURPLE"), g("UP",5,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_BR","CORAL_RED",5,2,{key:1}), b("b2","BAR_1X3","COBALT_BLUE",5,3,{lock:2}), b("b3","BAR_2X1","EMERALD_GREEN",4,0,{lock:1}), b("b4","L_TR","AMBER_GOLD",0,5,{inner:"COBALT_BLUE"}), b("b5","L_BR","VIOLET_PURPLE",3,4,{inner:"CORAL_RED"}), b("b6","SQUARE_2X2","TANGERINE_ORANGE",3,1,{ice:3}), b("b7","L_BR","VIOLET_PURPLE",1,1,{inner:"CORAL_RED"}), b("b8","BAR_2X1","TANGERINE_ORANGE",0,3,{key:2}), b("b9","BAR_2X1","VIOLET_PURPLE",2,0), b("b10","BAR_1X2","VIOLET_PURPLE",2,5)],
      timeLimitSeconds: 166, isHard: false, hintText: null
    },
    {
      id: 60, name: "Frozen Fortress", chapter: 7, chapterTitle: "Grandmaster Vault",
      rows: 7, cols: 7, walls: w([0,0], [0,3], [6,0]),
      gates: [g("UP",1,2,"CORAL_RED"), g("DOWN",1,3,"COBALT_BLUE"), g("LEFT",0,3,"EMERALD_GREEN"), g("RIGHT",0,2,"AMBER_GOLD"), g("UP",4,3,"VIOLET_PURPLE"), g("RIGHT",4,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_3X1","CORAL_RED",1,2,{axis:"VERTICAL_ONLY"}), b("b2","SQUARE_2X2","COBALT_BLUE",4,0), b("b3","L_TR","EMERALD_GREEN",4,4), b("b4","L_BL","AMBER_GOLD",5,2), b("b5","L_TL","VIOLET_PURPLE",2,3,{ice:3}), b("b6","BAR_1X2","TANGERINE_ORANGE",6,5,{inner:"COBALT_BLUE"}), b("b7","L_BL","TANGERINE_ORANGE",2,5,{ice:4}), b("b8","L_TR","CORAL_RED",4,2), b("b9","BAR_3X1","CORAL_RED",1,1), b("b10","BAR_2X1","CORAL_RED",1,5), b("b11","L_BL","VIOLET_PURPLE",0,3,{lock:1}), b("b12","BAR_2X1","VIOLET_PURPLE",2,0,{inner:"EMERALD_GREEN"}), b("b13","BAR_1X2","EMERALD_GREEN",5,5,{key:1})],
      timeLimitSeconds: 169, isHard: false, hintText: null
    },
    {
      id: 61, name: "Twin Padlocks", chapter: 7, chapterTitle: "Grandmaster Vault",
      rows: 7, cols: 7, walls: w([2,3], [3,4], [6,4], [6,6]),
      gates: [g("RIGHT",3,2,"CORAL_RED"), g("UP",2,2,"COBALT_BLUE"), g("LEFT",3,2,"EMERALD_GREEN"), g("DOWN",0,2,"AMBER_GOLD"), g("LEFT",0,2,"VIOLET_PURPLE"), g("LEFT",5,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_BL","CORAL_RED",5,2,{inner:"TANGERINE_ORANGE"}), b("b2","BAR_1X2","COBALT_BLUE",1,1,{lock:2}), b("b3","BAR_1X3","EMERALD_GREEN",3,1,{axis:"HORIZONTAL_ONLY",key:1}), b("b4","BAR_1X2","AMBER_GOLD",4,5,{inner:"CORAL_RED"}), b("b5","L_BR","VIOLET_PURPLE",3,0), b("b6","BAR_1X2","TANGERINE_ORANGE",0,5,{lock:1}), b("b7","BAR_3X1","AMBER_GOLD",0,0,{axis:"VERTICAL_ONLY",ice:5}), b("b8","BAR_1X2","COBALT_BLUE",1,5,{key:2}), b("b9","L_BL","AMBER_GOLD",5,0,{inner:"EMERALD_GREEN"}), b("b10","BAR_1X2","TANGERINE_ORANGE",4,2), b("b11","L_TL","EMERALD_GREEN",2,4,{ice:4}), b("b12","BAR_1X3","VIOLET_PURPLE",0,1,{ice:3})],
      timeLimitSeconds: 172, isHard: false, hintText: null
    },
    {
      id: 62, name: "Railroad Knot", chapter: 7, chapterTitle: "Grandmaster Vault",
      rows: 7, cols: 7, walls: w([1,3], [5,4], [6,0], [6,6]),
      gates: [g("UP",0,3,"CORAL_RED"), g("RIGHT",2,2,"COBALT_BLUE"), g("LEFT",3,3,"EMERALD_GREEN"), g("UP",4,3,"AMBER_GOLD"), g("DOWN",1,2,"VIOLET_PURPLE"), g("LEFT",1,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_1X3","CORAL_RED",2,1), b("b2","T_DOWN","COBALT_BLUE",3,2,{inner:"CORAL_RED"}), b("b3","BAR_1X2","EMERALD_GREEN",0,0), b("b4","L_TR","AMBER_GOLD",1,0), b("b5","BAR_2X1","VIOLET_PURPLE",1,6), b("b6","BAR_1X2","TANGERINE_ORANGE",5,0,{inner:"VIOLET_PURPLE"}), b("b7","BAR_2X1","TANGERINE_ORANGE",5,3,{key:1}), b("b8","L_TL","CORAL_RED",0,3), b("b9","L_TR","TANGERINE_ORANGE",0,5,{ice:3}), b("b10","BAR_2X1","EMERALD_GREEN",3,1,{axis:"HORIZONTAL_ONLY"}), b("b11","BAR_2X1","VIOLET_PURPLE",3,5,{lock:1})],
      timeLimitSeconds: 175, isHard: false, hintText: null
    },
    {
      id: 63, name: "Prism Vault", chapter: 7, chapterTitle: "Grandmaster Vault",
      rows: 7, cols: 7, walls: w([6,0], [6,6]),
      gates: [g("UP",0,2,"CORAL_RED"), g("DOWN",2,2,"COBALT_BLUE"), g("RIGHT",2,3,"EMERALD_GREEN"), g("LEFT",0,2,"AMBER_GOLD"), g("UP",5,2,"VIOLET_PURPLE"), g("LEFT",2,3,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_3X1","CORAL_RED",2,4,{inner:"EMERALD_GREEN"}), b("b2","L_TR","COBALT_BLUE",1,1,{key:1}), b("b3","T_DOWN","EMERALD_GREEN",0,4), b("b4","BAR_2X1","AMBER_GOLD",0,3,{lock:1}), b("b5","BAR_3X1","VIOLET_PURPLE",3,5,{ice:3}), b("b6","L_TR","TANGERINE_ORANGE",3,2), b("b7","L_TR","AMBER_GOLD",4,0,{lock:2}), b("b8","L_BR","CORAL_RED",5,1,{inner:"COBALT_BLUE"}), b("b9","BAR_1X2","COBALT_BLUE",5,3,{key:2}), b("b10","BAR_2X1","COBALT_BLUE",2,6,{ice:4,inner:"VIOLET_PURPLE"}), b("b11","BAR_2X1","COBALT_BLUE",0,0)],
      timeLimitSeconds: 178, isHard: false, hintText: null
    },
    {
      id: 64, name: "Choke Point", chapter: 7, chapterTitle: "Grandmaster Vault",
      rows: 7, cols: 7, walls: w([3,4], [4,6], [6,0], [6,6]),
      gates: [g("LEFT",4,2,"CORAL_RED"), g("UP",5,2,"COBALT_BLUE"), g("LEFT",0,3,"EMERALD_GREEN"), g("DOWN",2,2,"AMBER_GOLD"), g("RIGHT",0,2,"VIOLET_PURPLE"), g("UP",2,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_1X2","CORAL_RED",6,2), b("b2","L_TL","COBALT_BLUE",4,0,{ice:3,inner:"EMERALD_GREEN"}), b("b3","L_TR","EMERALD_GREEN",4,2), b("b4","BAR_2X1","AMBER_GOLD",2,1,{lock:1}), b("b5","L_BL","VIOLET_PURPLE",1,4,{ice:4}), b("b6","SQUARE_2X2","TANGERINE_ORANGE",0,3), b("b7","BAR_2X1","COBALT_BLUE",0,0), b("b8","BAR_3X1","EMERALD_GREEN",3,5), b("b9","BAR_1X2","CORAL_RED",0,5), b("b10","SQUARE_2X2","TANGERINE_ORANGE",0,1), b("b11","BAR_3X1","COBALT_BLUE",4,4), b("b12","L_TR","AMBER_GOLD",2,2,{inner:"CORAL_RED"}), b("b13","BAR_2X1","COBALT_BLUE",1,6,{key:1})],
      timeLimitSeconds: 181, isHard: true, hintText: null
    },
    {
      id: 65, name: "Glacier Vault", chapter: 7, chapterTitle: "Grandmaster Vault",
      rows: 7, cols: 7, walls: w([0,0], [6,0], [6,4], [6,6]),
      gates: [g("LEFT",2,2,"CORAL_RED"), g("RIGHT",0,2,"COBALT_BLUE"), g("UP",2,3,"EMERALD_GREEN"), g("LEFT",4,2,"AMBER_GOLD"), g("RIGHT",4,2,"VIOLET_PURPLE"), g("DOWN",2,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",3,3,{key:1}), b("b2","T_UP","COBALT_BLUE",0,3,{key:2}), b("b3","L_BR","EMERALD_GREEN",4,0,{inner:"AMBER_GOLD"}), b("b4","SQUARE_2X2","AMBER_GOLD",2,5), b("b5","L_BL","VIOLET_PURPLE",3,1), b("b6","L_BL","TANGERINE_ORANGE",0,1), b("b7","BAR_2X1","CORAL_RED",4,6,{ice:3,inner:"VIOLET_PURPLE"}), b("b8","BAR_3X1","TANGERINE_ORANGE",2,4,{lock:2}), b("b9","L_BL","CORAL_RED",5,1,{ice:4,inner:"EMERALD_GREEN"}), b("b10","BAR_1X2","CORAL_RED",2,1), b("b11","BAR_1X3","AMBER_GOLD",5,3,{lock:1})],
      timeLimitSeconds: 184, isHard: false, hintText: null
    },
    {
      id: 66, name: "Shatter Chain", chapter: 7, chapterTitle: "Grandmaster Vault",
      rows: 7, cols: 7, walls: w([0,0], [5,1], [6,0]),
      gates: [g("DOWN",2,2,"CORAL_RED"), g("UP",4,2,"COBALT_BLUE"), g("RIGHT",4,2,"EMERALD_GREEN"), g("DOWN",5,2,"AMBER_GOLD"), g("LEFT",3,2,"VIOLET_PURPLE"), g("UP",1,3,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_BR","CORAL_RED",1,0,{lock:1}), b("b2","L_BR","COBALT_BLUE",5,3,{ice:4}), b("b3","BAR_2X1","EMERALD_GREEN",5,6), b("b4","BAR_2X1","AMBER_GOLD",2,2), b("b5","BAR_1X2","VIOLET_PURPLE",4,3), b("b6","BAR_2X1","TANGERINE_ORANGE",1,4), b("b7","BAR_2X1","EMERALD_GREEN",5,2), b("b8","BAR_2X1","TANGERINE_ORANGE",1,6), b("b9","BAR_3X1","TANGERINE_ORANGE",1,5,{ice:3}), b("b10","L_BR","COBALT_BLUE",3,0,{key:1}), b("b11","BAR_1X2","AMBER_GOLD",4,5), b("b12","BAR_1X2","CORAL_RED",1,2), b("b13","BAR_1X2","AMBER_GOLD",0,4,{inner:"COBALT_BLUE"}), b("b14","BAR_2X1","TANGERINE_ORANGE",5,5,{inner:"AMBER_GOLD"}), b("b15","BAR_1X2","AMBER_GOLD",0,2)],
      timeLimitSeconds: 187, isHard: false, hintText: null
    },
    {
      id: 67, name: "Obsidian Grid", chapter: 7, chapterTitle: "Grandmaster Vault",
      rows: 7, cols: 7, walls: w([0,0], [2,2], [6,6]),
      gates: [g("LEFT",1,2,"CORAL_RED"), g("DOWN",2,2,"COBALT_BLUE"), g("RIGHT",3,3,"EMERALD_GREEN"), g("RIGHT",0,2,"AMBER_GOLD"), g("UP",2,2,"VIOLET_PURPLE"), g("LEFT",5,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_TL","CORAL_RED",4,0), b("b2","L_TL","COBALT_BLUE",3,4,{ice:3,key:1}), b("b3","L_BL","EMERALD_GREEN",5,4,{lock:1}), b("b4","L_BR","AMBER_GOLD",3,3,{lock:2}), b("b5","SQUARE_2X2","VIOLET_PURPLE",0,3,{inner:"CORAL_RED"}), b("b6","BAR_1X2","TANGERINE_ORANGE",1,0), b("b7","BAR_2X1","TANGERINE_ORANGE",4,6,{inner:"EMERALD_GREEN"}), b("b8","BAR_1X2","AMBER_GOLD",2,0), b("b9","BAR_3X1","COBALT_BLUE",0,6,{inner:"EMERALD_GREEN"}), b("b10","BAR_1X2","COBALT_BLUE",3,0,{key:2}), b("b11","BAR_1X3","TANGERINE_ORANGE",5,2), b("b12","BAR_1X2","COBALT_BLUE",2,4,{ice:4})],
      timeLimitSeconds: 190, isHard: false, hintText: null
    },
    {
      id: 68, name: "Grandmaster Boss", chapter: 7, chapterTitle: "Grandmaster Vault",
      rows: 7, cols: 7, walls: w([0,0], [0,6], [5,1], [5,3]),
      gates: [g("UP",2,2,"CORAL_RED"), g("RIGHT",2,2,"COBALT_BLUE"), g("DOWN",4,2,"EMERALD_GREEN"), g("LEFT",1,2,"AMBER_GOLD"), g("RIGHT",4,3,"VIOLET_PURPLE"), g("UP",0,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_TR","CORAL_RED",3,5,{inner:"EMERALD_GREEN"}), b("b2","SQUARE_2X2","COBALT_BLUE",1,3,{lock:1}), b("b3","BAR_3X1","EMERALD_GREEN",1,1), b("b4","L_TL","AMBER_GOLD",4,3), b("b5","BAR_1X3","VIOLET_PURPLE",4,0), b("b6","BAR_2X1","TANGERINE_ORANGE",5,2,{inner:"VIOLET_PURPLE"}), b("b7","L_TL","AMBER_GOLD",0,4,{ice:3}), b("b8","BAR_3X1","CORAL_RED",1,0), b("b9","BAR_2X1","COBALT_BLUE",2,2), b("b10","BAR_2X1","CORAL_RED",4,6), b("b11","L_BR","COBALT_BLUE",5,5), b("b12","L_BL","COBALT_BLUE",1,5,{key:1})],
      timeLimitSeconds: 193, isHard: true, hintText: null
    },
    {
      id: 69, name: "Labyrinth Gate", chapter: 8, chapterTitle: "Chroma Labyrinth",
      rows: 7, cols: 7, walls: w([0,0], [3,3], [6,0]),
      gates: [g("DOWN",3,3,"CORAL_RED"), g("LEFT",3,3,"COBALT_BLUE"), g("UP",4,3,"EMERALD_GREEN"), g("LEFT",1,2,"AMBER_GOLD"), g("RIGHT",3,3,"VIOLET_PURPLE"), g("DOWN",0,3,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_3X1","CORAL_RED",1,4,{key:2}), b("b2","SQUARE_2X2","COBALT_BLUE",4,2,{inner:"VIOLET_PURPLE"}), b("b3","L_TR","EMERALD_GREEN",4,4), b("b4","BAR_1X2","AMBER_GOLD",6,3,{inner:"CORAL_RED"}), b("b5","SQUARE_2X2","VIOLET_PURPLE",2,5), b("b6","L_BL","TANGERINE_ORANGE",0,0,{lock:1}), b("b7","L_BR","CORAL_RED",5,5,{lock:2}), b("b8","SQUARE_2X2","AMBER_GOLD",2,0,{ice:4,inner:"VIOLET_PURPLE"}), b("b9","BAR_1X2","EMERALD_GREEN",4,0), b("b10","L_BL","COBALT_BLUE",0,2,{key:1}), b("b11","BAR_1X2","VIOLET_PURPLE",0,5,{ice:3})],
      timeLimitSeconds: 185, isHard: false, hintText: null
    },
    {
      id: 70, name: "Eight-by-Eight", chapter: 8, chapterTitle: "Chroma Labyrinth",
      rows: 8, cols: 8, walls: w([2,3], [3,2], [7,2], [7,5]),
      gates: [g("RIGHT",6,2,"CORAL_RED"), g("UP",0,2,"COBALT_BLUE"), g("RIGHT",2,3,"EMERALD_GREEN"), g("DOWN",2,3,"AMBER_GOLD"), g("LEFT",5,2,"VIOLET_PURPLE"), g("LEFT",3,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",5,3,{ice:3}), b("b2","L_TR","COBALT_BLUE",2,6,{key:2}), b("b3","BAR_3X1","EMERALD_GREEN",2,5,{axis:"HORIZONTAL_ONLY"}), b("b4","L_BL","AMBER_GOLD",3,3), b("b5","BAR_1X2","VIOLET_PURPLE",6,4,{lock:1}), b("b6","BAR_2X1","TANGERINE_ORANGE",1,0), b("b7","L_TL","TANGERINE_ORANGE",0,1,{inner:"AMBER_GOLD"}), b("b8","L_TR","VIOLET_PURPLE",5,0,{axis:"HORIZONTAL_ONLY",key:1}), b("b9","BAR_1X2","TANGERINE_ORANGE",5,4,{ice:4}), b("b10","T_UP","VIOLET_PURPLE",3,0), b("b11","SQUARE_2X2","COBALT_BLUE",0,6,{inner:"AMBER_GOLD"}), b("b12","SQUARE_2X2","TANGERINE_ORANGE",0,4,{lock:2}), b("b13","BAR_1X2","AMBER_GOLD",7,0), b("b14","L_BR","VIOLET_PURPLE",1,1,{inner:"EMERALD_GREEN"}), b("b15","BAR_3X1","EMERALD_GREEN",4,7)],
      timeLimitSeconds: 189, isHard: false, hintText: null
    },
    {
      id: 71, name: "Mirage Lanes", chapter: 8, chapterTitle: "Chroma Labyrinth",
      rows: 8, cols: 8, walls: w([0,4], [4,2], [5,2], [7,0], [7,7]),
      gates: [g("LEFT",3,2,"CORAL_RED"), g("RIGHT",4,3,"COBALT_BLUE"), g("LEFT",1,2,"EMERALD_GREEN"), g("UP",5,3,"AMBER_GOLD"), g("DOWN",3,3,"VIOLET_PURPLE"), g("UP",2,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_1X3","CORAL_RED",6,0,{inner:"COBALT_BLUE"}), b("b2","BAR_3X1","COBALT_BLUE",4,4,{axis:"HORIZONTAL_ONLY",key:2}), b("b3","BAR_1X2","EMERALD_GREEN",0,5), b("b4","L_TR","AMBER_GOLD",2,0,{ice:4}), b("b5","BAR_2X1","VIOLET_PURPLE",5,7), b("b6","BAR_1X2","TANGERINE_ORANGE",5,5,{inner:"VIOLET_PURPLE"}), b("b7","SQUARE_2X2","AMBER_GOLD",1,6), b("b8","T_DOWN","COBALT_BLUE",2,3,{lock:2}), b("b9","BAR_1X2","TANGERINE_ORANGE",3,1), b("b10","BAR_1X3","COBALT_BLUE",3,5), b("b11","BAR_2X1","AMBER_GOLD",0,1), b("b12","BAR_1X3","COBALT_BLUE",7,4,{key:1}), b("b13","BAR_1X3","EMERALD_GREEN",7,1,{ice:3,inner:"CORAL_RED"}), b("b14","BAR_3X1","TANGERINE_ORANGE",4,3,{lock:1}), b("b15","SQUARE_2X2","EMERALD_GREEN",0,2)],
      timeLimitSeconds: 193, isHard: false, hintText: null
    },
    {
      id: 72, name: "Permafrost Maze", chapter: 8, chapterTitle: "Chroma Labyrinth",
      rows: 8, cols: 8, walls: w([0,2], [2,6], [3,5], [7,0]),
      gates: [g("DOWN",6,2,"CORAL_RED"), g("UP",3,2,"COBALT_BLUE"), g("DOWN",3,2,"EMERALD_GREEN"), g("RIGHT",4,3,"AMBER_GOLD"), g("RIGHT",0,2,"VIOLET_PURPLE"), g("UP",6,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_BR","CORAL_RED",6,2), b("b2","L_BR","COBALT_BLUE",4,4,{key:2}), b("b3","BAR_1X2","EMERALD_GREEN",1,2,{lock:1}), b("b4","BAR_3X1","AMBER_GOLD",3,6), b("b5","L_TL","VIOLET_PURPLE",6,6,{inner:"EMERALD_GREEN"}), b("b6","L_BL","TANGERINE_ORANGE",2,1,{ice:3}), b("b7","BAR_3X1","CORAL_RED",4,0,{inner:"EMERALD_GREEN"}), b("b8","L_TR","COBALT_BLUE",2,0), b("b9","BAR_1X2","AMBER_GOLD",3,3,{inner:"EMERALD_GREEN"}), b("b10","BAR_3X1","TANGERINE_ORANGE",1,7), b("b11","BAR_3X1","COBALT_BLUE",0,5,{key:1}), b("b12","L_TR","AMBER_GOLD",0,6), b("b13","BAR_2X1","COBALT_BLUE",6,4,{ice:5}), b("b14","L_BL","CORAL_RED",0,0,{lock:2}), b("b15","L_TR","TANGERINE_ORANGE",4,1), b("b16","BAR_1X2","TANGERINE_ORANGE",5,2,{ice:4})],
      timeLimitSeconds: 197, isHard: false, hintText: null
    },
    {
      id: 73, name: "Keymaster", chapter: 8, chapterTitle: "Chroma Labyrinth",
      rows: 8, cols: 8, walls: w([2,5], [3,4], [3,5], [6,1], [7,2]),
      gates: [g("RIGHT",4,2,"CORAL_RED"), g("LEFT",1,2,"COBALT_BLUE"), g("DOWN",3,2,"EMERALD_GREEN"), g("UP",4,3,"AMBER_GOLD"), g("DOWN",5,3,"VIOLET_PURPLE"), g("LEFT",3,3,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",5,5,{ice:5,inner:"EMERALD_GREEN"}), b("b2","T_DOWN","COBALT_BLUE",1,1,{ice:3}), b("b3","L_BL","EMERALD_GREEN",5,2), b("b4","L_BL","AMBER_GOLD",3,6), b("b5","T_DOWN","VIOLET_PURPLE",0,3), b("b6","BAR_2X1","TANGERINE_ORANGE",2,0), b("b7","BAR_1X3","COBALT_BLUE",4,3,{lock:1}), b("b8","L_BR","VIOLET_PURPLE",5,6), b("b9","BAR_3X1","VIOLET_PURPLE",0,7,{ice:4}), b("b10","BAR_1X2","EMERALD_GREEN",7,6), b("b11","BAR_2X1","COBALT_BLUE",0,6), b("b12","BAR_1X2","AMBER_GOLD",4,0,{inner:"TANGERINE_ORANGE"}), b("b13","BAR_1X2","CORAL_RED",2,3,{key:2}), b("b14","BAR_2X1","COBALT_BLUE",6,0,{key:1}), b("b15","BAR_1X3","TANGERINE_ORANGE",3,1,{lock:2}), b("b16","BAR_1X2","CORAL_RED",7,3,{inner:"EMERALD_GREEN"})],
      timeLimitSeconds: 201, isHard: false, hintText: null
    },
    {
      id: 74, name: "Prism Matrix", chapter: 8, chapterTitle: "Chroma Labyrinth",
      rows: 8, cols: 8, walls: w([4,7], [5,0], [5,4], [5,7], [6,7]),
      gates: [g("DOWN",4,3,"CORAL_RED"), g("UP",1,3,"COBALT_BLUE"), g("RIGHT",0,3,"EMERALD_GREEN"), g("UP",4,2,"AMBER_GOLD"), g("LEFT",3,2,"VIOLET_PURPLE"), g("DOWN",0,3,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_BR","CORAL_RED",5,1), b("b2","L_BL","COBALT_BLUE",1,4), b("b3","BAR_3X1","EMERALD_GREEN",2,3,{inner:"CORAL_RED"}), b("b4","BAR_1X2","AMBER_GOLD",2,0,{key:2}), b("b5","BAR_2X1","VIOLET_PURPLE",3,6), b("b6","BAR_2X1","TANGERINE_ORANGE",1,6,{lock:2}), b("b7","L_TL","CORAL_RED",6,3,{ice:3,key:1}), b("b8","BAR_3X1","TANGERINE_ORANGE",4,5), b("b9","L_BL","CORAL_RED",0,2), b("b10","BAR_2X1","EMERALD_GREEN",3,4,{ice:4,inner:"TANGERINE_ORANGE"}), b("b11","BAR_2X1","COBALT_BLUE",3,2,{axis:"VERTICAL_ONLY"}), b("b12","BAR_3X1","EMERALD_GREEN",5,6,{inner:"AMBER_GOLD"}), b("b13","BAR_2X1","TANGERINE_ORANGE",0,1,{lock:1}), b("b14","SQUARE_2X2","EMERALD_GREEN",3,0)],
      timeLimitSeconds: 205, isHard: false, hintText: null
    },
    {
      id: 75, name: "Iron Labyrinth", chapter: 8, chapterTitle: "Chroma Labyrinth",
      rows: 8, cols: 8, walls: w([2,6], [3,2], [6,1], [6,6]),
      gates: [g("UP",3,2,"CORAL_RED"), g("DOWN",4,2,"COBALT_BLUE"), g("RIGHT",5,3,"EMERALD_GREEN"), g("LEFT",0,3,"AMBER_GOLD"), g("LEFT",4,3,"VIOLET_PURPLE"), g("RIGHT",2,3,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_TL","CORAL_RED",6,4,{key:2}), b("b2","L_TL","COBALT_BLUE",3,4), b("b3","BAR_2X1","EMERALD_GREEN",1,0), b("b4","L_TL","AMBER_GOLD",2,2,{ice:3}), b("b5","BAR_2X1","VIOLET_PURPLE",0,5,{key:1}), b("b6","L_BR","TANGERINE_ORANGE",6,2,{ice:4}), b("b7","L_BR","TANGERINE_ORANGE",0,3), b("b8","BAR_1X2","CORAL_RED",4,0), b("b9","L_BL","TANGERINE_ORANGE",4,6), b("b10","BAR_1X2","AMBER_GOLD",5,1,{ice:5}), b("b11","L_TL","AMBER_GOLD",4,3), b("b12","BAR_2X1","VIOLET_PURPLE",2,7,{inner:"AMBER_GOLD"}), b("b13","L_TL","TANGERINE_ORANGE",0,6,{lock:1}), b("b14","BAR_2X1","AMBER_GOLD",5,0,{lock:2}), b("b15","BAR_2X1","AMBER_GOLD",1,1), b("b16","BAR_2X1","CORAL_RED",0,2,{inner:"TANGERINE_ORANGE"}), b("b17","BAR_1X2","TANGERINE_ORANGE",2,4,{inner:"CORAL_RED"})],
      timeLimitSeconds: 209, isHard: false, hintText: null
    },
    {
      id: 76, name: "Spectrum Knot", chapter: 8, chapterTitle: "Chroma Labyrinth",
      rows: 8, cols: 8, walls: w([0,0], [0,6], [0,7], [1,4]),
      gates: [g("RIGHT",6,2,"CORAL_RED"), g("DOWN",4,3,"COBALT_BLUE"), g("RIGHT",2,2,"EMERALD_GREEN"), g("UP",1,2,"AMBER_GOLD"), g("LEFT",5,2,"VIOLET_PURPLE"), g("DOWN",0,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","SQUARE_2X2","CORAL_RED",6,1,{axis:"HORIZONTAL_ONLY",key:2}), b("b2","T_DOWN","COBALT_BLUE",6,3), b("b3","L_BR","EMERALD_GREEN",1,6,{key:1}), b("b4","L_TR","AMBER_GOLD",0,2,{lock:1}), b("b5","BAR_1X2","VIOLET_PURPLE",3,5,{inner:"TANGERINE_ORANGE"}), b("b6","BAR_1X2","TANGERINE_ORANGE",5,3), b("b7","BAR_1X3","VIOLET_PURPLE",5,5), b("b8","SQUARE_2X2","EMERALD_GREEN",6,6), b("b9","L_BL","EMERALD_GREEN",3,0,{ice:4}), b("b10","BAR_1X2","VIOLET_PURPLE",5,1), b("b11","BAR_1X2","TANGERINE_ORANGE",2,1), b("b12","L_TL","TANGERINE_ORANGE",3,3,{lock:2}), b("b13","BAR_1X2","TANGERINE_ORANGE",2,4,{ice:3,inner:"EMERALD_GREEN"}), b("b14","BAR_1X2","EMERALD_GREEN",4,5,{inner:"TANGERINE_ORANGE"})],
      timeLimitSeconds: 213, isHard: true, hintText: null
    },
    {
      id: 77, name: "Deep Vault", chapter: 8, chapterTitle: "Chroma Labyrinth",
      rows: 8, cols: 8, walls: w([5,2], [5,4], [5,5], [6,1]),
      gates: [g("DOWN",1,2,"CORAL_RED"), g("UP",3,3,"COBALT_BLUE"), g("RIGHT",6,2,"EMERALD_GREEN"), g("LEFT",4,3,"AMBER_GOLD"), g("UP",1,2,"VIOLET_PURPLE"), g("DOWN",5,3,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",2,0,{inner:"COBALT_BLUE"}), b("b2","BAR_2X1","COBALT_BLUE",5,0), b("b3","BAR_1X2","EMERALD_GREEN",1,1), b("b4","BAR_1X3","AMBER_GOLD",2,3,{key:1}), b("b5","SQUARE_2X2","VIOLET_PURPLE",0,5), b("b6","BAR_2X1","TANGERINE_ORANGE",3,5), b("b7","SQUARE_2X2","TANGERINE_ORANGE",3,3), b("b8","BAR_1X2","CORAL_RED",7,0,{lock:1}), b("b9","BAR_3X1","TANGERINE_ORANGE",4,7,{lock:2}), b("b10","BAR_2X1","COBALT_BLUE",5,3), b("b11","BAR_1X2","AMBER_GOLD",0,3,{key:2}), b("b12","BAR_2X1","VIOLET_PURPLE",1,7,{inner:"TANGERINE_ORANGE"}), b("b13","L_TR","TANGERINE_ORANGE",3,1), b("b14","BAR_2X1","VIOLET_PURPLE",6,4,{ice:3,inner:"TANGERINE_ORANGE"})],
      timeLimitSeconds: 217, isHard: false, hintText: null
    },
    {
      id: 78, name: "Chroma Crucible", chapter: 8, chapterTitle: "Chroma Labyrinth",
      rows: 8, cols: 8, walls: w([0,7], [2,4], [7,0], [7,7]),
      gates: [g("RIGHT",2,2,"CORAL_RED"), g("LEFT",3,2,"COBALT_BLUE"), g("DOWN",3,3,"EMERALD_GREEN"), g("LEFT",0,3,"AMBER_GOLD"), g("UP",0,2,"VIOLET_PURPLE"), g("RIGHT",5,3,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_2X1","CORAL_RED",4,6), b("b2","BAR_1X2","COBALT_BLUE",6,5,{lock:1}), b("b3","T_DOWN","EMERALD_GREEN",0,2), b("b4","L_TL","AMBER_GOLD",4,0), b("b5","BAR_1X2","VIOLET_PURPLE",7,4), b("b6","L_BL","TANGERINE_ORANGE",0,4), b("b7","BAR_1X2","CORAL_RED",0,0,{ice:4,inner:"EMERALD_GREEN"}), b("b8","L_BR","CORAL_RED",1,6,{key:2}), b("b9","BAR_2X1","VIOLET_PURPLE",1,2,{inner:"COBALT_BLUE"}), b("b10","T_UP","AMBER_GOLD",2,2,{inner:"TANGERINE_ORANGE"}), b("b11","L_BL","EMERALD_GREEN",4,3), b("b12","SQUARE_2X2","AMBER_GOLD",6,2), b("b13","BAR_1X3","TANGERINE_ORANGE",3,5,{ice:5}), b("b14","L_TR","CORAL_RED",1,0,{ice:3}), b("b15","L_BL","COBALT_BLUE",2,0), b("b16","BAR_2X1","AMBER_GOLD",5,7,{key:1}), b("b17","BAR_2X1","COBALT_BLUE",4,5,{lock:2}), b("b18","BAR_2X1","EMERALD_GREEN",6,1)],
      timeLimitSeconds: 221, isHard: false, hintText: null
    },
    {
      id: 79, name: "Apex Gauntlet", chapter: 8, chapterTitle: "Chroma Labyrinth",
      rows: 8, cols: 8, walls: w([0,7], [4,5], [7,3], [7,7]),
      gates: [g("UP",2,2,"CORAL_RED"), g("DOWN",5,3,"COBALT_BLUE"), g("LEFT",0,2,"EMERALD_GREEN"), g("RIGHT",1,2,"AMBER_GOLD"), g("RIGHT",3,2,"VIOLET_PURPLE"), g("LEFT",5,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","L_TR","CORAL_RED",2,4), b("b2","BAR_1X2","COBALT_BLUE",7,4), b("b3","BAR_2X1","EMERALD_GREEN",1,0,{inner:"CORAL_RED"}), b("b4","L_TR","AMBER_GOLD",1,2,{key:2}), b("b5","BAR_2X1","VIOLET_PURPLE",2,3,{key:1}), b("b6","L_TR","TANGERINE_ORANGE",0,4,{lock:2}), b("b7","L_TR","COBALT_BLUE",5,5,{axis:"VERTICAL_ONLY"}), b("b8","L_TR","VIOLET_PURPLE",5,0,{ice:3}), b("b9","BAR_1X3","EMERALD_GREEN",4,0), b("b10","BAR_2X1","AMBER_GOLD",0,6), b("b11","SQUARE_2X2","EMERALD_GREEN",5,2,{lock:1}), b("b12","BAR_1X2","TANGERINE_ORANGE",0,2), b("b13","BAR_3X1","CORAL_RED",3,7,{ice:4,inner:"COBALT_BLUE"}), b("b14","BAR_2X1","CORAL_RED",6,1), b("b15","BAR_1X3","AMBER_GOLD",3,0,{inner:"EMERALD_GREEN"})],
      timeLimitSeconds: 225, isHard: true, hintText: null
    },
    {
      id: 80, name: "Grand Prism Finale", chapter: 8, chapterTitle: "Chroma Labyrinth",
      rows: 8, cols: 8, walls: w([0,7], [5,6], [7,0], [7,7]),
      gates: [g("UP",3,3,"CORAL_RED"), g("DOWN",1,2,"COBALT_BLUE"), g("RIGHT",3,3,"EMERALD_GREEN"), g("LEFT",4,2,"AMBER_GOLD"), g("DOWN",3,3,"VIOLET_PURPLE"), g("RIGHT",1,2,"TANGERINE_ORANGE")],
      blocks: [b("b1","BAR_1X2","CORAL_RED",7,2), b("b2","L_TL","COBALT_BLUE",4,0,{key:1}), b("b3","BAR_1X2","EMERALD_GREEN",2,5), b("b4","L_TL","AMBER_GOLD",4,3), b("b5","BAR_2X1","VIOLET_PURPLE",2,3,{axis:"VERTICAL_ONLY",key:2}), b("b6","L_TL","TANGERINE_ORANGE",2,1), b("b7","T_UP","VIOLET_PURPLE",0,2,{inner:"CORAL_RED"}), b("b8","BAR_1X2","CORAL_RED",7,4,{inner:"VIOLET_PURPLE"}), b("b9","BAR_2X1","AMBER_GOLD",2,7,{ice:3}), b("b10","BAR_1X3","CORAL_RED",6,2), b("b11","BAR_1X3","TANGERINE_ORANGE",6,5), b("b12","L_TR","VIOLET_PURPLE",0,5,{inner:"CORAL_RED"}), b("b13","BAR_1X2","COBALT_BLUE",0,1,{axis:"VERTICAL_ONLY",lock:1}), b("b14","L_TL","AMBER_GOLD",3,4,{lock:2})],
      timeLimitSeconds: 229, isHard: true, hintText: null
    },
  ];
})();
