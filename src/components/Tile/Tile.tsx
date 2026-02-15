/**
 * Tile — Renders a single grid cell with animation states.
 */

import type { TileType } from '@/types/game';
import { Player } from '@/components/Player';
import styles from './Tile.module.scss';

export interface TileProps {
  type: TileType;
  hasPlayer: boolean;
  hasPlayer2?: boolean;
  hasNpc: boolean;
  isCollected: boolean;
  isBakeryVisited: boolean;
  allSnacksCollected: boolean;
  isDark: boolean;
  justCollected: boolean;
  isShielded?: boolean;
  hasBoss?: boolean;
  isBossTopLeft?: boolean;
  playerEmoji?: string;
  player2Emoji?: string;
  isPlayer1Eliminated?: boolean;
  isPlayer2Eliminated?: boolean;
  /** Override emoji for the K (sticker) tile — shows the actual sticker instead of generic ⭐ */
  stickerEmoji?: string;
}

const TILE_ICONS: Record<string, string> = {
  W: '📦',
  P: '',
  S: '🍿',
  S1: '🍕',
  S2: '🍟',
  S3: '🥤',
  S4: '🍬',
  S5: '🍎',
  B: '🍪',
  C: '☕',
  K: '⭐',
  AU: '⬆️',
  AD: '⬇️',
  AL: '⬅️',
  AR: '➡️',
  DR: '🚪',
  DG: '🚪',
  DB: '🚪',
  KR: '🔑',
  KG: '🔑',
  KB: '🔑',
  I: '🧊',
  T1: '🌀',
  T2: '🌀',
  T3: '🌀',
  CAM: '📷',
  F: '🧑‍💼',
  PU_SPEED: '⚡',
  PU_BREAK: '🔨',
  PU_FREEZE: '❄️',
};

export function Tile({
  type,
  hasPlayer,
  hasNpc,
  isCollected,
  isBakeryVisited,
  allSnacksCollected,
  isDark,
  justCollected,
  isShielded,
  hasBoss,
  isBossTopLeft,
  playerEmoji,
  hasPlayer2,
  player2Emoji,
  isPlayer1Eliminated,
  isPlayer2Eliminated,
  stickerEmoji,
}: TileProps): JSX.Element {
  const isSnackType = type === 'S' || type === 'S1' || type === 'S2' || type === 'S3' || type === 'S4' || type === 'S5';
  const shielded = hasPlayer && isShielded;
  const showSnackFade = isSnackType && justCollected;
  const showBakeryFade = type === 'B' && justCollected;
  const isSnackEaten = isSnackType && isCollected && !justCollected;
  const isCookieEaten = type === 'B' && isBakeryVisited && !justCollected;
  const showIcon =
    (isSnackType && isCollected) || (type === 'B' && isBakeryVisited)
      ? false
      : Boolean(TILE_ICONS[type]);
  const coffeeGlow = type === 'C' && allSnacksCollected;

  const isPowerUp = type === 'PU_SPEED' || type === 'PU_BREAK' || type === 'PU_FREEZE';

  const classNames = [
    styles.tile,
    styles[`tile--${type}`],
    hasPlayer ? styles['tile--hasPlayer'] : '',
    hasPlayer2 ? styles['tile--hasPlayer2'] : '',
    coffeeGlow ? styles['tile--coffeeGlow'] : '',
    isDark ? styles['tile--dark'] : '',
    shielded ? styles['tile--shielded'] : '',
    isSnackEaten ? styles['tile--eaten'] : '',
    isCookieEaten ? styles['tile--cookieEaten'] : '',
    isPowerUp ? styles['tile--powerUp'] : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classNames} role="gridcell">
      {hasPlayer && (
        <span className={isPlayer1Eliminated ? styles.eliminated : undefined}>
          <Player justCollected={justCollected} emoji={playerEmoji} />
        </span>
      )}
      {hasPlayer2 && !hasPlayer && (
        <span className={`${styles.player2} ${isPlayer2Eliminated ? styles.eliminated : ''}`} aria-label="Player 2">
          {player2Emoji ?? '🧑'}
        </span>
      )}
      {hasNpc && !hasPlayer && !hasPlayer2 && !hasBoss && <span className={styles.npc} aria-label="Manager">🧑‍💼</span>}
      {isBossTopLeft && !hasPlayer && (
        <span className={styles.boss} aria-label="Boss">👔</span>
      )}

      {/* Snack being collected right now — fade-out animation */}
      {!hasPlayer && !hasNpc && showSnackFade && (
        <span className={`${styles.icon} ${styles['icon--fade']}`} aria-hidden>
          {TILE_ICONS[type]}
        </span>
      )}

      {/* Bakery cookie being collected — fade-out animation */}
      {!hasPlayer && !hasNpc && showBakeryFade && (
        <span className={`${styles.icon} ${styles['icon--fade']}`} aria-hidden>
          {TILE_ICONS[type]}
        </span>
      )}

      {/* Already-eaten snack — green checkmark */}
      {!hasPlayer && !hasNpc && isSnackEaten && (
        <span className={styles.eaten} aria-hidden>✓</span>
      )}

      {/* Already-eaten cookie — crumb icon */}
      {!hasPlayer && !hasNpc && isCookieEaten && (
        <span className={styles.cookieCrumbs} aria-hidden>🍽️</span>
      )}

      {/* Normal icons for non-collected tiles */}
      {!hasPlayer && !hasNpc && !isSnackEaten && !isCookieEaten && !showSnackFade && !showBakeryFade && showIcon && (
        <span className={styles.icon} aria-hidden>
          {TILE_ICONS[type]}
        </span>
      )}

      {/* Dynamic sticker overlay — appears on a path tile with a pulsing glow */}
      {stickerEmoji && !hasPlayer && !hasPlayer2 && !hasNpc && (
        <span className={`${styles.icon} ${styles.stickerOverlay}`} aria-label="Hidden sticker">
          {stickerEmoji}
        </span>
      )}
    </div>
  );
}
