/* ==========================================================================
   Chroma Slide — HTML5 Canvas Engine, Renderer, Audio & UI Controller
   ========================================================================== */
(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // CONSTANTS: COLORS, SHAPES, DIRECTIONS, BOOSTERS
  // --------------------------------------------------------------------------
  const COLORS = {
    CORAL_RED: {
      name: "Red",
      base: "#FF4D5E",
      light: "#FF8591",
      dark: "#C72638",
      glow: "#FF6B7A",
      symbol: "●"
    },
    COBALT_BLUE: {
      name: "Blue",
      base: "#3385FF",
      light: "#70ADFF",
      dark: "#1A57B8",
      glow: "#5CA0FF",
      symbol: "▲"
    },
    EMERALD_GREEN: {
      name: "Green",
      base: "#22C55E",
      light: "#66E394",
      dark: "#148A3E",
      glow: "#4ADE80",
      symbol: "■"
    },
    AMBER_GOLD: {
      name: "Gold",
      base: "#F5B700",
      light: "#FFD859",
      dark: "#B88200",
      glow: "#FFCA28",
      symbol: "★"
    },
    VIOLET_PURPLE: {
      name: "Purple",
      base: "#A855F7",
      light: "#CE99FF",
      dark: "#7628C2",
      glow: "#C084FC",
      symbol: "◆"
    },
    TANGERINE_ORANGE: {
      name: "Orange",
      base: "#FF7A1A",
      light: "#FFA866",
      dark: "#C44D00",
      glow: "#FF944D",
      symbol: "✚"
    }
  };

  const SHAPES = {
    SINGLE_1X1: [[0, 0]],
    BAR_1X2: [[0, 0], [0, 1]],
    BAR_2X1: [[0, 0], [1, 0]],
    BAR_1X3: [[0, 0], [0, 1], [0, 2]],
    BAR_3X1: [[0, 0], [1, 0], [2, 0]],
    SQUARE_2X2: [[0, 0], [0, 1], [1, 0], [1, 1]],
    L_BR: [[0, 0], [1, 0], [1, 1]],
    L_BL: [[0, 1], [1, 0], [1, 1]],
    L_TR: [[0, 0], [0, 1], [1, 0]],
    L_TL: [[0, 0], [0, 1], [1, 1]],
    T_DOWN: [[0, 0], [0, 1], [0, 2], [1, 1]],
    T_UP: [[0, 1], [1, 0], [1, 1], [1, 2]],
    PLUS_3X3: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]]
  };

  const DIRS = {
    UP: { dRow: -1, dCol: 0, horiz: false, vert: true },
    DOWN: { dRow: 1, dCol: 0, horiz: false, vert: true },
    LEFT: { dRow: 0, dCol: -1, horiz: true, vert: false },
    RIGHT: { dRow: 0, dCol: 1, horiz: true, vert: false }
  };

  const BOOSTERS = {
    FREEZE_TIME: { name: "Freeze", cost: 40 },
    HAMMER: { name: "Hammer", cost: 60 },
    COLOR_VACUUM: { name: "Magnet", cost: 80 }
  };

  const STORAGE_KEY = "chroma_slide_web_v1";

  // --------------------------------------------------------------------------
  // HELPERS
  // --------------------------------------------------------------------------
  function posKey(r, c) {
    return `${r},${c}`;
  }

  function shapeCells(shapeName) {
    return SHAPES[shapeName] || SHAPES.SINGLE_1X1;
  }

  function shapeDims(shapeName) {
    const cells = shapeCells(shapeName);
    let maxR = 0, maxC = 0;
    for (const [r, c] of cells) {
      if (r > maxR) maxR = r;
      if (c > maxC) maxC = c;
    }
    return { width: maxC + 1, height: maxR + 1 };
  }

  function occupiedCells(block, atRow = block.row, atCol = block.col) {
    return shapeCells(block.shape).map(([dr, dc]) => ({
      row: atRow + dr,
      col: atCol + dc
    }));
  }

  function blockBounds(block, atRow = block.row, atCol = block.col) {
    const cells = shapeCells(block.shape);
    let minR = Infinity, maxR = -Infinity, minC = Infinity, maxC = -Infinity;
    for (const [dr, dc] of cells) {
      const r = atRow + dr;
      const c = atCol + dc;
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (c < minC) minC = c;
      if (c > maxC) maxC = c;
    }
    return { minR, maxR, minC, maxC };
  }

  function isMovable(block) {
    return block.iceCount <= 0 && block.lockId === null;
  }

  function axisAllows(axis, edge) {
    if (axis === "FREE") return true;
    if (axis === "HORIZONTAL_ONLY") return edge === "LEFT" || edge === "RIGHT";
    if (axis === "VERTICAL_ONLY") return edge === "UP" || edge === "DOWN";
    return true;
  }

  function cloneLevelToBoard(level) {
    const wallSet = new Set(level.walls.map(w => posKey(w.row, w.col)));
    return {
      rows: level.rows,
      cols: level.cols,
      walls: level.walls.map(w => ({ row: w.row, col: w.col })),
      wallSet,
      gates: level.gates.map(g => ({ ...g })),
      blocks: level.blocks.map(b => ({ ...b }))
    };
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? "0" : ""}${rem}`;
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  // --------------------------------------------------------------------------
  // BOARD ENGINE (EXACT PORT OF BoardEngine.kt)
  // --------------------------------------------------------------------------
  const BoardEngine = {
    buildOtherOccupiedSet(board, excludeId) {
      const set = new Set();
      for (const b of board.blocks) {
        if (b.id === excludeId) continue;
        for (const cell of occupiedCells(b)) {
          set.add(posKey(cell.row, cell.col));
        }
      }
      return set;
    },

    canPlaceWithOtherSet(board, block, targetRow, targetCol, otherOccupied) {
      for (const cell of occupiedCells(block, targetRow, targetCol)) {
        if (cell.row < 0 || cell.row >= board.rows || cell.col < 0 || cell.col >= board.cols) {
          return false;
        }
        const key = posKey(cell.row, cell.col);
        if (board.wallSet.has(key) || otherOccupied.has(key)) {
          return false;
        }
      }
      return true;
    },

    canPlaceBlock(board, block, targetRow, targetCol) {
      const otherOccupied = this.buildOtherOccupiedSet(board, block.id);
      return this.canPlaceWithOtherSet(board, block, targetRow, targetCol, otherOccupied);
    },

    canPlaceFloat(board, block, floatRow, floatCol, otherOccupied) {
      const eps = 0.02;
      const rMin = Math.floor(floatRow + eps);
      const rMax = Math.floor(floatRow + 1 - eps);
      const cMin = Math.floor(floatCol + eps);
      const cMax = Math.floor(floatCol + 1 - eps);
      for (let rr = rMin; rr <= rMax; rr++) {
        for (let cc = cMin; cc <= cMax; cc++) {
          if (!this.canPlaceWithOtherSet(board, block, rr, cc, otherOccupied)) {
            return false;
          }
        }
      }
      return true;
    },

    canExitThroughGate(board, block, gate, atRow = block.row, atCol = block.col, requireFlush = true) {
      if (!isMovable(block)) return false;
      if (gate.color !== block.color) return false;
      if (!axisAllows(block.axisConstraint, gate.edge)) return false;

      const { minR, maxR, minC, maxC } = blockBounds(block, atRow, atCol);
      const endIndex = gate.startIndex + gate.length - 1;

      if (gate.edge === "UP") {
        if (requireFlush && minR !== 0) return false;
        if (minC < gate.startIndex || maxC > endIndex) return false;
      } else if (gate.edge === "DOWN") {
        if (requireFlush && maxR !== board.rows - 1) return false;
        if (minC < gate.startIndex || maxC > endIndex) return false;
      } else if (gate.edge === "LEFT") {
        if (requireFlush && minC !== 0) return false;
        if (minR < gate.startIndex || maxR > endIndex) return false;
      } else if (gate.edge === "RIGHT") {
        if (requireFlush && maxC !== board.cols - 1) return false;
        if (minR < gate.startIndex || maxR > endIndex) return false;
      }

      // Clear exit corridor for EVERY occupied cell (catches L/T inner crooks)
      const cells = occupiedCells(block, atRow, atCol);
      const ownSet = new Set(cells.map(c => posKey(c.row, c.col)));
      const otherOccupied = this.buildOtherOccupiedSet(board, block.id);
      const dir = DIRS[gate.edge];

      for (const cell of cells) {
        let r = cell.row + dir.dRow;
        let c = cell.col + dir.dCol;
        while (r >= 0 && r < board.rows && c >= 0 && c < board.cols) {
          const k = posKey(r, c);
          if (!ownSet.has(k)) {
            if (board.wallSet.has(k) || otherOccupied.has(k)) return false;
          }
          r += dir.dRow;
          c += dir.dCol;
        }
      }
      return true;
    },

    findExitGateAt(board, block, atRow = block.row, atCol = block.col, preferredEdge = null) {
      if (!isMovable(block)) return null;
      if (preferredEdge) {
        const pref = board.gates.find(
          g => g.edge === preferredEdge && this.canExitThroughGate(board, block, g, atRow, atCol, true)
        );
        if (pref) return pref;
      }
      return board.gates.find(g => this.canExitThroughGate(board, block, g, atRow, atCol, true)) || null;
    },

    tryMoveHorizontal(board, block, r, c, dc, cornerAssist, otherOccupied) {
      if (Math.abs(dc) < 1e-5) return [r, c];
      const targetC = c + dc;
      if (this.canPlaceFloat(board, block, r, targetC, otherOccupied)) {
        return [r, targetC];
      }
      const nearestRow = Math.round(r);
      if (
        Math.abs(r - nearestRow) <= cornerAssist &&
        this.canPlaceFloat(board, block, nearestRow, targetC, otherOccupied)
      ) {
        return [nearestRow, targetC];
      }
      const clampedC = dc > 0 ? Math.ceil(c - 0.001) : Math.floor(c + 0.001);
      const safeC = this.canPlaceFloat(board, block, r, clampedC, otherOccupied) ? clampedC : c;
      return [r, safeC];
    },

    tryMoveVertical(board, block, r, c, dr, cornerAssist, otherOccupied) {
      if (Math.abs(dr) < 1e-5) return [r, c];
      const targetR = r + dr;
      if (this.canPlaceFloat(board, block, targetR, c, otherOccupied)) {
        return [targetR, c];
      }
      const nearestCol = Math.round(c);
      if (
        Math.abs(c - nearestCol) <= cornerAssist &&
        this.canPlaceFloat(board, block, targetR, nearestCol, otherOccupied)
      ) {
        return [targetR, nearestCol];
      }
      const clampedR = dr > 0 ? Math.ceil(r - 0.001) : Math.floor(r + 0.001);
      const safeR = this.canPlaceFloat(board, block, clampedR, c, otherOccupied) ? clampedR : r;
      return [safeR, c];
    },

    stepContinuousDrag(board, block, currentFloatRow, currentFloatCol, deltaRow, deltaCol) {
      if (!isMovable(block)) {
        return {
          newFloatRow: block.row,
          newFloatCol: block.col,
          snappedRow: block.row,
          snappedCol: block.col,
          blockedByArrow: false,
          exitGate: null
        };
      }

      const blockedByArrow =
        (block.axisConstraint === "HORIZONTAL_ONLY" &&
          Math.abs(deltaRow) > Math.abs(deltaCol) * 1.6 &&
          Math.abs(deltaRow) > 0.12) ||
        (block.axisConstraint === "VERTICAL_ONLY" &&
          Math.abs(deltaCol) > Math.abs(deltaRow) * 1.6 &&
          Math.abs(deltaCol) > 0.12);

      const effDeltaRow = block.axisConstraint === "HORIZONTAL_ONLY" ? 0 : deltaRow;
      const effDeltaCol = block.axisConstraint === "VERTICAL_ONLY" ? 0 : deltaCol;
      const otherOccupied = this.buildOtherOccupiedSet(board, block.id);

      let r = currentFloatRow;
      let c = currentFloatCol;

      const maxDelta = Math.max(Math.abs(effDeltaRow), Math.abs(effDeltaCol));
      const steps = Math.max(1, Math.floor(maxDelta / 0.18) + 1);
      const stepR = effDeltaRow / steps;
      const stepC = effDeltaCol / steps;

      const horizontalFirst = Math.abs(effDeltaCol) >= Math.abs(effDeltaRow);
      const cornerAssist = 0.34;

      for (let i = 0; i < steps; i++) {
        if (horizontalFirst) {
          [r, c] = this.tryMoveHorizontal(board, block, r, c, stepC, cornerAssist, otherOccupied);
          [r, c] = this.tryMoveVertical(board, block, r, c, stepR, cornerAssist, otherOccupied);
        } else {
          [r, c] = this.tryMoveVertical(board, block, r, c, stepR, cornerAssist, otherOccupied);
          [r, c] = this.tryMoveHorizontal(board, block, r, c, stepC, cornerAssist, otherOccupied);
        }
      }

      const snapR = clamp(Math.round(r), 0, board.rows - 1);
      const snapC = clamp(Math.round(c), 0, board.cols - 1);

      let exitGate = null;
      if (this.canPlaceWithOtherSet(board, block, snapR, snapC, otherOccupied)) {
        let preferredDir = null;
        if (effDeltaRow < -0.02 && Math.abs(effDeltaRow) >= Math.abs(effDeltaCol) * 0.5) preferredDir = "UP";
        else if (effDeltaRow > 0.02 && Math.abs(effDeltaRow) >= Math.abs(effDeltaCol) * 0.5) preferredDir = "DOWN";
        else if (effDeltaCol < -0.02 && Math.abs(effDeltaCol) >= Math.abs(effDeltaRow) * 0.5) preferredDir = "LEFT";
        else if (effDeltaCol > 0.02 && Math.abs(effDeltaCol) >= Math.abs(effDeltaRow) * 0.5) preferredDir = "RIGHT";

        const candidate = this.findExitGateAt(board, block, snapR, snapC, preferredDir);
        if (candidate) {
          let aligned = false;
          if (candidate.edge === "UP") aligned = r <= snapR + 0.12 && Math.abs(c - snapC) <= 0.25;
          else if (candidate.edge === "DOWN") aligned = r >= snapR - 0.12 && Math.abs(c - snapC) <= 0.25;
          else if (candidate.edge === "LEFT") aligned = c <= snapC + 0.12 && Math.abs(r - snapR) <= 0.25;
          else if (candidate.edge === "RIGHT") aligned = c >= snapC - 0.12 && Math.abs(r - snapR) <= 0.25;
          if (aligned) exitGate = candidate;
        }
      }

      return {
        newFloatRow: r,
        newFloatCol: c,
        snappedRow: snapR,
        snappedCol: snapC,
        blockedByArrow,
        exitGate
      };
    },

    moveBlock(board, blockId, newRow, newCol) {
      const block = board.blocks.find(b => b.id === blockId);
      if (!block) return false;
      if (!this.canPlaceBlock(board, block, newRow, newCol)) return false;
      const moved = block.row !== newRow || block.col !== newCol;
      block.row = newRow;
      block.col = newCol;
      return moved;
    },

    clearBlockThroughGate(board, blockId, gate) {
      const idx = board.blocks.findIndex(b => b.id === blockId);
      if (idx === -1) return null;
      const block = { ...board.blocks[idx] };
      const strippedOuterShell = block.innerColor !== null;
      const thawedBlockIds = [];
      const unlockedBlockIds = [];
      const keyIdToUnlock = !strippedOuterShell ? block.keyId : null;

      const nextBlocks = [];
      for (const b of board.blocks) {
        if (b.id === blockId) {
          if (strippedOuterShell) {
            nextBlocks.push({ ...b, color: b.innerColor, innerColor: null });
          }
        } else {
          const nb = { ...b };
          if (nb.iceCount > 0) {
            nb.iceCount = Math.max(0, nb.iceCount - 1);
            if (nb.iceCount === 0) thawedBlockIds.push(nb.id);
          }
          if (keyIdToUnlock !== null && nb.lockId === keyIdToUnlock) {
            nb.lockId = null;
            unlockedBlockIds.push(nb.id);
          }
          nextBlocks.push(nb);
        }
      }

      board.blocks = nextBlocks;
      return {
        affectedBlock: block,
        gate,
        strippedOuterShell,
        thawedBlockIds,
        unlockedBlockIds
      };
    },

    applyHammer(board, blockId) {
      const block = board.blocks.find(b => b.id === blockId);
      if (!block) return null;
      const snapshot = { ...block };

      if (block.iceCount > 0) {
        block.iceCount = 0;
        return {
          affectedBlock: snapshot,
          removed: false,
          strippedOuterShell: false,
          thawedBlockIds: [blockId],
          unlockedBlockIds: []
        };
      }
      if (block.lockId !== null) {
        block.lockId = null;
        return {
          affectedBlock: snapshot,
          removed: false,
          strippedOuterShell: false,
          thawedBlockIds: [],
          unlockedBlockIds: [blockId]
        };
      }
      const res = this.clearBlockThroughGate(board, blockId, null);
      return {
        ...res,
        removed: !res.strippedOuterShell
      };
    },

    applyColorVacuum(board, targetColor) {
      const matchingIds = board.blocks.filter(b => b.color === targetColor).map(b => b.id);
      const affectedBlocks = [];
      const allThawed = new Set();
      const allUnlocked = new Set();

      for (const id of matchingIds) {
        const curr = board.blocks.find(b => b.id === id);
        if (!curr) continue;
        affectedBlocks.push({ ...curr });
        const res = this.clearBlockThroughGate(board, id, null);
        if (res) {
          res.thawedBlockIds.forEach(t => allThawed.add(t));
          res.unlockedBlockIds.forEach(u => allUnlocked.add(u));
        }
      }

      return {
        affectedBlocks,
        thawedBlockIds: Array.from(allThawed),
        unlockedBlockIds: Array.from(allUnlocked)
      };
    }
  };

  // --------------------------------------------------------------------------
  // PROCEDURAL WEB AUDIO ENGINE
  // --------------------------------------------------------------------------
  const SoundFX = {
    ctx: null,
    enabled: true,

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    },

    tone(freq, dur, type = "sine", vol = 0.14, delay = 0, slideTo = null) {
      if (!this.enabled || !this.ctx) return;
      try {
        const t0 = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t0);
        if (slideTo) {
          osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
        }
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      } catch (_) {}
    },

    pickup() {
      this.tone(360, 0.055, "triangle", 0.1, 0, 480);
    },

    snap() {
      this.tone(240, 0.05, "triangle", 0.1, 0, 175);
    },

    blocked() {
      this.tone(145, 0.09, "sawtooth", 0.09, 0, 95);
      this.tone(110, 0.08, "triangle", 0.08, 0.04, 80);
    },

    clear(combo) {
      // Pentatonic pitch-escalating marimba pop
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];
      const base = scale[Math.min(combo, scale.length - 1)];
      this.tone(base, 0.16, "sine", 0.18, 0, base * 1.06);
      this.tone(base * 1.5, 0.18, "triangle", 0.11, 0.045);
      this.tone(base * 2.0, 0.12, "sine", 0.07, 0.08);
    },

    iceCrack(shattered) {
      if (shattered) {
        this.tone(1400, 0.08, "triangle", 0.12, 0, 2100);
        this.tone(1850, 0.1, "sine", 0.1, 0.04, 900);
        this.tone(2400, 0.12, "sine", 0.08, 0.07, 1500);
      } else {
        this.tone(1100, 0.06, "triangle", 0.08, 0, 720);
      }
    },

    keyUnlock() {
      this.tone(784, 0.11, "sine", 0.13, 0);
      this.tone(1046.5, 0.13, "sine", 0.14, 0.07);
      this.tone(1568, 0.2, "triangle", 0.12, 0.14);
    },

    booster(type) {
      if (type === "FREEZE_TIME") {
        this.tone(880, 0.15, "sine", 0.11, 0, 1320);
        this.tone(1320, 0.22, "sine", 0.1, 0.08, 1760);
      } else if (type === "HAMMER") {
        this.tone(180, 0.14, "sawtooth", 0.14, 0, 65);
        this.tone(420, 0.1, "triangle", 0.11, 0.02, 140);
      } else {
        this.tone(320, 0.22, "sine", 0.13, 0, 960);
        this.tone(640, 0.18, "triangle", 0.1, 0.07, 1280);
      }
    },

    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        this.tone(f, 0.28, "triangle", 0.15, i * 0.09);
        this.tone(f * 2, 0.2, "sine", 0.06, i * 0.09 + 0.02);
      });
    },

    lose() {
      this.tone(330, 0.18, "sawtooth", 0.09, 0, 290);
      this.tone(260, 0.26, "sawtooth", 0.09, 0.16, 185);
    }
  };

  // --------------------------------------------------------------------------
  // PERSISTENCE (localStorage)
  // --------------------------------------------------------------------------
  function defaultProgress() {
    return {
      unlockedLevel: 1,
      stars: {},
      coins: 150,
      boosters: {
        FREEZE_TIME: 3,
        HAMMER: 3,
        COLOR_VACUUM: 3
      },
      streak: 0,
      zenMode: false,
      soundEnabled: true,
      colorblindMode: false
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      const def = defaultProgress();
      return {
        ...def,
        ...parsed,
        stars: parsed.stars && typeof parsed.stars === "object" ? parsed.stars : {},
        boosters: { ...def.boosters, ...(parsed.boosters || {}) }
      };
    } catch (_) {
      return defaultProgress();
    }
  }

  function saveProgress(prog) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // APPLICATION STATE
  // --------------------------------------------------------------------------
  const state = {
    route: "HOME", // HOME | LEVELS | GAME
    progress: loadProgress(),
    level: window.CHROMA_LEVELS[0],
    board: null,
    status: "PLAYING", // PLAYING | WON | TIME_UP
    remainingSeconds: 60,
    timerStarted: false,
    timerInterval: null,
    freezeRemainingSeconds: 0,
    activeBooster: null,
    comboCount: 0,
    lastClearMs: 0,
    movesCount: 0,
    bannerTimeout: null,

    // Pointer / drag state
    activePointerId: null,
    draggedBlockId: null,
    dragFloatRow: 0,
    dragFloatCol: 0,
    lastPointerX: 0,
    lastPointerY: 0,
    wiggleBlockId: null,
    wiggleStartMs: 0,
    lastBlockedSfxMs: 0,

    // Visual animations & AAA juice
    exitingBlocks: [],
    flyingKeys: [],
    particles: [],
    floatingTexts: [],
    shakeUntilMs: 0,
    shakeMag: 0,

    // Canvas layout metrics
    originX: 0,
    originY: 0,
    cellPx: 48,
    canvasW: 360,
    canvasH: 360
  };

  SoundFX.enabled = state.progress.soundEnabled;

  // --------------------------------------------------------------------------
  // DOM REFERENCES
  // --------------------------------------------------------------------------
  const $ = id => document.getElementById(id);

  const screens = {
    HOME: $("screen-home"),
    LEVELS: $("screen-levels"),
    GAME: $("screen-game")
  };

  const canvas = $("board-canvas");
  const ctx = canvas.getContext("2d");

  // --------------------------------------------------------------------------
  // NAVIGATION & UI SYNC
  // --------------------------------------------------------------------------
  function setRoute(route) {
    state.route = route;
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle("active", key === route);
    });
    if (route !== "GAME") {
      stopTimer();
      state.activeBooster = null;
    }
    if (route === "HOME") renderHomeUI();
    if (route === "LEVELS") renderLevelSelectUI();
    if (route === "GAME") {
      resizeCanvas();
      renderGameHUD();
    }
  }

  function totalStarsEarned() {
    return Object.values(state.progress.stars).reduce((acc, v) => acc + (Number(v) || 0), 0);
  }

  function renderHomeUI() {
    const p = state.progress;
    const curLvlId = clamp(p.unlockedLevel, 1, window.CHROMA_LEVELS.length);
    const curLvl = window.CHROMA_LEVELS.find(l => l.id === curLvlId) || window.CHROMA_LEVELS[0];

    $("home-coins").textContent = p.coins;
    $("home-stars").textContent = totalStarsEarned();
    $("home-progress-lvl").textContent = `${curLvlId} / ${window.CHROMA_LEVELS.length}`;
    $("home-play-lvl-num").textContent = curLvl.id;
    $("home-play-lvl-name").textContent = curLvl.name;

    const streakPill = $("home-streak-pill");
    if (p.streak >= 2) {
      streakPill.classList.remove("hidden");
      $("home-streak").textContent = p.streak;
    } else {
      streakPill.classList.add("hidden");
    }

    $("mode-classic").classList.toggle("active", !p.zenMode);
    $("mode-classic").setAttribute("aria-checked", String(!p.zenMode));
    $("mode-zen").classList.toggle("active", p.zenMode);
    $("mode-zen").setAttribute("aria-checked", String(p.zenMode));
  }

  function renderLevelSelectUI() {
    const p = state.progress;
    $("levels-coins").textContent = p.coins;
    $("levels-star-summary").textContent = `${totalStarsEarned()} / ${window.CHROMA_LEVELS.length * 3} ★`;

    const container = $("levels-container");
    container.innerHTML = "";

    for (const ch of window.CHROMA_CHAPTERS) {
      const card = document.createElement("div");
      card.className = "chapter-card";

      const chLevels = window.CHROMA_LEVELS.filter(l => l.chapter === ch.number);

      card.innerHTML = `
        <div class="chapter-header">
          <div class="chapter-title">Ch. ${ch.number}: ${ch.title}</div>
          <div class="chapter-range">Levels ${ch.start}–${ch.end}</div>
        </div>
        <div class="chapter-sub">${ch.subtitle}</div>
        <div class="level-grid"></div>
      `;

      const grid = card.querySelector(".level-grid");
      for (const lvl of chLevels) {
        const unlocked = lvl.id <= p.unlockedLevel;
        const isCurrent = lvl.id === p.unlockedLevel;
        const earned = p.stars[lvl.id] || 0;

        const btn = document.createElement("button");
        btn.className = "level-tile";
        if (!unlocked) btn.classList.add("locked");
        if (isCurrent) btn.classList.add("current");
        if (lvl.isHard) btn.classList.add("hard");

        let starsHtml = "";
        if (!unlocked) {
          starsHtml = `<span class="empty">🔒</span>`;
        } else {
          for (let i = 1; i <= 3; i++) {
            starsHtml += i <= earned ? "★" : `<span class="empty">★</span>`;
          }
        }

        btn.innerHTML = `
          ${lvl.isHard ? `<span class="level-hard-dot">HARD</span>` : ""}
          <span class="level-tile-num">${lvl.id}</span>
          <span class="level-tile-stars">${starsHtml}</span>
        `;

        if (unlocked) {
          btn.addEventListener("click", () => {
            SoundFX.unlock();
            SoundFX.pickup();
            startLevel(lvl.id);
          });
        }
        grid.appendChild(btn);
      }
      container.appendChild(card);
    }
  }

  function renderGameHUD() {
    const p = state.progress;
    const lvl = state.level;

    $("hud-level-num").textContent = `LVL ${lvl.id}`;
    $("hud-level-name").textContent = lvl.name;
    $("hud-hard-badge").classList.toggle("hidden", !lvl.isHard);
    $("hud-coins").textContent = p.coins;

    // Timer / Zen Pill
    const timerPill = $("timer-pill");
    const timerIcon = $("timer-icon");
    const timerText = $("timer-text");
    const freezeBadge = $("freeze-badge");

    timerPill.classList.remove("zen", "frozen", "danger");
    if (p.zenMode) {
      timerPill.classList.add("zen");
      timerIcon.textContent = "∞";
      timerText.textContent = "ZEN";
      freezeBadge.classList.add("hidden");
    } else {
      timerIcon.textContent = "⏱";
      timerText.textContent = formatTime(state.remainingSeconds);
      if (state.freezeRemainingSeconds > 0) {
        timerPill.classList.add("frozen");
        freezeBadge.classList.remove("hidden");
        freezeBadge.textContent = `❄ ${state.freezeRemainingSeconds}s`;
      } else {
        freezeBadge.classList.add("hidden");
        if (state.remainingSeconds <= 15) {
          timerPill.classList.add("danger");
        }
      }
    }

    // Boosters
    const updateBoosterBtn = (elId, badgeId, type) => {
      const btn = $(elId);
      const badge = $(badgeId);
      const count = p.boosters[type] || 0;
      btn.classList.toggle("active", state.activeBooster === type);
      if (count > 0) {
        badge.textContent = String(count);
        badge.classList.remove("cost");
      } else {
        badge.textContent = `${BOOSTERS[type].cost}c`;
        badge.classList.add("cost");
      }
    };

    updateBoosterBtn("booster-freeze", "badge-freeze", "FREEZE_TIME");
    updateBoosterBtn("booster-hammer", "badge-hammer", "HAMMER");
    updateBoosterBtn("booster-magnet", "badge-magnet", "COLOR_VACUUM");
  }

  function setBanner(text, highlight = false, autoClearMs = 0) {
    clearTimeout(state.bannerTimeout);
    const el = $("game-banner");
    el.textContent = text || "";
    el.classList.toggle("highlight", highlight);
    if (autoClearMs > 0) {
      state.bannerTimeout = setTimeout(() => {
        if (!state.activeBooster) {
          el.textContent = state.level.hintText || "";
          el.classList.remove("highlight");
        }
      }, autoClearMs);
    }
  }

  // --------------------------------------------------------------------------
  // LEVEL LIFECYCLE & TIMER
  // --------------------------------------------------------------------------
  function stopTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  function startTimerLoop() {
    stopTimer();
    if (state.progress.zenMode) return;
    state.timerInterval = setInterval(() => {
      if (state.status !== "PLAYING" || state.progress.zenMode) {
        stopTimer();
        return;
      }
      if (state.freezeRemainingSeconds > 0) {
        state.freezeRemainingSeconds = Math.max(0, state.freezeRemainingSeconds - 1);
      } else {
        state.remainingSeconds = Math.max(0, state.remainingSeconds - 1);
        if (state.remainingSeconds === 0) {
          stopTimer();
          handleTimeUp();
          return;
        }
      }
      renderGameHUD();
    }, 1000);
  }

  function ensureTimerStarted() {
    if (state.timerStarted || state.status !== "PLAYING") return;
    state.timerStarted = true;
    if (!state.progress.zenMode) {
      startTimerLoop();
    }
  }

  function startLevel(levelId) {
    stopTimer();
    hideModals();
    const lvl = window.CHROMA_LEVELS.find(l => l.id === levelId) || window.CHROMA_LEVELS[0];
    state.level = lvl;
    state.board = cloneLevelToBoard(lvl);
    state.status = "PLAYING";
    state.remainingSeconds = lvl.timeLimitSeconds;
    state.timerStarted = false;
    state.freezeRemainingSeconds = 0;
    state.activeBooster = null;
    state.comboCount = 0;
    state.movesCount = 0;
    state.draggedBlockId = null;
    state.activePointerId = null;
    state.exitingBlocks = [];
    state.flyingKeys = [];
    state.particles = [];
    state.floatingTexts = [];
    state.shakeUntilMs = 0;
    state.shakeMag = 0;

    setRoute("GAME");
    setBanner(lvl.hintText || "");
    renderGameHUD();
  }

  function handleLevelWin() {
    stopTimer();
    state.status = "WON";
    state.activeBooster = null;

    const p = state.progress;
    const timeFrac = state.remainingSeconds / Math.max(1, state.level.timeLimitSeconds);
    const stars = p.zenMode ? 3 : timeFrac >= 0.45 ? 3 : timeFrac >= 0.18 ? 2 : 1;

    p.streak = (p.streak || 0) + 1;
    const baseCoins = state.level.isHard ? 50 : 25;
    const streakBonus = p.streak >= 2 ? 10 : 0;
    const earnedCoins = baseCoins + streakBonus;

    p.coins += earnedCoins;
    p.stars[state.level.id] = Math.max(p.stars[state.level.id] || 0, stars);
    if (state.level.id >= p.unlockedLevel && state.level.id < window.CHROMA_LEVELS.length) {
      p.unlockedLevel = state.level.id + 1;
    }
    saveProgress(p);

    SoundFX.win();
    spawnBurst(1, 1, "#FF4D5E", null, 20);
    spawnBurst(1, state.board.cols - 2, "#FFC83D", null, 20);
    spawnBurst(state.board.rows - 2, state.board.cols / 2, "#22C55E", null, 20);
    renderGameHUD();

    setTimeout(() => {
      if (state.status !== "WON") return;
      $("victory-tag").textContent =
        state.level.id === window.CHROMA_LEVELS.length
          ? `ALL ${window.CHROMA_LEVELS.length} LEVELS MASTERED!`
          : "LEVEL CLEARED!";
      $("victory-title").textContent = `Level ${state.level.id}: ${state.level.name}`;
      const starEls = $("victory-stars").querySelectorAll(".v-star");
      starEls.forEach((el, idx) => el.classList.toggle("earned", idx < stars));
      $("victory-coins").textContent = `+${earnedCoins} Coins`;

      const streakChip = $("victory-streak-chip");
      if (p.streak >= 2) {
        streakChip.classList.remove("hidden");
        $("victory-streak-text").textContent = `${p.streak} Win Streak (+10)`;
      } else {
        streakChip.classList.add("hidden");
      }

      const nextBtn = $("btn-victory-next");
      if (state.level.id >= window.CHROMA_LEVELS.length) {
        nextBtn.textContent = "PLAY LEVEL 1 AGAIN";
      } else {
        nextBtn.textContent = `NEXT: LEVEL ${state.level.id + 1} →`;
      }

      $("modal-victory").classList.remove("hidden");
    }, 380);
  }

  function handleTimeUp() {
    state.status = "TIME_UP";
    state.activeBooster = null;
    state.draggedBlockId = null;
    state.progress.streak = 0;
    saveProgress(state.progress);
    SoundFX.lose();
    renderGameHUD();
    $("modal-timeup").classList.remove("hidden");
  }

  function hideModals() {
    $("modal-settings").classList.add("hidden");
    $("modal-victory").classList.add("hidden");
    $("modal-timeup").classList.add("hidden");
  }

  // --------------------------------------------------------------------------
  // GAMEPLAY ACTIONS (CLEAR, BOOSTERS, PARTICLES, AAA JUICE)
  // --------------------------------------------------------------------------
  function triggerShake(mag = 6, durationMs = 200) {
    const now = performance.now();
    state.shakeMag = Math.max(state.shakeMag, mag);
    state.shakeUntilMs = Math.max(state.shakeUntilMs, now + durationMs);
  }

  function spawnFloatingText(row, col, text, colorHex = "#FFFFFF") {
    const x = state.originX + (col + 0.5) * state.cellPx;
    const y = state.originY + (row + 0.5) * state.cellPx;
    state.floatingTexts.push({
      x,
      y,
      text,
      color: colorHex,
      born: performance.now(),
      life: 920
    });
    if (state.floatingTexts.length > 24) {
      state.floatingTexts.splice(0, state.floatingTexts.length - 24);
    }
  }

  function spawnBurst(row, col, colorHex, direction, count = 16) {
    const cx = state.originX + (col + 0.5) * state.cellPx;
    const cy = state.originY + (row + 0.5) * state.cellPx;
    const now = performance.now();

    for (let i = 0; i < count; i++) {
      let angle;
      if (direction === "UP") angle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
      else if (direction === "DOWN") angle = Math.PI * 0.15 + Math.random() * Math.PI * 0.7;
      else if (direction === "LEFT") angle = Math.PI * 0.65 + Math.random() * Math.PI * 0.7;
      else if (direction === "RIGHT") angle = -Math.PI * 0.35 + Math.random() * Math.PI * 0.7;
      else angle = Math.random() * Math.PI * 2;

      const speed = state.cellPx * (1.8 + Math.random() * 3.4);
      state.particles.push({
        x: cx + (Math.random() - 0.5) * state.cellPx * 0.5,
        y: cy + (Math.random() - 0.5) * state.cellPx * 0.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: state.cellPx * (0.12 + Math.random() * 0.13),
        color: colorHex,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 9,
        born: now,
        life: 420 + Math.random() * 260
      });
    }
    if (state.particles.length > 180) {
      state.particles.splice(0, state.particles.length - 180);
    }
  }

  function performBlockExit(blockId, gate, fromRow, fromCol) {
    if (state.status !== "PLAYING") return;
    BoardEngine.moveBlock(state.board, blockId, Math.round(fromRow), Math.round(fromCol));
    const hadFrozenBefore = state.board.blocks.some(b => b.id !== blockId && b.iceCount > 0);
    const outcome = BoardEngine.clearBlockThroughGate(state.board, blockId, gate);
    if (!outcome) return;

    const now = performance.now();
    if (now - state.lastClearMs <= 2600) state.comboCount++;
    else state.comboCount = 0;
    state.lastClearMs = now;
    state.movesCount++;

    SoundFX.clear(state.comboCount);

    const dims = shapeDims(outcome.affectedBlock.shape);
    const centerRow = fromRow + dims.height * 0.5 - 0.5;
    const centerCol = fromCol + dims.width * 0.5 - 0.5;
    spawnBurst(centerRow, centerCol, COLORS[outcome.affectedBlock.color].base, gate ? gate.edge : null, 18);

    if (state.comboCount >= 1) {
      spawnFloatingText(centerRow - 0.12, centerCol, `COMBO x${state.comboCount + 1}!`, "#FFE066");
    } else if (outcome.strippedOuterShell) {
      spawnFloatingText(centerRow, centerCol, "SHELL OFF!", COLORS[outcome.affectedBlock.color].light);
    } else {
      spawnFloatingText(centerRow, centerCol, "SHREDDED!", COLORS[outcome.affectedBlock.color].light);
    }

    // Thawed ice feedback
    if (outcome.thawedBlockIds.length > 0) {
      SoundFX.iceCrack(true);
      triggerShake(5.5, 190);
      for (const tid of outcome.thawedBlockIds) {
        const tb = state.board.blocks.find(b => b.id === tid);
        if (tb) {
          const tDims = shapeDims(tb.shape);
          spawnBurst(tb.row + tDims.height * 0.5 - 0.5, tb.col + tDims.width * 0.5 - 0.5, "#BAE6FD", null, 18);
          spawnFloatingText(tb.row + tDims.height * 0.5 - 0.5, tb.col + tDims.width * 0.5 - 0.5, "THAWED!", "#BAE6FD");
        }
      }
    } else if (hadFrozenBefore) {
      SoundFX.iceCrack(false);
    }

    // Flying golden key animation
    if (outcome.unlockedBlockIds.length > 0) {
      SoundFX.keyUnlock();
      triggerShake(6.5, 220);
      for (const uid of outcome.unlockedBlockIds) {
        const ub = state.board.blocks.find(b => b.id === uid);
        if (ub) {
          const uDims = shapeDims(ub.shape);
          const uRow = ub.row + uDims.height * 0.5 - 0.5;
          const uCol = ub.col + uDims.width * 0.5 - 0.5;
          state.flyingKeys.push({
            fromRow: centerRow,
            fromCol: centerCol,
            toRow: uRow,
            toCol: uCol,
            startMs: now,
            durationMs: 440
          });
          spawnBurst(uRow, uCol, "#FFC83D", null, 18);
          spawnFloatingText(uRow, uCol, "UNLOCKED!", "#FFE066");
        }
      }
    }

    // Exiting shred animation
    state.exitingBlocks.push({
      block: outcome.affectedBlock,
      startRow: fromRow,
      startCol: fromCol,
      exitDirection: gate ? gate.edge : null,
      startMs: now,
      durationMs: 240
    });

    if (state.board.blocks.length === 0) {
      handleLevelWin();
    }
  }

  function onBoosterButtonClick(type) {
    SoundFX.unlock();
    if (state.status !== "PLAYING") return;

    if (state.activeBooster === type) {
      state.activeBooster = null;
      setBanner(state.level.hintText || "");
      renderGameHUD();
      return;
    }

    const p = state.progress;
    if ((p.boosters[type] || 0) <= 0) {
      const cost = BOOSTERS[type].cost;
      if (p.coins >= cost) {
        p.coins -= cost;
        p.boosters[type] = (p.boosters[type] || 0) + 1;
        saveProgress(p);
      } else {
        SoundFX.blocked();
        setBanner(`Need ${cost} coins for ${BOOSTERS[type].name}!`, true, 2200);
        return;
      }
    }

    if (type === "FREEZE_TIME") {
      if (p.zenMode) {
        setBanner("Timer is already off in Zen Mode!", true, 2200);
        return;
      }
      p.boosters.FREEZE_TIME--;
      saveProgress(p);
      state.freezeRemainingSeconds += 15;
      state.activeBooster = null;
      SoundFX.booster("FREEZE_TIME");
      setBanner("Timer frozen for +15s!", true, 2200);
      renderGameHUD();
    } else {
      state.activeBooster = type;
      const msg =
        type === "HAMMER"
          ? "Tap any block to smash or break ice/lock!"
          : "Tap any block to clear ALL blocks of that color!";
      setBanner(msg, true);
      renderGameHUD();
    }
  }

  function applyBoosterToBlock(block) {
    const type = state.activeBooster;
    if (!type || state.status !== "PLAYING") return;

    const p = state.progress;
    if ((p.boosters[type] || 0) <= 0) {
      state.activeBooster = null;
      renderGameHUD();
      return;
    }

    p.boosters[type]--;
    saveProgress(p);
    state.activeBooster = null;
    SoundFX.booster(type);
    const now = performance.now();

    if (type === "HAMMER") {
      const wasFrozen = block.iceCount > 0;
      const wasLocked = block.lockId !== null;
      const res = BoardEngine.applyHammer(state.board, block.id);
      if (res) {
        triggerShake(8, 240);
        const dims = shapeDims(block.shape);
        const cr = block.row + dims.height * 0.5 - 0.5;
        const cc = block.col + dims.width * 0.5 - 0.5;
        const burstColor = wasFrozen ? "#BAE6FD" : wasLocked ? "#FFC83D" : COLORS[block.color].base;
        spawnBurst(cr, cc, burstColor, null, 24);
        if (wasFrozen) {
          spawnFloatingText(cr, cc, "THAWED!", "#BAE6FD");
        } else if (wasLocked) {
          spawnFloatingText(cr, cc, "UNLOCKED!", "#FFE066");
        } else {
          spawnFloatingText(cr, cc, "SHREDDED!", COLORS[block.color].light);
        }
        if (res.removed) {
          state.exitingBlocks.push({
            block: res.affectedBlock,
            startRow: block.row,
            startCol: block.col,
            exitDirection: null,
            startMs: now,
            durationMs: 220
          });
        }
      }
    } else if (type === "COLOR_VACUUM") {
      const res = BoardEngine.applyColorVacuum(state.board, block.color);
      triggerShake(6, 200);
      const bDims = shapeDims(block.shape);
      spawnFloatingText(
        block.row + bDims.height * 0.5 - 0.5,
        block.col + bDims.width * 0.5 - 0.5,
        "SHREDDED!",
        COLORS[block.color].light
      );
      for (const ab of res.affectedBlocks) {
        spawnBurst(ab.row, ab.col, COLORS[ab.color].base, null, 16);
        state.exitingBlocks.push({
          block: ab,
          startRow: ab.row,
          startCol: ab.col,
          exitDirection: null,
          startMs: now,
          durationMs: 220
        });
      }
      for (const tid of res.thawedBlockIds) {
        const tb = state.board.blocks.find(b => b.id === tid);
        if (tb) spawnFloatingText(tb.row, tb.col, "THAWED!", "#BAE6FD");
      }
      for (const uid of res.unlockedBlockIds) {
        const ub = state.board.blocks.find(b => b.id === uid);
        if (ub) spawnFloatingText(ub.row, ub.col, "UNLOCKED!", "#FFE066");
      }
    }

    setBanner(state.level.hintText || "");
    renderGameHUD();

    if (state.board.blocks.length === 0) {
      handleLevelWin();
    }
  }

  // --------------------------------------------------------------------------
  // POINTER INPUT (2D CONTINUOUS DRAG + BOOSTER TAP)
  // --------------------------------------------------------------------------
  function getCanvasPos(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top
    };
  }

  function hitTestBlock(x, y) {
    if (!state.board || state.cellPx <= 1) return null;
    const col = Math.floor((x - state.originX) / state.cellPx);
    const row = Math.floor((y - state.originY) / state.cellPx);
    if (row < 0 || row >= state.board.rows || col < 0 || col >= state.board.cols) return null;

    for (let i = state.board.blocks.length - 1; i >= 0; i--) {
      const b = state.board.blocks[i];
      for (const cell of occupiedCells(b)) {
        if (cell.row === row && cell.col === col) return b;
      }
    }
    return null;
  }

  canvas.addEventListener("pointerdown", ev => {
    SoundFX.unlock();
    if (state.route !== "GAME" || state.status !== "PLAYING" || !state.board) return;
    if (state.activePointerId !== null) return;

    const pt = getCanvasPos(ev);
    const hit = hitTestBlock(pt.x, pt.y);
    if (!hit) return;

    if (state.activeBooster) {
      applyBoosterToBlock(hit);
      return;
    }

    if (!isMovable(hit)) {
      state.wiggleBlockId = hit.id;
      state.wiggleStartMs = performance.now();
      SoundFX.blocked();
      return;
    }

    state.activePointerId = ev.pointerId;
    try {
      canvas.setPointerCapture(ev.pointerId);
    } catch (_) {}

    state.draggedBlockId = hit.id;
    state.dragFloatRow = hit.row;
    state.dragFloatCol = hit.col;
    state.lastPointerX = pt.x;
    state.lastPointerY = pt.y;

    ensureTimerStarted();
    SoundFX.pickup();
  });

  canvas.addEventListener("pointermove", ev => {
    if (ev.pointerId !== state.activePointerId || !state.draggedBlockId) return;
    if (state.status !== "PLAYING" || !state.board) return;

    const block = state.board.blocks.find(b => b.id === state.draggedBlockId);
    if (!block) {
      state.draggedBlockId = null;
      return;
    }

    const pt = getCanvasPos(ev);
    const dx = pt.x - state.lastPointerX;
    const dy = pt.y - state.lastPointerY;
    state.lastPointerX = pt.x;
    state.lastPointerY = pt.y;

    const dCol = dx / state.cellPx;
    const dRow = dy / state.cellPx;

    const step = BoardEngine.stepContinuousDrag(
      state.board,
      block,
      state.dragFloatRow,
      state.dragFloatCol,
      dRow,
      dCol
    );

    state.dragFloatRow = step.newFloatRow;
    state.dragFloatCol = step.newFloatCol;

    if (step.blockedByArrow) {
      const now = performance.now();
      if (now - state.lastBlockedSfxMs > 280) {
        state.lastBlockedSfxMs = now;
        state.wiggleBlockId = block.id;
        state.wiggleStartMs = now;
        SoundFX.blocked();
      }
    }

    if (step.exitGate) {
      const id = state.draggedBlockId;
      state.draggedBlockId = null;
      state.activePointerId = null;
      performBlockExit(id, step.exitGate, step.snappedRow, step.snappedCol);
    }
  });

  function finishDrag(ev, cancelled) {
    if (ev.pointerId !== state.activePointerId) return;
    state.activePointerId = null;
    try {
      canvas.releasePointerCapture(ev.pointerId);
    } catch (_) {}

    const id = state.draggedBlockId;
    state.draggedBlockId = null;
    if (!id || !state.board || state.status !== "PLAYING") return;

    const block = state.board.blocks.find(b => b.id === id);
    if (!block) return;

    if (cancelled) return;

    const snapR = clamp(Math.round(state.dragFloatRow), 0, state.board.rows - 1);
    const snapC = clamp(Math.round(state.dragFloatCol), 0, state.board.cols - 1);
    const canSnap = BoardEngine.canPlaceBlock(state.board, block, snapR, snapC);
    const finalR = canSnap ? snapR : block.row;
    const finalC = canSnap ? snapC : block.col;

    const exitGate = BoardEngine.findExitGateAt(state.board, block, finalR, finalC);
    if (exitGate) {
      performBlockExit(id, exitGate, finalR, finalC);
    } else {
      const moved = BoardEngine.moveBlock(state.board, id, finalR, finalC);
      if (moved) {
        state.movesCount++;
        SoundFX.snap();
      }
    }
  }

  canvas.addEventListener("pointerup", ev => finishDrag(ev, false));
  canvas.addEventListener("pointercancel", ev => finishDrag(ev, true));

  // --------------------------------------------------------------------------
  // CANVAS SIZING & TACTILE 3D RENDERING
  // --------------------------------------------------------------------------
  function resizeCanvas() {
    const stage = $("board-stage");
    const rect = stage.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    state.canvasW = rect.width;
    state.canvasH = rect.height;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", () => {
    if (state.route === "GAME") resizeCanvas();
  });
  if (typeof ResizeObserver !== "undefined") {
    const stageObserver = new ResizeObserver(() => {
      if (state.route === "GAME") resizeCanvas();
    });
    stageObserver.observe($("board-stage"));
  }

  function roundRectPath(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawTrayFrame(ox, oy, gw, gh, frameT, isFrozen) {
    const fx = ox - frameT;
    const fy = oy - frameT;
    const fw = gw + frameT * 2;
    const fh = gh + frameT * 2;
    const radius = frameT * 0.86;
    const cx = ox + gw / 2;
    const cy = oy + gh / 2;

    // 1. Warm subtle radial studio glow behind the tray
    ctx.save();
    const glowR = Math.max(fw, fh) * 0.72;
    const studioGlow = ctx.createRadialGradient(cx, cy, Math.min(fw, fh) * 0.25, cx, cy, glowR);
    if (isFrozen) {
      studioGlow.addColorStop(0, "rgba(56, 189, 248, 0.26)");
      studioGlow.addColorStop(0.55, "rgba(29, 78, 216, 0.12)");
      studioGlow.addColorStop(1, "rgba(19, 24, 38, 0)");
    } else {
      studioGlow.addColorStop(0, "rgba(245, 183, 108, 0.16)");
      studioGlow.addColorStop(0.55, "rgba(146, 96, 52, 0.07)");
      studioGlow.addColorStop(1, "rgba(19, 24, 38, 0)");
    }
    ctx.fillStyle = studioGlow;
    ctx.fillRect(cx - glowR, cy - glowR, glowR * 2, glowR * 2);
    ctx.restore();

    // 2. Outer carved mahogany/walnut frame with deep studio shadow
    ctx.save();
    ctx.shadowColor = isFrozen ? "rgba(56, 189, 248, 0.45)" : "rgba(0, 0, 0, 0.68)";
    ctx.shadowBlur = isFrozen ? 30 : 28;
    ctx.shadowOffsetY = 12;
    roundRectPath(fx, fy, fw, fh, radius);
    const frameGrad = ctx.createLinearGradient(fx, fy, fx + fw * 0.2, fy + fh);
    if (isFrozen) {
      frameGrad.addColorStop(0, "#7DD3FC");
      frameGrad.addColorStop(0.35, "#38BDF8");
      frameGrad.addColorStop(0.75, "#1D4ED8");
      frameGrad.addColorStop(1, "#1E3A8A");
    } else {
      frameGrad.addColorStop(0, "#6E4F3D");
      frameGrad.addColorStop(0.22, "#543A2C");
      frameGrad.addColorStop(0.65, "#3A271E");
      frameGrad.addColorStop(1, "#221611");
    }
    ctx.fillStyle = frameGrad;
    ctx.fill();
    ctx.restore();

    // Subtle wood-sheen inner step bevel
    const step = Math.max(3, frameT * 0.18);
    roundRectPath(fx + step, fy + step, fw - step * 2, fh - step * 2, Math.max(8, radius - step * 0.8));
    const innerFrameGrad = ctx.createLinearGradient(fx, fy + step, fx, fy + fh - step);
    if (isFrozen) {
      innerFrameGrad.addColorStop(0, "#38BDF8");
      innerFrameGrad.addColorStop(1, "#1E40AF");
    } else {
      innerFrameGrad.addColorStop(0, "#4B3326");
      innerFrameGrad.addColorStop(0.5, "#38251C");
      innerFrameGrad.addColorStop(1, "#261812");
    }
    ctx.fillStyle = innerFrameGrad;
    ctx.fill();

    // Outer top-left bevel catch-light & bottom-right shadow
    roundRectPath(fx + 1.5, fy + 1.5, fw - 3, fh - 3, radius - 1);
    ctx.strokeStyle = isFrozen ? "rgba(224, 242, 254, 0.65)" : "rgba(255, 226, 194, 0.22)";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // 3. Brushed-brass / titanium corner brackets with rivets on all 4 corners
    const bLen = Math.max(14, frameT * 1.12);
    const bThick = Math.max(4, frameT * 0.26);
    const corners = [
      { x: fx + 2, y: fy + 2, sx: 1, sy: 1 },
      { x: fx + fw - 2, y: fy + 2, sx: -1, sy: 1 },
      { x: fx + 2, y: fy + fh - 2, sx: 1, sy: -1 },
      { x: fx + fw - 2, y: fy + fh - 2, sx: -1, sy: -1 }
    ];
    for (const cn of corners) {
      ctx.save();
      ctx.translate(cn.x, cn.y);
      ctx.scale(cn.sx, cn.sy);

      const brGrad = ctx.createLinearGradient(0, 0, bLen, bLen);
      if (isFrozen) {
        brGrad.addColorStop(0, "#E0F2FE");
        brGrad.addColorStop(0.5, "#7DD3FC");
        brGrad.addColorStop(1, "#0284C7");
      } else {
        brGrad.addColorStop(0, "#FDE68A");
        brGrad.addColorStop(0.45, "#CA8A04");
        brGrad.addColorStop(1, "#713F12");
      }

      const brRad = Math.min(radius - 2, bLen * 0.55);
      ctx.beginPath();
      ctx.moveTo(0, bLen);
      ctx.lineTo(0, brRad);
      ctx.quadraticCurveTo(0, 0, brRad, 0);
      ctx.lineTo(bLen, 0);
      ctx.lineTo(bLen, bThick);
      ctx.lineTo(bThick + 2, bThick);
      ctx.quadraticCurveTo(bThick, bThick, bThick, bThick + 2);
      ctx.lineTo(bThick, bLen);
      ctx.closePath();

      ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = 1;
      ctx.fillStyle = brGrad;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = isFrozen ? "rgba(255, 255, 255, 0.55)" : "rgba(254, 243, 199, 0.45)";
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Tiny corner rivets
      const rRad = Math.max(1.3, bThick * 0.24);
      const rivetPts = [
        [bLen * 0.68, bThick * 0.5],
        [bThick * 0.5, bLen * 0.68]
      ];
      for (const [rx, ry] of rivetPts) {
        ctx.beginPath();
        ctx.arc(rx, ry, rRad, 0, Math.PI * 2);
        ctx.fillStyle = "#1E1610";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(rx - rRad * 0.25, ry - rRad * 0.25, rRad * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. Recessed obsidian grid bed with beveled inner lip
    const pad = 4.5;
    const bx = ox - pad;
    const by = oy - pad;
    const bw = gw + pad * 2;
    const bh = gh + pad * 2;
    const bedRad = 12;

    // Beveled inner lip around recessed bed
    roundRectPath(bx - 2, by - 2, bw + 4, bh + 4, bedRad + 2);
    ctx.strokeStyle = isFrozen ? "rgba(186, 230, 253, 0.4)" : "rgba(255, 214, 170, 0.14)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    roundRectPath(bx, by, bw, bh, bedRad);
    const bedGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
    bedGrad.addColorStop(0, "#0D1220");
    bedGrad.addColorStop(0.5, "#111728");
    bedGrad.addColorStop(1, "#151D31");
    ctx.fillStyle = bedGrad;
    ctx.fill();

    // Inner wall ambient occlusion shadow around the recessed obsidian bed
    ctx.save();
    roundRectPath(bx, by, bw, bh, bedRad);
    ctx.clip();
    const aoSize = Math.max(10, frameT * 0.55);

    const topAO = ctx.createLinearGradient(bx, by, bx, by + aoSize);
    topAO.addColorStop(0, "rgba(0, 0, 0, 0.72)");
    topAO.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = topAO;
    ctx.fillRect(bx, by, bw, aoSize);

    const leftAO = ctx.createLinearGradient(bx, by, bx + aoSize, by);
    leftAO.addColorStop(0, "rgba(0, 0, 0, 0.52)");
    leftAO.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = leftAO;
    ctx.fillRect(bx, by, aoSize, bh);

    const rightAO = ctx.createLinearGradient(bx + bw, by, bx + bw - aoSize, by);
    rightAO.addColorStop(0, "rgba(0, 0, 0, 0.45)");
    rightAO.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = rightAO;
    ctx.fillRect(bx + bw - aoSize, by, aoSize, bh);

    const botAO = ctx.createLinearGradient(bx, by + bh, bx, by + bh - aoSize * 0.7);
    botAO.addColorStop(0, "rgba(0, 0, 0, 0.42)");
    botAO.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = botAO;
    ctx.fillRect(bx, by + bh - aoSize * 0.7, bw, aoSize * 0.7);
    ctx.restore();

    roundRectPath(bx, by, bw, bh, bedRad);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.7)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawGridWells(board, ox, oy, cellPx) {
    const gap = Math.max(2, cellPx * 0.055);
    const rad = Math.max(5, cellPx * 0.15);

    for (let r = 0; r < board.rows; r++) {
      for (let c = 0; c < board.cols; c++) {
        if (board.wallSet.has(posKey(r, c))) continue;
        const x = ox + c * cellPx + gap;
        const y = oy + r * cellPx + gap;
        const s = cellPx - gap * 2;

        // Sculpted concave well gradient (dark top-left shadow -> subtle lit bottom-right)
        const wellGrad = ctx.createLinearGradient(x, y, x + s, y + s);
        wellGrad.addColorStop(0, "#121728");
        wellGrad.addColorStop(0.55, "#192036");
        wellGrad.addColorStop(1, "#202A46");
        roundRectPath(x, y, s, s, rad);
        ctx.fillStyle = wellGrad;
        ctx.fill();

        // Top-left recessed inner shadow
        ctx.save();
        roundRectPath(x, y, s, s, rad);
        ctx.clip();
        ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
        ctx.lineWidth = 2.2;
        roundRectPath(x + 1, y + 1, s, s, rad);
        ctx.stroke();
        ctx.restore();

        // Subtle outer/bottom-right inner rim highlight
        roundRectPath(x, y, s, s, rad);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.11)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  function drawStoneWalls(board, ox, oy, cellPx) {
    const inset = cellPx * 0.05;
    const rad = cellPx * 0.16;
    const depth = Math.max(3, cellPx * 0.09);

    for (const w of board.walls) {
      const x = ox + w.col * cellPx + inset;
      const y = oy + w.row * cellPx + inset;
      const s = cellPx - inset * 2;

      // Soft contact shadow + lower chiseled obsidian base
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 3;
      roundRectPath(x, y + depth * 0.55, s, s - depth * 0.2, rad);
      ctx.fillStyle = "#141925";
      ctx.fill();
      ctx.restore();

      // Main beveled granite body
      const bodyH = s - depth * 0.45;
      const grad = ctx.createLinearGradient(x, y, x + s, y + bodyH);
      grad.addColorStop(0, "#6B7890");
      grad.addColorStop(0.42, "#4B566B");
      grad.addColorStop(1, "#2A3242");
      roundRectPath(x, y, s, bodyH, rad);
      ctx.fillStyle = grad;
      ctx.fill();

      // Top-left bright masonry rim & bottom-right dark rim
      roundRectPath(x + 1, y + 1, s - 2, bodyH - 2, Math.max(2, rad - 1));
      ctx.strokeStyle = "rgba(226, 232, 240, 0.24)";
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Chamfered inner raised granite plateau
      const ch = s * 0.15;
      const ix = x + ch;
      const iy = y + ch;
      const iw = s - ch * 2;
      const ih = bodyH - ch * 2;
      const iRad = Math.max(3, rad * 0.55);

      const facetGrad = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
      facetGrad.addColorStop(0, "#5C687E");
      facetGrad.addColorStop(0.5, "#465166");
      facetGrad.addColorStop(1, "#323B4D");
      roundRectPath(ix, iy, iw, ih, iRad);
      ctx.fillStyle = facetGrad;
      ctx.fill();

      // Chamfer highlight (top-left) and shadow (bottom-right)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ix, iy + ih - iRad);
      ctx.lineTo(ix, iy + iRad);
      ctx.quadraticCurveTo(ix, iy, ix + iRad, iy);
      ctx.lineTo(ix + iw - iRad, iy);
      ctx.strokeStyle = "rgba(241, 245, 249, 0.28)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(ix + iw, iy + iRad);
      ctx.lineTo(ix + iw, iy + ih - iRad);
      ctx.quadraticCurveTo(ix + iw, iy + ih, ix + iw - iRad, iy + ih);
      ctx.lineTo(ix + iRad, iy + ih);
      ctx.strokeStyle = "rgba(15, 23, 42, 0.52)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // 4 tiny metallic corner rivets
      const d = s * 0.17;
      const rr = Math.max(1.6, cellPx * 0.036);
      const rivets = [
        [x + d, y + d],
        [x + s - d, y + d],
        [x + d, y + bodyH - d],
        [x + s - d, y + bodyH - d]
      ];
      for (const [rx, ry] of rivets) {
        ctx.beginPath();
        ctx.arc(rx, ry, rr, 0, Math.PI * 2);
        ctx.fillStyle = "#1E293B";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(rx - rr * 0.25, ry - rr * 0.25, rr * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = "#CBD5E1";
        ctx.fill();
      }
    }
  }

  function drawGates(board, ox, oy, cellPx, frameT, activeDragColor, pulse01, nowMs) {
    const thick = Math.max(13, frameT * 0.76);
    const cbMode = state.progress.colorblindMode;
    const capSize = Math.max(5.5, thick * 0.42);

    for (const gate of board.gates) {
      const col = COLORS[gate.color];
      const isMatching = activeDragColor === gate.color;
      const pad = cellPx * 0.07;

      let gx, gy, gw, gh;
      const isHoriz = gate.edge === "UP" || gate.edge === "DOWN";
      if (gate.edge === "UP") {
        gx = ox + gate.startIndex * cellPx + pad;
        gy = oy - thick - 2.5;
        gw = gate.length * cellPx - pad * 2;
        gh = thick;
      } else if (gate.edge === "DOWN") {
        gx = ox + gate.startIndex * cellPx + pad;
        gy = oy + board.rows * cellPx + 2.5;
        gw = gate.length * cellPx - pad * 2;
        gh = thick;
      } else if (gate.edge === "LEFT") {
        gx = ox - thick - 2.5;
        gy = oy + gate.startIndex * cellPx + pad;
        gw = thick;
        gh = gate.length * cellPx - pad * 2;
      } else {
        gx = ox + board.cols * cellPx + 2.5;
        gy = oy + gate.startIndex * cellPx + pad;
        gw = thick;
        gh = gate.length * cellPx - pad * 2;
      }

      // 1. Subtle colored light-spill gradient onto the adjacent tray edge
      ctx.save();
      const spillDepth = cellPx * (isMatching ? 0.65 : 0.42);
      const spillAlpha = isMatching ? 0.34 + pulse01 * 0.14 : 0.16;
      ctx.globalAlpha = spillAlpha;
      let spillGrad;
      if (gate.edge === "UP") {
        spillGrad = ctx.createLinearGradient(gx, oy, gx, oy + spillDepth);
        spillGrad.addColorStop(0, col.glow);
        spillGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = spillGrad;
        ctx.fillRect(gx + 2, oy, gw - 4, spillDepth);
      } else if (gate.edge === "DOWN") {
        const edgeY = oy + board.rows * cellPx;
        spillGrad = ctx.createLinearGradient(gx, edgeY, gx, edgeY - spillDepth);
        spillGrad.addColorStop(0, col.glow);
        spillGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = spillGrad;
        ctx.fillRect(gx + 2, edgeY - spillDepth, gw - 4, spillDepth);
      } else if (gate.edge === "LEFT") {
        spillGrad = ctx.createLinearGradient(ox, gy, ox + spillDepth, gy);
        spillGrad.addColorStop(0, col.glow);
        spillGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = spillGrad;
        ctx.fillRect(ox, gy + 2, spillDepth, gh - 4);
      } else {
        const edgeX = ox + board.cols * cellPx;
        spillGrad = ctx.createLinearGradient(edgeX, gy, edgeX - spillDepth, gy);
        spillGrad.addColorStop(0, col.glow);
        spillGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = spillGrad;
        ctx.fillRect(edgeX - spillDepth, gy + 2, spillDepth, gh - 4);
      }
      ctx.restore();

      // 2. Luminous neon plasma core
      ctx.save();
      ctx.shadowColor = col.glow;
      ctx.shadowBlur = isMatching ? 18 + pulse01 * 14 : 9;
      roundRectPath(gx, gy, gw, gh, 6);
      const gGrad = isHoriz
        ? ctx.createLinearGradient(gx, gy, gx, gy + gh)
        : ctx.createLinearGradient(gx, gy, gx + gw, gy);
      gGrad.addColorStop(0, col.dark);
      gGrad.addColorStop(0.28, col.base);
      gGrad.addColorStop(0.5, isMatching ? "#FFFFFF" : col.light);
      gGrad.addColorStop(0.72, col.base);
      gGrad.addColorStop(1, col.dark);
      ctx.fillStyle = gGrad;
      ctx.fill();
      ctx.restore();

      // Inner bright plasma rim
      roundRectPath(gx + 1.5, gy + 1.5, gw - 3, gh - 3, 5);
      ctx.strokeStyle = isMatching ? "rgba(255, 255, 255, 0.92)" : "rgba(255, 255, 255, 0.42)";
      ctx.lineWidth = isMatching ? 2 : 1.2;
      ctx.stroke();

      // 3. Animated scrolling directional chevrons (faster + brighter on match!)
      const cx = gx + gw / 2;
      const cy = gy + gh / 2;
      const scrollSpeed = isMatching ? 0.0024 : 0.00075;
      const phase = (nowMs * scrollSpeed) % 1;
      const chevSize = Math.min(thick * 0.3, 6.2);
      const span = isHoriz ? gw - capSize * 2.4 : gh - capSize * 2.4;
      const numGroups = Math.max(1, Math.min(3, Math.floor(span / Math.max(26, cellPx * 0.65))));

      ctx.save();
      roundRectPath(gx + (isHoriz ? capSize : 1), gy + (isHoriz ? 1 : capSize),
        gw - (isHoriz ? capSize * 2 : 2), gh - (isHoriz ? 2 : capSize * 2), 4);
      ctx.clip();

      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = isMatching ? 2.4 : 1.9;

      for (let g = 0; g < numGroups; g++) {
        const fracPos = numGroups === 1 ? 0.5 : (g + 0.5) / numGroups;
        const baseX = isHoriz ? gx + capSize + span * fracPos : cx;
        const baseY = isHoriz ? cy : gy + capSize + span * fracPos;

        // 2 scrolling chevron waves per station
        for (let k = 0; k < 2; k++) {
          const p = (phase + k * 0.5) % 1;
          const fade = Math.sin(p * Math.PI);
          const travel = (p - 0.5) * thick * 0.9;
          ctx.strokeStyle = `rgba(255, 255, 255, ${(isMatching ? 0.95 : 0.72) * fade})`;
          ctx.beginPath();
          if (gate.edge === "UP") {
            const yy = baseY - travel;
            ctx.moveTo(baseX - chevSize, yy + chevSize * 0.55);
            ctx.lineTo(baseX, yy - chevSize * 0.55);
            ctx.lineTo(baseX + chevSize, yy + chevSize * 0.55);
          } else if (gate.edge === "DOWN") {
            const yy = baseY + travel;
            ctx.moveTo(baseX - chevSize, yy - chevSize * 0.55);
            ctx.lineTo(baseX, yy + chevSize * 0.55);
            ctx.lineTo(baseX + chevSize, yy - chevSize * 0.55);
          } else if (gate.edge === "LEFT") {
            const xx = baseX - travel;
            ctx.moveTo(xx + chevSize * 0.55, baseY - chevSize);
            ctx.lineTo(xx - chevSize * 0.55, baseY);
            ctx.lineTo(xx + chevSize * 0.55, baseY + chevSize);
          } else {
            const xx = baseX + travel;
            ctx.moveTo(xx - chevSize * 0.55, baseY - chevSize);
            ctx.lineTo(xx + chevSize * 0.55, baseY);
            ctx.lineTo(xx - chevSize * 0.55, baseY + chevSize);
          }
          ctx.stroke();
        }
      }
      ctx.restore();

      // 4. Metallic end-cap housings framing each gate
      const drawCap = (x, y, w, h) => {
        ctx.save();
        const capGrad = isHoriz
          ? ctx.createLinearGradient(x, y, x, y + h)
          : ctx.createLinearGradient(x, y, x + w, y);
        capGrad.addColorStop(0, "#94A3B8");
        capGrad.addColorStop(0.45, "#475569");
        capGrad.addColorStop(1, "#1E293B");
        roundRectPath(x, y, w, h, 3);
        ctx.fillStyle = capGrad;
        ctx.fill();
        ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
        ctx.lineWidth = 1.1;
        ctx.stroke();
        // Tiny metallic glint
        ctx.fillStyle = "rgba(241, 245, 249, 0.55)";
        ctx.fillRect(x + 1.5, y + 1.5, Math.max(1.5, w - 3), 1.5);
        ctx.restore();
      };

      if (isHoriz) {
        drawCap(gx - 1.5, gy - 1, capSize, gh + 2);
        drawCap(gx + gw - capSize + 1.5, gy - 1, capSize, gh + 2);
      } else {
        drawCap(gx - 1, gy - 1.5, gw + 2, capSize);
        drawCap(gx - 1, gy + gh - capSize + 1.5, gw + 2, capSize);
      }

      // 5. Colorblind symbol on gate
      if (cbMode) {
        ctx.save();
        ctx.fillStyle = "#FFFFFF";
        ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
        ctx.shadowBlur = 3;
        ctx.font = `900 ${Math.max(10, Math.round(thick * 0.62))}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const offsetX = isHoriz ? Math.min(gw * 0.28, 22) : 0;
        const offsetY = !isHoriz ? Math.min(gh * 0.28, 22) : 0;
        ctx.fillText(col.symbol, cx + offsetX, cy + offsetY);
        ctx.restore();
      }
    }
  }

  /**
   * Draws a unified seamless 3D-extruded glossy polyomino with zero internal seams
   * by bridging adjacent horizontal, vertical, and 2x2 diagonal-inner cells.
   */
  function drawPolyominoLayer(cells, ox, oy, cellPx, inset, extrudeY, rad, fillStyle, cellSet) {
    ctx.fillStyle = fillStyle;
    const s = cellPx - inset * 2;

    // 1. Individual rounded cells
    for (const [dr, dc] of cells) {
      const x = ox + dc * cellPx + inset;
      const y = oy + dr * cellPx + inset + extrudeY;
      roundRectPath(x, y, s, s, rad);
      ctx.fill();
    }

    // 2. Bridge adjacent horizontal & vertical neighbors seamlessly
    for (const [dr, dc] of cells) {
      const x = ox + dc * cellPx + inset;
      const y = oy + dr * cellPx + inset + extrudeY;
      const hasRight = cellSet.has(`${dr},${dc + 1}`);
      const hasDown = cellSet.has(`${dr + 1},${dc}`);
      const hasDiag = cellSet.has(`${dr + 1},${dc + 1}`);

      if (hasRight) {
        ctx.fillRect(x + s - rad, y, inset * 2 + rad * 2, s);
      }
      if (hasDown) {
        ctx.fillRect(x, y + s - rad, s, inset * 2 + rad * 2);
      }
      if (hasRight && hasDown && hasDiag) {
        ctx.fillRect(x + s - rad, y + s - rad, inset * 2 + rad * 2, inset * 2 + rad * 2);
      }
    }
  }

  /**
   * Builds a combined clipping region covering the polyomino cells and bridges.
   */
  function clipPolyomino(cells, ox, oy, cellPx, inset, rad, cellSet) {
    const s = cellPx - inset * 2;
    ctx.beginPath();
    for (const [dr, dc] of cells) {
      const x = ox + dc * cellPx + inset;
      const y = oy + dr * cellPx + inset;
      const r = Math.min(rad, s / 2);
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + s - r, y);
      ctx.quadraticCurveTo(x + s, y, x + s, y + r);
      ctx.lineTo(x + s, y + s - r);
      ctx.quadraticCurveTo(x + s, y + s, x + s - r, y + s);
      ctx.lineTo(x + r, y + s);
      ctx.quadraticCurveTo(x, y + s, x, y + s - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();

      const hasRight = cellSet.has(`${dr},${dc + 1}`);
      const hasDown = cellSet.has(`${dr + 1},${dc}`);
      const hasDiag = cellSet.has(`${dr + 1},${dc + 1}`);
      if (hasRight) ctx.rect(x + s - r, y, inset * 2 + r * 2, s);
      if (hasDown) ctx.rect(x, y + s - r, s, inset * 2 + r * 2);
      if (hasRight && hasDown && hasDiag) ctx.rect(x + s - r, y + s - r, inset * 2 + r * 2, inset * 2 + r * 2);
    }
    ctx.clip();
  }

  /**
   * Draws a forged-steel 3D interlocking chain with alternating flat oval links
   * and edge-on metallic connector capsules.
   */
  function drawForgedChain(x1, y1, x2, y2, linkSize, alpha = 1) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 2) return;

    const angle = Math.atan2(dy, dx);
    const step = linkSize * 0.66;
    const count = Math.max(2, Math.floor(dist / step));
    const actualStep = dist / count;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x1, y1);
    ctx.rotate(angle);

    // Pass 1: Flat oval links (even indices)
    const lw = linkSize * 1.18;
    const lh = linkSize * 0.64;
    const lr = lh * 0.48;
    for (let i = 0; i <= count; i += 2) {
      const cx = i * actualStep;
      const lx = cx - lw / 2;
      const ly = -lh / 2;

      // Outer dark drop shadow
      roundRectPath(lx, ly + 1.8, lw, lh, lr);
      ctx.strokeStyle = "rgba(2, 6, 23, 0.72)";
      ctx.lineWidth = linkSize * 0.30;
      ctx.stroke();

      // Dark gunmetal outer edge
      roundRectPath(lx, ly, lw, lh, lr);
      ctx.strokeStyle = "#1E293B";
      ctx.lineWidth = linkSize * 0.27;
      ctx.stroke();

      // Forged gunmetal body (#334155)
      roundRectPath(lx, ly, lw, lh, lr);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = linkSize * 0.20;
      ctx.stroke();

      // Brushed steel inner highlight (#94A3B8)
      roundRectPath(lx, ly - 0.55, lw, lh, lr);
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = linkSize * 0.09;
      ctx.stroke();

      // Bright chrome specular glint (#F1F5F9) along top rail
      ctx.beginPath();
      ctx.moveTo(cx - lw * 0.26, ly - 0.5);
      ctx.lineTo(cx + lw * 0.26, ly - 0.5);
      ctx.strokeStyle = "#F1F5F9";
      ctx.lineWidth = Math.max(1, linkSize * 0.065);
      ctx.lineCap = "round";
      ctx.stroke();
    }

    // Pass 2: Edge-on metallic connector capsules (odd indices) interlocking between flat links
    const cw = linkSize * 0.92;
    const ch = linkSize * 0.30;
    const cr = ch * 0.5;
    for (let i = 1; i < count; i += 2) {
      const cx = i * actualStep;
      const lx = cx - cw / 2;
      const ly = -ch / 2;

      // Shadow
      roundRectPath(lx, ly + 1.6, cw, ch, cr);
      ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
      ctx.fill();

      // Metallic capsule body
      const capGrad = ctx.createLinearGradient(cx, ly, cx, ly + ch);
      capGrad.addColorStop(0, "#E2E8F0");
      capGrad.addColorStop(0.35, "#94A3B8");
      capGrad.addColorStop(0.75, "#334155");
      capGrad.addColorStop(1, "#0F172A");
      roundRectPath(lx, ly, cw, ch, cr);
      ctx.fillStyle = capGrad;
      ctx.fill();

      // Dark outline
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = Math.max(0.8, linkSize * 0.06);
      ctx.stroke();

      // Bright chrome highlight streak
      ctx.beginPath();
      ctx.moveTo(cx - cw * 0.32, ly + ch * 0.26);
      ctx.lineTo(cx + cw * 0.32, ly + ch * 0.26);
      ctx.strokeStyle = "#F1F5F9";
      ctx.lineWidth = Math.max(1, linkSize * 0.065);
      ctx.lineCap = "round";
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Draws a sculpted 3D brushed-brass & gunmetal padlock emblem.
   */
  function drawPadlockBadge(cx, cy, radius) {
    ctx.save();

    // Heavy drop shadow beneath the entire padlock
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
    ctx.shadowBlur = radius * 0.6;
    ctx.shadowOffsetY = radius * 0.22;

    // 1. Brushed-steel U-shackle
    const shR = radius * 0.46;
    const shTopY = cy - radius * 0.56;
    const shBaseY = cy - radius * 0.06;

    const traceShackle = () => {
      ctx.beginPath();
      ctx.moveTo(cx - shR, shBaseY);
      ctx.lineTo(cx - shR, shTopY);
      ctx.arc(cx, shTopY, shR, Math.PI, 0, false);
      ctx.lineTo(cx + shR, shBaseY);
    };

    ctx.lineCap = "butt";
    traceShackle();
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = radius * 0.34;
    ctx.stroke();
    ctx.restore();

    traceShackle();
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = radius * 0.23;
    ctx.stroke();

    traceShackle();
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = radius * 0.11;
    ctx.stroke();

    // Chrome specular glint on top-left shackle arch
    ctx.beginPath();
    ctx.arc(cx, shTopY, shR, Math.PI * 1.12, Math.PI * 1.48, false);
    ctx.strokeStyle = "#F8FAFC";
    ctx.lineWidth = Math.max(1.2, radius * 0.075);
    ctx.lineCap = "round";
    ctx.stroke();

    // 2. Beveled gold-brass lock body
    const bw = radius * 1.54;
    const bh = radius * 1.24;
    const bx = cx - bw / 2;
    const by = cy - radius * 0.14;
    const br = radius * 0.26;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = radius * 0.48;
    ctx.shadowOffsetY = radius * 0.18;
    roundRectPath(bx, by, bw, bh, br);
    const brassGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
    brassGrad.addColorStop(0, "#FFE066");
    brassGrad.addColorStop(0.42, "#EAB308");
    brassGrad.addColorStop(1, "#92600A");
    ctx.fillStyle = brassGrad;
    ctx.fill();
    ctx.restore();

    // Dark gunmetal/bronze outer border
    roundRectPath(bx, by, bw, bh, br);
    ctx.strokeStyle = "#3F2305";
    ctx.lineWidth = Math.max(1.3, radius * 0.09);
    ctx.stroke();

    // Glossy top-left bevel highlight
    ctx.save();
    roundRectPath(bx + 1.5, by + 1.5, bw - 3, bh * 0.42, Math.max(2, br - 1));
    const glossGrad = ctx.createLinearGradient(bx, by, bx, by + bh * 0.42);
    glossGrad.addColorStop(0, "rgba(255, 255, 255, 0.56)");
    glossGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glossGrad;
    ctx.fill();
    ctx.restore();

    // 3. 4 tiny dark corner rivets
    const rvOff = radius * 0.24;
    const rvR = Math.max(1.1, radius * 0.075);
    const rivets = [
      [bx + rvOff, by + rvOff],
      [bx + bw - rvOff, by + rvOff],
      [bx + rvOff, by + bh - rvOff],
      [bx + bw - rvOff, by + bh - rvOff]
    ];
    for (const [rx, ry] of rivets) {
      ctx.beginPath();
      ctx.arc(rx, ry, rvR, 0, Math.PI * 2);
      ctx.fillStyle = "#3B2004";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(rx - rvR * 0.28, ry - rvR * 0.28, rvR * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = "#FEF08A";
      ctx.fill();
    }

    // 4. Dark recessed keyhole (circle + trapezoid slot)
    const khY = by + bh * 0.43;
    const khR = radius * 0.19;
    const slotH = radius * 0.34;

    // Subtle brass bevel catch-light beneath keyhole
    ctx.beginPath();
    ctx.arc(cx, khY + 0.8, khR * 1.12, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(254, 240, 138, 0.45)";
    ctx.fill();

    // Recessed dark keyhole shape
    ctx.beginPath();
    ctx.arc(cx, khY, khR, 0, Math.PI * 2);
    ctx.moveTo(cx - khR * 0.52, khY + khR * 0.55);
    ctx.lineTo(cx + khR * 0.52, khY + khR * 0.55);
    ctx.lineTo(cx + khR * 0.78, khY + khR * 0.55 + slotH);
    ctx.lineTo(cx - khR * 0.78, khY + khR * 0.55 + slotH);
    ctx.closePath();
    ctx.fillStyle = "#0F172A";
    ctx.fill();

    ctx.restore();
  }

  /**
   * Draws an ornate 3D sculpted golden key with animated sweeping glint.
   */
  function drawKeyEmblem(cx, cy, size, nowMs, withBacking = true) {
    ctx.save();

    if (withBacking) {
      // Sculpted dark medallion backing so the golden key pops on every color
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = size * 0.45;
      ctx.shadowOffsetY = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.98, 0, Math.PI * 2);
      const medGrad = ctx.createRadialGradient(cx - size * 0.25, cy - size * 0.25, size * 0.1, cx, cy, size);
      medGrad.addColorStop(0, "rgba(30, 41, 59, 0.86)");
      medGrad.addColorStop(1, "rgba(15, 23, 42, 0.92)");
      ctx.fillStyle = medGrad;
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.98, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 224, 102, 0.72)";
      ctx.lineWidth = Math.max(1.5, size * 0.1);
      ctx.stroke();
    }

    ctx.translate(cx, cy);
    ctx.rotate(-0.56); // Classic tilted golden key angle

    const bowX = -size * 0.36;
    const bowR = size * 0.33;
    const shaftStart = bowX + bowR * 0.72;
    const shaftEnd = size * 0.68;
    const shaftH = size * 0.17;

    const goldGrad = ctx.createLinearGradient(-size * 0.7, -size * 0.45, size * 0.7, size * 0.45);
    goldGrad.addColorStop(0, "#FFF3B0");
    goldGrad.addColorStop(0.35, "#FFD43B");
    goldGrad.addColorStop(0.7, "#EAB308");
    goldGrad.addColorStop(1, "#92600A");

    // Drop shadow for sculpted key
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = size * 0.28;
    ctx.shadowOffsetY = size * 0.1;

    // Shaft + notched bit teeth
    roundRectPath(shaftStart, -shaftH / 2, shaftEnd - shaftStart, shaftH, shaftH * 0.45);
    ctx.fillStyle = goldGrad;
    ctx.fill();

    // Decorative collar ring next to bow
    roundRectPath(shaftStart + size * 0.04, -shaftH * 0.85, size * 0.11, shaftH * 1.7, shaftH * 0.35);
    ctx.fillStyle = goldGrad;
    ctx.fill();

    // Notched bit teeth (two stepped teeth)
    const t1X = shaftEnd - size * 0.30;
    const t2X = shaftEnd - size * 0.14;
    roundRectPath(t1X, shaftH * 0.2, size * 0.11, size * 0.24, size * 0.04);
    ctx.fill();
    roundRectPath(t2X, shaftH * 0.2, size * 0.12, size * 0.32, size * 0.04);
    ctx.fill();

    // Ornate hollow ring bow
    ctx.beginPath();
    ctx.arc(bowX, 0, bowR, 0, Math.PI * 2);
    ctx.arc(bowX, 0, bowR * 0.46, 0, Math.PI * 2, true);
    ctx.fill("evenodd");
    ctx.restore();

    // Crisp bronze outline on bow & teeth
    ctx.beginPath();
    ctx.arc(bowX, 0, bowR, 0, Math.PI * 2);
    ctx.strokeStyle = "#78350F";
    ctx.lineWidth = Math.max(1, size * 0.065);
    ctx.stroke();

    // Top specular highlight along shaft & bow
    ctx.beginPath();
    ctx.moveTo(shaftStart + size * 0.14, -shaftH * 0.22);
    ctx.lineTo(shaftEnd - size * 0.06, -shaftH * 0.22);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
    ctx.lineWidth = Math.max(1, size * 0.06);
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(bowX, 0, bowR * 0.74, Math.PI * 1.05, Math.PI * 1.68);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = Math.max(1, size * 0.07);
    ctx.stroke();

    // Animated sweeping white glint every 2.2 seconds
    const cycle = (nowMs % 2200) / 2200;
    if (cycle < 0.32) {
      const p = cycle / 0.32;
      const gx = -size * 0.85 + p * size * 1.75;
      const glintAlpha = Math.sin(p * Math.PI) * 0.85;
      ctx.save();
      ctx.globalAlpha = glintAlpha;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = Math.max(2, size * 0.14);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(gx - size * 0.12, -size * 0.36);
      ctx.lineTo(gx + size * 0.12, size * 0.36);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawBlock(block, floatRow, floatCol, ox, oy, cellPx, isDragged, wiggleOffsetX, alpha = 1, nowMs = 0) {
    const col = COLORS[block.color];
    const cells = shapeCells(block.shape);
    const cellSet = new Set(cells.map(([r, c]) => `${r},${c}`));
    const dims = shapeDims(block.shape);

    const bx = ox + floatCol * cellPx + wiggleOffsetX;
    const by = oy + floatRow * cellPx;
    const inset = cellPx * 0.062;
    const rad = cellPx * 0.21;
    const depth = Math.max(4.5, cellPx * 0.12);
    const lift = isDragged ? cellPx * 0.1 : 0;
    const topShift = -lift - depth * 0.42;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Smooth 1.04x lift scale around block visual center when dragged
    if (isDragged) {
      const centerPxX = bx + dims.width * cellPx * 0.5;
      const centerPxY = by + dims.height * cellPx * 0.5;
      ctx.translate(centerPxX, centerPxY);
      ctx.scale(1.04, 1.04);
      ctx.translate(-centerPxX, -centerPxY);
    }

    // 1. Deeper soft contact shadow
    ctx.save();
    ctx.shadowColor = isDragged ? "rgba(0, 0, 0, 0.62)" : "rgba(0, 0, 0, 0.48)";
    ctx.shadowBlur = isDragged ? 22 : 9;
    ctx.shadowOffsetY = isDragged ? 12 : 4;
    drawPolyominoLayer(cells, bx, by - lift, cellPx, inset, depth * 0.56, rad, col.dark, cellSet);
    ctx.restore();

    // 2. Rich 3D extruded lower bevel lip (12% cell height)
    drawPolyominoLayer(cells, bx, by - lift, cellPx, inset, depth * 0.55, rad, col.dark, cellSet);

    // Subtle dark base rim for tactile depth
    ctx.save();
    ctx.globalAlpha *= 0.28;
    drawPolyominoLayer(cells, bx, by - lift + 1.5, cellPx, inset, depth * 0.55, rad, "#000000", cellSet);
    ctx.restore();

    // 3. Main multi-stop vertical acrylic resin body
    const bodyGrad = ctx.createLinearGradient(bx, by + topShift, bx, by + topShift + dims.height * cellPx);
    bodyGrad.addColorStop(0, col.light);
    bodyGrad.addColorStop(0.24, col.base);
    bodyGrad.addColorStop(0.82, col.base);
    bodyGrad.addColorStop(1, col.dark);
    drawPolyominoLayer(cells, bx, by + topShift, cellPx, inset, 0, rad, bodyGrad, cellSet);

    // 4. Crisp 1.5px inner bright rim highlight along top & left exposed bevels
    const s = cellPx - inset * 2;
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.46)";
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    for (const [dr, dc] of cells) {
      const cx0 = bx + dc * cellPx + inset + 1;
      const cy0 = by + topShift + dr * cellPx + inset + 1;
      const hasUp = cellSet.has(`${dr - 1},${dc}`);
      const hasLeft = cellSet.has(`${dr},${dc - 1}`);
      const hasRight = cellSet.has(`${dr},${dc + 1}`);
      const hasDown = cellSet.has(`${dr + 1},${dc}`);
      const rEdge = rad * 0.8;

      if (!hasUp) {
        ctx.beginPath();
        ctx.moveTo(cx0 + (hasLeft ? -inset : rEdge), cy0);
        ctx.lineTo(cx0 + s - 2 - (hasRight ? -inset : rEdge), cy0);
        ctx.stroke();
      }
      if (!hasLeft) {
        ctx.beginPath();
        ctx.moveTo(cx0, cy0 + (hasUp ? -inset : rEdge));
        ctx.lineTo(cx0, cy0 + s - 2 - (hasDown ? -inset : rEdge));
        ctx.stroke();
      }
    }
    ctx.restore();

    // 5. Curved glassy specular highlight pill along top-exposed cells
    const specH = Math.max(4.5, cellPx * 0.145);
    for (const [dr, dc] of cells) {
      if (cellSet.has(`${dr - 1},${dc}`)) continue;
      const sx = bx + dc * cellPx + inset + cellPx * 0.11;
      const sy = by + topShift + dr * cellPx + inset + cellPx * 0.07;
      const sw = cellPx - inset * 2 - cellPx * 0.22;
      const specGrad = ctx.createLinearGradient(sx, sy, sx, sy + specH);
      specGrad.addColorStop(0, "rgba(255, 255, 255, 0.44)");
      specGrad.addColorStop(1, "rgba(255, 255, 255, 0.04)");
      roundRectPath(sx, sy, sw, specH, specH / 2);
      ctx.fillStyle = specGrad;
      ctx.fill();
    }

    // 6. Soft bottom bounce-light along bottom-exposed cells
    const bounceH = Math.max(2.5, cellPx * 0.075);
    for (const [dr, dc] of cells) {
      if (cellSet.has(`${dr + 1},${dc}`)) continue;
      const rx = bx + dc * cellPx + inset + cellPx * 0.13;
      const ry = by + topShift + dr * cellPx + cellPx - inset - bounceH - cellPx * 0.045;
      const rw = cellPx - inset * 2 - cellPx * 0.26;
      roundRectPath(rx, ry, rw, bounceH, bounceH / 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      ctx.fill();
    }

    // 7. AAA Nested 2-Layer Blocks: recessed dark beveled socket + glowing glossy inner core
    if (block.innerColor) {
      const innerCol = COLORS[block.innerColor];
      const socketInset = cellPx * 0.185;
      const socketRad = cellPx * 0.14;
      const coreInset = cellPx * 0.245;
      const coreRad = cellPx * 0.105;

      // Recessed dark socket
      drawPolyominoLayer(cells, bx, by + topShift, cellPx, socketInset, 0, socketRad, "rgba(9, 13, 24, 0.68)", cellSet);

      // Inner socket bevel highlight
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 1.2;
      for (const [dr, dc] of cells) {
        const ix = bx + dc * cellPx + socketInset;
        const iy = by + topShift + dr * cellPx + socketInset;
        const is = cellPx - socketInset * 2;
        roundRectPath(ix, iy, is, is, socketRad);
        ctx.stroke();
      }
      ctx.restore();

      // Glowing glossy inner-core block
      const coreGrad = ctx.createLinearGradient(bx, by + topShift, bx, by + topShift + dims.height * cellPx);
      coreGrad.addColorStop(0, innerCol.light);
      coreGrad.addColorStop(0.55, innerCol.base);
      coreGrad.addColorStop(1, innerCol.dark);
      ctx.save();
      ctx.shadowColor = innerCol.glow;
      ctx.shadowBlur = 7;
      drawPolyominoLayer(cells, bx, by + topShift, cellPx, coreInset, 0, coreRad, coreGrad, cellSet);
      ctx.restore();

      // Inner-core specular pill
      const innerSpecH = Math.max(2.5, cellPx * 0.085);
      for (const [dr, dc] of cells) {
        if (cellSet.has(`${dr - 1},${dc}`)) continue;
        const ix = bx + dc * cellPx + coreInset + cellPx * 0.06;
        const iy = by + topShift + dr * cellPx + coreInset + cellPx * 0.045;
        const iw = cellPx - coreInset * 2 - cellPx * 0.12;
        roundRectPath(ix, iy, iw, innerSpecH, innerSpecH / 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
        ctx.fill();
      }
    }

    // Anchor center (choose a cell that is actually occupied, near the centroid)
    let sumR = 0, sumC = 0;
    for (const [dr, dc] of cells) {
      sumR += dr;
      sumC += dc;
    }
    const avgR = sumR / cells.length;
    const avgC = sumC / cells.length;
    let bestCell = cells[0];
    let bestDist = Infinity;
    for (const cell of cells) {
      const d = Math.hypot(cell[0] - avgR, cell[1] - avgC);
      if (d < bestDist) {
        bestDist = d;
        bestCell = cell;
      }
    }
    const useGeoCenter = block.shape === "BAR_1X2" || block.shape === "BAR_2X1" ||
      block.shape === "BAR_1X3" || block.shape === "BAR_3X1" || block.shape === "SQUARE_2X2";
    const anchorX = bx + ((useGeoCenter ? avgC : bestCell[1]) + 0.5) * cellPx;
    const anchorY = by + topShift + ((useGeoCenter ? avgR : bestCell[0]) + 0.5) * cellPx;

    // 8. Directional Axis Arrows
    if (block.axisConstraint !== "FREE") {
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
      ctx.font = `900 ${Math.round(cellPx * 0.44)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0, 0, 0, 0.52)";
      ctx.shadowBlur = 5;
      const arrowChar = block.axisConstraint === "HORIZONTAL_ONLY" ? "↔" : "↕";
      ctx.fillText(arrowChar, anchorX, anchorY);
      ctx.restore();
    }

    // 9. AAA Ornate 3D Golden Key Emblem
    if (block.keyId !== null) {
      drawKeyEmblem(anchorX, anchorY, cellPx * 0.31, nowMs, true);
    }

    // 10. AAA Faceted Frosted Ice Overlay (crystalline facets + progressive cracks + frost badge)
    if (block.iceCount > 0) {
      ctx.save();
      // Translucent icy casing
      const iceGrad = ctx.createLinearGradient(bx, by + topShift, bx + dims.width * cellPx, by + topShift + dims.height * cellPx);
      iceGrad.addColorStop(0, "rgba(224, 242, 254, 0.62)");
      iceGrad.addColorStop(0.5, "rgba(186, 230, 253, 0.46)");
      iceGrad.addColorStop(1, "rgba(125, 211, 252, 0.56)");
      drawPolyominoLayer(cells, bx, by + topShift, cellPx, inset * 0.78, 0, rad, iceGrad, cellSet);

      // Clip diagonal frost facets & progressive hairline cracks inside ice casing
      ctx.save();
      clipPolyomino(cells, bx, by + topShift, cellPx, inset * 0.78, rad, cellSet);

      // Diagonal crystalline facet polygons per cell
      for (const [dr, dc] of cells) {
        const cx0 = bx + dc * cellPx + inset;
        const cy0 = by + topShift + dr * cellPx + inset;
        const cs = cellPx - inset * 2;

        ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
        ctx.beginPath();
        ctx.moveTo(cx0, cy0);
        ctx.lineTo(cx0 + cs * 0.68, cy0);
        ctx.lineTo(cx0, cy0 + cs * 0.62);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
        ctx.beginPath();
        ctx.moveTo(cx0 + cs * 0.22, cy0 + cs);
        ctx.lineTo(cx0 + cs, cy0 + cs * 0.18);
        ctx.lineTo(cx0 + cs, cy0 + cs * 0.46);
        ctx.lineTo(cx0 + cs * 0.48, cy0 + cs);
        ctx.closePath();
        ctx.fill();

        // Progressive hairline crack lines (more cracks as iceCount drops to 2 or 1!)
        if (block.iceCount <= 2) {
          const drawCrack = (pts) => {
            ctx.beginPath();
            ctx.moveTo(pts[0][0], pts[0][1]);
            for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
            ctx.strokeStyle = "rgba(12, 74, 110, 0.62)";
            ctx.lineWidth = 1.6;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(pts[0][0] + 0.8, pts[0][1] + 0.8);
            for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] + 0.8, pts[i][1] + 0.8);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.82)";
            ctx.lineWidth = 1.0;
            ctx.stroke();
          };

          drawCrack([
            [cx0 + cs * 0.12, cy0 + cs * 0.18],
            [cx0 + cs * 0.38, cy0 + cs * 0.42],
            [cx0 + cs * 0.56, cy0 + cs * 0.36],
            [cx0 + cs * 0.82, cy0 + cs * 0.64]
          ]);
          if (block.iceCount === 1) {
            drawCrack([
              [cx0 + cs * 0.38, cy0 + cs * 0.42],
              [cx0 + cs * 0.28, cy0 + cs * 0.72],
              [cx0 + cs * 0.46, cy0 + cs * 0.90]
            ]);
            drawCrack([
              [cx0 + cs * 0.84, cy0 + cs * 0.14],
              [cx0 + cs * 0.58, cy0 + cs * 0.36],
              [cx0 + cs * 0.72, cy0 + cs * 0.84]
            ]);
          }
        }
      }
      ctx.restore();

      // Frosty crystalline outer rim
      ctx.strokeStyle = "rgba(240, 249, 255, 0.88)";
      ctx.lineWidth = 2;
      for (const [dr, dc] of cells) {
        const ix = bx + dc * cellPx + inset * 0.85;
        const iy = by + topShift + dr * cellPx + inset * 0.85;
        const cs = cellPx - inset * 1.7;
        roundRectPath(ix, iy, cs, cs, rad);
        ctx.stroke();
      }

      // Sculpted hexagonal frost-crystal countdown badge
      const br = cellPx * 0.29;
      ctx.save();
      ctx.shadowColor = "rgba(12, 74, 110, 0.65)";
      ctx.shadowBlur = 7;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        const px = anchorX + Math.cos(a) * br;
        const py = anchorY + Math.sin(a) * br;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      const badgeGrad = ctx.createLinearGradient(anchorX, anchorY - br, anchorX, anchorY + br);
      badgeGrad.addColorStop(0, "#0369A1");
      badgeGrad.addColorStop(1, "#082F49");
      ctx.fillStyle = badgeGrad;
      ctx.fill();
      ctx.strokeStyle = "#E0F2FE";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `900 ${Math.round(cellPx * 0.31)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(block.iceCount), anchorX, anchorY + 0.5);
      ctx.restore();
    }

    // 11. AAA Forged 3D Interlocking Steel Chains & Sculpted Brass Padlock
    if (block.lockId !== null) {
      const bw = dims.width * cellPx - inset * 2;
      const bh = dims.height * cellPx - inset * 2;
      const x0 = bx + inset;
      const y0 = by + topShift + inset;
      const x1 = x0 + bw;
      const y1 = y0 + bh;
      const linkSize = Math.max(7.5, Math.min(13, cellPx * 0.19));

      // Drape two crisp taut forged chains diagonally across the block, clipped to the polyomino silhouette
      ctx.save();
      clipPolyomino(cells, bx, by + topShift, cellPx, inset * 0.65, rad, cellSet);
      drawForgedChain(x0 + 2, y0 + 2, anchorX, anchorY, linkSize, 0.98);
      drawForgedChain(anchorX, anchorY, x1 - 2, y1 - 2, linkSize, 0.98);
      drawForgedChain(x1 - 2, y0 + 2, anchorX, anchorY, linkSize, 0.98);
      drawForgedChain(anchorX, anchorY, x0 + 2, y1 - 2, linkSize, 0.98);
      ctx.restore();

      // Sculpted 3D brushed-brass & gunmetal padlock centered where chains converge
      drawPadlockBadge(anchorX, anchorY, cellPx * 0.3);
    }

    // 12. Colorblind Symbol Overlay
    if (state.progress.colorblindMode && block.iceCount <= 0 && block.lockId === null && block.keyId === null) {
      const symOffsetY = block.axisConstraint !== "FREE" ? cellPx * 0.24 : 0;
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.font = `900 ${Math.round(cellPx * 0.3)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 3;
      ctx.fillText(col.symbol, anchorX, anchorY + symOffsetY);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawLevel1Hint(board, ox, oy, cellPx, nowMs) {
    if (state.level.id !== 1 || state.movesCount > 0 || state.draggedBlockId) return;
    const redBlock = board.blocks.find(b => b.id === "r1");
    if (!redBlock) return;

    const t = ((nowMs % 1600) / 1600);
    const ease = t < 0.7 ? t / 0.7 : 1;
    const alpha = t < 0.75 ? Math.sin((t / 0.75) * Math.PI) : 0;
    if (alpha <= 0.02) return;

    const cx = ox + (redBlock.col + 1) * cellPx;
    const startY = oy + (redBlock.row + 0.5) * cellPx;
    const endY = oy - cellPx * 0.25;
    const curY = startY + (endY - startY) * ease;

    ctx.save();
    ctx.globalAlpha = alpha * 0.9;
    // Glowing trail
    const trailGrad = ctx.createLinearGradient(cx, startY, cx, curY);
    trailGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
    trailGrad.addColorStop(1, "rgba(255, 255, 255, 0.85)");
    ctx.strokeStyle = trailGrad;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, startY);
    ctx.lineTo(cx, curY);
    ctx.stroke();

    // Pointer circle
    ctx.beginPath();
    ctx.arc(cx, curY, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.shadowColor = "#38BDF8";
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.restore();
  }

  function renderFrame(nowMs) {
    requestAnimationFrame(renderFrame);
    if (state.route !== "GAME" || !state.board) return;

    if (state.canvasW < 10 || state.canvasH < 10) {
      resizeCanvas();
      if (state.canvasW < 10 || state.canvasH < 10) return;
    }

    const board = state.board;
    const w = state.canvasW;
    const h = state.canvasH;
    ctx.clearRect(0, 0, w, h);

    // Micro-screen-shake transform
    let shakeX = 0;
    let shakeY = 0;
    if (nowMs < state.shakeUntilMs && state.shakeMag > 0) {
      const rem = clamp((state.shakeUntilMs - nowMs) / 220, 0, 1);
      const amp = state.shakeMag * rem;
      shakeX = (Math.random() - 0.5) * 2 * amp;
      shakeY = (Math.random() - 0.5) * 2 * amp;
    } else if (state.shakeMag > 0) {
      state.shakeMag = 0;
    }

    ctx.save();
    if (shakeX !== 0 || shakeY !== 0) {
      ctx.translate(shakeX, shakeY);
    }

    const frameT = Math.min(w, h) * 0.068;
    const availW = w - frameT * 2.3;
    const availH = h - frameT * 2.3;
    const cellPx = Math.min(availW / board.cols, availH / board.rows);
    const gridW = cellPx * board.cols;
    const gridH = cellPx * board.rows;
    const ox = (w - gridW) / 2;
    const oy = (h - gridH) / 2;

    state.originX = ox;
    state.originY = oy;
    state.cellPx = cellPx;

    const activeDragBlock = state.draggedBlockId
      ? board.blocks.find(b => b.id === state.draggedBlockId)
      : null;
    const pulse01 = (Math.sin((nowMs % 1200) / 1200 * Math.PI * 2) + 1) * 0.5;

    // 1. AAA Carved Walnut/Mahogany Tray & Studio Lighting
    drawTrayFrame(ox, oy, gridW, gridH, frameT, state.freezeRemainingSeconds > 0);

    // 2. Sculpted Concave Grid Wells
    drawGridWells(board, ox, oy, cellPx);

    // 3. Carved Granite Stone Walls
    drawStoneWalls(board, ox, oy, cellPx);

    // 4. Luminous Animated Perimeter Gates
    drawGates(board, ox, oy, cellPx, frameT, activeDragBlock ? activeDragBlock.color : null, pulse01, nowMs);

    // 5. Exiting Blocks (clipped shredding into the gate!)
    state.exitingBlocks = state.exitingBlocks.filter(anim => nowMs - anim.startMs < anim.durationMs);
    for (const anim of state.exitingBlocks) {
      const p = clamp((nowMs - anim.startMs) / anim.durationMs, 0, 1);
      const ease = p * p;
      ctx.save();
      if (anim.exitDirection) {
        ctx.beginPath();
        ctx.rect(ox - 2, oy - 2, gridW + 4, gridH + 4);
        ctx.clip();
        const dir = DIRS[anim.exitDirection];
        const dims = shapeDims(anim.block.shape);
        const dist = (dir.horiz ? dims.width : dims.height) + 0.35;
        const r = anim.startRow + dir.dRow * dist * ease;
        const c = anim.startCol + dir.dCol * dist * ease;
        drawBlock(anim.block, r, c, ox, oy, cellPx, false, 0, 1 - p * 0.35, nowMs);
      } else {
        const dims = shapeDims(anim.block.shape);
        const cx = ox + (anim.startCol + dims.width * 0.5) * cellPx;
        const cy = oy + (anim.startRow + dims.height * 0.5) * cellPx;
        const scale = 1 - ease * 0.7;
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.translate(-cx, -cy);
        drawBlock(anim.block, anim.startRow, anim.startCol, ox, oy, cellPx, false, 0, 1 - p, nowMs);
      }
      ctx.restore();
    }

    // 6. Active Blocks (draw dragged block last so it floats on top)
    let draggedToDraw = null;
    for (const b of board.blocks) {
      if (b.id === state.draggedBlockId) {
        draggedToDraw = b;
        continue;
      }
      let wiggleX = 0;
      if (b.id === state.wiggleBlockId) {
        const dt = nowMs - state.wiggleStartMs;
        if (dt < 260) {
          wiggleX = Math.sin(dt * 0.065) * cellPx * 0.09 * (1 - dt / 260);
        } else {
          state.wiggleBlockId = null;
        }
      }
      drawBlock(b, b.row, b.col, ox, oy, cellPx, false, wiggleX, 1, nowMs);
    }

    if (draggedToDraw) {
      let wiggleX = 0;
      if (draggedToDraw.id === state.wiggleBlockId) {
        const dt = nowMs - state.wiggleStartMs;
        if (dt < 260) {
          wiggleX = Math.sin(dt * 0.065) * cellPx * 0.09 * (1 - dt / 260);
        } else {
          state.wiggleBlockId = null;
        }
      }
      drawBlock(draggedToDraw, state.dragFloatRow, state.dragFloatCol, ox, oy, cellPx, true, wiggleX, 1, nowMs);
    }

    // 7. Booster targeting highlight
    if (state.activeBooster === "HAMMER" || state.activeBooster === "COLOR_VACUUM") {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 200, 61, ${0.4 + pulse01 * 0.5})`;
      ctx.lineWidth = 3;
      roundRectPath(ox - 5, oy - 5, gridW + 10, gridH + 10, 14);
      ctx.stroke();
      ctx.restore();
    }

    // 8. Flying Ornate 3D Golden Keys (Quadratic Bezier Arc)
    state.flyingKeys = state.flyingKeys.filter(fk => nowMs - fk.startMs < fk.durationMs);
    for (const fk of state.flyingKeys) {
      const t = clamp((nowMs - fk.startMs) / fk.durationMs, 0, 1);
      const x0 = ox + (fk.fromCol + 0.5) * cellPx;
      const y0 = oy + (fk.fromRow + 0.5) * cellPx;
      const x2 = ox + (fk.toCol + 0.5) * cellPx;
      const y2 = oy + (fk.toRow + 0.5) * cellPx;
      const x1 = (x0 + x2) / 2;
      const y1 = Math.min(y0, y2) - cellPx * 1.6;

      const u = 1 - t;
      const kx = u * u * x0 + 2 * u * t * x1 + t * t * x2;
      const ky = u * u * y0 + 2 * u * t * y1 + t * t * y2;

      ctx.save();
      ctx.shadowColor = "#FFC83D";
      ctx.shadowBlur = 16;
      drawKeyEmblem(kx, ky, cellPx * 0.44, nowMs, false);
      ctx.restore();
    }

    // 9. Beveled Cube Particles
    state.particles = state.particles.filter(pt => nowMs - pt.born < pt.life);
    for (const pt of state.particles) {
      const ageSec = (nowMs - pt.born) / 1000;
      const frac = clamp((nowMs - pt.born) / pt.life, 0, 1);
      const px = pt.x + pt.vx * ageSec;
      const py = pt.y + pt.vy * ageSec + 320 * ageSec * ageSec;
      const sz = pt.size * (1 - frac * 0.65);

      ctx.save();
      ctx.globalAlpha = 1 - frac;
      ctx.translate(px, py);
      ctx.rotate(pt.rot + pt.vRot * ageSec);
      ctx.fillStyle = pt.color;
      roundRectPath(-sz / 2, -sz / 2, sz, sz, sz * 0.22);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.fillRect(-sz * 0.35, -sz * 0.38, sz * 0.7, sz * 0.24);
      ctx.restore();
    }

    // 10. Floating Animated Callout Popups ("COMBO x2!", "THAWED!", "UNLOCKED!", "SHREDDED!")
    state.floatingTexts = state.floatingTexts.filter(ft => nowMs - ft.born < ft.life);
    for (const ft of state.floatingTexts) {
      const frac = clamp((nowMs - ft.born) / ft.life, 0, 1);
      const easeOut = 1 - (1 - frac) * (1 - frac);
      const rise = easeOut * cellPx * 1.15;
      const scale = frac < 0.16 ? 0.7 + (frac / 0.16) * 0.42 : 1.12 - (frac - 0.16) * 0.18;
      const fade = frac < 0.65 ? 1 : 1 - (frac - 0.65) / 0.35;

      ctx.save();
      ctx.globalAlpha = clamp(fade, 0, 1);
      ctx.translate(ft.x, ft.y - rise);
      ctx.scale(scale, scale);
      ctx.font = `900 ${Math.max(14, Math.round(cellPx * 0.34))}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(9, 13, 24, 0.88)";
      ctx.lineWidth = 4.5;
      ctx.strokeText(ft.text, 0, 0);
      ctx.shadowColor = ft.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }

    // 11. Level 1 Animated Slide Hint
    drawLevel1Hint(board, ox, oy, cellPx, nowMs);

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // EVENT WIRING
  // --------------------------------------------------------------------------
  $("btn-play-current").addEventListener("click", () => {
    SoundFX.unlock();
    SoundFX.pickup();
    startLevel(clamp(state.progress.unlockedLevel, 1, window.CHROMA_LEVELS.length));
  });

  $("btn-open-levels").addEventListener("click", () => {
    SoundFX.unlock();
    SoundFX.pickup();
    setRoute("LEVELS");
  });

  $("btn-levels-back").addEventListener("click", () => {
    SoundFX.pickup();
    setRoute("HOME");
  });

  $("btn-game-back").addEventListener("click", () => {
    SoundFX.pickup();
    setRoute("HOME");
  });

  $("btn-game-restart").addEventListener("click", () => {
    SoundFX.unlock();
    SoundFX.snap();
    startLevel(state.level.id);
  });

  // Home Mode Segmented Toggle
  function setZenMode(enabled) {
    state.progress.zenMode = enabled;
    saveProgress(state.progress);
    $("toggle-zen").checked = enabled;
    renderHomeUI();
    if (state.route === "GAME") {
      if (enabled) stopTimer();
      else if (state.timerStarted && state.status === "PLAYING") startTimerLoop();
      renderGameHUD();
    }
  }

  $("mode-classic").addEventListener("click", () => {
    SoundFX.unlock();
    SoundFX.pickup();
    setZenMode(false);
  });

  $("mode-zen").addEventListener("click", () => {
    SoundFX.unlock();
    SoundFX.pickup();
    setZenMode(true);
  });

  // Settings Modal
  function openSettings() {
    $("toggle-zen").checked = state.progress.zenMode;
    $("toggle-sound").checked = state.progress.soundEnabled;
    $("toggle-colorblind").checked = state.progress.colorblindMode;
    $("modal-settings").classList.remove("hidden");
  }

  $("btn-open-settings").addEventListener("click", () => {
    SoundFX.unlock();
    SoundFX.pickup();
    openSettings();
  });

  $("btn-close-settings").addEventListener("click", hideModals);
  $("btn-settings-done").addEventListener("click", hideModals);

  $("toggle-zen").addEventListener("change", e => setZenMode(e.target.checked));
  $("toggle-sound").addEventListener("change", e => {
    state.progress.soundEnabled = e.target.checked;
    SoundFX.enabled = e.target.checked;
    saveProgress(state.progress);
  });
  $("toggle-colorblind").addEventListener("change", e => {
    state.progress.colorblindMode = e.target.checked;
    saveProgress(state.progress);
  });

  // Boosters
  $("booster-freeze").addEventListener("click", () => onBoosterButtonClick("FREEZE_TIME"));
  $("booster-hammer").addEventListener("click", () => onBoosterButtonClick("HAMMER"));
  $("booster-magnet").addEventListener("click", () => onBoosterButtonClick("COLOR_VACUUM"));

  // Victory Modal Actions
  $("btn-victory-next").addEventListener("click", () => {
    SoundFX.pickup();
    const nextId = state.level.id >= window.CHROMA_LEVELS.length ? 1 : state.level.id + 1;
    startLevel(nextId);
  });
  $("btn-victory-replay").addEventListener("click", () => {
    SoundFX.pickup();
    startLevel(state.level.id);
  });
  $("btn-victory-levels").addEventListener("click", () => {
    SoundFX.pickup();
    hideModals();
    setRoute("LEVELS");
  });

  // Time's Up Modal Actions
  $("btn-timeup-continue").addEventListener("click", () => {
    SoundFX.unlock();
    if (state.progress.coins < 50) {
      SoundFX.blocked();
      setBanner("Need 50 coins to continue!", true, 2200);
      return;
    }
    state.progress.coins -= 50;
    saveProgress(state.progress);
    state.status = "PLAYING";
    state.remainingSeconds = 30;
    state.timerStarted = true;
    hideModals();
    renderGameHUD();
    startTimerLoop();
  });

  $("btn-timeup-retry").addEventListener("click", () => {
    SoundFX.pickup();
    startLevel(state.level.id);
  });

  $("btn-timeup-zen").addEventListener("click", () => {
    SoundFX.pickup();
    setZenMode(true);
    state.status = "PLAYING";
    hideModals();
    renderGameHUD();
  });

  // --------------------------------------------------------------------------
  // BOOT
  // --------------------------------------------------------------------------
  renderHomeUI();
  requestAnimationFrame(renderFrame);
})();
