/**
 * World configuration — groups levels into themed worlds.
 */

export interface WorldConfig {
  id: number;
  name: string;
  theme: string;       /* CSS class suffix for tile re-theming */
  emoji: string;
  levelIds: number[];  /* references to LevelConfig.id */
  musicStyle: string;  /* key for per-world music variation */
}

export const ALL_WORLDS: WorldConfig[] = [
  {
    id: 1,
    name: 'Snack Aisle',
    theme: 'snack',
    emoji: '🛒',
    levelIds: [101, 102, 103, 104],
    musicStyle: 'warm',
  },
  {
    id: 2,
    name: 'Frozen Foods',
    theme: 'frozen',
    emoji: '🧊',
    levelIds: [201, 202, 203, 204],
    musicStyle: 'chill',
  },
  {
    id: 3,
    name: 'Produce',
    theme: 'produce',
    emoji: '🥦',
    levelIds: [301, 302, 303, 304],
    musicStyle: 'garden',
  },
  {
    id: 4,
    name: 'Deli',
    theme: 'deli',
    emoji: '🥩',
    levelIds: [401, 402, 403, 404],
    musicStyle: 'sizzle',
  },
];

export function getWorldForLevel(levelId: number): WorldConfig | undefined {
  return ALL_WORLDS.find((w) => w.levelIds.includes(levelId));
}

export function getWorldById(worldId: number): WorldConfig | undefined {
  return ALL_WORLDS.find((w) => w.id === worldId);
}
