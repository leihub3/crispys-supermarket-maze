/**
 * Level 10 (World 3, Level 2) — Salad Bar
 * Shopping list + one-way aisles in the produce section.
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
const AD: TileType = 'AD';
const AU: TileType = 'AU';

/* 14 rows x 14 cols — salad bar with directed aisles */
const grid: TileType[][] = [
  [W, W, P, P, P, P, P, P, P, P, P, P, W, W],
  [W, P, P, AD, P, S1, P, P, S2, P, AD, P, P, W],
  [W, P, W, AD, P, P, W, W, P, P, AD, W, P, W],
  [P, P, P, AD, P, P, P, P, P, P, AD, P, P, P],
  [P, W, P, P, P, W, S3, S4, W, P, P, P, W, P],
  [P, P, P, P, P, P, P, P, P, P, P, P, P, P],
  [W, P, AU, P, P, P, B, B, P, P, P, AU, P, W],
  [W, P, AU, P, W, P, P, P, P, W, P, AU, P, W],
  [W, P, AU, P, P, P, S5, P, P, P, P, AU, P, W],
  [P, P, P, P, P, W, P, P, W, P, P, P, P, P],
  [P, W, P, P, P, P, P, P, P, P, P, P, W, P],
  [P, P, P, P, B, B, P, P, B, B, P, P, P, P],
  [W, P, P, P, P, P, P, C, P, P, P, P, P, W],
  [W, W, P, P, P, P, C, C, C, P, P, P, W, W],
];

export const LEVEL_10: LevelConfig = {
  id: 302,
  name: 'Salad Bar',
  description: 'Follow the shopping list! One-way aisles slow you down.',
  grid,
  startPosition: { row: 0, col: 6 },
  startPosition2: { row: 13, col: 5 },
  npcStartPosition: null,
  stickerPosition: { row: 9, col: 0 },
  features: {
    hasTimer: true,
    timerSeconds: 75,
    hasNpc: false,
    npcSpeedMs: 0,
    hasDarkMode: false,
    visibilityRadius: 0,
  },
  starThresholds: {
    twoStar: { maxSeconds: 50 },
    threeStar: { maxSeconds: 35, allBakery: true },
  },
  shoppingList: ['S1', 'S2', 'S3', 'S4', 'S5'] as TileType[],
};
