/**
 * Game types for Crispy's Supermarket Maze
 */

/** Tile types in the map
 * W=Wall, P=Path, S=Snack, B=Bakery, C=Coffee, K=Sticker
 * S1-S5=Specific snack types (for shopping list)
 * AU/AD/AL/AR=One-way aisles (up/down/left/right)
 * DR/DG/DB=Doors (red/green/blue), KR/KG/KB=Keys
 * I=Ice floor, T1/T2/T3=Teleporter pairs
 * CAM=Security camera, F=Friendly NPC (cashier)
 * PU_SPEED/PU_BREAK/PU_FREEZE=Power-ups
 */
export type TileType =
  | 'W' | 'P' | 'S' | 'B' | 'C' | 'K'
  | 'S1' | 'S2' | 'S3' | 'S4' | 'S5'
  | 'AU' | 'AD' | 'AL' | 'AR'
  | 'DR' | 'DG' | 'DB' | 'KR' | 'KG' | 'KB'
  | 'I'
  | 'T1' | 'T2' | 'T3'
  | 'CAM' | 'F'
  | 'PU_SPEED' | 'PU_BREAK' | 'PU_FREEZE';

/** Active power-up type */
export type PowerUpType = 'speed' | 'break' | 'freeze';

/** Grid position */
export interface Position {
  row: number;
  col: number;
}

/** Direction the player last moved */
export type Direction = 'up' | 'down' | 'left' | 'right';

/** Game status */
export type GameStatus = 'playing' | 'won' | 'lost';

/** Game mode (solo or multiplayer) */
export type GameMode = 'solo' | 'coop' | 'versus';

/** What just happened on last move (for animation/sfx) */
export type MoveEvent = 'none' | 'collect' | 'bonus' | 'bump' | 'win' | 'caught';

/** Level feature flags */
export interface LevelFeatures {
  hasTimer: boolean;
  timerSeconds: number;
  hasNpc: boolean;
  npcSpeedMs: number;
  hasDarkMode: boolean;
  visibilityRadius: number;
  visibilityMin?: number;
  visibilityMax?: number;
  npcBehavior?: 'random' | 'smart';
  timerRefillOnCollect?: number;
  rotationIntervalSeconds?: number;
}

/** Star thresholds for a level */
export interface StarThresholds {
  twoStar: { maxSeconds: number };
  threeStar: { maxSeconds: number; allBakery: boolean };
}

/** A single level configuration */
export interface LevelConfig {
  id: number;
  name: string;
  description: string;
  grid: TileType[][];
  startPosition: Position;
  npcStartPosition: Position | null; /* single NPC (legacy) */
  npcStartPositions?: Position[]; /* multiple NPCs */
  stickerPosition: Position | null;
  features: LevelFeatures;
  starThresholds: StarThresholds;
  shoppingList?: TileType[];
  cameraSpawnPoints?: Position[];
  bossStartPosition?: Position; /* top-left of 2x2 boss */
  bossSpeedMs?: number;
  startPosition2?: Position; /* Player 2 spawn for multiplayer */
}

/** Full game state */
export interface GameState {
  currentLevel: number;
  playerPosition: Position;
  npcPosition: Position | null;  /* legacy single NPC */
  npcPositions: Position[];  /* all NPCs */
  collectedSnacks: number;
  collectedAt: Set<string>;
  visitedBakery: Set<string>;
  bonusPoints: number;
  totalRequiredSnacks: number;
  status: GameStatus;
  elapsedSeconds: number;
  lastEvent: MoveEvent;
  allSnacksCollected: boolean;
  stickerCollected: boolean;
  /** Dynamic sticker: current position on grid (null = not visible) */
  stickerGridPosition: Position | null;
  /** Seconds the sticker has been visible (counts up; disappears at 10) */
  stickerCountdown: number;
  comboCount: number;
  comboTimer: number;
  collectedKeys: Set<string>;
  shieldTimer: number;
  shoppingListProgress: number; /* index into the shopping list */
  penaltySeconds: number;
  bossPosition: Position | null; /* top-left corner of 2x2 boss */
  activePowerUp: PowerUpType | null;
  powerUpTimer: number; /* seconds remaining for active power-up */
  /* Multiplayer */
  gameMode: GameMode;
  player1Status: GameStatus; /* individual status for versus (P1 can be eliminated while P2 plays) */
  player2Position: Position | null;
  player2CollectedSnacks: number;
  player2CollectedAt: Set<string>;
  player2BonusPoints: number;
  player2CollectedKeys: Set<string>;
  player2ShieldTimer: number;
  player2Status: GameStatus;
  player2OnCoffee: boolean; /* is P2 standing on the coffee tile */
  player1OnCoffee: boolean; /* is P1 standing on the coffee tile */
  /** In versus, who reached coffee first to trigger win? 'p1' | 'p2' | null */
  versusWinner: 'p1' | 'p2' | null;
}
