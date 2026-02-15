/**
 * Level 9 (World 3, Level 1) — Garden Fresh
 * Introductory produce level with snacks + power-ups.
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';
const PS: TileType = 'PU_SPEED';

/* 12 rows x 14 cols — open garden layout */
const grid: TileType[][] = [
  [W, W, W, P, P, P, P, P, P, P, P, W, W, W],
  [W, P, P, P, S, P, W, W, P, S, P, P, P, W],
  [W, P, W, P, P, P, P, P, P, P, P, W, P, W],
  [P, P, P, P, W, P, S, S, P, W, P, P, P, P],
  [P, W, P, P, P, P, P, P, P, P, P, P, W, P],
  [P, P, P, W, P, PS, P, P, B, P, W, P, P, P],
  [P, P, P, W, P, P, P, P, P, P, W, P, P, P],
  [P, W, P, P, P, P, S, S, P, P, P, P, W, P],
  [P, P, P, P, W, P, P, P, P, W, P, P, P, P],
  [W, P, W, P, P, P, B, B, P, P, P, W, P, W],
  [W, P, P, P, S, P, P, P, P, S, P, P, P, W],
  [W, W, W, P, P, P, C, C, P, P, P, W, W, W],
];

export const LEVEL_9: LevelConfig = {
  id: 301,
  name: 'Garden Fresh',
  description: 'Welcome to produce! Grab all the fresh snacks.',
  grid,
  startPosition: { row: 0, col: 6 },
  startPosition2: { row: 11, col: 5 },
  npcStartPosition: null,
  stickerPosition: { row: 5, col: 0 },
  features: {
    hasTimer: false,
    timerSeconds: 0,
    hasNpc: false,
    npcSpeedMs: 0,
    hasDarkMode: false,
    visibilityRadius: 0,
  },
  starThresholds: {
    twoStar: { maxSeconds: 45 },
    threeStar: { maxSeconds: 30, allBakery: true },
  },
};
