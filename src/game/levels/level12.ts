/**
 * Level 12 (World 3, Level 4) — Produce Boss
 * Boss fight with teleporters in the produce warehouse!
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';
const T1: TileType = 'T1';
const T2: TileType = 'T2';
const PB: TileType = 'PU_BREAK';

/* 14 rows x 16 cols — boss arena with teleporters */
const grid: TileType[][] = [
  [W, W, P, P, P, P, P, P, P, P, P, P, P, P, W, W],
  [W, P, P, W, P, S, P, P, P, P, S, P, W, P, P, W],
  [P, P, W, P, P, P, W, P, P, W, P, P, P, W, P, P],
  [P, P, P, P, T1, P, P, P, P, P, P, T1, P, P, P, P],
  [P, W, P, P, P, P, P, P, P, P, P, P, P, P, W, P],
  [P, P, P, P, W, P, P, P, P, P, P, W, P, P, P, P],
  [P, P, W, P, P, P, P, P, P, P, P, P, P, W, P, P],
  [P, P, P, P, P, P, S, PB, S, P, P, P, P, P, P, P],
  [P, P, W, P, P, P, P, P, P, P, P, P, P, W, P, P],
  [P, P, P, P, W, P, P, P, P, P, P, W, P, P, P, P],
  [P, W, P, P, P, P, T2, P, P, T2, P, P, P, P, W, P],
  [P, P, P, P, P, P, B, B, B, B, P, P, P, P, P, P],
  [W, P, P, W, P, P, P, C, C, P, P, P, W, P, P, W],
  [W, W, P, P, P, P, P, C, C, P, P, P, P, P, W, W],
];

export const LEVEL_12: LevelConfig = {
  id: 304,
  name: 'Produce Boss',
  description: 'The Produce Manager boss guards the warehouse! Use teleporters wisely.',
  grid,
  startPosition: { row: 0, col: 7 },
  startPosition2: { row: 13, col: 6 },
  npcStartPosition: null,
  npcStartPositions: [{ row: 13, col: 2 }, { row: 13, col: 13 }],
  stickerPosition: { row: 0, col: 14 },
  features: {
    hasTimer: true,
    timerSeconds: 100,
    hasNpc: true,
    npcSpeedMs: 500,
    hasDarkMode: false,
    visibilityRadius: 0,
  },
  starThresholds: {
    twoStar: { maxSeconds: 70 },
    threeStar: { maxSeconds: 50, allBakery: true },
  },
  bossStartPosition: { row: 5, col: 7 },
  bossSpeedMs: 800,
};
