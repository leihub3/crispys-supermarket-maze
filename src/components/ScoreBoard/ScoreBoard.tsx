/**
 * ScoreBoard — Shows level, snacks, bonus, timer, and NPC warning.
 */

import type { GameState, LevelConfig } from '@/types/game';
import type { LevelScore } from '@/game/persistence';
import { ComboIndicator } from '@/components/ComboIndicator';
import { getStickerForLevel } from '@/game/stickers';
import styles from './ScoreBoard.module.scss';

const SNACK_EMOJI: Record<string, string> = {
  S: '🍿', S1: '🍕', S2: '🍟', S3: '🥤', S4: '🍬', S5: '🍎',
};

export interface ScoreBoardProps {
  state: GameState;
  level: LevelConfig;
  personalBest?: LevelScore | null;
}

export function ScoreBoard({ state, level, personalBest }: ScoreBoardProps): JSX.Element {
  const { collectedSnacks, totalRequiredSnacks, bonusPoints, elapsedSeconds, allSnacksCollected } =
    state;
  const { features } = level;

  const timeDisplay = features.hasTimer
    ? Math.max(0, features.timerSeconds - elapsedSeconds)
    : elapsedSeconds;

  const timerLabel = features.hasTimer ? '⏱️ Left:' : '⏱️ Time:';
  const timerDanger = features.hasTimer && timeDisplay <= 10;

  return (
    <div className={styles.scoreBoard} role="status" aria-live="polite">
      <div className={styles.levelBadge}>
        Level {level.id % 100}: {level.name}
      </div>

      <div className={styles.row}>
        <span className={styles.label}>🍿 Snacks:</span>
        <span className={styles.value}>
          {collectedSnacks} / {totalRequiredSnacks}
        </span>
      </div>

      <div className={styles.row}>
        <span className={styles.label}>🍪 Bonus:</span>
        <span className={styles.value}>{bonusPoints} pts</span>
      </div>

      <div className={styles.row}>
        <span className={styles.label}>{timerLabel}</span>
        <span className={`${styles.value} ${timerDanger ? styles.danger : ''}`}>
          {timeDisplay}s
        </span>
      </div>

      {features.hasNpc && (
        <p className={styles.warning}>🧑‍💼 Watch out for the manager!</p>
      )}

      {features.hasDarkMode && (
        <p className={styles.warning}>🔦 Lights are out — stay alert!</p>
      )}

      {state.shieldTimer > 0 && (
        <p className={styles.goalHint}>🛡️ Shield: {state.shieldTimer}s</p>
      )}

      {state.activePowerUp && (
        <div className={styles.powerUpBadge}>
          <span className={styles.puIcon}>
            {state.activePowerUp === 'speed' ? '⚡' : state.activePowerUp === 'break' ? '🔨' : '❄️'}
          </span>
          <span className={styles.puLabel}>
            {state.activePowerUp === 'speed' ? 'Speed' : state.activePowerUp === 'break' ? 'Wall Break' : 'Freeze'}
          </span>
          <span className={styles.puTimer}>{state.powerUpTimer}s</span>
        </div>
      )}

      {allSnacksCollected && state.status === 'playing' && (
        <p className={styles.goalHint}>✅ All snacks collected! Head to ☕!</p>
      )}

      {level.shoppingList && level.shoppingList.length > 0 && (
        <div className={styles.shoppingList}>
          <span className={styles.label}>📝 List:</span>
          <div className={styles.listItems}>
            {level.shoppingList.map((item, i) => {
              const done = i < state.shoppingListProgress;
              const current = i === state.shoppingListProgress;
              return (
                <span
                  key={i}
                  className={`${styles.listItem} ${done ? styles.listDone : ''} ${current ? styles.listCurrent : ''}`}
                >
                  {SNACK_EMOJI[item] ?? item}
                </span>
              );
            })}
          </div>
        </div>
      )}

      <ComboIndicator comboCount={state.comboCount} comboTimer={state.comboTimer} />

      {personalBest && (
        <div className={styles.bestBadge}>
          🏅 Best: {personalBest.time}s {'⭐'.repeat(personalBest.stars)}
        </div>
      )}

      {state.gameMode !== 'solo' && (
        <div className={styles.mpSection}>
          <div className={styles.mpHeader}>
            <span className={`${styles.mpP1} ${state.player1Status === 'lost' ? styles.mpEliminated : ''}`}>
              P1 (Arrows) {state.player1Status === 'lost' ? '💀' : ''}
            </span>
            <span className={`${styles.mpP2} ${state.player2Status === 'lost' ? styles.mpEliminated : ''}`}>
              P2 (WASD) {state.player2Status === 'lost' ? '💀' : ''}
            </span>
          </div>
          <div className={styles.mpStats}>
            <span>{state.collectedSnacks} snacks</span>
            <span>{state.player2CollectedSnacks} snacks</span>
          </div>
          <div className={styles.mpStats}>
            <span>{state.bonusPoints} pts</span>
            <span>{state.player2BonusPoints} pts</span>
          </div>
          {state.gameMode === 'versus' && state.player1Status === 'playing' && state.player2Status === 'playing' && (
            <p className={styles.warning}>
              Each player needs {Math.ceil(state.totalRequiredSnacks / 2)} snacks!
            </p>
          )}
          {state.gameMode === 'coop' && (
            <p className={styles.goalHint}>Both players must reach coffee!</p>
          )}
        </div>
      )}

      {/* Sticker hint: show when level has a sticker */}
      {level.stickerPosition && !state.stickerCollected && state.status === 'playing' && (() => {
        const stk = getStickerForLevel(level.id);
        const stickerVisible = state.stickerGridPosition !== null;
        return (
          <p className={stickerVisible ? styles.stickerHintActive : styles.stickerHint}>
            {stk ? stk.emoji : '🧩'}{' '}
            {stickerVisible
              ? `${stk?.name ?? 'Sticker'} appeared! ${state.stickerCountdown}s left — hurry!`
              : `A ${stk?.name ?? 'sticker'} will appear soon... (${state.stickerCountdown}s)`}
          </p>
        );
      })()}
      {state.stickerCollected && state.status === 'playing' && (() => {
        const stk = getStickerForLevel(level.id);
        return (
          <p className={styles.stickerHintFound}>
            {stk ? stk.emoji : '🧩'} {stk?.name ?? 'Sticker'} found! Win the level to keep it forever!
          </p>
        );
      })()}

      {!allSnacksCollected && state.status === 'playing' && state.gameMode === 'solo' && (
        <p className={styles.hint}>Use arrow keys to move.</p>
      )}
    </div>
  );
}
