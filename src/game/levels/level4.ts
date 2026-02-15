/**
 * Level 4 — Lights Out
 * Dark mode: limited visibility radius around the player.
 * Plus the manager is still patrolling. Maximum challenge!
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';

/* 14 rows x 16 cols — dark maze */
const grid: TileType[][] = [
  //0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
  [W, W, W, W, W, P, P, P, W, P, P, P, W, P, P, P],   // 0
  [W, W, W, W, W, P, S, P, W, P, S, P, W, P, S, P],   // 1
  [W, W, W, W, W, P, P, P, P, P, P, P, P, P, P, P],   // 2
  [W, W, W, W, W, W, P, W, P, W, P, W, P, P, C, C],   // 3
  [W, W, W, W, W, W, P, P, S, P, P, P, S, P, C, C],   // 4
  [W, W, W, W, W, W, P, W, P, W, P, W, P, P, C, C],   // 5
  [W, W, W, W, W, W, P, P, P, P, P, P, P, P, C, C],   // 6
  [W, W, W, W, W, W, W, P, W, P, W, P, W, P, P, P],   // 7
  [W, W, W, W, W, W, P, P, P, P, P, P, P, P, P, P],   // 8
  [W, W, W, W, W, W, P, W, S, W, P, W, S, P, P, P],   // 9
  [W, W, W, W, W, W, P, P, P, P, B, B, B, P, P, P],   // 10
  [W, W, W, W, W, W, B, B, B, B, B, B, B, B, P, P],   // 11
  [W, W, W, W, W, W, P, P, S, P, P, P, P, P, P, P],   // 12
  [P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P],   // 13
];

export const LEVEL_4: LevelConfig = {
  id: 104,
  name: 'Lights Out!',
  description: 'The power is out! You can only see 3 tiles around you. Good luck!',
  grid,
  startPosition: { row: 13, col: 0 },
  startPosition2: { row: 0, col: 14 },
  npcStartPosition: { row: 0, col: 15 },
  stickerPosition: { row: 13, col: 15 },
  features: {
    hasTimer: true,
    timerSeconds: 120,
    hasNpc: true,
    npcSpeedMs: 600,
    hasDarkMode: true,
    visibilityRadius: 3,
  },
  starThresholds: {
    twoStar: { maxSeconds: 80 },
    threeStar: { maxSeconds: 55, allBakery: true },
  },
};
