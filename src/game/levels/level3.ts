/**
 * Level 3 — The Manager
 * A store manager NPC patrols the aisles. Get caught = game over!
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';
const PF: TileType = 'PU_FREEZE';

/* 14 rows x 16 cols — manager maze */
const grid: TileType[][] = [
  //0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
  [W, W, W, W, W, P, P, P, P, P, P, P, P, P, P, P],   // 0
  [W, W, W, W, W, P, S, P, W, P, S, P, W, P, P, P],   // 1
  [W, W, W, W, W, P, P, P, W, P, P, P, W, P, P, P],   // 2
  [W, W, W, W, W, P, W, P, P, P, W, P, P, PF, C, C],  // 3
  [W, W, W, W, W, P, W, P, S, P, W, P, S, P, C, C],   // 4
  [W, W, W, W, W, P, P, P, P, P, P, P, P, P, C, C],   // 5
  [W, W, W, W, W, W, P, W, P, W, P, W, P, P, C, C],   // 6
  [W, W, W, W, W, W, P, P, P, P, P, P, P, P, P, P],   // 7
  [W, W, W, W, W, W, P, W, S, W, P, W, S, P, P, P],   // 8
  [W, W, W, W, W, W, P, P, P, P, P, P, P, P, P, P],   // 9
  [W, W, W, W, W, W, P, P, P, P, B, B, B, P, P, P],   // 10
  [W, W, W, W, W, W, B, B, B, B, B, B, B, B, P, P],   // 11
  [W, W, W, W, W, W, P, P, S, P, P, P, P, P, P, P],   // 12
  [P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P],   // 13
];

export const LEVEL_3: LevelConfig = {
  id: 103,
  name: 'Avoid the Manager!',
  description: 'The store manager is patrolling. Don\'t get caught!',
  grid,
  startPosition: { row: 13, col: 0 },
  startPosition2: { row: 0, col: 13 },
  npcStartPosition: { row: 0, col: 14 },
  stickerPosition: { row: 12, col: 15 },
  features: {
    hasTimer: true,
    timerSeconds: 90,
    hasNpc: true,
    npcSpeedMs: 500,
    hasDarkMode: false,
    visibilityRadius: 0,
  },
  starThresholds: {
    twoStar: { maxSeconds: 60 },
    threeStar: { maxSeconds: 40, allBakery: true },
  },
};
