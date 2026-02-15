/**
 * Level 15 (World 4, Level 3) — Foggy Deli
 * Flickering fog of war + shrinking timer. Spooky deli!
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';
const F: TileType = 'F';

/* 14 rows x 16 cols — foggy deli */
const grid: TileType[][] = [
  [W, P, P, P, P, P, W, P, P, W, P, P, P, P, P, W],
  [P, P, W, P, S, P, P, P, P, P, P, S, P, W, P, P],
  [P, P, P, P, P, W, P, P, P, P, W, P, P, P, P, P],
  [P, W, P, P, P, P, P, S, S, P, P, P, P, P, W, P],
  [P, P, P, W, P, P, P, P, P, P, P, P, W, P, P, P],
  [W, P, P, P, P, B, B, P, P, B, B, P, P, P, P, W],
  [P, P, W, P, P, B, B, P, P, B, B, P, P, W, P, P],
  [P, P, P, P, P, P, P, F, P, P, P, P, P, P, P, P],
  [P, P, W, P, P, P, S, P, P, S, P, P, P, W, P, P],
  [W, P, P, P, P, W, P, P, P, P, W, P, P, P, P, W],
  [P, P, P, W, P, P, P, P, P, P, P, P, W, P, P, P],
  [P, W, P, P, P, P, S, P, P, S, P, P, P, P, W, P],
  [P, P, P, P, P, P, P, C, C, P, P, P, P, P, P, P],
  [W, P, P, P, P, P, P, C, C, P, P, P, P, P, P, W],
];

export const LEVEL_15: LevelConfig = {
  id: 403,
  name: 'Foggy Deli',
  description: 'Flickering lights! The timer shrinks — collect snacks to refill it!',
  grid,
  startPosition: { row: 0, col: 1 },
  startPosition2: { row: 13, col: 14 },
  npcStartPosition: { row: 13, col: 14 },
  npcStartPositions: [{ row: 13, col: 14 }, { row: 0, col: 14 }],
  stickerPosition: { row: 7, col: 0 },
  features: {
    hasTimer: true,
    timerSeconds: 60,
    hasNpc: true,
    npcSpeedMs: 500,
    hasDarkMode: true,
    visibilityRadius: 3,
    visibilityMin: 2,
    visibilityMax: 4,
    timerRefillOnCollect: 3,
  },
  starThresholds: {
    twoStar: { maxSeconds: 40 },
    threeStar: { maxSeconds: 25, allBakery: true },
  },
};
