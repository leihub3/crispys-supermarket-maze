/**
 * Level 13 (World 4, Level 1) — Deli Counter
 * Smart NPCs + power-ups in the warm deli section.
 */

import type { LevelConfig, TileType } from '@/types/game';

const W: TileType = 'W';
const P: TileType = 'P';
const S: TileType = 'S';
const B: TileType = 'B';
const C: TileType = 'C';
const PS: TileType = 'PU_SPEED';
const PF: TileType = 'PU_FREEZE';

/* 14 rows x 16 cols — deli counter layout */
const grid: TileType[][] = [
  [W, W, W, P, P, P, P, P, P, P, P, P, P, W, W, W],
  [W, P, P, P, S, P, W, P, P, W, P, S, P, P, P, W],
  [W, P, W, P, P, P, P, P, P, P, P, P, P, W, P, W],
  [P, P, P, P, W, P, S, P, P, S, P, W, P, P, P, P],
  [P, W, P, P, P, P, P, P, P, P, P, P, P, P, W, P],
  [P, P, P, W, P, P, B, B, B, B, P, P, W, P, P, P],
  [P, P, P, P, P, PS, P, P, P, P, PF, P, P, P, P, P],
  [P, P, P, W, P, P, P, P, P, P, P, P, W, P, P, P],
  [P, W, P, P, P, P, W, P, P, W, P, P, P, P, W, P],
  [P, P, P, P, W, P, P, P, P, P, P, W, P, P, P, P],
  [W, P, W, P, P, P, S, P, P, S, P, P, P, W, P, W],
  [W, P, P, P, P, P, P, P, P, P, P, P, P, P, P, W],
  [W, P, P, P, P, P, P, C, C, P, P, P, P, P, P, W],
  [W, W, W, P, P, P, P, C, C, P, P, P, P, W, W, W],
];

export const LEVEL_13: LevelConfig = {
  id: 401,
  name: 'Deli Counter',
  description: 'The deli manager is smart! Use power-ups wisely.',
  grid,
  startPosition: { row: 0, col: 7 },
  startPosition2: { row: 13, col: 6 },
  npcStartPosition: { row: 13, col: 3 },
  stickerPosition: { row: 6, col: 0 },
  features: {
    hasTimer: true,
    timerSeconds: 90,
    hasNpc: true,
    npcSpeedMs: 500,
    hasDarkMode: false,
    visibilityRadius: 0,
    npcBehavior: 'smart',
  },
  starThresholds: {
    twoStar: { maxSeconds: 60 },
    threeStar: { maxSeconds: 40, allBakery: true },
  },
};
