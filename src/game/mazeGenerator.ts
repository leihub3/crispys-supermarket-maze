/**
 * Procedural maze generator using recursive backtracking.
 * Produces a TileType[][] grid with walkable paths, snacks, and coffee goal.
 */

import type { TileType, Position } from '@/types/game';

export interface GeneratedMaze {
  grid: TileType[][];
  startPosition: Position;
  npcPositions: Position[];
}

/** Simple seeded PRNG (mulberry32) */
function mulberry32(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Shuffle array in-place using the given rng */
function shuffle<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateMaze(
  width: number,
  height: number,
  snackCount: number,
  npcCount: number,
  seed: number = Date.now(),
): GeneratedMaze {
  const rng = mulberry32(seed);

  /* Start with all walls */
  const grid: TileType[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => 'W' as TileType),
  );

  /* Maze cell coordinates (odd positions for paths in a wall-path grid) */
  const mazeH = Math.floor((height - 1) / 2);
  const mazeW = Math.floor((width - 1) / 2);

  const visited = Array.from({ length: mazeH }, () => Array(mazeW).fill(false));

  /* Convert maze cell to grid coordinates */
  function toGrid(r: number, c: number): [number, number] {
    return [r * 2 + 1, c * 2 + 1];
  }

  /* Carve using recursive backtracking */
  function carve(r: number, c: number): void {
    visited[r][c] = true;
    const [gr, gc] = toGrid(r, c);
    grid[gr][gc] = 'P';

    const dirs = shuffle(
      [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ],
      rng,
    );

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < mazeH && nc >= 0 && nc < mazeW && !visited[nr][nc]) {
        /* Remove wall between current and neighbor */
        const wallR = gr + dr;
        const wallC = gc + dc;
        grid[wallR][wallC] = 'P';
        carve(nr, nc);
      }
    }
  }

  carve(0, 0);

  /* Open a few extra passages for variety */
  const extraPassages = Math.floor(mazeH * mazeW * 0.15);
  for (let i = 0; i < extraPassages; i++) {
    const r = Math.floor(rng() * (height - 2)) + 1;
    const c = Math.floor(rng() * (width - 2)) + 1;
    if (grid[r][c] === 'W') {
      /* Check neighbors — only open if at least 2 adjacent paths */
      let adjPaths = 0;
      if (r > 0 && grid[r - 1][c] !== 'W') adjPaths++;
      if (r < height - 1 && grid[r + 1][c] !== 'W') adjPaths++;
      if (c > 0 && grid[r][c - 1] !== 'W') adjPaths++;
      if (c < width - 1 && grid[r][c + 1] !== 'W') adjPaths++;
      if (adjPaths >= 2) grid[r][c] = 'P';
    }
  }

  /* Collect all walkable positions */
  const walkable: Position[] = [];
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      if (grid[r][c] === 'P') walkable.push({ row: r, col: c });
    }
  }

  shuffle(walkable, rng);

  /* Place start */
  const startPosition = walkable.shift()!;

  /* Place snacks */
  const placed = Math.min(snackCount, walkable.length - 2);
  for (let i = 0; i < placed; i++) {
    const pos = walkable.shift()!;
    grid[pos.row][pos.col] = 'S';
  }

  /* Place coffee goal (2x2 if possible) */
  const coffeePos = walkable.shift()!;
  grid[coffeePos.row][coffeePos.col] = 'C';
  /* Try expanding coffee to adjacent cells */
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1]]) {
    const cr = coffeePos.row + dr;
    const cc = coffeePos.col + dc;
    if (cr < height && cc < width && grid[cr][cc] === 'P') {
      grid[cr][cc] = 'C';
    }
  }

  /* Place bakery bonus tiles */
  const bakeryCount = Math.floor(placed * 0.3);
  for (let i = 0; i < bakeryCount && walkable.length > npcCount + 1; i++) {
    const pos = walkable.shift()!;
    grid[pos.row][pos.col] = 'B';
  }

  /* Place NPCs */
  const npcPositions: Position[] = [];
  for (let i = 0; i < npcCount && walkable.length > 0; i++) {
    npcPositions.push(walkable.shift()!);
  }

  return { grid, startPosition, npcPositions };
}
