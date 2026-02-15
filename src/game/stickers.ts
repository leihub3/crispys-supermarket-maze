/**
 * Sticker definitions — one per level.
 * Each sticker has a unique id, emoji, and the level it belongs to.
 */

export interface StickerDef {
  id: string;
  levelId: number;
  emoji: string;
  name: string;
}

export const ALL_STICKERS: StickerDef[] = [
  { id: 'stk-101', levelId: 101, emoji: '🛒', name: 'Shopping Cart' },
  { id: 'stk-102', levelId: 102, emoji: '⏰', name: 'Golden Clock' },
  { id: 'stk-103', levelId: 103, emoji: '🏃', name: 'Speed Runner' },
  { id: 'stk-104', levelId: 104, emoji: '🔦', name: 'Flashlight' },
  { id: 'stk-201', levelId: 201, emoji: '🎿', name: 'Ice Skater' },
  { id: 'stk-202', levelId: 202, emoji: '❄️', name: 'Snowflake' },
  { id: 'stk-203', levelId: 203, emoji: '🥶', name: 'Frosty' },
  { id: 'stk-204', levelId: 204, emoji: '🌨️', name: 'Blizzard' },
  /* World 3: Produce */
  { id: 'stk-301', levelId: 301, emoji: '🥬', name: 'Fresh Lettuce' },
  { id: 'stk-302', levelId: 302, emoji: '🥗', name: 'Salad Bowl' },
  { id: 'stk-303', levelId: 303, emoji: '🌻', name: 'Sunflower' },
  { id: 'stk-304', levelId: 304, emoji: '🍉', name: 'Watermelon' },
  /* World 4: Deli */
  { id: 'stk-401', levelId: 401, emoji: '🥪', name: 'Sub Sandwich' },
  { id: 'stk-402', levelId: 402, emoji: '📹', name: 'Security Cam' },
  { id: 'stk-403', levelId: 403, emoji: '🌫️', name: 'Fog Master' },
  { id: 'stk-404', levelId: 404, emoji: '🔥', name: 'Inferno Star' },
];

export function getStickerForLevel(levelId: number): StickerDef | undefined {
  return ALL_STICKERS.find((s) => s.levelId === levelId);
}
