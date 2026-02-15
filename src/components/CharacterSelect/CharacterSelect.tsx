/**
 * CharacterSelect — Shows unlocked characters with selection.
 */

import { ALL_CHARACTERS, getUnlockedCharacters, getNextUnlock } from '@/game/characters';
import styles from './CharacterSelect.module.scss';

export interface CharacterSelectProps {
  totalStars: number;
  selectedCharacterId: string;
  unlockedCharacterIds: string[];
  onSelect: (charId: string) => void;
  onClose: () => void;
  playerLabel?: string;
}

export function CharacterSelect({
  totalStars,
  selectedCharacterId,
  unlockedCharacterIds,
  onSelect,
  onClose,
  playerLabel,
}: CharacterSelectProps): JSX.Element {
  const unlocked = getUnlockedCharacters(totalStars);
  const nextUnlock = getNextUnlock(totalStars);

  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        <h2 className={styles.title}>
          {playerLabel ? `Choose Character — ${playerLabel}` : 'Choose Your Character'}
        </h2>
        <p className={styles.subtitle}>Total Stars: {'⭐'.repeat(Math.min(totalStars, 30))} ({totalStars})</p>

        <div className={styles.grid}>
          {ALL_CHARACTERS.map((ch) => {
            const isUnlocked = unlockedCharacterIds.includes(ch.id) ||
              unlocked.some((u) => u.id === ch.id);
            const isSelected = ch.id === selectedCharacterId;

            return (
              <button
                key={ch.id}
                type="button"
                className={`${styles.charCard} ${isSelected ? styles.charSelected : ''} ${!isUnlocked ? styles.charLocked : ''}`}
                onClick={() => isUnlocked && onSelect(ch.id)}
                disabled={!isUnlocked}
              >
                <span className={styles.emoji}>
                  {isUnlocked ? ch.emoji : '🔒'}
                </span>
                <span className={styles.name}>{isUnlocked ? ch.name : '???'}</span>
                <span className={styles.perk}>
                  {isUnlocked
                    ? ch.perk
                    : ch.unlockCondition.type === 'stars'
                      ? `Unlock at ${ch.unlockCondition.count} ⭐`
                      : ''
                  }
                </span>
                {isSelected && <span className={styles.selectedBadge}>✓ Selected</span>}
              </button>
            );
          })}
        </div>

        {nextUnlock && (
          <p className={styles.nextUnlock}>
            Next unlock: {nextUnlock.character.emoji} {nextUnlock.character.name} — {nextUnlock.starsNeeded} more ⭐ needed
          </p>
        )}

        {/* Progress bar toward next unlock */}
        {nextUnlock && (
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{
                width: `${Math.min(100, (totalStars / (totalStars + nextUnlock.starsNeeded)) * 100)}%`,
              }}
            />
          </div>
        )}

        <button type="button" className={styles.closeBtn} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
