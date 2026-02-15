/**
 * EndlessMode — Uses useGameState but feeds procedurally generated levels.
 * Each wave increases difficulty.
 */

import { useState, useCallback, useEffect } from 'react';
import { GameBoard } from '@/components/GameBoard';
import { ScoreBoard } from '@/components/ScoreBoard';
import { GameOverScreen } from '@/components/GameOverScreen';
import { TouchJoystick } from '@/components/TouchJoystick';
import { useGameState } from '@/hooks/useGameState';
import { generateMaze } from '@/game/mazeGenerator';
import { stopMusic, startMusic, toggleMusicMute, isMusicMuted } from '@/game/music';
import type { LevelConfig } from '@/types/game';
import styles from './EndlessMode.module.scss';

function buildEndlessLevel(wave: number): LevelConfig {
  const width = Math.min(16, 10 + wave);
  const height = Math.min(14, 8 + wave);
  const snackCount = Math.min(12, 4 + wave * 2);
  const npcCount = Math.max(0, wave - 2);
  const timerSeconds = Math.max(30, 60 - wave * 3);

  const { grid, startPosition, npcPositions } = generateMaze(
    width, height, snackCount, npcCount, wave * 42 + 7,
  );

  return {
    id: 9000 + wave,
    name: `Wave ${wave}`,
    description: `Endless wave ${wave} — survive!`,
    grid,
    startPosition,
    npcStartPosition: npcPositions[0] ?? null,
    stickerPosition: null,
    features: {
      hasTimer: wave >= 2,
      timerSeconds,
      hasNpc: npcCount > 0,
      npcSpeedMs: Math.max(300, 600 - wave * 30),
      hasDarkMode: wave >= 5,
      visibilityRadius: wave >= 5 ? Math.max(2, 4 - Math.floor(wave / 3)) : 0,
    },
    starThresholds: {
      twoStar: { maxSeconds: Math.floor(timerSeconds * 0.7) },
      threeStar: { maxSeconds: Math.floor(timerSeconds * 0.5), allBakery: true },
    },
  };
}

export interface EndlessModeProps {
  onBack: () => void;
  bestWave: number;
  onNewBest: (wave: number) => void;
}

export function EndlessMode({ onBack, bestWave, onNewBest }: EndlessModeProps): JSX.Element {
  const [wave, setWave] = useState(1);
  const [muted, setMuted] = useState(isMusicMuted);
  const { state, level, handleDirection, loadLevel } = useGameState();

  /* Load first wave */
  useEffect(() => {
    const config = buildEndlessLevel(1);
    loadLevel(config);
    startMusic(101); /* Use world 1 music */
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleNextWave = useCallback(() => {
    const nextWave = wave + 1;
    if (nextWave > bestWave) {
      onNewBest(nextWave);
    }
    setWave(nextWave);
    const config = buildEndlessLevel(nextWave);
    loadLevel(config);
    startMusic(101 + (nextWave % 4));
  }, [wave, bestWave, onNewBest, loadLevel]);

  const handleRestart = useCallback(() => {
    const config = buildEndlessLevel(wave);
    loadLevel(config);
    startMusic(101);
  }, [wave, loadLevel]);

  const handleBackToMenu = useCallback(() => {
    stopMusic();
    onBack();
  }, [onBack]);

  const handleToggleMute = useCallback(() => {
    setMuted(toggleMusicMute());
  }, []);

  return (
    <div className={styles.endless}>
      <div className={styles.topBar}>
        <button type="button" className={styles.backBtn} onClick={handleBackToMenu}>
          ← Menu
        </button>
        <span className={styles.waveLabel}>
          Wave {wave} {bestWave > 0 && <span className={styles.best}>(Best: {bestWave})</span>}
        </span>
        <button
          type="button"
          className={styles.muteBtn}
          onClick={handleToggleMute}
          aria-label={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      </div>

      <main className={styles.main}>
        <aside className={styles.sidebar}>
          <ScoreBoard state={state} level={level} />
        </aside>
        <section className={styles.gameArea}>
          <GameBoard state={state} level={level} onDirection={handleDirection} />
          <div className={styles.dpadWrapper}>
            <TouchJoystick onDirection={handleDirection} disabled={state.status !== 'playing'} />
          </div>
        </section>
      </main>

      {state.status !== 'playing' && (
        <GameOverScreen
          status={state.status}
          currentLevel={state.currentLevel}
          collectedSnacks={state.collectedSnacks}
          totalSnacks={state.totalRequiredSnacks}
          bonusPoints={state.bonusPoints}
          elapsedSeconds={state.elapsedSeconds}
          onRestart={handleRestart}
          onNextLevel={handleNextWave}
          isSpecialMode
        />
      )}
    </div>
  );
}
