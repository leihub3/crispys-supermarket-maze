/**
 * Level 1 — Snacks Only
 * Easy intro level. Collect all snacks and reach the coffee.
 * Faithful to the drawing: big left shelves, open center, bakery bottom, coffee right.
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';

/* 14 rows x 16 cols */
const grid: TileType[][] = [
  //0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
  [W, W, W, W, W, P, P, P, P, P, P, P, P, P, P, P],   // 0  top walkway
  [W, W, W, W, W, P, S, P, W, P, S, P, P, P, P, P],   // 1  snacks + shelf wall
  [W, W, W, W, W, P, P, P, W, P, P, P, P, P, P, P],   // 2
  [W, W, W, W, W, P, W, P, P, P, W, P, P, P, C, C],   // 3  coffee zone starts
  [W, W, W, W, W, P, W, P, S, P, W, P, P, P, C, C],   // 4
  [W, W, W, W, W, P, P, P, P, P, P, P, P, P, C, C],   // 5
  [W, W, W, W, W, W, P, P, P, P, P, P, P, P, C, C],   // 6  coffee area
  [W, W, W, W, W, W, P, S, P, W, P, P, P, P, P, P],   // 7
  [W, W, W, W, W, W, P, P, P, W, P, P, P, P, P, P],   // 8
  [W, W, W, W, W, W, P, P, P, P, P, S, P, P, P, P],   // 9
  [W, W, W, W, W, W, P, P, P, P, B, B, B, P, P, P],   // 10 bakery zone
  [W, W, W, W, W, W, B, B, B, B, B, B, B, B, P, P],   // 11 bakery full row
  [W, W, W, W, W, W, P, P, P, P, P, P, S, P, P, P],   // 12
  [P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P],   // 13 entrance
];

export const LEVEL_1: LevelConfig = {
  id: 101,
  name: 'Snack Run',
  description: 'Collect all the snacks, then head to Crispy\'s Coffee!',
  grid,
  startPosition: { row: 13, col: 0 },
  startPosition2: { row: 0, col: 14 },
  npcStartPosition: null,
  stickerPosition: { row: 0, col: 15 },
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
