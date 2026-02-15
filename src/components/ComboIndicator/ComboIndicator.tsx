/**
 * ComboIndicator — Flashy combo multiplier display.
 * Desktop: inline badge in ScoreBoard.
 * Mobile: floating bubble that pops over the grid and fades out.
 */

import styles from './ComboIndicator.module.scss';

export interface ComboIndicatorProps {
  comboCount: number;
  comboTimer: number;
}

export function ComboIndicator({ comboCount, comboTimer }: ComboIndicatorProps): JSX.Element | null {
  if (comboCount < 2 || comboTimer <= 0) return null;

  const multiplier = Math.min(comboCount, 10);

  return (
    /* key={comboCount} forces React to remount → re-triggers CSS pop animation each time */
    <div className={styles.combo} key={comboCount}>
      <span className={styles.multiplier}>{multiplier}x</span>
      <span className={styles.label}>COMBO!</span>
      <div className={styles.timerBar}>
        <div
          className={styles.timerFill}
          style={{ width: `${(comboTimer / 2500) * 100}%` }}
        />
      </div>
    </div>
  );
}
