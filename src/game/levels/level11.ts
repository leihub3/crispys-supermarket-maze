/**
 * Level 11 (World 3, Level 3) — Spinning Garden
 * Maze rotation + ice floors in the produce section!
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';
const I: TileType = 'I';
const PF: TileType = 'PU_FREEZE';

/* 12 rows x 12 cols — square grid for clean rotation */
const grid: TileType[][] = [
  [W, P, P, P, W, P, P, W, P, P, P, W],
  [P, P, S, P, P, P, P, P, P, S, P, P],
  [P, W, P, P, I, I, I, I, P, P, W, P],
  [P, P, P, W, I, P, P, I, W, P, P, P],
  [W, P, I, I, P, P, P, P, I, I, P, W],
  [P, P, I, P, P, B, B, P, P, I, P, P],
  [P, P, I, P, P, B, B, P, P, I, P, P],
  [W, P, I, I, P, P, P, P, I, I, P, W],
  [P, P, P, W, I, P, PF, I, W, P, P, P],
  [P, W, P, P, I, I, I, I, P, P, W, P],
  [P, P, S, P, P, P, P, P, P, S, P, P],
  [W, P, P, P, W, C, C, W, P, P, P, W],
];

export const LEVEL_11: LevelConfig = {
  id: 303,
  name: 'Spinning Garden',
  description: 'The garden rotates! Watch out for the icy patches!',
  grid,
  startPosition: { row: 0, col: 1 },
  startPosition2: { row: 11, col: 9 },
  npcStartPosition: { row: 11, col: 10 },
  stickerPosition: { row: 5, col: 0 },
  features: {
    hasTimer: true,
    timerSeconds: 90,
    hasNpc: true,
    npcSpeedMs: 600,
    hasDarkMode: false,
    visibilityRadius: 0,
    rotationIntervalSeconds: 15,
  },
  starThresholds: {
    twoStar: { maxSeconds: 60 },
    threeStar: { maxSeconds: 40, allBakery: true },
  },
};
