import { LevelConfig, TileItem, CollectorSlot, GameState, GoalProgress } from './types';
import { getEmoji, getColor } from './items';
import levels from './levels.json';

export const LEVELS: LevelConfig[] = levels as LevelConfig[];

// RE constants from IL2CPP dump
export const SLOT_COUNT = 7;          // Collector.SLOT_COUNT
export const ITEMS_PER_MATCH = 3;     // Collector.ITEMS_PER_MATCH
export const MAX_BOARD_ITEMS = 100;   // capped for mobile perf (RE: 306 max)
export const SNAPPING_DURATION = 50;  // ms (RE: 0.05s)
export const MERGE_DURATION = 250;    // ms (RE: 0.25s)
export const BOARD_COLS = 7;
export const BOARD_ROWS = 6;

let _instanceCounter = 0;
const mkId = () => `tile_${++_instanceCounter}_${Date.now()}`;

function makeEmptySlots(): CollectorSlot[] {
  return Array.from({ length: SLOT_COUNT }, (_, i) => ({
    index: i,
    item: null,
    order: -1,
    snapping: false,
    merging: false,
  }));
}

function buildBoard(level: LevelConfig): TileItem[] {
  const tiles: TileItem[] = [];
  const boardSpec = level.board;
  
  // Expand board specs into individual tiles
  const pool: { id: string; count: number }[] = [];
  for (const spec of boardSpec) {
    for (let i = 0; i < Math.min(spec.count, MAX_BOARD_ITEMS); i++) {
      pool.push({ id: spec.id, count: 1 });
    }
  }

  // Shuffle pool (RE: Board.Shuffle uses physics-based random placement)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  // Place tiles on grid with layering
  const totalCap = Math.min(pool.length, MAX_BOARD_ITEMS);
  const cols = BOARD_COLS;
  const rows = BOARD_ROWS;
  
  for (let i = 0; i < totalCap; i++) {
    const layer = Math.floor(i / (cols * rows));
    const pos = i % (cols * rows);
    const col = pos % cols;
    const row = Math.floor(pos / cols);
    const spread = 0.25;
    
    tiles.push({
      id: pool[i].id,
      instanceId: mkId(),
      type: 'NORMAL',
      size: 'MEDIUM',
      x: col + (Math.random() - 0.5) * spread,
      y: row + (Math.random() - 0.5) * spread,
      layer,
      emoji: getEmoji(pool[i].id),
    });
  }
  
  return tiles;
}

export function initLevel(levelIndex: number): GameState {
  const level = LEVELS[Math.min(levelIndex, LEVELS.length - 1)];
  const board = buildBoard(level);
  const collector = makeEmptySlots();
  const goals: GoalProgress[] = level.goals.map(g => ({
    id: g.id,
    total: g.count,
    remaining: g.count,
    emoji: getEmoji(g.id),
  }));

  return {
    level,
    levelIndex,
    board,
    collector,
    goals,
    timeRemaining: level.duration,
    score: 0,
    stars: 0,
    phase: 'playing',
    boostersUsed: [],
    shuffleCount: 3,
    undoCount: 3,
    magnetCount: 3,
  };
}

export function tapTile(state: GameState, tileInstanceId: string): GameState {
  const tile = state.board.find(t => t.instanceId === tileInstanceId);
  if (!tile || state.phase !== 'playing') return state;

  // Check collector has a free slot
  const freeSlot = state.collector.find(s => s.item === null);
  if (!freeSlot) return state; // collector full

  // Remove from board
  const newBoard = state.board.filter(t => t.instanceId !== tileInstanceId);

  // Add to collector - insert sorted by order
  const usedOrders = state.collector.filter(s => s.item !== null).map(s => s.order);
  const nextOrder = usedOrders.length > 0 ? Math.max(...usedOrders) + 1 : 0;
  
  const newCollector = state.collector.map((s, i) => {
    if (i === freeSlot.index) {
      return { ...s, item: tile, order: nextOrder, snapping: true };
    }
    return s;
  });

  // Sort collector by order
  const sortedCollector = sortCollector(newCollector);
  
  // Check for triple match
  const { collector: afterMatch, matched, matchedId, score: matchScore } = checkMatch(sortedCollector);
  
  // Update goals
  let newGoals = state.goals;
  let newScore = state.score + matchScore;
  if (matched && matchedId) {
    newGoals = state.goals.map(g =>
      g.id === matchedId ? { ...g, remaining: Math.max(0, g.remaining - ITEMS_PER_MATCH) } : g
    );
    newScore += 100; // bonus for goal match
  }

  // Check victory (all goals complete)
  const allGoalsDone = newGoals.every(g => g.remaining === 0);
  
  // Check defeat (collector full with no match)
  const fullCount = afterMatch.filter(s => s.item !== null).length;
  const collectorFull = fullCount >= SLOT_COUNT;

  let phase: GameState['phase'] = state.phase;
  if (allGoalsDone) {
    phase = 'victory';
    const timeBonus = Math.floor(state.timeRemaining * 10);
    newScore += timeBonus;
  } else if (collectorFull) {
    phase = 'defeat_full';
  }

  return {
    ...state,
    board: newBoard,
    collector: afterMatch,
    goals: newGoals,
    score: newScore,
    phase,
    stars: calcStars(newScore, state.level),
  };
}

function sortCollector(collector: CollectorSlot[]): CollectorSlot[] {
  // Sort by order, keep empties at end
  const filled = [...collector].filter(s => s.item !== null).sort((a, b) => a.order - b.order);
  const empty = [...collector].filter(s => s.item === null);
  
  return [...filled, ...empty].map((s, i) => ({ ...s, index: i }));
}

function checkMatch(collector: CollectorSlot[]): {
  collector: CollectorSlot[];
  matched: boolean;
  matchedId: string | null;
  score: number;
} {
  // Find 3 consecutive same-id items (or any 3 of same id)
  const counts: Record<string, number[]> = {};
  collector.forEach((s, i) => {
    if (s.item) {
      if (!counts[s.item.id]) counts[s.item.id] = [];
      counts[s.item.id].push(i);
    }
  });

  for (const [id, indices] of Object.entries(counts)) {
    if (indices.length >= ITEMS_PER_MATCH) {
      // Remove the matched tiles
      const toRemove = new Set(indices.slice(0, ITEMS_PER_MATCH));
      const newCollector = collector.map((s, i) =>
        toRemove.has(i) ? { ...s, item: null, order: -1, merging: false } : s
      );
      
      return {
        collector: sortCollector(newCollector),
        matched: true,
        matchedId: id,
        score: 150,
      };
    }
  }

  return { collector, matched: false, matchedId: null, score: 0 };
}

export function tickTimer(state: GameState): GameState {
  if (state.phase !== 'playing') return state;
  const newTime = state.timeRemaining - 1;
  if (newTime <= 0) {
    return { ...state, timeRemaining: 0, phase: 'defeat_time' };
  }
  return { ...state, timeRemaining: newTime };
}

export function useShuffle(state: GameState): GameState {
  if (state.shuffleCount <= 0 || state.phase !== 'playing') return state;
  const shuffled = [...state.board];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return { ...state, board: shuffled, shuffleCount: state.shuffleCount - 1 };
}

export function useMagnet(state: GameState): GameState {
  // Pulls one matching item from board into collector
  if (state.magnetCount <= 0 || state.phase !== 'playing') return state;
  
  const filledIds = state.collector
    .filter(s => s.item !== null)
    .map(s => s.item!.id);
  
  const idCounts: Record<string, number> = {};
  for (const id of filledIds) idCounts[id] = (idCounts[id] || 0) + 1;
  
  // Find item on board that matches something in collector
  const target = state.board.find(t => idCounts[t.id] > 0 && idCounts[t.id] < 3);
  if (!target) return state;
  
  const stateAfterTap = tapTile(state, target.instanceId);
  return { ...stateAfterTap, magnetCount: state.magnetCount - 1 };
}

export function useUndo(state: GameState): GameState {
  // Removes last item from collector back to board
  if (state.undoCount <= 0 || state.phase !== 'playing') return state;
  
  const filled = state.collector.filter(s => s.item !== null);
  if (filled.length === 0) return state;
  
  const last = filled.reduce((max, s) => s.order > max.order ? s : max, filled[0]);
  const restoredTile = { ...last.item!, layer: 0 };
  
  const newCollector = state.collector.map(s =>
    s.index === last.index ? { ...s, item: null, order: -1 } : s
  );
  
  return {
    ...state,
    board: [...state.board, restoredTile],
    collector: sortCollector(newCollector),
    undoCount: state.undoCount - 1,
  };
}

function calcStars(score: number, level: LevelConfig): number {
  if (score >= level.duration * 20) return 3;
  if (score >= level.duration * 10) return 2;
  if (score > 0) return 1;
  return 0;
}
