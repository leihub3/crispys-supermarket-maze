/**
 * TouchDpad — On-screen directional pad for phone/tablet play.
 * Only visible on small screens (handled via CSS).
 */

import type { Direction } from '@/types/game';
import styles from './TouchDpad.module.scss';

export interface TouchDpadProps {
  onDirection: (dir: Direction) => void;
  disabled: boolean;
  side?: 'left' | 'right'; /* for dual D-pad multiplayer layout */
  label?: string;
}

export function TouchDpad({ onDirection, disabled, side, label }: TouchDpadProps): JSX.Element {
  const press = (dir: Direction) => {
    if (!disabled) onDirection(dir);
  };

  const sideClass = side ? styles[`dpad--${side}`] : '';

  return (
    <div className={`${styles.dpad} ${sideClass}`} aria-label={label ?? 'Directional controls'}>
      <div className={styles.row}>
        <button
          type="button"
          className={`${styles.btn} ${styles.up}`}
          onClick={() => press('up')}
          aria-label="Move up"
          disabled={disabled}
        >
          ▲
        </button>
      </div>
      <div className={styles.row}>
        <button
          type="button"
          className={`${styles.btn} ${styles.left}`}
          onClick={() => press('left')}
          aria-label="Move left"
          disabled={disabled}
        >
          ◀
        </button>
        <div className={styles.center} />
        <button
          type="button"
          className={`${styles.btn} ${styles.right}`}
          onClick={() => press('right')}
          aria-label="Move right"
          disabled={disabled}
        >
          ▶
        </button>
      </div>
      <div className={styles.row}>
        <button
          type="button"
          className={`${styles.btn} ${styles.down}`}
          onClick={() => press('down')}
          aria-label="Move down"
          disabled={disabled}
        >
          ▼
        </button>
      </div>
    </div>
  );
}
