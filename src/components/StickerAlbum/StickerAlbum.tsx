/**
 * StickerAlbum — Shows all stickers, found = colorful, missing = gray silhouette.
 * Includes clear explanations for young players on how stickers work.
 */

import { ALL_STICKERS } from '@/game/stickers';
import { getWorldForLevel } from '@/game/worlds';
import styles from './StickerAlbum.module.scss';

export interface StickerAlbumProps {
  collectedStickers: string[];
  onClose: () => void;
}

/** Group stickers by their world */
function groupByWorld(stickers: typeof ALL_STICKERS) {
  const groups: Record<string, { worldName: string; worldEmoji: string; stickers: typeof ALL_STICKERS }> = {};
  for (const stk of stickers) {
    const world = getWorldForLevel(stk.levelId);
    const key = world ? String(world.id) : '0';
    if (!groups[key]) {
      groups[key] = {
        worldName: world?.name ?? 'Unknown',
        worldEmoji: world?.emoji ?? '?',
        stickers: [],
      };
    }
    groups[key].stickers.push(stk);
  }
  return Object.values(groups);
}

export function StickerAlbum({ collectedStickers, onClose }: StickerAlbumProps): JSX.Element {
  const foundCount = collectedStickers.length;
  const total = ALL_STICKERS.length;
  const groups = groupByWorld(ALL_STICKERS);

  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        <h2 className={styles.title}>Sticker Album</h2>

        {/* Progress bar */}
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${total > 0 ? (foundCount / total) * 100 : 0}%` }}
          />
        </div>
        <p className={styles.progressText}>
          {foundCount} / {total} stickers collected
        </p>

        {/* How-to explanation */}
        <div className={styles.howTo}>
          <h3 className={styles.howToTitle}>How do I get stickers?</h3>
          <ol className={styles.howToList}>
            <li>
              <strong>Wait for the sticker to appear</strong> — it pops up at a random spot on the maze after a few seconds!
            </li>
            <li>
              <strong>Hurry!</strong> You only have <strong>10 seconds</strong> before it vanishes. It will reappear elsewhere, so keep looking!
            </li>
            <li>
              <strong>Walk over it</strong> to pick it up — you&apos;ll see its actual icon glowing on the grid
            </li>
            <li>
              <strong>Win the level</strong> (collect all snacks + reach ☕) to keep it forever!
            </li>
          </ol>
          <p className={styles.howToNote}>
            If you lose or quit, you&apos;ll need to find the sticker again next time.
          </p>
        </div>

        {/* Sticker grid grouped by world */}
        {groups.map((group) => (
          <div key={group.worldName} className={styles.worldGroup}>
            <h3 className={styles.worldTitle}>
              {group.worldEmoji} {group.worldName}
            </h3>
            <div className={styles.grid}>
              {group.stickers.map((stk) => {
                const found = collectedStickers.includes(stk.id);
                const levelNum = stk.levelId % 100;
                return (
                  <div
                    key={stk.id}
                    className={`${styles.sticker} ${found ? styles.stickerFound : styles.stickerMissing}`}
                    title={
                      found
                        ? `${stk.name} — collected from Level ${levelNum}!`
                        : `Hidden in Level ${levelNum} — find ${stk.emoji} to unlock!`
                    }
                  >
                    <span className={styles.emoji}>{found ? stk.emoji : '❓'}</span>
                    <span className={styles.name}>{found ? stk.name : `Level ${levelNum}`}</span>
                    {found && <span className={styles.check}>✓</span>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {foundCount === total && (
          <p className={styles.completeMsg}>
            You collected ALL the stickers! You are a true supermarket explorer!
          </p>
        )}

        <button type="button" className={styles.closeBtn} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
