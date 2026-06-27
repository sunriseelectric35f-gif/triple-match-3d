import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { GameState, TileItem, CollectorSlot } from './src/types';
import {
  initLevel,
  tapTile,
  tickTimer,
  useMagnet,
  useShuffle,
  useUndo,
  SLOT_COUNT,
  BOARD_COLS,
} from './src/engine';

const { width: SW, height: SH } = Dimensions.get('window');
const TILE_SIZE = Math.floor((SW - 48) / BOARD_COLS);
const SLOT_SIZE = Math.floor((SW - 32) / SLOT_COUNT);

// ─── Tile component ─────────────────────────────────────────────────────────
function Tile({ item, onTap, disabled }: { item: TileItem; onTap: () => void; disabled: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    if (disabled) return;
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.88, duration: 60, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    onTap();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable onPress={handlePress} style={styles.tile}>
        <View style={[styles.tileInner, { shadowColor: '#000' }]}>
          <Text style={styles.tileEmoji}>{item.emoji}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Collector slot ──────────────────────────────────────────────────────────
function SlotView({ slot, glow }: { slot: CollectorSlot; glow: boolean }) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (glow) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.08, duration: 300, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 300, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulse.stopAnimation();
      pulse.setValue(1);
    }
  }, [glow]);

  return (
    <Animated.View
      style={[styles.slot, glow && styles.slotGlow, { transform: [{ scale: pulse }] }]}
    >
      {slot.item ? (
        <Text style={styles.slotEmoji}>{slot.item.emoji}</Text>
      ) : null}
    </Animated.View>
  );
}

// ─── Goal row ────────────────────────────────────────────────────────────────
function GoalRow({ game }: { game: GameState }) {
  return (
    <View style={styles.goalRow}>
      {game.goals.map(g => (
        <View key={g.id} style={[styles.goalChip, g.remaining === 0 && styles.goalDone]}>
          <Text style={styles.goalEmoji}>{g.emoji}</Text>
          <Text style={[styles.goalCount, g.remaining === 0 && styles.goalCountDone]}>
            {g.remaining === 0 ? '✓' : g.remaining}
          </Text>
        </View>
      ))}
    </View>
  );
}

// ─── HUD ─────────────────────────────────────────────────────────────────────
function HUD({ game, onShuffle, onMagnet, onUndo }: {
  game: GameState;
  onShuffle: () => void;
  onMagnet: () => void;
  onUndo: () => void;
}) {
  const timeColor = game.timeRemaining < 30 ? '#FF4136' : game.timeRemaining < 60 ? '#FF851B' : '#2ECC40';
  const mins = Math.floor(game.timeRemaining / 60);
  const secs = game.timeRemaining % 60;
  const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;

  return (
    <View style={styles.hud}>
      <View style={styles.hudLeft}>
        <Text style={styles.levelLabel}>Level {game.levelIndex + 1}</Text>
        <Text style={styles.scoreLabel}>⭐ {game.score}</Text>
      </View>
      <View style={styles.hudCenter}>
        <Text style={[styles.timer, { color: timeColor }]}>{timeStr}</Text>
      </View>
      <View style={styles.hudRight}>
        <TouchableOpacity onPress={onUndo} disabled={game.undoCount <= 0} style={styles.booster}>
          <Text style={styles.boosterEmoji}>↩️</Text>
          <Text style={styles.boosterCount}>{game.undoCount}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onMagnet} disabled={game.magnetCount <= 0} style={styles.booster}>
          <Text style={styles.boosterEmoji}>🧲</Text>
          <Text style={styles.boosterCount}>{game.magnetCount}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onShuffle} disabled={game.shuffleCount <= 0} style={styles.booster}>
          <Text style={styles.boosterEmoji}>🔀</Text>
          <Text style={styles.boosterCount}>{game.shuffleCount}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Board ───────────────────────────────────────────────────────────────────
function Board({ game, onTap }: { game: GameState; onTap: (id: string) => void }) {
  // Group tiles by layer, show top layer
  const topLayer = Math.max(0, ...game.board.map(t => t.layer));
  const visibleTiles = game.board.filter(t => t.layer === topLayer);
  const hiddenCount = game.board.filter(t => t.layer < topLayer).length;

  return (
    <View style={styles.board}>
      {hiddenCount > 0 && (
        <View style={styles.hiddenBadge}>
          <Text style={styles.hiddenText}>+{hiddenCount} hidden</Text>
        </View>
      )}
      <View style={styles.tileGrid}>
        {visibleTiles.slice(0, BOARD_COLS * 6).map(tile => (
          <Tile
            key={tile.instanceId}
            item={tile}
            onTap={() => onTap(tile.instanceId)}
            disabled={game.phase !== 'playing'}
          />
        ))}
      </View>
    </View>
  );
}

// ─── Collector bar ───────────────────────────────────────────────────────────
function CollectorBar({ game }: { game: GameState }) {
  const itemCounts: Record<string, number> = {};
  game.collector.forEach(s => {
    if (s.item) itemCounts[s.item.id] = (itemCounts[s.item.id] || 0) + 1;
  });

  return (
    <View style={styles.collector}>
      {game.collector.map(slot => (
        <SlotView
          key={slot.index}
          slot={slot}
          glow={slot.item !== null && (itemCounts[slot.item!.id] || 0) >= 2}
        />
      ))}
    </View>
  );
}

// ─── Overlay ─────────────────────────────────────────────────────────────────
function Overlay({ game, onNext, onRetry }: {
  game: GameState;
  onNext: () => void;
  onRetry: () => void;
}) {
  if (game.phase === 'playing' || game.phase === 'paused') return null;

  const win = game.phase === 'victory';
  const title = win ? '🎉 Level Complete!' : game.phase === 'defeat_time' ? '⏰ Time\'s Up!' : '😅 Board Full!';
  const stars = '⭐'.repeat(win ? Math.max(1, game.stars) : 0);

  return (
    <View style={styles.overlay}>
      <View style={styles.overlayCard}>
        <Text style={styles.overlayTitle}>{title}</Text>
        {win && <Text style={styles.overlayStars}>{stars}</Text>}
        <Text style={styles.overlayScore}>Score: {game.score}</Text>
        {win ? (
          <TouchableOpacity style={styles.primaryBtn} onPress={onNext}>
            <Text style={styles.primaryBtnText}>Next Level →</Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity style={styles.secondaryBtn} onPress={onRetry}>
          <Text style={styles.secondaryBtnText}>Retry</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [game, setGame] = useState<GameState>(() => initLevel(0));
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (game.phase === 'playing') {
      timerRef.current = setInterval(() => {
        setGame(g => tickTimer(g));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [game.phase]);

  const handleTap = useCallback((instanceId: string) => {
    setGame(g => tapTile(g, instanceId));
  }, []);

  const handleNext = () => {
    const next = levelIndex + 1;
    setLevelIndex(next);
    setGame(initLevel(next));
  };

  const handleRetry = () => {
    setGame(initLevel(levelIndex));
  };

  return (
    <SafeAreaView style={styles.root}>
      <HUD
        game={game}
        onShuffle={() => setGame(g => useShuffle(g))}
        onMagnet={() => setGame(g => useMagnet(g))}
        onUndo={() => setGame(g => useUndo(g))}
      />
      <GoalRow game={game} />
      <ScrollView contentContainerStyle={styles.boardScroll} showsVerticalScrollIndicator={false}>
        <Board game={game} onTap={handleTap} />
      </ScrollView>
      <CollectorBar game={game} />
      <Overlay game={game} onNext={handleNext} onRetry={handleRetry} />
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const BG = '#0F1117';
const CARD = '#1C1F2E';
const ACCENT = '#7C5CBF';
const ACCENT2 = '#E4B558';
const TEXT = '#F0EAD6';
const SUBTEXT = '#8A8FA8';

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },

  // HUD
  hud: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, backgroundColor: CARD, borderBottomWidth: 1, borderBottomColor: '#2A2D3E' },
  hudLeft: { flex: 1 },
  hudCenter: { flex: 1, alignItems: 'center' },
  hudRight: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 4 },
  levelLabel: { fontSize: 11, color: SUBTEXT, fontWeight: '600' },
  scoreLabel: { fontSize: 14, color: ACCENT2, fontWeight: '700' },
  timer: { fontSize: 20, fontWeight: '800', fontVariant: ['tabular-nums'] },
  booster: { alignItems: 'center', padding: 4, minWidth: 32 },
  boosterEmoji: { fontSize: 16 },
  boosterCount: { fontSize: 10, color: SUBTEXT },

  // Goals
  goalRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, padding: 8, backgroundColor: CARD },
  goalChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#252836', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: '#3A3D50' },
  goalDone: { backgroundColor: '#1A2E1A', borderColor: '#2ECC40' },
  goalEmoji: { fontSize: 16 },
  goalCount: { fontSize: 12, color: TEXT, fontWeight: '700' },
  goalCountDone: { color: '#2ECC40' },

  // Board
  boardScroll: { flexGrow: 1 },
  board: { padding: 8 },
  hiddenBadge: { alignSelf: 'center', backgroundColor: '#252836', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 6 },
  hiddenText: { fontSize: 11, color: SUBTEXT },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center' },

  // Tile
  tile: { width: TILE_SIZE - 4, height: TILE_SIZE - 4, margin: 2 },
  tileInner: {
    flex: 1, borderRadius: 10, backgroundColor: CARD,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#3A3D50',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 3, elevation: 3,
  },
  tileEmoji: { fontSize: TILE_SIZE * 0.45 },

  // Collector
  collector: { flexDirection: 'row', backgroundColor: CARD, borderTopWidth: 1, borderTopColor: '#2A2D3E', padding: 6, gap: 4, justifyContent: 'center' },
  slot: { width: SLOT_SIZE - 4, height: SLOT_SIZE, borderRadius: 8, backgroundColor: '#252836', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#3A3D50' },
  slotGlow: { borderColor: ACCENT2, shadowColor: ACCENT2, shadowOpacity: 0.6, shadowRadius: 6, elevation: 4 },
  slotEmoji: { fontSize: SLOT_SIZE * 0.45 },

  // Overlay
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  overlayCard: { backgroundColor: CARD, borderRadius: 20, padding: 28, alignItems: 'center', width: SW * 0.82, borderWidth: 1, borderColor: ACCENT },
  overlayTitle: { fontSize: 22, fontWeight: '800', color: TEXT, textAlign: 'center', marginBottom: 8 },
  overlayStars: { fontSize: 28, marginBottom: 8 },
  overlayScore: { fontSize: 16, color: SUBTEXT, marginBottom: 20 },
  primaryBtn: { backgroundColor: ACCENT, borderRadius: 12, paddingHorizontal: 28, paddingVertical: 12, marginBottom: 10, width: '100%', alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { backgroundColor: '#252836', borderRadius: 12, paddingHorizontal: 28, paddingVertical: 12, width: '100%', alignItems: 'center', borderWidth: 1, borderColor: '#3A3D50' },
  secondaryBtnText: { color: SUBTEXT, fontSize: 15, fontWeight: '600' },
});
