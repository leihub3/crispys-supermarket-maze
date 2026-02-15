/**
 * Level 7 (World 2, Level 3) — Frozen Manager
 * The frozen aisle manager patrols! Timer + NPC.
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';
const PB: TileType = 'PU_BREAK';

/* 14 rows x 16 cols */
const grid: TileType[][] = [
  [W, W, P, P, P, P, P, W, W, P, P, P, P, P, W, W],
  [W, P, P, W, P, S, P, P, P, P, S, P, W, P, P, W],
  [P, P, P, W, P, P, P, W, W, P, P, P, W, P, P, P],
  [P, W, P, P, P, W, P, PB, P, P, W, P, P, P, W, P],
  [P, P, P, W, P, P, P, S, S, P, P, P, W, P, P, P],
  [W, P, P, P, P, P, W, P, P, W, P, P, P, P, P, W],
  [W, P, W, P, P, P, P, P, P, P, P, P, P, W, P, W],
  [W, P, P, P, W, P, S, P, P, S, P, W, P, P, P, W],
  [W, P, P, P, W, P, P, W, W, P, P, W, P, P, P, W],
  [P, P, W, P, P, P, P, P, P, P, P, P, P, W, P, P],
  [P, P, P, P, B, B, P, P, P, P, B, B, P, P, P, P],
  [W, P, P, P, B, B, W, P, P, W, B, B, P, P, P, W],
  [W, P, P, P, P, P, P, C, C, P, P, P, P, P, P, W],
  [W, W, P, P, P, P, P, C, C, P, P, P, P, P, W, W],
];

export const LEVEL_7: LevelConfig = {
  id: 203,
  name: 'Frozen Manager',
  description: 'The frozen aisle manager is patrolling! 80 seconds!',
  grid,
  startPosition: { row: 0, col: 7 },
  startPosition2: { row: 13, col: 6 },
  npcStartPosition: { row: 13, col: 7 },
  stickerPosition: { row: 9, col: 15 },
  features: {
    hasTimer: true,
    timerSeconds: 80,
    hasNpc: true,
    npcSpeedMs: 450,
    hasDarkMode: false,
    visibilityRadius: 0,
  },
  starThresholds: {
    twoStar: { maxSeconds: 55 },
    threeStar: { maxSeconds: 35, allBakery: true },
  },
};
