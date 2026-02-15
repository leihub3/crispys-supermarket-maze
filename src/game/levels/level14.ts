/**
 * Level 14 (World 4, Level 2) — Security Deli
 * Security cameras + locked doors in the deli.
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';
const DR: TileType = 'DR';
const DG: TileType = 'DG';
const KR: TileType = 'KR';
const KG: TileType = 'KG';
const CAM: TileType = 'CAM';
const PB: TileType = 'PU_BREAK';

/* 14 rows x 16 cols — secured deli */
const grid: TileType[][] = [
  [W, W, P, P, P, P, P, P, P, P, P, P, P, P, W, W],
  [W, P, P, W, P, S, P, CAM, P, S, P, W, P, P, P, W],
  [P, P, W, P, P, P, W, P, P, W, P, P, P, W, P, P],
  [P, P, P, P, P, P, P, DR, P, P, P, P, P, P, P, P],
  [P, W, P, P, W, P, P, P, P, P, W, P, P, P, W, P],
  [P, P, P, KR, P, P, B, B, B, B, P, P, KG, P, P, P],
  [W, P, P, P, P, P, P, P, P, P, P, P, P, P, P, W],
  [W, P, W, P, P, P, P, PB, P, P, P, P, P, W, P, W],
  [P, P, P, P, W, P, DG, P, P, P, W, P, P, P, P, P],
  [P, P, P, P, P, P, P, P, P, P, P, P, P, P, P, P],
  [P, W, P, P, P, P, S, P, P, S, P, P, P, P, W, P],
  [W, P, P, W, P, P, P, P, P, P, P, P, W, P, P, W],
  [W, P, P, P, P, P, P, C, C, P, P, P, P, P, P, W],
  [W, W, P, P, P, P, P, C, C, P, P, P, P, P, W, W],
];

export const LEVEL_14: LevelConfig = {
  id: 402,
  name: 'Security Deli',
  description: 'Cameras are watching! Find the keys to unlock doors.',
  grid,
  startPosition: { row: 0, col: 7 },
  startPosition2: { row: 13, col: 6 },
  npcStartPosition: { row: 13, col: 2 },
  stickerPosition: { row: 0, col: 14 },
  features: {
    hasTimer: true,
    timerSeconds: 100,
    hasNpc: true,
    npcSpeedMs: 550,
    hasDarkMode: false,
    visibilityRadius: 0,
  },
  starThresholds: {
    twoStar: { maxSeconds: 70 },
    threeStar: { maxSeconds: 50, allBakery: true },
  },
  cameraSpawnPoints: [{ row: 6, col: 0 }, { row: 6, col: 15 }],
};
