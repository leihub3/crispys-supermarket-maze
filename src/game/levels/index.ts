/**
 * Level registry — import all levels and export them as an ordered array.
 * To add a new level, create a file and register it here.
 */

import type { LevelConfig } from '@/types/game';
import { LEVEL_1 } from './level1';
import { LEVEL_2 } from './level2';
import { LEVEL_3 } from './level3';
import { LEVEL_4 } from './level4';
import { LEVEL_5 } from './level5';
import { LEVEL_6 } from './level6';
import { LEVEL_7 } from './level7';
import { LEVEL_8 } from './level8';
import { LEVEL_9 } from './level9';
import { LEVEL_10 } from './level10';
import { LEVEL_11 } from './level11';
import { LEVEL_12 } from './level12';
import { LEVEL_13 } from './level13';
import { LEVEL_14 } from './level14';
import { LEVEL_15 } from './level15';
import { LEVEL_16 } from './level16';

export const ALL_LEVELS: LevelConfig[] = [
  LEVEL_1, LEVEL_2, LEVEL_3, LEVEL_4,
  LEVEL_5, LEVEL_6, LEVEL_7, LEVEL_8,
  LEVEL_9, LEVEL_10, LEVEL_11, LEVEL_12,
  LEVEL_13, LEVEL_14, LEVEL_15, LEVEL_16,
];

export function getLevelConfig(levelId: number): LevelConfig {
  const level = ALL_LEVELS.find((l) => l.id === levelId);
  if (!level) throw new Error(`Level ${levelId} not found`);
  return level;
}

export function getTotalLevels(): number {
  return ALL_LEVELS.length;
}

/** Get the next level after the given one, or null if it's the last */
export function getNextLevelId(currentId: number): number | null {
  const idx = ALL_LEVELS.findIndex((l) => l.id === currentId);
  if (idx === -1 || idx >= ALL_LEVELS.length - 1) return null;
  return ALL_LEVELS[idx + 1].id;
}

/** Check if a level is the last one */
export function isLastLevel(levelId: number): boolean {
  return getNextLevelId(levelId) === null;
}
