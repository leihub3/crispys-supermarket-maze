/**
 * Map helpers — work with any LevelConfig grid
 */

import type { TileType } from '@/types/game';

/** All snack tile types */
const SNACK_TYPES: Set<string> = new Set(['S', 'S1', 'S2', 'S3', 'S4', 'S5']);

/** Count total required snacks in a grid */
export function getTotalRequiredSnacks(grid: TileType[][]): number {
  return grid.flat().filter((t) => SNACK_TYPES.has(t)).length;
}

/** Non-walkable tile types (doors are handled separately with key checks) */
const WALL_TYPES: Set<string> = new Set(['W']);

/** Check if a tile is walkable (basic — doors checked separately) */
export function isWalkable(tile: TileType | string): boolean {
  return !WALL_TYPES.has(tile);
}

/** Check if a door tile is locked (no matching key) */
export function isDoorLocked(tile: TileType | string, collectedKeys: Set<string>): boolean {
  if (tile === 'DR') return !collectedKeys.has('R');
  if (tile === 'DG') return !collectedKeys.has('G');
  if (tile === 'DB') return !collectedKeys.has('B');
  return false;
}

/** Check if a one-way aisle allows entry from the given direction */
export function isOneWayAllowed(
  tile: TileType | string,
  fromRow: number,
  fromCol: number,
  toRow: number,
  toCol: number,
): boolean {
  const dr = toRow - fromRow;
  const dc = toCol - fromCol;
  if (tile === 'AU') return dr === -1 && dc === 0; /* only enter going up */
  if (tile === 'AD') return dr === 1 && dc === 0;
  if (tile === 'AL') return dr === 0 && dc === -1;
  if (tile === 'AR') return dr === 0 && dc === 1;
  return true; /* not a one-way tile */
}

/** Get tile at position (returns W if out of bounds) */
export function getTileAt(grid: TileType[][], row: number, col: number): TileType {
  if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length) {
    return 'W';
  }
  return grid[row][col];
}

/** Get all walkable positions in a grid */
export function getWalkablePositions(grid: TileType[][]): Array<{ row: number; col: number }> {
  const positions: Array<{ row: number; col: number }> = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (isWalkable(grid[r][c])) {
        positions.push({ row: r, col: c });
      }
    }
  }
  return positions;
}

/** Find the teleporter pair position for a given teleporter tile */
export function findTeleporterPair(
  grid: TileType[][],
  row: number,
  col: number,
): { row: number; col: number } | null {
  const tile = grid[row]?.[col];
  if (tile !== 'T1' && tile !== 'T2' && tile !== 'T3') return null;

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === tile && (r !== row || c !== col)) {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

/** Manhattan distance between two positions */
export function tileDistance(
  r1: number,
  c1: number,
  r2: number,
  c2: number
): number {
  return Math.abs(r1 - r2) + Math.abs(c1 - c2);
}
