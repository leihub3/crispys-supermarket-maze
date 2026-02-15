/**
 * GameOverScreen — Win/Lose overlay with level progression.
 * When the final level is beaten: CHAMPION mode with epic fanfare!
 */

import { useEffect, useMemo } from 'react';
import type { GameStatus, GameState, LevelConfig, GameMode } from '@/types/game';
import type { LevelScore } from '@/game/persistence';
import { isLastLevel, getNextLevelId } from '@/game/levels';
import { calculateStars } from '@/game/scoring';
import { playChampionFanfare } from '@/game/music';
import { getStickerForLevel } from '@/game/stickers';
import styles from './GameOverScreen.module.scss';

export interface GameOverScreenProps {
  status: GameStatus;
  currentLevel: number;
  collectedSnacks: number;
  totalSnacks: number;
  bonusPoints: number;
  elapsedSeconds: number;
  onRestart: () => void;
  onNextLevel: () => void;
  onSaveScore?: (levelId: number, score: LevelScore) => Promise<void>;
  gameState?: GameState;
  levelConfig?: LevelConfig;
  /** When true, suppresses champion screen and always shows "Next Wave" */
  isSpecialMode?: boolean;
  gameMode?: GameMode;
}

export function GameOverScreen({
  status,
  currentLevel,
  collectedSnacks,
  totalSnacks,
  bonusPoints,
  elapsedSeconds,
  onRestart,
  onNextLevel,
  onSaveScore,
  gameState,
  levelConfig,
  isSpecialMode,
  gameMode,
}: GameOverScreenProps): JSX.Element {
  const isWon = status === 'won';
  const hasNextLevel = isWon && (isSpecialMode || getNextLevelId(currentLevel) !== null);
  const isChampion = isWon && !isSpecialMode && isLastLevel(currentLevel);

  const stars = useMemo(() => {
    if (!isWon || !gameState || !levelConfig) return 1;
    return calculateStars(gameState, levelConfig);
  }, [isWon, gameState, levelConfig]);

  /* Play the epic champion fanfare when the player beats all levels */
  useEffect(() => {
    if (isChampion) {
      playChampionFanfare();
    }
  }, [isChampion]);

  /* Save score on win */
  useEffect(() => {
    if (isWon && onSaveScore) {
      onSaveScore(currentLevel, {
        time: elapsedSeconds,
        snacks: collectedSnacks,
        bonus: bonusPoints,
        stars,
      });
    }
  }, [isWon, currentLevel, elapsedSeconds, collectedSnacks, bonusPoints, onSaveScore, stars]);

  const levelDisplay = currentLevel % 100;

  const cardClass = isChampion
    ? `${styles.card} ${styles.cardChampion}`
    : isWon
      ? `${styles.card} ${styles.cardWin}`
      : `${styles.card} ${styles.cardLose}`;

  return (
    <div
      className={`${styles.overlay} ${isChampion ? styles.overlayChampion : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-over-title"
    >
      <div className={cardClass}>
        {isChampion && (
          <div className={styles.trophyArea}>
            <span className={styles.trophy} aria-hidden>🏆</span>
            <div className={styles.sparkles} aria-hidden>
              <span className={styles.sparkle}>✨</span>
              <span className={styles.sparkle}>⭐</span>
              <span className={styles.sparkle}>✨</span>
              <span className={styles.sparkle}>🌟</span>
              <span className={styles.sparkle}>✨</span>
            </div>
          </div>
        )}

        <h2 id="game-over-title" className={styles.title}>
          {isChampion
            ? 'CHAMPION!'
            : isWon
              ? gameMode === 'coop'
                ? '🎉 You BOTH Win! 🎉'
                : gameMode === 'versus'
                  ? gameState?.versusWinner === 'p1'
                    ? '🎉 Player 1 Wins! 🎉'
                    : '🎉 Player 2 Wins! 🎉'
                  : '🎉 You Win! 🎉'
              : '😢 Game Over'}
        </h2>

        {isChampion && (
          <p className={styles.championSubtitle}>
            You conquered every aisle of Crispy&apos;s Supermarket!
          </p>
        )}

        <p className={styles.message}>
          {isChampion
            ? 'All levels defeated. All snacks collected. You are the ultimate shopper!'
            : isWon
              ? gameMode === 'coop'
                ? 'Teamwork makes the dream work! You conquered the maze together!'
                : gameMode === 'versus'
                  ? gameState?.player1Status === 'lost'
                    ? 'P1 was caught by the manager! P2 wins!'
                    : gameState?.player2Status === 'lost'
                      ? 'P2 was caught by the manager! P1 wins!'
                      : 'First to the coffee wins! Great race!'
                  : 'Amazing! You conquered the supermarket!'
              : status === 'lost'
                ? gameMode === 'coop'
                  ? 'The manager caught your team! Try again together!'
                  : 'The manager caught you! Try again!'
                : 'Keep trying — you can do it!'}
        </p>

        {gameMode === 'versus' && gameState && (
          <div className={styles.mpResult}>
            <div className={styles.mpCol}>
              <span className={styles.mpLabel}>P1</span>
              <span>{gameState.collectedSnacks} snacks</span>
              <span>{gameState.bonusPoints} pts</span>
            </div>
            <div className={styles.mpCol}>
              <span className={styles.mpLabel}>P2</span>
              <span>{gameState.player2CollectedSnacks} snacks</span>
              <span>{gameState.player2BonusPoints} pts</span>
            </div>
          </div>
        )}

        <div className={styles.stats}>
          <p>📍 Level: {levelDisplay}</p>
          <p>🍿 Snacks: {collectedSnacks} / {totalSnacks}</p>
          <p>🍪 Bonus: {bonusPoints} pts</p>
          <p>⏱️ Time: {elapsedSeconds}s</p>
          {isWon && (
            <p className={styles.starsRow}>
              {'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}
            </p>
          )}
          {isWon && gameState?.stickerCollected && (() => {
            const stk = levelConfig ? getStickerForLevel(levelConfig.id) : undefined;
            return (
              <p className={styles.stickerWon}>
                {stk ? stk.emoji : '🧩'} {stk?.name ?? 'Sticker'} saved to your Album!
              </p>
            );
          })()}
          {isWon && !gameState?.stickerCollected && levelConfig?.stickerPosition && (() => {
            const stk = levelConfig ? getStickerForLevel(levelConfig.id) : undefined;
            return (
              <p className={styles.stickerMissed}>
                {stk ? stk.emoji : '🧩'} You missed the hidden {stk?.name ?? 'sticker'}! Replay to find it.
              </p>
            );
          })()}
        </div>

        <div className={styles.buttons}>
          <button type="button" className={styles.restartButton} onClick={onRestart}>
            {isChampion ? 'Play Again' : isWon ? 'Replay Level' : 'Try Again'}
          </button>
          {hasNextLevel && (
            <button type="button" className={styles.nextButton} onClick={onNextLevel} autoFocus>
              Next Level →
            </button>
          )}
          {isChampion && (
            <button type="button" className={styles.nextButton} onClick={onNextLevel} autoFocus>
              Back to Menu
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
