/**
 * Level 6 (World 2, Level 2) — Freezer Rush
 * Timed frozen level with tighter corridors.
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';

/* 14 rows x 16 cols */
const grid: TileType[][] = [
  [W, P, P, P, P, W, P, P, P, P, W, P, P, P, P, W],
  [W, P, S, W, P, P, P, W, W, P, P, P, W, S, P, W],
  [W, P, P, W, P, P, P, P, P, P, P, P, W, P, P, W],
  [P, P, P, P, P, W, W, P, P, W, W, P, P, P, P, P],
  [P, W, W, P, P, P, P, P, P, P, P, P, P, W, W, P],
  [P, P, P, P, W, P, S, P, P, S, P, W, P, P, P, P],
  [W, P, W, P, W, P, P, W, W, P, P, W, P, W, P, W],
  [W, P, P, P, P, P, P, P, P, P, P, P, P, P, P, W],
  [P, P, W, P, P, W, P, P, P, P, W, P, P, W, P, P],
  [P, P, P, P, S, P, P, B, B, P, P, S, P, P, P, P],
  [W, P, P, W, P, P, B, B, B, B, P, P, W, P, P, W],
  [W, P, P, W, P, P, P, P, P, P, P, P, W, P, P, W],
  [W, P, S, P, P, W, P, C, C, P, W, P, P, S, P, W],
  [W, W, P, P, P, P, P, C, C, P, P, P, P, P, W, W],
];

export const LEVEL_6: LevelConfig = {
  id: 202,
  name: 'Freezer Rush',
  description: 'Frozen aisles are slippery! Beat the clock — 55 seconds!',
  grid,
  startPosition: { row: 3, col: 0 },
  startPosition2: { row: 3, col: 15 },
  npcStartPosition: null,
  stickerPosition: { row: 0, col: 0 },
  features: {
    hasTimer: true,
    timerSeconds: 55,
    hasNpc: false,
    npcSpeedMs: 0,
    hasDarkMode: false,
    visibilityRadius: 0,
  },
  starThresholds: {
    twoStar: { maxSeconds: 35 },
    threeStar: { maxSeconds: 22, allBakery: true },
  },
};
