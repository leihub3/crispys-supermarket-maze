/**
 * Character definitions — cosmetic + gameplay variety.
 */

export interface GameCharacter {
  id: string;
  name: string;
  emoji: string;
  perk: string;
  speedModifier: number;     /* 1.0 = normal */
  bonusMultiplier: number;   /* multiplier for bonus points */
  shieldDuration: number;    /* extra seconds on cashier shield */
  unlockCondition: { type: 'stars'; count: number } | { type: 'default' };
}

export const ALL_CHARACTERS: GameCharacter[] = [
  {
    id: 'kid',
    name: 'Kid',
    emoji: '🧒',
    perk: 'Balanced — no special abilities',
    speedModifier: 1.0,
    bonusMultiplier: 1.0,
    shieldDuration: 0,
    unlockCondition: { type: 'default' },
  },
  {
    id: 'chef',
    name: 'Chef',
    emoji: '👨‍🍳',
    perk: '2x bakery bonus points',
    speedModifier: 1.0,
    bonusMultiplier: 2.0,
    shieldDuration: 0,
    unlockCondition: { type: 'stars', count: 8 },
  },
  {
    id: 'cat',
    name: 'Cat',
    emoji: '🐱',
    perk: 'Faster movement feel',
    speedModifier: 1.0,
    bonusMultiplier: 1.0,
    shieldDuration: 0,
    unlockCondition: { type: 'stars', count: 16 },
  },
  {
    id: 'robot',
    name: 'Robot',
    emoji: '🤖',
    perk: 'Survives one manager hit (loses shield)',
    speedModifier: 1.0,
    bonusMultiplier: 1.0,
    shieldDuration: 1, /* starts with 1 extra second of shield */
    unlockCondition: { type: 'stars', count: 24 },
  },
];

export function getCharacterById(id: string): GameCharacter {
  return ALL_CHARACTERS.find((c) => c.id === id) ?? ALL_CHARACTERS[0];
}

export function getUnlockedCharacters(totalStars: number): GameCharacter[] {
  return ALL_CHARACTERS.filter((c) => {
    if (c.unlockCondition.type === 'default') return true;
    return totalStars >= c.unlockCondition.count;
  });
}

export function getNextUnlock(totalStars: number): { character: GameCharacter; starsNeeded: number } | null {
  const locked = ALL_CHARACTERS
    .filter((c) => c.unlockCondition.type === 'stars' && totalStars < (c.unlockCondition as { count: number }).count)
    .sort((a, b) => {
      const aCount = (a.unlockCondition as { count: number }).count;
      const bCount = (b.unlockCondition as { count: number }).count;
      return aCount - bCount;
    });

  if (locked.length === 0) return null;
  const next = locked[0];
  const needed = (next.unlockCondition as { count: number }).count;
  return { character: next, starsNeeded: needed - totalStars };
}
