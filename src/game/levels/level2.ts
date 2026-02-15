/**
 * Level 2 — Timer Challenge
 * Same supermarket, tighter maze, 60-second countdown.
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';

/* 14 rows x 16 cols — more walls, more snacks */
const grid: TileType[][] = [
  //0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
  [W, W, W, W, W, P, P, P, P, P, W, P, P, P, P, P],   // 0
  [W, W, W, W, W, P, S, W, P, S, W, P, S, P, P, P],   // 1
  [W, W, W, W, W, P, P, W, P, P, P, P, P, P, P, P],   // 2
  [W, W, W, W, W, P, W, W, P, W, W, P, P, P, C, C],   // 3
  [W, W, W, W, W, P, P, P, P, P, W, P, S, P, C, C],   // 4
  [W, W, W, W, W, W, P, W, S, P, P, P, P, P, C, C],   // 5
  [W, W, W, W, W, W, P, W, P, W, P, P, W, P, C, C],   // 6
  [W, W, W, W, W, W, P, P, P, W, P, S, W, P, P, P],   // 7
  [W, W, W, W, W, W, P, W, P, P, P, P, P, P, P, P],   // 8
  [W, W, W, W, W, W, P, W, P, P, S, P, P, P, P, P],   // 9
  [W, W, W, W, W, W, P, P, P, P, B, B, B, P, P, P],   // 10
  [W, W, W, W, W, W, B, B, B, B, B, B, B, B, P, P],   // 11
  [W, W, W, W, W, W, P, P, S, P, P, P, P, P, P, P],   // 12
  [P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P],   // 13
];

export const LEVEL_2: LevelConfig = {
  id: 102,
  name: 'Beat the Clock',
  description: 'Collect all snacks before time runs out! 60 seconds!',
  grid,
  startPosition: { row: 13, col: 0 },
  startPosition2: { row: 0, col: 14 },
  npcStartPosition: null,
  stickerPosition: { row: 0, col: 15 },
  features: {
    hasTimer: true,
    timerSeconds: 60,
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
