/**
 * usePersistence — React hook for loading/saving game data.
 */

import { useState, useEffect, useCallback } from 'react';
import { getStorageAdapter } from '@/game/persistence';
import type { SaveData, LevelScore } from '@/game/persistence';

export function usePersistence() {
  const [saveData, setSaveData] = useState<SaveData | null>(null);

  /* Load on mount */
  useEffect(() => {
    getStorageAdapter().load().then(setSaveData);
  }, []);

  /* Persist helper */
  const persist = useCallback(async (next: SaveData) => {
    setSaveData(next);
    await getStorageAdapter().save(next);
  }, []);

  /* ---- Mutation helpers ---- */

  const saveLevelScore = useCallback(
    async (levelId: number, score: LevelScore) => {
      if (!saveData) return;
      const key = String(levelId);
      const existing = saveData.highScores[key];
      /* Only overwrite if new score is better (fewer seconds or more stars) */
      const isBetter =
        !existing || score.stars > existing.stars || score.time < existing.time;
      if (!isBetter) return;
      const next: SaveData = {
        ...saveData,
        highScores: { ...saveData.highScores, [key]: score },
        stars: {
          ...saveData.stars,
          [key]: Math.max(saveData.stars[key] ?? 0, score.stars),
        },
      };
      await persist(next);
    },
    [saveData, persist],
  );

  const addSticker = useCallback(
    async (stickerId: string) => {
      if (!saveData || saveData.collectedStickers.includes(stickerId)) return;
      const next: SaveData = {
        ...saveData,
        collectedStickers: [...saveData.collectedStickers, stickerId],
      };
      await persist(next);
    },
    [saveData, persist],
  );

  const unlockCharacter = useCallback(
    async (charId: string) => {
      if (!saveData || saveData.unlockedCharacters.includes(charId)) return;
      const next: SaveData = {
        ...saveData,
        unlockedCharacters: [...saveData.unlockedCharacters, charId],
      };
      await persist(next);
    },
    [saveData, persist],
  );

  const selectCharacter = useCallback(
    async (charId: string) => {
      if (!saveData) return;
      const next: SaveData = { ...saveData, selectedCharacter: charId };
      await persist(next);
    },
    [saveData, persist],
  );

  const selectCharacter2 = useCallback(
    async (charId: string) => {
      if (!saveData) return;
      const next: SaveData = { ...saveData, selectedCharacter2: charId };
      await persist(next);
    },
    [saveData, persist],
  );

  const setEndlessBest = useCallback(
    async (wave: number) => {
      if (!saveData || wave <= saveData.endlessBestWave) return;
      const next: SaveData = { ...saveData, endlessBestWave: wave };
      await persist(next);
    },
    [saveData, persist],
  );

  const addDailyCompletion = useCallback(
    async (dateStr: string) => {
      if (!saveData || saveData.dailyCompletions.includes(dateStr)) return;
      const next: SaveData = {
        ...saveData,
        dailyCompletions: [...saveData.dailyCompletions, dateStr],
      };
      await persist(next);
    },
    [saveData, persist],
  );

  const getTotalStars = useCallback((): number => {
    if (!saveData) return 0;
    return Object.values(saveData.stars).reduce((sum, s) => sum + s, 0);
  }, [saveData]);

  return {
    saveData,
    isLoaded: saveData !== null,
    saveLevelScore,
    addSticker,
    unlockCharacter,
    selectCharacter,
    selectCharacter2,
    setEndlessBest,
    addDailyCompletion,
    getTotalStars,
  };
}
