/**
 * Persistence layer — abstracts storage so a backend can replace localStorage later.
 */

/** Score record for a single level completion */
export interface LevelScore {
  time: number;
  snacks: number;
  bonus: number;
  stars: number;
}

/** All saved game data */
export interface SaveData {
  highScores: Record<string, LevelScore>;
  stars: Record<string, number>;
  unlockedCharacters: string[];
  collectedStickers: string[];
  endlessBestWave: number;
  selectedCharacter: string;
  selectedCharacter2: string; /* P2 character for multiplayer */
  dailyCompletions: string[]; /* ISO date strings */
}

/** Pluggable storage adapter — swap localStorage for a backend later */
export interface StorageAdapter {
  load(): Promise<SaveData>;
  save(data: SaveData): Promise<void>;
}

const STORAGE_KEY = 'crispys-maze-save';

function defaultSaveData(): SaveData {
  return {
    highScores: {},
    stars: {},
    unlockedCharacters: ['kid'],
    collectedStickers: [],
    endlessBestWave: 0,
    selectedCharacter: 'kid',
    selectedCharacter2: 'kid',
    dailyCompletions: [],
  };
}

/** localStorage-based adapter */
export class LocalStorageAdapter implements StorageAdapter {
  async load(): Promise<SaveData> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultSaveData();
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      return { ...defaultSaveData(), ...parsed };
    } catch {
      return defaultSaveData();
    }
  }

  async save(data: SaveData): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* storage full or unavailable — fail silently */
    }
  }
}

/** Singleton adapter instance — replace this to switch backends */
let adapter: StorageAdapter = new LocalStorageAdapter();

export function setStorageAdapter(a: StorageAdapter): void {
  adapter = a;
}

export function getStorageAdapter(): StorageAdapter {
  return adapter;
}
