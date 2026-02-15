/**
 * Level 5 (World 2, Level 1) — Frozen Entrance
 * Easy frozen aisle intro. Ice-blue theme, collect snacks, reach coffee.
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';

/* 14 rows x 16 cols — open frozen aisle layout */
const grid: TileType[][] = [
  [W, W, W, W, P, P, P, P, P, P, P, P, W, W, W, W],
  [W, W, W, P, P, S, P, W, W, P, S, P, P, W, W, W],
  [W, W, P, P, P, P, P, P, P, P, P, P, P, P, W, W],
  [W, P, P, W, P, P, W, P, P, W, P, P, W, P, P, W],
  [W, P, S, W, P, P, W, P, P, W, P, P, W, S, P, W],
  [W, P, P, P, P, P, P, P, P, P, P, P, P, P, P, W],
  [W, P, P, P, B, B, P, P, P, P, B, B, P, P, P, W],
  [W, P, P, P, B, B, P, W, W, P, B, B, P, P, P, W],
  [W, P, P, P, P, P, P, P, P, P, P, P, P, P, P, W],
  [W, P, W, P, S, P, W, P, P, W, P, S, P, W, P, W],
  [W, P, W, P, P, P, P, P, P, P, P, P, P, W, P, W],
  [W, P, P, P, P, W, P, C, C, P, W, P, P, P, P, W],
  [W, P, P, P, P, W, P, C, C, P, W, P, P, P, P, W],
  [W, W, W, P, P, P, P, P, P, P, P, P, P, W, W, W],
];

export const LEVEL_5: LevelConfig = {
  id: 201,
  name: 'Frozen Entrance',
  description: 'Welcome to the Frozen Foods aisle! Collect all frozen snacks!',
  grid,
  startPosition: { row: 13, col: 7 },
  startPosition2: { row: 0, col: 7 },
  npcStartPosition: null,
  stickerPosition: { row: 0, col: 7 },
  features: {
    hasTimer: false,
    timerSeconds: 0,
    hasNpc: false,
    npcSpeedMs: 0,
    hasDarkMode: false,
    visibilityRadius: 0,
  },
  starThresholds: {
    twoStar: { maxSeconds: 40 },
    threeStar: { maxSeconds: 25, allBakery: true },
  },
};
