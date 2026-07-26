import React, { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { CoinCounterHud } from '../components/CoinCounterHud';
import { EnergyBarHud } from '../components/EnergyBarHud';
import { NanoSkater } from '../components/NanoSkater';
import { TimerHud } from '../components/TimerHud';
import {
  COIN_RADIUS,
  EDGE_BAND,
  ENEMY_RADIUS,
  FACE_SPEED_EPS,
  PLAYER_RADIUS,
  PLAYER_VISUAL,
} from '../game/constants';
import { GameEnd, GameHud, TiltBoardEngine } from '../game/tiltBoardEngine';
import { useLanguage } from '../i18n/LanguageContext';
import { LevelData } from '../models/levelData';
import { SkinId } from '../services/progressStorage';
import { TiltInputService } from '../services/tiltInputService';
import { colors, SKIN_COLORS, themeForLevel } from '../theme/colors';

type Props = {
  level: LevelData;
  tiltService: TiltInputService;
  skinId: SkinId;
  shieldReady: boolean;
  paused?: boolean;
  onUseShield: () => void;
  onClose: () => void;
  onEnd: (end: GameEnd) => void;
  engineRefOut?: React.MutableRefObject<TiltBoardEngine | null>;
};

export function GameBoard({
  level,
  tiltService,
  skinId,
  shieldReady,
  paused = false,
  onUseShield,
  onClose,
  onEnd,
  engineRefOut,
}: Props) {
  const { text, rtl } = useLanguage();
  const theme = themeForLevel(level.number);
  const skin = SKIN_COLORS[skinId] ?? SKIN_COLORS.classic;

  const engineRef = useRef<TiltBoardEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new TiltBoardEngine(level);
  }
  const engine = engineRef.current;

  useEffect(() => {
    if (engineRefOut) engineRefOut.current = engine;
  }, [engine, engineRefOut]);

  const [hud, setHud] = useState<GameHud>(engine.hud());
  const [coins, setCoins] = useState(engine.coins);
  const [enemies, setEnemies] = useState(engine.enemies);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const endedRef = useRef(false);
  const pausedRef = useRef(paused);
  const rafRef = useRef<number | null>(null);
  const lastTs = useRef<number | null>(null);

  const playerX = useSharedValue(0);
  const playerY = useSharedValue(0);
  const playerOpacity = useSharedValue(1);
  const playerScale = useSharedValue(1);
  const playerAngle = useSharedValue(0);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) lastTs.current = null;
  }, [paused]);

  useEffect(() => {
    engine.setOnEnd((end) => {
      if (endedRef.current) return;
      endedRef.current = true;
      onEnd(end);
    });
    const unsub = tiltService.onTilt((x, y) => engine.setTilt(x, y));
    return () => {
      unsub();
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [engine, tiltService, onEnd]);

  useEffect(() => {
    const loop = (ts: number) => {
      if (pausedRef.current) {
        lastTs.current = null;
        rafRef.current = requestAnimationFrame(loop);
        return;
      }
      if (lastTs.current == null) lastTs.current = ts;
      const dt = Math.min(0.05, (ts - lastTs.current) / 1000);
      lastTs.current = ts;
      engine.update(dt);

      const h = engine.hud();
      playerX.value = engine.player.x;
      playerY.value = engine.player.y;
      playerOpacity.value = h.blinkVisible ? 1 : 0.28;
      playerScale.value = withTiming(h.stunned ? 0.86 : 1, { duration: 80 });

      const spd = Math.hypot(engine.velocity.x, engine.velocity.y);
      if (spd > FACE_SPEED_EPS) {
        const deg = (Math.atan2(engine.velocity.y, engine.velocity.x) * 180) / Math.PI;
        playerAngle.value = withTiming(deg, { duration: 90 });
      }

      setHud(h);
      setCoins([...engine.coins]);
      setEnemies([...engine.enemies]);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [engine, playerX, playerY, playerOpacity, playerScale, playerAngle]);

  useEffect(() => {
    if (!paused) endedRef.current = false;
  }, [paused]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ w: width, h: height });
    engine.setSize(width, height);
    playerX.value = engine.player.x;
    playerY.value = engine.player.y;
    setCoins([...engine.coins]);
    setEnemies([...engine.enemies]);
  };

  const playerStyle = useAnimatedStyle(() => {
    const half = PLAYER_VISUAL / 2;
    return {
      transform: [
        { translateX: playerX.value - half },
        { translateY: playerY.value - half },
        { rotate: `${playerAngle.value}deg` },
        { scale: playerScale.value },
      ],
      opacity: playerOpacity.value,
    };
  });

  const edgeAlpha = Math.min(0.98, 0.55 + hud.edgeIntensity * 0.45);
  const align = rtl ? 'right' : 'left';

  const activateShield = () => {
    if (!shieldReady || hud.shieldActive) return;
    onUseShield();
    engine.activateShield();
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bgDeep }]}>
      <View style={[styles.board, { backgroundColor: theme.board }]} onLayout={onLayout}>
        <FloorPattern color={theme.grid} accent={theme.accent} />

        <DangerBorder side="top" opacity={edgeAlpha} />
        <DangerBorder side="bottom" opacity={edgeAlpha} />
        <DangerBorder side="left" opacity={edgeAlpha} />
        <DangerBorder side="right" opacity={edgeAlpha} />

        {coins.map((c) => (
          <View
            key={c.id}
            style={[styles.coin, { left: c.x - COIN_RADIUS, top: c.y - COIN_RADIUS }]}
          >
            <View style={styles.coinShine} />
            <Text style={styles.coinGlyph}>◆</Text>
          </View>
        ))}

        {enemies.map((en) => (
          <View
            key={en.id}
            style={[
              styles.enemy,
              {
                left: en.x - ENEMY_RADIUS,
                top: en.y - ENEMY_RADIUS,
                backgroundColor: en.id % 2 === 0 ? colors.enemy : colors.enemyAlt,
                borderColor: en.id % 2 === 0 ? '#FDA4AF' : '#E9D5FF',
              },
            ]}
          >
            <View style={styles.enemySpike} />
            <View style={[styles.enemyEye, { left: 6 }]} />
            <View style={[styles.enemyEye, { right: 6, left: undefined }]} />
            <View style={styles.enemyMouth} />
          </View>
        ))}

        <Animated.View style={[styles.playerWrap, playerStyle]}>
          <NanoSkater
            fill={skin.fill}
            rim={skin.rim}
            shield={hud.shieldActive}
            size={PLAYER_VISUAL}
          />
        </Animated.View>

        {size.w === 0 && <Text style={styles.loading}>{text.holdSteady}</Text>}
      </View>

      <View style={styles.hud} pointerEvents="box-none">
        <View style={styles.hudPanel}>
          <View style={[styles.topRow, rtl && { flexDirection: 'row-reverse' }]}>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
            <CoinCounterHud
              levelNumber={hud.levelNumber}
              collected={hud.coinsCollected}
              required={hud.coinsRequired}
              levelLabel={text.level}
            />
            <View style={{ flex: 1 }} />
            <TimerHud secondsLeft={hud.timeLeft} label={text.timeLeft} />
          </View>

          <View style={[styles.midRow, rtl && { flexDirection: 'row-reverse' }]}>
            <EnergyBarHud energy={hud.energy} label={text.energy} align={align} />
            {hud.invincible && <StatusChip label={text.invincible} tone="cyan" />}
            {hud.stunned && <StatusChip label={text.stunned} tone="magenta" />}
            {shieldReady && (
              <Pressable
                onPress={activateShield}
                style={[styles.shieldBtn, hud.shieldActive && { opacity: 0.45 }]}
              >
                <Text style={styles.shieldBtnText}>🛡 {text.shieldName}</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      {/* Hitbox debug unused — collision still uses PLAYER_RADIUS center */}
      <View style={styles.hitboxHint} pointerEvents="none" />
    </View>
  );
}

function StatusChip({ label, tone }: { label: string; tone: 'cyan' | 'magenta' }) {
  return (
    <View
      style={[
        styles.badge,
        { borderColor: tone === 'cyan' ? colors.cyan : colors.magenta },
      ]}
    >
      <Text style={{ color: tone === 'cyan' ? colors.cyan : colors.magenta, fontWeight: '800', fontSize: 11 }}>
        {label}
      </Text>
    </View>
  );
}

function DangerBorder({
  side,
  opacity,
}: {
  side: 'top' | 'bottom' | 'left' | 'right';
  opacity: number;
}) {
  const base =
    side === 'top'
      ? styles.bandTop
      : side === 'bottom'
        ? styles.bandBottom
        : side === 'left'
          ? styles.bandLeft
          : styles.bandRight;
  return (
    <View style={[base, { opacity }]}>
      <View style={styles.bandInner} />
    </View>
  );
}

function FloorPattern({ color, accent }: { color: string; accent: string }) {
  const cells = Array.from({ length: 10 }, (_, i) => i);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.floorGlow, { backgroundColor: accent }]} />
      {cells.map((i) => (
        <View
          key={`h-${i}`}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: `${(i / 9) * 100}%`,
            height: StyleSheet.hairlineWidth,
            backgroundColor: color,
          }}
        />
      ))}
      {cells.map((i) => (
        <View
          key={`v-${i}`}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${(i / 9) * 100}%`,
            width: StyleSheet.hairlineWidth,
            backgroundColor: color,
          }}
        />
      ))}
      {cells.slice(0, 6).map((i) => (
        <View
          key={`d-${i}`}
          style={{
            position: 'absolute',
            width: 18,
            height: 18,
            borderWidth: 1.5,
            borderColor: accent,
            opacity: 0.2,
            left: `${12 + i * 14}%`,
            top: `${18 + (i % 3) * 22}%`,
            transform: [{ rotate: '45deg' }],
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  board: { flex: 1, overflow: 'hidden' },
  floorGlow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: 0.1,
    alignSelf: 'center',
    top: '25%',
    left: '35%',
  },
  hud: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 8,
    paddingHorizontal: 10,
  },
  hudPanel: {
    backgroundColor: 'rgba(5,8,22,0.55)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(34,211,238,0.28)',
    padding: 8,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  midRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: 'rgba(15,23,42,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  playerWrap: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: PLAYER_VISUAL,
    height: PLAYER_VISUAL,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coin: {
    position: 'absolute',
    width: COIN_RADIUS * 2,
    height: COIN_RADIUS * 2,
    borderRadius: COIN_RADIUS,
    backgroundColor: colors.gold,
    borderWidth: 2,
    borderColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinShine: {
    position: 'absolute',
    top: 3,
    left: 4,
    width: 6,
    height: 4,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  coinGlyph: {
    color: '#92400E',
    fontSize: 9,
    fontWeight: '900',
  },
  enemy: {
    position: 'absolute',
    width: ENEMY_RADIUS * 2,
    height: ENEMY_RADIUS * 2,
    borderRadius: 10,
    borderWidth: 2.5,
  },
  enemySpike: {
    position: 'absolute',
    top: -6,
    alignSelf: 'center',
    left: ENEMY_RADIUS - 5,
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#FEF2F2',
  },
  enemyEye: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#fff',
    top: 9,
  },
  enemyMouth: {
    position: 'absolute',
    bottom: 7,
    alignSelf: 'center',
    left: ENEMY_RADIUS - 6,
    width: 12,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  bandTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: EDGE_BAND,
    backgroundColor: colors.danger,
  },
  bandBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: EDGE_BAND,
    backgroundColor: colors.danger,
  },
  bandLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: EDGE_BAND,
    backgroundColor: colors.dangerGlow,
  },
  bandRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: EDGE_BAND,
    backgroundColor: colors.dangerGlow,
  },
  bandInner: {
    ...StyleSheet.absoluteFillObject,
    borderColor: 'rgba(255,255,255,0.35)',
    borderWidth: 1,
  },
  loading: {
    color: colors.cyan,
    alignSelf: 'center',
    marginTop: 40,
    fontWeight: '800',
  },
  badge: {
    backgroundColor: 'rgba(5,8,22,0.8)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  shieldBtn: {
    marginLeft: 'auto',
    backgroundColor: 'rgba(96,165,250,0.2)',
    borderWidth: 1.5,
    borderColor: colors.shield,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  shieldBtnText: { color: colors.shield, fontWeight: '800', fontSize: 12 },
  hitboxHint: { width: PLAYER_RADIUS * 2, height: 0 },
});
