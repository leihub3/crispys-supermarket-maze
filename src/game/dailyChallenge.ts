/**
 * Daily Challenge — generates a deterministic maze from today's date.
 * Same maze for everyone on the same day.
 */

import { generateMaze } from './mazeGenerator';
import type { LevelConfig } from '@/types/game';

/** Simple string hash to produce a numeric seed */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    hash = ((hash << 5) - hash + ch) | 0;
  }
  return Math.abs(hash);
}

/** Get today's date as YYYY-MM-DD */
export function getTodayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Build the daily challenge level config */
export function buildDailyLevel(dateStr?: string): LevelConfig {
  const day = dateStr ?? getTodayString();
  const seed = hashString(`crispy-daily-${day}`);

  const width = 14;
  const height = 12;
  const snackCount = 8;
  const npcCount = 1;

  const { grid, startPosition, npcPositions } = generateMaze(
    width, height, snackCount, npcCount, seed,
  );

  return {
    id: 8888,
    name: `Daily Challenge`,
    description: `Today's challenge: ${day}`,
    grid,
    startPosition,
    npcStartPosition: npcPositions[0] ?? null,
    stickerPosition: null,
    features: {
      hasTimer: true,
      timerSeconds: 60,
      hasNpc: npcCount > 0,
      npcSpeedMs: 500,
      hasDarkMode: false,
      visibilityRadius: 0,
    },
    starThresholds: {
      twoStar: { maxSeconds: 40 },
      threeStar: { maxSeconds: 25, allBakery: true },
    },
  };
}
