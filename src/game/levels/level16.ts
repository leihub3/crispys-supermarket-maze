/**
 * Level 16 (World 4, Level 4) — Deli Inferno
 * The ultimate boss level: boss + rotation + dark mode + shopping list.
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const B: TileType = 'B';
const C: TileType = 'C';
const S1: TileType = 'S1';
const S2: TileType = 'S2';
const S3: TileType = 'S3';
const S4: TileType = 'S4';
const S5: TileType = 'S5';
const PF: TileType = 'PU_FREEZE';
const PS: TileType = 'PU_SPEED';

/* 14 rows x 14 cols — square for rotation, boss arena */
const grid: TileType[][] = [
  [W, W, P, P, P, P, P, P, P, P, P, P, W, W],
  [W, P, P, W, P, S1, P, P, S2, P, W, P, P, W],
  [P, P, W, P, P, P, P, P, P, P, P, P, W, P],
  [P, P, P, P, P, W, P, P, W, P, P, P, P, P],
  [P, W, P, P, P, P, P, P, P, P, P, P, P, W],
  [P, P, P, W, P, P, P, P, P, P, P, W, P, P],
  [P, P, P, P, P, P, P, P, P, P, P, P, P, P],
  [P, P, PF, P, P, P, P, P, P, P, P, P, PS, P],
  [P, P, P, W, P, S3, B, B, S4, P, W, P, P, P],
  [P, W, P, P, P, P, B, B, P, P, P, P, P, W],
  [P, P, P, P, P, W, P, P, W, P, P, P, P, P],
  [P, P, W, P, P, P, S5, P, P, P, P, P, W, P],
  [W, P, P, W, P, P, P, C, C, P, P, W, P, W],
  [W, W, P, P, P, P, P, C, C, P, P, P, W, W],
];

export const LEVEL_16: LevelConfig = {
  id: 404,
  name: 'Deli Inferno',
  description: 'The ultimate challenge! Boss + rotation + darkness + shopping list!',
  grid,
  startPosition: { row: 0, col: 6 },
  startPosition2: { row: 13, col: 6 },
  npcStartPosition: null,
  npcStartPositions: [{ row: 13, col: 2 }, { row: 13, col: 11 }],
  stickerPosition: { row: 0, col: 12 },
  features: {
    hasTimer: true,
    timerSeconds: 120,
    hasNpc: true,
    npcSpeedMs: 500,
    hasDarkMode: true,
    visibilityRadius: 3,
    npcBehavior: 'smart',
    rotationIntervalSeconds: 20,
  },
  starThresholds: {
    twoStar: { maxSeconds: 80 },
    threeStar: { maxSeconds: 55, allBakery: true },
  },
  shoppingList: ['S1', 'S2', 'S3', 'S4', 'S5'] as TileType[],
  bossStartPosition: { row: 5, col: 6 },
  bossSpeedMs: 900,
};
