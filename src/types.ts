// Exact schema from IL2CPP dump + level JSON RE

export interface LevelConfig {
  duration: number;          // seconds (120-225 typical)
  badge: 'none' | 'hard' | 'extreme';
  assist: number;            // 0-75, % chance of helpful spawn
  ease: number;              // 0-9, difficulty ease factor
  superEase: number;         // 20 or 99, super-ease threshold
  complexity: number;        // 0-9
  goals: GoalSpec[];
  board: ItemSpec[];
}

export interface GoalSpec {
  id: string;
  count: number;   // multiples of 3
}

export interface ItemSpec {
  id: string;
  count: number;   // multiples of 3
}

// Item.Type enum (from IL2CPP dump)
export type ItemType =
  | 'NORMAL'        // 0 - standard collectible
  | 'COIN'          // 1
  | 'WEEKLY'        // 2
  | 'CLOCK'         // 5 - freeze time
  | 'LIGHTNING_BOLT'// 6 - clears items from collector
  | 'ENLARGER'      // 7 - makes items bigger
  | 'MYSTERY_BOX'   // 8

// Item.Match enum
export type MatchType = 'SINGLE' | 'TRIPLE';  // 3 of same = clear

// Item.Size enum
export type ItemSize = 'SMALL' | 'MEDIUM' | 'LARGE';

export interface TileItem {
  id: string;         // e.g. "new_apple"
  instanceId: string; // unique per tile
  type: ItemType;
  size: ItemSize;
  // 3D position on board (collapsed to 2D layer for React Native)
  x: number;
  y: number;
  layer: number;      // z-stacking, higher = on top
  emoji: string;      // visual representation
}

export interface CollectorSlot {
  // From RE: SLOT_COUNT=7, SCALE=0.72, SNAPPING_DURATION=0.05s
  index: number;
  item: TileItem | null;
  order: number;       // -1 = empty
  snapping: boolean;
  merging: boolean;
}

export interface GameState {
  level: LevelConfig;
  levelIndex: number;
  board: TileItem[];       // Board.MAX_ITEMS = 306
  collector: CollectorSlot[]; // always 7 slots
  goals: GoalProgress[];
  timeRemaining: number;
  score: number;
  stars: number;
  phase: 'playing' | 'victory' | 'defeat_time' | 'defeat_full' | 'paused';
  boostersUsed: string[];
  shuffleCount: number;
  undoCount: number;
  magnetCount: number;
}

export interface GoalProgress {
  id: string;
  total: number;
  remaining: number;
  emoji: string;
}
