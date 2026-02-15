/**
 * Maze rotation utilities — rotate grid and transform positions.
 */

import type { TileType, Position } from '@/types/game';

/** Rotate a grid 90 degrees clockwise */
export function rotateGrid90(grid: TileType[][]): TileType[][] {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const rotated: TileType[][] = [];

  for (let c = 0; c < cols; c++) {
    const newRow: TileType[] = [];
    for (let r = rows - 1; r >= 0; r--) {
      newRow.push(grid[r][c]);
    }
    rotated.push(newRow);
  }

  return rotated;
}

/** Transform a position for 90-degree clockwise rotation */
export function rotatePosition(pos: Position, gridRows: number): Position {
  return {
    row: pos.col,
    col: gridRows - 1 - pos.row,
  };
}

/** Transform a set of position keys after rotation */
export function rotatePositionSet(posSet: Set<string>, gridRows: number): Set<string> {
  const newSet = new Set<string>();
  for (const key of posSet) {
    const [r, c] = key.split(',').map(Number);
    const rotated = rotatePosition({ row: r, col: c }, gridRows);
    newSet.add(`${rotated.row},${rotated.col}`);
  }
  return newSet;
}
