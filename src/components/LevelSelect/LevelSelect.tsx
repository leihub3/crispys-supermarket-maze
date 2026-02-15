/**
 * LevelSelect — Lets the player choose which level to play.
 */

import { ALL_LEVELS } from '@/game/levels';
import styles from './LevelSelect.module.scss';

export interface LevelSelectProps {
  onSelect: (levelId: number) => void;
}

const LEVEL_EMOJI = ['🛒', '⏱️', '🧑‍💼', '🔦'];

export function LevelSelect({ onSelect }: LevelSelectProps): JSX.Element {
  return (
    <div className={styles.wrapper}>
      <h2 className={styles.heading}>Choose a Level</h2>
      <div className={styles.grid}>
        {ALL_LEVELS.map((lv, i) => (
          <button
            key={lv.id}
            type="button"
            className={styles.card}
            onClick={() => onSelect(lv.id)}
          >
            <span className={styles.emoji}>{LEVEL_EMOJI[i] ?? '🎮'}</span>
            <span className={styles.name}>Level {lv.id}</span>
            <span className={styles.title}>{lv.name}</span>
            <span className={styles.desc}>{lv.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
