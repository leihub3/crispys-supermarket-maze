/**
 * Level 8 (World 2, Level 4) — Deep Freeze
 * Dark mode + NPC in the frozen wasteland. Maximum frozen challenge!
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';
const PS: TileType = 'PU_SPEED';

/* 14 rows x 16 cols — dense frozen maze */
const grid: TileType[][] = [
  [W, P, P, P, W, P, P, P, P, P, P, W, P, P, P, W],
  [P, P, W, P, P, P, W, S, S, W, P, P, P, W, P, P],
  [P, W, W, P, P, P, P, P, P, P, P, P, P, W, W, P],
  [P, P, P, P, W, W, P, W, W, P, W, W, P, P, P, P],
  [W, P, S, P, P, P, P, P, P, P, P, P, P, S, P, W],
  [W, P, P, W, P, W, P, PS, P, P, W, P, W, P, P, W],
  [P, P, P, P, P, P, P, W, W, P, P, P, P, P, P, P],
  [P, W, P, P, W, P, P, P, P, P, P, W, P, P, W, P],
  [P, P, P, S, P, P, W, P, P, W, P, P, S, P, P, P],
  [W, P, W, P, P, P, P, P, P, P, P, P, P, W, P, W],
  [W, P, P, P, B, B, P, P, P, P, B, B, P, P, P, W],
  [W, W, P, P, B, B, W, P, P, W, B, B, P, P, W, W],
  [W, P, P, P, P, P, P, C, C, P, P, P, P, P, P, W],
  [W, W, P, P, P, P, P, C, C, P, P, P, P, P, W, W],
];

export const LEVEL_8: LevelConfig = {
  id: 204,
  name: 'Deep Freeze',
  description: 'Pitch dark in the freezer! Manager + darkness. 100 seconds!',
  grid,
  startPosition: { row: 0, col: 1 },
  startPosition2: { row: 13, col: 13 },
  npcStartPosition: { row: 13, col: 8 },
  stickerPosition: { row: 6, col: 15 },
  features: {
    hasTimer: true,
    timerSeconds: 100,
    hasNpc: true,
    npcSpeedMs: 500,
    hasDarkMode: true,
    visibilityRadius: 3,
  },
  starThresholds: {
    twoStar: { maxSeconds: 70 },
    threeStar: { maxSeconds: 50, allBakery: true },
  },
};
