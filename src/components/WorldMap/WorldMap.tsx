/**
 * WorldMap — Shows worlds as tabs, each containing level cards.
 * Replaces the old flat LevelSelect.
 */

import { useState } from 'react';
import { ALL_WORLDS } from '@/game/worlds';
import { getLevelConfig } from '@/game/levels';
import type { SaveData } from '@/game/persistence';
import styles from './WorldMap.module.scss';

export interface WorldMapProps {
  onSelect: (levelId: number) => void;
  saveData: SaveData | null;
}

const LEVEL_EMOJI_MAP: Record<number, string> = {
  101: '🛒', 102: '⏱️', 103: '🧑‍💼', 104: '🔦',
  201: '🧊', 202: '❄️', 203: '🥶', 204: '🌑',
  301: '🥬', 302: '🥗', 303: '🌀', 304: '🍉',
  401: '🥪', 402: '📹', 403: '🌫️', 404: '🔥',
};

export function WorldMap({ onSelect, saveData }: WorldMapProps): JSX.Element {
  const [worldIdx, setWorldIdx] = useState(0);
  const world = ALL_WORLDS[worldIdx];

  return (
    <div className={styles.wrapper}>
      {/* World Tabs */}
      <div className={styles.tabs}>
        {ALL_WORLDS.map((w, i) => (
          <button
            key={w.id}
            type="button"
            className={`${styles.tab} ${i === worldIdx ? styles.tabActive : ''}`}
            onClick={() => setWorldIdx(i)}
          >
            <span className={styles.tabEmoji}>{w.emoji}</span>
            <span className={styles.tabName}>{w.name}</span>
          </button>
        ))}
      </div>

      {/* Level cards for selected world */}
      <h2 className={styles.heading}>
        {world.emoji} {world.name}
      </h2>

      <div className={styles.grid}>
        {world.levelIds.map((id) => {
          const lv = getLevelConfig(id);
          const levelNum = id % 100;
          const stars = saveData?.stars[String(id)] ?? 0;
          const bestTime = saveData?.highScores[String(id)]?.time;

          return (
            <button
              key={id}
              type="button"
              className={`${styles.card} ${styles[`card--${world.theme}`]}`}
              onClick={() => onSelect(id)}
            >
              <span className={styles.emoji}>
                {LEVEL_EMOJI_MAP[id] ?? '🎮'}
              </span>
              <span className={styles.name}>Level {levelNum}</span>
              <span className={styles.title}>{lv.name}</span>
              <span className={styles.desc}>{lv.description}</span>
              {stars > 0 && (
                <span className={styles.stars}>
                  {'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}
                </span>
              )}
              {bestTime !== undefined && (
                <span className={styles.best}>Best: {bestTime}s</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
