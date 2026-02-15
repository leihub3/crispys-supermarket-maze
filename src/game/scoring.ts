/**
 * Scoring utilities — star calculation, combo logic, etc.
 */

import type { GameState, LevelConfig } from '@/types/game';

/** Count total bakery tiles in a grid */
function countBakeryTiles(grid: import('@/types/game').TileType[][]): number {
  return grid.flat().filter((t) => t === 'B').length;
}

/** Calculate stars earned for a level completion */
export function calculateStars(state: GameState, level: LevelConfig): number {
  if (state.status !== 'won') return 0;

  const { starThresholds } = level;
  const time = state.elapsedSeconds;
  const totalBakery = countBakeryTiles(level.grid);
  const allBakeryVisited = totalBakery > 0 && state.visitedBakery.size >= totalBakery;

  /* 3 stars: under time + all bakery */
  if (
    time <= starThresholds.threeStar.maxSeconds &&
    (!starThresholds.threeStar.allBakery || allBakeryVisited)
  ) {
    return 3;
  }

  /* 2 stars: under time */
  if (time <= starThresholds.twoStar.maxSeconds) {
    return 2;
  }

  /* 1 star: completed */
  return 1;
}
