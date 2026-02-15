/**
 * GameBoard — Renders the seamless maze grid and handles arrow-key input.
 */

import { useState, useEffect, useCallback } from 'react';
import { Tile } from '@/components/Tile';
import { tileDistance } from '@/game/mapConfig';
import { getWorldForLevel } from '@/game/worlds';
import { useGamepad } from '@/hooks/useGamepad';
import { getStickerForLevel } from '@/game/stickers';
import type { GameState, LevelConfig, Direction } from '@/types/game';
import styles from './GameBoard.module.scss';

const noop = () => {};

export interface GameBoardProps {
  state: GameState;
  level: LevelConfig;
  onDirection: (dir: Direction) => void;
  onDirection2?: (dir: Direction) => void;
  onRestart?: () => void;
  onMenu?: () => void;
  playerEmoji?: string;
  player2Emoji?: string;
}

function posKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function GameBoard({ state, level, onDirection, onDirection2, onRestart, onMenu, playerEmoji, player2Emoji }: GameBoardProps): JSX.Element {
  const { playerPosition, npcPositions, collectedAt, visitedBakery, allSnacksCollected, lastEvent } = state;
  const { grid, features } = level;
  const world = getWorldForLevel(level.id);
  const themeClass = world ? styles[`theme--${world.theme}`] : '';

  /* Flickering fog of war: oscillate visibility radius */
  const hasFlicker = features.hasDarkMode &&
    features.visibilityMin !== undefined &&
    features.visibilityMax !== undefined;
  const [flickerRadius, setFlickerRadius] = useState(features.visibilityRadius);

  useEffect(() => {
    if (!hasFlicker) return;
    const min = features.visibilityMin!;
    const max = features.visibilityMax!;
    let expanding = true;
    const id = setInterval(() => {
      setFlickerRadius((r) => {
        if (expanding) {
          if (r >= max) { expanding = false; return r - 1; }
          return r + 1;
        } else {
          if (r <= min) { expanding = true; return r + 1; }
          return r - 1;
        }
      });
    }, 3000);
    return () => clearInterval(id);
  }, [hasFlicker, features.visibilityMin, features.visibilityMax]);

  const effectiveRadius = hasFlicker ? flickerRadius : features.visibilityRadius;

  /* Keyboard handler — Arrow keys for P1, WASD for P2 */
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      /* Player 1: Arrow keys */
      let dir1: Direction | null = null;
      switch (e.key) {
        case 'ArrowUp':    dir1 = 'up';    break;
        case 'ArrowDown':  dir1 = 'down';  break;
        case 'ArrowLeft':  dir1 = 'left';  break;
        case 'ArrowRight': dir1 = 'right'; break;
      }
      if (dir1) {
        e.preventDefault();
        onDirection(dir1);
        return;
      }

      /* Player 2: WASD */
      if (onDirection2) {
        let dir2: Direction | null = null;
        switch (e.key.toLowerCase()) {
          case 'w': dir2 = 'up';    break;
          case 's': dir2 = 'down';  break;
          case 'a': dir2 = 'left';  break;
          case 'd': dir2 = 'right'; break;
        }
        if (dir2) {
          e.preventDefault();
          onDirection2(dir2);
        }
      }
    },
    [onDirection, onDirection2],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  /* Gamepad polling
   * In solo mode: BOTH gamepads control Player 1 (user may not know which
   * physical controller the adapter reports as index 0 vs 1).
   * In multiplayer: GP0 = P1, GP1 = P2. */
  const isSoloMode = !onDirection2;
  const gpP2Handler = isSoloMode ? onDirection : (onDirection2 ?? noop);
  const handleGamepadButton = useCallback(
    (button: 'restart' | 'menu') => {
      if (button === 'restart' && onRestart) onRestart();
      if (button === 'menu' && onMenu) onMenu();
    },
    [onRestart, onMenu],
  );
  useGamepad(onDirection, gpP2Handler, handleGamepadButton, handleGamepadButton);

  return (
    <div
      className={`${styles.board} ${themeClass}`}
      role="grid"
      aria-label="Supermarket maze — use arrow keys or D-pad to move"
      tabIndex={0}
    >
      <div className={styles.grid}>
        {grid.map((row, rowIndex) => (
          <div key={rowIndex} className={styles.row} role="row">
            {row.map((_tileType, colIndex) => {
              const hasPlayer =
                playerPosition.row === rowIndex && playerPosition.col === colIndex;
              const hasPlayer2 = state.player2Position !== null &&
                state.player2Position.row === rowIndex && state.player2Position.col === colIndex;
              const hasNpc = npcPositions.some(
                (npc) => npc.row === rowIndex && npc.col === colIndex,
              );
              const bp = state.bossPosition;
              const hasBoss = bp !== null && (
                (rowIndex === bp.row && colIndex === bp.col) ||
                (rowIndex === bp.row && colIndex === bp.col + 1) ||
                (rowIndex === bp.row + 1 && colIndex === bp.col) ||
                (rowIndex === bp.row + 1 && colIndex === bp.col + 1)
              );
              const isBossTopLeft = bp !== null && rowIndex === bp.row && colIndex === bp.col;
              const isCollected = collectedAt.has(posKey(rowIndex, colIndex));
              const justCollected =
                hasPlayer && (lastEvent === 'collect' || lastEvent === 'bonus');

              const distP1 = tileDistance(playerPosition.row, playerPosition.col, rowIndex, colIndex);
              const distP2 = state.player2Position
                ? tileDistance(state.player2Position.row, state.player2Position.col, rowIndex, colIndex)
                : Infinity;
              const isDark =
                features.hasDarkMode &&
                Math.min(distP1, distP2) > effectiveRadius;

              const tileType = grid[rowIndex][colIndex];
              const isSnackType = tileType === 'S' || tileType === 'S1' || tileType === 'S2' || tileType === 'S3' || tileType === 'S4' || tileType === 'S5';

              /* Dynamic sticker: is this cell the sticker's current position? */
              const isStickerHere =
                !state.stickerCollected &&
                state.stickerGridPosition !== null &&
                state.stickerGridPosition.row === rowIndex &&
                state.stickerGridPosition.col === colIndex;
              const stickerDef = isStickerHere ? getStickerForLevel(level.id) : undefined;

              return (
                <div key={colIndex} className={styles.cell}>
                  <Tile
                    type={tileType}
                    hasPlayer={hasPlayer}
                    hasPlayer2={hasPlayer2}
                    hasNpc={hasNpc}
                    isCollected={isSnackType && isCollected}
                    isBakeryVisited={tileType === 'B' && visitedBakery.has(posKey(rowIndex, colIndex))}
                    allSnacksCollected={allSnacksCollected}
                    isDark={isDark}
                    justCollected={justCollected}
                    isShielded={hasPlayer && state.shieldTimer > 0}
                    hasBoss={hasBoss}
                    isBossTopLeft={isBossTopLeft}
                    playerEmoji={playerEmoji}
                    player2Emoji={player2Emoji}
                    isPlayer1Eliminated={state.player1Status === 'lost'}
                    isPlayer2Eliminated={state.player2Status === 'lost'}
                    stickerEmoji={stickerDef?.emoji}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
