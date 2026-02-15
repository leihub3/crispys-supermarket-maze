/**
 * useGameState — Full game state engine with multi-level, NPC, timer, sounds.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { getLevelConfig, getNextLevelId, ALL_LEVELS } from '@/game/levels';
import { rotateGrid90, rotatePosition, rotatePositionSet } from '@/game/rotation';
import { getTileAt, isWalkable, getTotalRequiredSnacks, isDoorLocked, isOneWayAllowed, findTeleporterPair } from '@/game/mapConfig';
import { playMoveSound, playCollectSound, playWinSound, playBumpSound, playLoseSound } from '@/game/sounds';
import { startMusic, stopMusic } from '@/game/music';
import { playPowerUpSound } from '@/game/sounds';
import type { GameState, GameStatus, Position, LevelConfig, MoveEvent, Direction, PowerUpType, GameMode, TileType } from '@/types/game';

function posKey(row: number, col: number): string {
  return `${row},${col}`;
}

/** Find the nearest walkable position to a target (for P2 spawn fallback) */
function findNearestWalkable(grid: TileType[][], targetRow: number, targetCol: number): Position {
  /* Try the target first */
  if (isWalkable(getTileAt(grid, targetRow, targetCol))) {
    return { row: targetRow, col: targetCol };
  }
  /* Spiral outward from the target to find a walkable tile */
  for (let dist = 1; dist < Math.max(grid.length, grid[0].length); dist++) {
    for (let dr = -dist; dr <= dist; dr++) {
      for (let dc = -dist; dc <= dist; dc++) {
        if (Math.abs(dr) !== dist && Math.abs(dc) !== dist) continue; /* only check perimeter */
        const r = targetRow + dr;
        const c = targetCol + dc;
        if (r >= 0 && r < grid.length && c >= 0 && c < grid[0].length) {
          if (isWalkable(getTileAt(grid, r, c))) {
            return { row: r, col: c };
          }
        }
      }
    }
  }
  /* Absolute fallback: use (0,0) */
  return { row: 0, col: 0 };
}

/** Pick a random walkable empty tile (not Wall, Coffee, Boss, NPC start, player start, etc.) */
function pickRandomStickerPosition(
  grid: TileType[][],
  exclude: Position[],
): Position | null {
  const candidates: Position[] = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const t = grid[r][c];
      /* Only plain paths are valid — no special tiles, walls, coffee, etc. */
      if (t !== 'P') continue;
      /* Exclude occupied positions */
      if (exclude.some((p) => p.row === r && p.col === c)) continue;
      candidates.push({ row: r, col: c });
    }
  }
  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

/** Delay in seconds before the first sticker spawn */
const STICKER_INITIAL_DELAY = 5;
/** How many seconds the sticker stays visible */
const STICKER_VISIBLE_DURATION = 10;
/** Delay in seconds before respawn after disappearing */
const STICKER_RESPAWN_DELAY = 5;

function buildInitialState(level: LevelConfig, mode: GameMode = 'solo'): GameState {
  /* NOTE: We no longer mutate the grid to place 'K'. Stickers are now dynamic overlays. */

  /* For multiplayer: derive P2 start from level config or nearest walkable to opposite corner */
  let p2Start: Position | null = null;
  if (mode !== 'solo') {
    if (level.startPosition2) {
      p2Start = level.startPosition2;
    } else {
      const lastRow = level.grid.length - 1;
      const lastCol = level.grid[0].length - 1;
      p2Start = findNearestWalkable(level.grid, lastRow, lastCol);
    }
  }

  const totalSnacks = getTotalRequiredSnacks(level.grid);

  return {
    currentLevel: level.id,
    playerPosition: level.startPosition,
    npcPosition: level.npcStartPosition,
    npcPositions: level.npcStartPositions
      ? [...level.npcStartPositions]
      : level.npcStartPosition
        ? [level.npcStartPosition]
        : [],
    collectedSnacks: 0,
    collectedAt: new Set<string>(),
    visitedBakery: new Set<string>(),
    bonusPoints: 0,
    totalRequiredSnacks: totalSnacks,
    status: 'playing',
    elapsedSeconds: 0,
    lastEvent: 'none',
    allSnacksCollected: false,
    stickerCollected: false,
    stickerGridPosition: null,
    stickerCountdown: level.stickerPosition ? STICKER_INITIAL_DELAY : 0,
    comboCount: 0,
    comboTimer: 0,
    collectedKeys: new Set<string>(),
    shieldTimer: 0,
    shoppingListProgress: 0,
    penaltySeconds: 0,
    bossPosition: level.bossStartPosition ?? null,
    activePowerUp: null,
    powerUpTimer: 0,
    /* Multiplayer fields */
    gameMode: mode,
    player1Status: 'playing',
    player2Position: p2Start,
    player2CollectedSnacks: 0,
    player2CollectedAt: new Set<string>(),
    player2BonusPoints: 0,
    player2CollectedKeys: new Set<string>(),
    player2ShieldTimer: 0,
    player2Status: 'playing',
    player2OnCoffee: false,
    player1OnCoffee: false,
    versusWinner: null,
  };
}

export function useGameState() {
  const [levelNum, setLevelNum] = useState(ALL_LEVELS[0].id);
  const levelRef = useRef<LevelConfig>(getLevelConfig(ALL_LEVELS[0].id));
  const gameModeRef = useRef<GameMode>('solo');
  const [state, setState] = useState<GameState>(() => buildInitialState(levelRef.current));
  const npcTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* ---- Level loader (accepts ID or direct config for generated levels) ---- */
  const loadLevel = useCallback((numOrConfig: number | LevelConfig, mode?: GameMode) => {
    const config = typeof numOrConfig === 'number'
      ? getLevelConfig(numOrConfig)
      : numOrConfig;
    levelRef.current = config;
    if (mode !== undefined) gameModeRef.current = mode;
    setLevelNum(config.id);
    setState(buildInitialState(config, gameModeRef.current));
    if (npcTimerRef.current) clearInterval(npcTimerRef.current);
    startMusic(config.id);
  }, []);

  /* ---- Wall-bump handler (called when move is blocked) ---- */
  const handleBump = useCallback(() => {
    playBumpSound();
    setState((s) => ({ ...s, lastEvent: 'bump' }));
    /* Reset event after animation window */
    setTimeout(() => setState((s) => ({ ...s, lastEvent: 'none' })), 200);
  }, []);

  /* ---- Player movement ---- */
  const handleMove = useCallback(
    (newPosition: Position) => {
      const grid = levelRef.current.grid;

      setState((prev) => {
        if (prev.status !== 'playing') return prev;

        const tile = getTileAt(grid, newPosition.row, newPosition.col);

        if (!isWalkable(tile)) {
          /* Sound is handled separately via handleBump */
          return prev;
        }

        let collectedSnacks = prev.collectedSnacks;
        const collectedAt = new Set(prev.collectedAt);
        const visitedBakery = new Set(prev.visitedBakery);
        let bonusPoints = prev.bonusPoints;
        let status: GameStatus = prev.status;
        let lastEvent: MoveEvent = 'none';
        let versusWinner = prev.versusWinner;

        let stickerCollected = prev.stickerCollected;
        let comboCount = prev.comboCount;
        let comboTimer = prev.comboTimer;

        let shoppingListProgress = prev.shoppingListProgress;
        let penaltySeconds = prev.penaltySeconds;
        const shoppingList = levelRef.current.shoppingList;
        const isSnackTile = tile === 'S' || tile === 'S1' || tile === 'S2' || tile === 'S3' || tile === 'S4' || tile === 'S5';

        if (isSnackTile) {
          const key = posKey(newPosition.row, newPosition.col);
          if (!collectedAt.has(key)) {
            /* Shopping list order check */
            if (shoppingList && shoppingList.length > 0) {
              const expectedType = shoppingList[shoppingListProgress];
              if (tile === expectedType) {
                collectedAt.add(key);
                collectedSnacks += 1;
                shoppingListProgress += 1;
                lastEvent = 'collect';
                playCollectSound();
              } else {
                /* Wrong item — penalty */
                penaltySeconds += 3;
                lastEvent = 'bump';
                playBumpSound();
              }
            } else {
              /* No shopping list — normal collection */
              collectedAt.add(key);
              collectedSnacks += 1;
              lastEvent = 'collect';
              playCollectSound();
            }
            /* Combo logic (only on successful collect) */
            if (lastEvent === 'collect') {
              if (comboTimer > 0) {
                comboCount += 1;
              } else {
                comboCount = 1;
              }
              comboTimer = 2500;
              const multiplier = Math.min(comboCount, 10);
              bonusPoints += 10 * multiplier;
              /* Timer refill handled at state return */
            }
          }
        } else if (tile === 'B') {
          const key = posKey(newPosition.row, newPosition.col);
          if (!visitedBakery.has(key)) {
            visitedBakery.add(key);
            const multiplier = comboTimer > 0 ? Math.min(comboCount, 10) : 1;
            bonusPoints += 10 * multiplier;
            lastEvent = 'bonus';
            playCollectSound();
            if (comboTimer > 0) {
              comboCount += 1;
            } else {
              comboCount = 1;
            }
            comboTimer = 2500;
          }
        } else if (tile === 'KR' || tile === 'KG' || tile === 'KB') {
          /* Collect key */
          const color = tile.slice(1); /* R, G, or B */
          const collectedKeys = new Set(prev.collectedKeys);
          if (!collectedKeys.has(color)) {
            collectedKeys.add(color);
            lastEvent = 'collect';
            playCollectSound();
            /* Update state with collected keys */
            return {
              ...prev,
              playerPosition: newPosition,
              collectedKeys,
              lastEvent,
              collectedSnacks,
              collectedAt,
              visitedBakery,
              bonusPoints,
              status,
              allSnacksCollected: collectedSnacks >= prev.totalRequiredSnacks,
              stickerCollected,
              comboCount,
              comboTimer,
              shoppingListProgress,
              penaltySeconds,
            };
          }
        } else if (tile === 'DR' || tile === 'DG' || tile === 'DB') {
          /* Door tile — just walk through (already checked in handleDirection) */
        } else if (tile === 'CAM') {
          /* Security camera — spawn NPC after 2 seconds */
          const spawnPoints = levelRef.current.cameraSpawnPoints;
          if (spawnPoints && spawnPoints.length > 0) {
            const spawnPos = spawnPoints[Math.floor(Math.random() * spawnPoints.length)];
            setTimeout(() => {
              setState((s) => {
                if (s.status !== 'playing') return s;
                return {
                  ...s,
                  npcPositions: [...s.npcPositions, { ...spawnPos }],
                };
              });
            }, 2000);
          }
        } else if (tile === 'PU_SPEED' || tile === 'PU_BREAK' || tile === 'PU_FREEZE') {
          /* Power-up pickup — activate and clear tile from grid */
          const puMap: Record<string, PowerUpType> = {
            PU_SPEED: 'speed',
            PU_BREAK: 'break',
            PU_FREEZE: 'freeze',
          };
          const puType = puMap[tile];
          playPowerUpSound();
          lastEvent = 'collect';
          /* Clear the tile so it can't be picked up again */
          grid[newPosition.row][newPosition.col] = 'P';
          return {
            ...prev,
            playerPosition: newPosition,
            activePowerUp: puType,
            powerUpTimer: 5,
            lastEvent,
            collectedSnacks,
            collectedAt,
            visitedBakery,
            bonusPoints,
            status,
            allSnacksCollected: collectedSnacks >= prev.totalRequiredSnacks,
            stickerCollected,
            comboCount,
            comboTimer,
            shoppingListProgress,
            penaltySeconds,
          };
        } else if (tile === 'F') {
          /* Friendly NPC (cashier) — grants shield if player has enough bonus points */
          if (prev.bonusPoints >= 20 && prev.shieldTimer <= 0) {
            bonusPoints -= 20;
            return {
              ...prev,
              playerPosition: newPosition,
              bonusPoints,
              shieldTimer: 3,
              lastEvent: 'collect' as MoveEvent,
              collectedSnacks,
              collectedAt,
              visitedBakery,
              status,
              allSnacksCollected: collectedSnacks >= prev.totalRequiredSnacks,
              stickerCollected,
              comboCount,
              comboTimer,
              shoppingListProgress,
              penaltySeconds,
            };
          }
        } else if (tile === 'C') {
          const mode = prev.gameMode;
          if (mode === 'solo') {
            if (collectedSnacks >= prev.totalRequiredSnacks) {
              status = 'won';
              lastEvent = 'win';
              stopMusic();
              playWinSound();
            }
          } else if (mode === 'coop') {
            /* Co-op: P1 reaches coffee — win only if P2 also on coffee and all snacks */
            if (collectedSnacks >= prev.totalRequiredSnacks && prev.player2OnCoffee) {
              status = 'won';
              lastEvent = 'win';
              stopMusic();
              playWinSound();
            }
          } else {
            /* Versus: P1 needs half the snacks */
            const half = Math.ceil(prev.totalRequiredSnacks / 2);
            if (collectedSnacks >= half) {
              status = 'won';
              versusWinner = 'p1';
              lastEvent = 'win';
              stopMusic();
              playWinSound();
            }
          }
        }

        const allSnacksCollected = prev.gameMode === 'versus'
          ? collectedSnacks >= Math.ceil(prev.totalRequiredSnacks / 2)
          : collectedSnacks >= prev.totalRequiredSnacks;

        /* Teleporter check */
        let finalPosition = newPosition;
        if (tile === 'T1' || tile === 'T2' || tile === 'T3') {
          const pair = findTeleporterPair(grid, newPosition.row, newPosition.col);
          if (pair) {
            finalPosition = pair;
          }
        }

        /* NPC collision check (all NPCs) */
        const hitNpc = prev.npcPositions.some(
          (npc) => finalPosition.row === npc.row && finalPosition.col === npc.col,
        );
        /* Boss collision check (2x2 area) */
        const hitBoss = prev.bossPosition !== null && (
          (finalPosition.row === prev.bossPosition.row && finalPosition.col === prev.bossPosition.col) ||
          (finalPosition.row === prev.bossPosition.row && finalPosition.col === prev.bossPosition.col + 1) ||
          (finalPosition.row === prev.bossPosition.row + 1 && finalPosition.col === prev.bossPosition.col) ||
          (finalPosition.row === prev.bossPosition.row + 1 && finalPosition.col === prev.bossPosition.col + 1)
        );
        if ((hitNpc || hitBoss) && prev.shieldTimer <= 0) {
          if (prev.gameMode === 'versus') {
            /* Versus: only P1 is eliminated, P2 auto-wins */
            stopMusic();
            playLoseSound();
            return {
              ...prev,
              playerPosition: finalPosition,
              player1Status: 'lost' as GameStatus,
              status: 'won' as GameStatus,
              versusWinner: 'p2',
              lastEvent: 'caught' as MoveEvent,
            };
          }
          status = 'lost';
          lastEvent = 'caught';
          stopMusic();
          playLoseSound();
        }

        /* Timer refill: reduce elapsed on snack collect */
        let elapsedAdj = prev.elapsedSeconds;
        const refill = levelRef.current.features.timerRefillOnCollect;
        if (refill && refill > 0 && (lastEvent === 'collect')) {
          elapsedAdj = Math.max(0, elapsedAdj - refill);
        }
        /* Penalty: add penalty seconds */
        elapsedAdj += penaltySeconds - prev.penaltySeconds;

        /* Track if P1 is on coffee tile (for co-op) */
        const coffeeTile = getTileAt(grid, finalPosition.row, finalPosition.col);
        const player1OnCoffee = coffeeTile === 'C';

        /* Dynamic sticker collection — check if player stepped on the sticker's current position */
        let stickerGridPosition = prev.stickerGridPosition;
        let stickerCountdown = prev.stickerCountdown;
        if (
          !stickerCollected &&
          stickerGridPosition &&
          finalPosition.row === stickerGridPosition.row &&
          finalPosition.col === stickerGridPosition.col
        ) {
          stickerCollected = true;
          stickerGridPosition = null; /* remove from grid */
          if (lastEvent === 'none') {
            lastEvent = 'collect';
          }
          playCollectSound();
        }

        const next: GameState = {
          ...prev,
          playerPosition: finalPosition,
          collectedSnacks,
          collectedAt,
          visitedBakery,
          bonusPoints,
          status,
          lastEvent,
          allSnacksCollected,
          player1OnCoffee,
          versusWinner,
          stickerCollected,
          stickerGridPosition,
          stickerCountdown,
          comboCount,
          comboTimer,
          shoppingListProgress,
          penaltySeconds,
          elapsedSeconds: elapsedAdj,
        };

        /* Play footstep sound on plain moves (collect/win/lose have their own sfx) */
        if (lastEvent === 'none') {
          playMoveSound();
        }

        /* Clear animation event after short delay */
        if (lastEvent === 'collect' || lastEvent === 'bonus') {
          setTimeout(() => setState((s) => ({ ...s, lastEvent: 'none' })), 350);
        }

        return next;
      });
    },
    [],
  );

  /* ---- Timer (countdown for levels with timer, else count-up) ---- */
  useEffect(() => {
    if (state.status !== 'playing') return;

    const level = levelRef.current;
    const id = setInterval(() => {
      setState((s) => {
        if (s.status !== 'playing') return s;

        const next = s.elapsedSeconds + 1;

        /* Countdown check */
        if (level.features.hasTimer && next >= level.features.timerSeconds) {
          stopMusic();
          if (s.gameMode === 'versus') {
            /* Versus: time up — compare scores to decide winner */
            const p1Score = s.collectedSnacks * 100 + s.bonusPoints;
            const p2Score = s.player2CollectedSnacks * 100 + s.player2BonusPoints;
            const winner = p1Score > p2Score ? 'p1' : p2Score > p1Score ? 'p2' : null; /* null = draw → both lose */
            if (winner) {
              playWinSound();
              return { ...s, elapsedSeconds: next, status: 'won' as GameStatus, versusWinner: winner, lastEvent: 'win' as MoveEvent };
            }
          }
          playLoseSound();
          return { ...s, elapsedSeconds: next, status: 'lost' as GameStatus, lastEvent: 'caught' as MoveEvent };
        }

        /* Shield timer decay (both P1 and P2) */
        const shieldTimer = Math.max(0, s.shieldTimer - 1);
        const player2ShieldTimer = Math.max(0, s.player2ShieldTimer - 1);

        /* Power-up timer decay */
        let { activePowerUp, powerUpTimer } = s;
        if (powerUpTimer > 0) {
          powerUpTimer -= 1;
          if (powerUpTimer <= 0) {
            activePowerUp = null;
            powerUpTimer = 0;
          }
        }

        /* ---- Dynamic sticker spawn / despawn ---- */
        let { stickerGridPosition, stickerCountdown, stickerCollected: stkCollected } = s;
        const hasSticker = Boolean(level.stickerPosition); /* level supports stickers */

        if (hasSticker && !stkCollected) {
          if (stickerGridPosition === null) {
            /* Sticker is hidden — count down to next spawn */
            stickerCountdown -= 1;
            if (stickerCountdown <= 0) {
              /* Time to spawn! Pick a random walkable tile */
              const exclude = [
                s.playerPosition,
                ...(s.player2Position ? [s.player2Position] : []),
                ...s.npcPositions,
                ...(s.bossPosition ? [s.bossPosition] : []),
              ];
              const pos = pickRandomStickerPosition(level.grid, exclude);
              if (pos) {
                stickerGridPosition = pos;
                stickerCountdown = STICKER_VISIBLE_DURATION; /* will count down while visible */
              }
            }
          } else {
            /* Sticker is visible — count down to despawn */
            stickerCountdown -= 1;
            if (stickerCountdown <= 0) {
              /* Disappear — will respawn after delay */
              stickerGridPosition = null;
              stickerCountdown = STICKER_RESPAWN_DELAY;
            }
          }
        }

        return {
          ...s,
          elapsedSeconds: next,
          shieldTimer,
          player2ShieldTimer,
          activePowerUp,
          powerUpTimer,
          stickerGridPosition,
          stickerCountdown,
        };
      });
    }, 1000);

    return () => clearInterval(id);
  }, [state.status, levelNum]);

  /* ---- Combo timer decay (every 100ms) ---- */
  useEffect(() => {
    if (state.status !== 'playing') return;
    const id = setInterval(() => {
      setState((s) => {
        if (s.comboTimer <= 0) return s;
        const next = Math.max(0, s.comboTimer - 100);
        if (next <= 0) {
          return { ...s, comboTimer: 0, comboCount: 0 };
        }
        return { ...s, comboTimer: next };
      });
    }, 100);
    return () => clearInterval(id);
  }, [state.status, levelNum]);

  /* ---- NPC movement (supports multiple NPCs) ---- */
  useEffect(() => {
    const level = levelRef.current;
    if (!level.features.hasNpc) return;
    if (state.status !== 'playing') {
      if (npcTimerRef.current) clearInterval(npcTimerRef.current);
      return;
    }

    const directions: Array<[number, number]> = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    npcTimerRef.current = setInterval(() => {
      setState((s) => {
        if (s.status !== 'playing' || s.npcPositions.length === 0) return s;

        /* Freeze power-up: NPCs don't move */
        if (s.activePowerUp === 'freeze') return s;

        const isSmart = level.features.npcBehavior === 'smart';
        const newPositions = s.npcPositions.map((npc) => {
          if (isSmart && Math.random() < 0.7) {
            /* Smart: pick direction that reduces Manhattan distance to player */
            const candidates: Position[] = [];
            for (const [dr, dc] of directions) {
              const nr = npc.row + dr;
              const nc = npc.col + dc;
              const tile = getTileAt(level.grid, nr, nc);
              if (isWalkable(tile) && tile !== 'W') {
                candidates.push({ row: nr, col: nc });
              }
            }
            if (candidates.length > 0) {
              candidates.sort((a, b) => {
                const da = Math.abs(a.row - s.playerPosition.row) + Math.abs(a.col - s.playerPosition.col);
                const db = Math.abs(b.row - s.playerPosition.row) + Math.abs(b.col - s.playerPosition.col);
                return da - db;
              });
              return candidates[0];
            }
            return npc;
          }
          /* Random movement */
          const shuffled = [...directions].sort(() => Math.random() - 0.5);
          for (const [dr, dc] of shuffled) {
            const nr = npc.row + dr;
            const nc = npc.col + dc;
            const tile = getTileAt(level.grid, nr, nc);
            if (isWalkable(tile) && tile !== 'W') {
              return { row: nr, col: nc };
            }
          }
          return npc; /* stuck — stay put */
        });

        /* Check if any NPC walks into P1 */
        const caughtP1 = newPositions.some(
          (npc) => npc.row === s.playerPosition.row && npc.col === s.playerPosition.col,
        );
        /* Check if any NPC walks into P2 (multiplayer) */
        const caughtP2 = s.player2Position !== null && newPositions.some(
          (npc) => npc.row === s.player2Position!.row && npc.col === s.player2Position!.col,
        );

        /* Skip collision for already-eliminated players in versus */
        const p1Alive = s.player1Status === 'playing';
        const p2Alive = s.player2Status === 'playing';

        if (caughtP1 && s.shieldTimer <= 0 && p1Alive) {
          if (s.gameMode === 'versus') {
            /* Versus: only P1 eliminated, P2 auto-wins */
            stopMusic();
            playLoseSound();
            return {
              ...s,
              npcPositions: newPositions,
              player1Status: 'lost' as GameStatus,
              status: 'won' as GameStatus,
              versusWinner: 'p2',
              lastEvent: 'caught' as MoveEvent,
            };
          }
          stopMusic();
          playLoseSound();
          return {
            ...s,
            npcPosition: newPositions[0] ?? null,
            npcPositions: newPositions,
            status: 'lost' as GameStatus,
            lastEvent: 'caught' as MoveEvent,
          };
        }

        if (caughtP2 && s.player2ShieldTimer <= 0 && s.gameMode !== 'solo' && p2Alive) {
          if (s.gameMode === 'coop') {
            stopMusic();
            playLoseSound();
            return { ...s, npcPositions: newPositions, status: 'lost' as GameStatus, lastEvent: 'caught' as MoveEvent };
          } else {
            /* Versus: only P2 eliminated, P1 auto-wins */
            stopMusic();
            playLoseSound();
            return {
              ...s,
              npcPositions: newPositions,
              player2Status: 'lost' as GameStatus,
              status: 'won' as GameStatus,
              versusWinner: 'p1',
              lastEvent: 'caught' as MoveEvent,
            };
          }
        }

        return {
          ...s,
          npcPosition: newPositions[0] ?? null,
          npcPositions: newPositions,
        };
      });
    }, level.features.npcSpeedMs);

    return () => {
      if (npcTimerRef.current) clearInterval(npcTimerRef.current);
    };
  }, [state.status, levelNum]);

  /* ---- Boss movement (2x2 NPC) ---- */
  useEffect(() => {
    const level = levelRef.current;
    if (!level.bossStartPosition || !level.bossSpeedMs) return;
    if (state.status !== 'playing') return;

    const directions: Array<[number, number]> = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    const id = setInterval(() => {
      setState((s) => {
        if (s.status !== 'playing' || !s.bossPosition) return s;
        /* Freeze power-up: boss doesn't move */
        if (s.activePowerUp === 'freeze') return s;
        const bp = s.bossPosition;

        const shuffled = [...directions].sort(() => Math.random() - 0.5);
        for (const [dr, dc] of shuffled) {
          const nr = bp.row + dr;
          const nc = bp.col + dc;
          /* Check all 4 corners are walkable */
          const t1 = getTileAt(level.grid, nr, nc);
          const t2 = getTileAt(level.grid, nr, nc + 1);
          const t3 = getTileAt(level.grid, nr + 1, nc);
          const t4 = getTileAt(level.grid, nr + 1, nc + 1);
          if (isWalkable(t1) && isWalkable(t2) && isWalkable(t3) && isWalkable(t4)) {
            const newBoss: Position = { row: nr, col: nc };
            /* Check if boss hits player */
            const hitPlayer = [
              { row: nr, col: nc },
              { row: nr, col: nc + 1 },
              { row: nr + 1, col: nc },
              { row: nr + 1, col: nc + 1 },
            ].some((p) => p.row === s.playerPosition.row && p.col === s.playerPosition.col);

            if (hitPlayer && s.shieldTimer <= 0) {
              stopMusic();
              playLoseSound();
              return {
                ...s,
                bossPosition: newBoss,
                status: 'lost' as GameStatus,
                lastEvent: 'caught' as MoveEvent,
              };
            }
            return { ...s, bossPosition: newBoss };
          }
        }
        return s;
      });
    }, level.bossSpeedMs);

    return () => clearInterval(id);
  }, [state.status, levelNum]);

  /* ---- Maze rotation ---- */
  useEffect(() => {
    const level = levelRef.current;
    const interval = level.features.rotationIntervalSeconds;
    if (!interval || interval <= 0) return;
    if (state.status !== 'playing') return;

    const id = setInterval(() => {
      setState((s) => {
        if (s.status !== 'playing') return s;
        const oldRows = level.grid.length;

        /* Rotate the grid in place */
        const rotated = rotateGrid90(level.grid);
        level.grid.length = 0;
        for (const row of rotated) level.grid.push(row);

        /* Transform all positions */
        return {
          ...s,
          playerPosition: rotatePosition(s.playerPosition, oldRows),
          player2Position: s.player2Position ? rotatePosition(s.player2Position, oldRows) : null,
          npcPosition: s.npcPosition ? rotatePosition(s.npcPosition, oldRows) : null,
          npcPositions: s.npcPositions.map((p) => rotatePosition(p, oldRows)),
          collectedAt: rotatePositionSet(s.collectedAt, oldRows),
          visitedBakery: rotatePositionSet(s.visitedBakery, oldRows),
        };
      });
    }, interval * 1000);

    return () => clearInterval(id);
  }, [state.status, levelNum]);

  /* ---- Restart current level ---- */
  const restart = useCallback(() => {
    loadLevel(levelRef.current.id);
  }, [loadLevel]);

  /* ---- Advance to next level ---- */
  const nextLevel = useCallback(() => {
    const nextId = getNextLevelId(levelRef.current.id);
    if (nextId !== null) loadLevel(nextId);
  }, [loadLevel]);

  /* ---- Direction-based move (for D-pad and keyboard) ---- */
  const handleDirection = useCallback(
    (dir: Direction) => {
      const grid = levelRef.current.grid;
      const deltas: Record<Direction, [number, number]> = {
        up: [-1, 0],
        down: [1, 0],
        left: [0, -1],
        right: [0, 1],
      };

      if (state.status !== 'playing') return;
      /* In versus, block movement if this player was eliminated */
      if (state.player1Status === 'lost') return;

      const [dr, dc] = deltas[dir];
      const newRow = state.playerPosition.row + dr;
      const newCol = state.playerPosition.col + dc;
      const tile = getTileAt(grid, newRow, newCol);

      /* Check walkability — wall-break power-up can destroy walls */
      if (!isWalkable(tile)) {
        if (state.activePowerUp === 'break') {
          /* Break the wall! Convert to path and move onto it.
           * The power-up stays active for its full 5-second duration,
           * allowing multiple walls to be broken so the player
           * doesn't get trapped inside a solid wall area. */
          grid[newRow][newCol] = 'P';
          playPowerUpSound();
          handleMove({ row: newRow, col: newCol });
          return;
        }
        handleBump();
        return;
      }

      /* Check locked doors */
      if (isDoorLocked(tile, state.collectedKeys)) {
        handleBump();
        return;
      }

      /* Check one-way aisles */
      if (!isOneWayAllowed(tile, state.playerPosition.row, state.playerPosition.col, newRow, newCol)) {
        handleBump();
        return;
      }

      handleMove({ row: newRow, col: newCol });

      /* Ice sliding: if the tile is ice, keep sliding in the same direction */
      const landedTile = getTileAt(grid, newRow, newCol);
      if (landedTile === 'I') {
        let slideR = newRow;
        let slideC = newCol;
        const slideStep = () => {
          const nextR = slideR + dr;
          const nextC = slideC + dc;
          const nextTile = getTileAt(grid, nextR, nextC);
          if (!isWalkable(nextTile) || isDoorLocked(nextTile, state.collectedKeys)) {
            return; /* Hit a wall — stop sliding */
          }
          slideR = nextR;
          slideC = nextC;
          handleMove({ row: slideR, col: slideC });
          if (nextTile === 'I') {
            setTimeout(slideStep, 80); /* Continue sliding after brief delay */
          }
        };
        setTimeout(slideStep, 80);
      }

      /* Speed power-up: automatic second step in the same direction */
      if (state.activePowerUp === 'speed' && landedTile !== 'I') {
        const nextR2 = newRow + dr;
        const nextC2 = newCol + dc;
        const nextTile2 = getTileAt(grid, nextR2, nextC2);
        if (isWalkable(nextTile2) && !isDoorLocked(nextTile2, state.collectedKeys)) {
          setTimeout(() => handleMove({ row: nextR2, col: nextC2 }), 60);
        }
      }
    },
    [state.status, state.player1Status, state.playerPosition, state.collectedKeys, state.activePowerUp, handleMove, handleBump],
  );

  /* ---- Player 2 movement (multiplayer) — full parity with P1 ---- */
  const handleMoveP2 = useCallback(
    (newPosition: Position) => {
      const grid = levelRef.current.grid;

      setState((prev) => {
        if (prev.status !== 'playing' || !prev.player2Position) return prev;
        if (prev.gameMode === 'solo') return prev;

        const tile = getTileAt(grid, newPosition.row, newPosition.col);
        if (!isWalkable(tile)) return prev;

        const isVersus = prev.gameMode === 'versus';
        let p2Snacks = prev.player2CollectedSnacks;
        const p2Collected = new Set(isVersus ? prev.player2CollectedAt : prev.collectedAt);
        let p2Bonus = prev.player2BonusPoints;
        let p2ShieldTimer = prev.player2ShieldTimer;
        const p2Keys = new Set(prev.player2CollectedKeys);
        let lastEvent: MoveEvent = 'none';
        let stickerCollected = prev.stickerCollected;
        let comboCount = prev.comboCount;
        let comboTimer = prev.comboTimer;
        let activePowerUp = prev.activePowerUp;
        let powerUpTimer = prev.powerUpTimer;

        /* Shared state for co-op */
        let collectedSnacks = prev.collectedSnacks;
        const collectedAt = isVersus ? prev.collectedAt : new Set(prev.collectedAt);
        const visitedBakery = new Set(prev.visitedBakery);
        let bonusPoints = prev.bonusPoints;
        let shoppingListProgress = prev.shoppingListProgress;
        let penaltySeconds = prev.penaltySeconds;
        const shoppingList = levelRef.current.shoppingList;

        const isSnackTile = tile === 'S' || tile === 'S1' || tile === 'S2' || tile === 'S3' || tile === 'S4' || tile === 'S5';
        const key = posKey(newPosition.row, newPosition.col);

        if (isSnackTile && !p2Collected.has(key)) {
          /* Shopping list order check (only in co-op where lists are shared) */
          if (!isVersus && shoppingList && shoppingList.length > 0) {
            const expectedType = shoppingList[shoppingListProgress];
            if (tile === expectedType) {
              p2Collected.add(key);
              collectedAt.add(key);
              collectedSnacks += 1;
              shoppingListProgress += 1;
              lastEvent = 'collect';
              playCollectSound();
            } else {
              penaltySeconds += 3;
              lastEvent = 'bump';
              playBumpSound();
            }
          } else {
            p2Collected.add(key);
            if (isVersus) {
              p2Snacks += 1;
            } else {
              collectedAt.add(key);
              collectedSnacks += 1;
            }
            lastEvent = 'collect';
            playCollectSound();
          }
          /* Combo logic */
          if (lastEvent === 'collect') {
            if (comboTimer > 0) {
              comboCount += 1;
            } else {
              comboCount = 1;
            }
            comboTimer = 2500;
            const multiplier = Math.min(comboCount, 10);
            p2Bonus += 10 * multiplier;
            if (!isVersus) bonusPoints += 10 * multiplier;
          }
        } else if (tile === 'B' && !visitedBakery.has(key)) {
          visitedBakery.add(key);
          const multiplier = comboTimer > 0 ? Math.min(comboCount, 10) : 1;
          p2Bonus += 10 * multiplier;
          if (!isVersus) bonusPoints += 10 * multiplier;
          lastEvent = 'bonus';
          playCollectSound();
          if (comboTimer > 0) { comboCount += 1; } else { comboCount = 1; }
          comboTimer = 2500;
        } else if (tile === 'KR' || tile === 'KG' || tile === 'KB') {
          /* Key collection for P2 */
          const color = tile.slice(1);
          if (!p2Keys.has(color)) {
            p2Keys.add(color);
            lastEvent = 'collect';
            playCollectSound();
          }
        } else if (tile === 'CAM') {
          /* Security camera — spawn NPC after 2 seconds */
          const spawnPoints = levelRef.current.cameraSpawnPoints;
          if (spawnPoints && spawnPoints.length > 0) {
            const spawnPos = spawnPoints[Math.floor(Math.random() * spawnPoints.length)];
            setTimeout(() => {
              setState((s) => {
                if (s.status !== 'playing') return s;
                return { ...s, npcPositions: [...s.npcPositions, { ...spawnPos }] };
              });
            }, 2000);
          }
        } else if (tile === 'PU_SPEED' || tile === 'PU_BREAK' || tile === 'PU_FREEZE') {
          /* Power-up activation (shared — affects game globally) */
          const puMap: Record<string, PowerUpType> = {
            PU_SPEED: 'speed', PU_BREAK: 'break', PU_FREEZE: 'freeze',
          };
          activePowerUp = puMap[tile];
          powerUpTimer = 5;
          playPowerUpSound();
          lastEvent = 'collect';
          grid[newPosition.row][newPosition.col] = 'P';
        } else if (tile === 'F') {
          /* Friendly NPC (cashier) — grants P2 shield */
          if (p2Bonus >= 20 && p2ShieldTimer <= 0) {
            p2Bonus -= 20;
            p2ShieldTimer = 3;
            lastEvent = 'collect';
          }
        }

        /* Teleporter */
        let finalPos = newPosition;
        if (tile === 'T1' || tile === 'T2' || tile === 'T3') {
          const pair = findTeleporterPair(grid, newPosition.row, newPosition.col);
          if (pair) finalPos = pair;
        }

        /* NPC collision for P2 */
        const hitNpc = prev.npcPositions.some(
          (npc) => finalPos.row === npc.row && finalPos.col === npc.col,
        );
        /* Boss collision for P2 */
        const hitBoss = prev.bossPosition !== null && (
          (finalPos.row === prev.bossPosition.row && finalPos.col === prev.bossPosition.col) ||
          (finalPos.row === prev.bossPosition.row && finalPos.col === prev.bossPosition.col + 1) ||
          (finalPos.row === prev.bossPosition.row + 1 && finalPos.col === prev.bossPosition.col) ||
          (finalPos.row === prev.bossPosition.row + 1 && finalPos.col === prev.bossPosition.col + 1)
        );
        if ((hitNpc || hitBoss) && p2ShieldTimer <= 0) {
          if (isVersus) {
            stopMusic();
            playLoseSound();
            return {
              ...prev,
              player2Position: finalPos,
              player2Status: 'lost' as GameStatus,
              status: 'won' as GameStatus,
              versusWinner: 'p1',
              player2CollectedSnacks: p2Snacks,
              player2CollectedAt: isVersus ? p2Collected : prev.player2CollectedAt,
              player2BonusPoints: p2Bonus,
              lastEvent: 'caught' as MoveEvent,
            };
          } else {
            stopMusic();
            playLoseSound();
            return { ...prev, status: 'lost' as GameStatus, lastEvent: 'caught' as MoveEvent, player2Position: finalPos };
          }
        }

        /* Coffee check */
        let p2OnCoffee = prev.player2OnCoffee;
        let p1OnCoffee = prev.player1OnCoffee;
        if (tile === 'C') {
          p2OnCoffee = true;
          if (isVersus) {
            const half = Math.ceil(prev.totalRequiredSnacks / 2);
            if (p2Snacks >= half) {
              stopMusic();
              playWinSound();
              return {
                ...prev,
                player2Position: finalPos,
                player2CollectedSnacks: p2Snacks,
                player2CollectedAt: isVersus ? p2Collected : prev.player2CollectedAt,
                player2BonusPoints: p2Bonus,
                player2CollectedKeys: p2Keys,
                player2OnCoffee: true,
                status: 'won' as GameStatus,
                versusWinner: 'p2',
                lastEvent: 'win' as MoveEvent,
              };
            }
          } else {
            const totalCollected = collectedSnacks;
            if (totalCollected >= prev.totalRequiredSnacks && p1OnCoffee) {
              stopMusic();
              playWinSound();
              return {
                ...prev,
                player2Position: finalPos,
                collectedSnacks: totalCollected,
                collectedAt,
                visitedBakery,
                bonusPoints,
                player2OnCoffee: true,
                status: 'won' as GameStatus,
                lastEvent: 'win' as MoveEvent,
              };
            }
          }
        } else {
          p2OnCoffee = false;
        }

        /* Dynamic sticker collection — check if P2 stepped on the sticker's current position */
        let stickerGridPosition = prev.stickerGridPosition;
        const stickerCountdown = prev.stickerCountdown;
        if (
          !stickerCollected &&
          stickerGridPosition &&
          finalPos.row === stickerGridPosition.row &&
          finalPos.col === stickerGridPosition.col
        ) {
          stickerCollected = true;
          stickerGridPosition = null;
          if (lastEvent === 'none') {
            lastEvent = 'collect';
          }
          playCollectSound();
        }

        if (lastEvent === 'none') playMoveSound();

        /* In versus, coffee glow if either player has enough snacks */
        const half = Math.ceil(prev.totalRequiredSnacks / 2);
        const allSnacksCollected = isVersus
          ? (prev.collectedSnacks >= half || p2Snacks >= half)
          : (collectedSnacks >= prev.totalRequiredSnacks);

        return {
          ...prev,
          player2Position: finalPos,
          player2CollectedSnacks: p2Snacks,
          player2CollectedAt: isVersus ? p2Collected : prev.player2CollectedAt,
          player2BonusPoints: p2Bonus,
          player2CollectedKeys: p2Keys,
          player2ShieldTimer: p2ShieldTimer,
          player2OnCoffee: p2OnCoffee,
          player1OnCoffee: p1OnCoffee,
          collectedSnacks: isVersus ? prev.collectedSnacks : collectedSnacks,
          collectedAt: isVersus ? prev.collectedAt : collectedAt,
          visitedBakery,
          bonusPoints: isVersus ? prev.bonusPoints : bonusPoints,
          allSnacksCollected,
          stickerCollected,
          stickerGridPosition,
          stickerCountdown,
          comboCount,
          comboTimer,
          activePowerUp,
          powerUpTimer,
          shoppingListProgress,
          penaltySeconds,
          lastEvent,
        };
      });
    },
    [],
  );

  /* ---- Direction P2 (WASD) ---- */
  const handleDirectionP2 = useCallback(
    (dir: Direction) => {
      if (state.status !== 'playing' || !state.player2Position) return;
      if (state.gameMode === 'solo') return;
      /* Block movement if P2 was eliminated in versus */
      if (state.player2Status === 'lost') return;

      const grid = levelRef.current.grid;
      const deltas: Record<Direction, [number, number]> = {
        up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1],
      };
      const [dr, dc] = deltas[dir];
      const newRow = state.player2Position.row + dr;
      const newCol = state.player2Position.col + dc;
      const tile = getTileAt(grid, newRow, newCol);

      if (!isWalkable(tile)) { handleBump(); return; }
      if (isDoorLocked(tile, state.player2CollectedKeys)) { handleBump(); return; }
      if (!isOneWayAllowed(tile, state.player2Position.row, state.player2Position.col, newRow, newCol)) { handleBump(); return; }

      handleMoveP2({ row: newRow, col: newCol });

      /* Ice sliding for P2: keep sliding in the same direction */
      const landedTile = getTileAt(grid, newRow, newCol);
      if (landedTile === 'I') {
        let slideR = newRow;
        let slideC = newCol;
        const slideStep = () => {
          const nextR = slideR + dr;
          const nextC = slideC + dc;
          const nextTile = getTileAt(grid, nextR, nextC);
          if (!isWalkable(nextTile) || isDoorLocked(nextTile, state.player2CollectedKeys)) {
            return;
          }
          slideR = nextR;
          slideC = nextC;
          handleMoveP2({ row: slideR, col: slideC });
          if (nextTile === 'I') {
            setTimeout(slideStep, 80);
          }
        };
        setTimeout(slideStep, 80);
      }
    },
    [state.status, state.gameMode, state.player2Status, state.player2Position, state.player2CollectedKeys, handleMoveP2, handleBump],
  );

  return {
    state,
    level: levelRef.current,
    handleMove,
    handleBump,
    handleDirection,
    handleDirectionP2,
    restart,
    nextLevel,
    loadLevel,
  };
}
