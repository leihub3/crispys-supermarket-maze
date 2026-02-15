/**
 * Player — The child character with a collect animation.
 */

import styles from './Player.module.scss';

export interface PlayerProps {
  justCollected: boolean;
  emoji?: string;
}

export function Player({ justCollected, emoji = '🧒' }: PlayerProps): JSX.Element {
  return (
    <span
      className={`${styles.player} ${justCollected ? styles['player--collect'] : ''}`}
      role="img"
      aria-label="Player"
    >
      {emoji}
    </span>
  );
}
