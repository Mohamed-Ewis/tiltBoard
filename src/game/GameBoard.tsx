import React, { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';

import { CoinCounterHud } from '../components/CoinCounterHud';
import { EnergyBarHud } from '../components/EnergyBarHud';
import { TimerHud } from '../components/TimerHud';
import { COIN_RADIUS, EDGE_BAND, PLAYER_RADIUS } from '../game/constants';
import { GameEnd, GameHud, TiltBoardEngine } from '../game/tiltBoardEngine';
import { LevelData } from '../models/levelData';
import { TiltInputService } from '../services/tiltInputService';
import { colors } from '../theme/colors';

type Props = {
  level: LevelData;
  tiltService: TiltInputService;
  onClose: () => void;
  onEnd: (end: GameEnd) => void;
};

export function GameBoard({ level, tiltService, onClose, onEnd }: Props) {
  const engineRef = useRef<TiltBoardEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new TiltBoardEngine(level);
  }
  const engine = engineRef.current;

  const [hud, setHud] = useState<GameHud>(engine.hud());
  const [player, setPlayer] = useState(engine.player);
  const [coins, setCoins] = useState(engine.coins);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const endedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTs = useRef<number | null>(null);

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
      if (endedRef.current) return;
      if (lastTs.current == null) lastTs.current = ts;
      const dt = Math.min(0.05, (ts - lastTs.current) / 1000);
      lastTs.current = ts;
      engine.update(dt);
      setHud(engine.hud());
      setPlayer({ ...engine.player });
      setCoins([...engine.coins]);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [engine]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ w: width, h: height });
    engine.setSize(width, height);
    setPlayer({ ...engine.player });
    setCoins([...engine.coins]);
  };

  const edgeAlpha = Math.min(0.86, (40 + hud.edgeIntensity * 160) / 255);
  const showEdge = hud.edgeIntensity > 0.01;

  return (
    <View style={styles.root}>
      <View style={styles.board} onLayout={onLayout}>
        {showEdge && (
          <>
            <View style={[styles.bandTop, { opacity: edgeAlpha }]} />
            <View style={[styles.bandBottom, { opacity: edgeAlpha }]} />
            <View style={[styles.bandLeft, { opacity: edgeAlpha }]} />
            <View style={[styles.bandRight, { opacity: edgeAlpha }]} />
          </>
        )}

        {coins.map((c) => (
          <View
            key={c.id}
            style={[
              styles.coin,
              {
                left: c.x - COIN_RADIUS,
                top: c.y - COIN_RADIUS,
              },
            ]}
          >
            <View style={styles.coinCore} />
          </View>
        ))}

        <View
          style={[
            styles.player,
            {
              left: player.x - PLAYER_RADIUS,
              top: player.y - PLAYER_RADIUS,
            },
          ]}
        >
          <View style={[styles.wheel, { left: PLAYER_RADIUS * 0.45 - 6, top: PLAYER_RADIUS * 1.15 - 6 }]} />
          <View style={[styles.wheel, { left: PLAYER_RADIUS * 1.55 - 6, top: PLAYER_RADIUS * 1.15 - 6 }]} />
        </View>

        {size.w === 0 && <Text style={styles.loading}>...</Text>}
      </View>

      <View style={styles.hud} pointerEvents="box-none">
        <View style={styles.topRow}>
          <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
          <CoinCounterHud
            levelNumber={hud.levelNumber}
            collected={hud.coinsCollected}
            required={hud.coinsRequired}
          />
          <View style={{ flex: 1 }} />
          <TimerHud secondsLeft={hud.timeLeft} />
        </View>
        <EnergyBarHud energy={hud.energy} />
      </View>

      <View style={styles.pad}>
        <View style={styles.padRow}>
          <PadBtn
            label="▲"
            onPressIn={() => engine.setDebugKey('up', true)}
            onPressOut={() => engine.setDebugKey('up', false)}
          />
        </View>
        <View style={styles.padRow}>
          <PadBtn
            label="◀"
            onPressIn={() => engine.setDebugKey('left', true)}
            onPressOut={() => engine.setDebugKey('left', false)}
          />
          <PadBtn
            label="▼"
            onPressIn={() => engine.setDebugKey('down', true)}
            onPressOut={() => engine.setDebugKey('down', false)}
          />
          <PadBtn
            label="▶"
            onPressIn={() => engine.setDebugKey('right', true)}
            onPressOut={() => engine.setDebugKey('right', false)}
          />
        </View>
      </View>
    </View>
  );
}

function PadBtn({
  label,
  onPressIn,
  onPressOut,
}: {
  label: string;
  onPressIn: () => void;
  onPressOut: () => void;
}) {
  return (
    <Pressable
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={({ pressed }) => [styles.padBtn, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.padLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.ink,
  },
  board: {
    flex: 1,
    backgroundColor: colors.board,
    overflow: 'hidden',
  },
  hud: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 48,
    paddingHorizontal: 12,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(15,23,42,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  player: {
    position: 'absolute',
    width: PLAYER_RADIUS * 2,
    height: PLAYER_RADIUS * 2,
    borderRadius: PLAYER_RADIUS,
    backgroundColor: colors.yellow,
    borderWidth: 3,
    borderColor: colors.playerRim,
  },
  wheel: {
    position: 'absolute',
    width: PLAYER_RADIUS * 0.56,
    height: PLAYER_RADIUS * 0.56,
    borderRadius: PLAYER_RADIUS,
    backgroundColor: colors.playerRim,
  },
  coin: {
    position: 'absolute',
    width: COIN_RADIUS * 2,
    height: COIN_RADIUS * 2,
    borderRadius: COIN_RADIUS,
    backgroundColor: colors.orange,
    borderWidth: 2.5,
    borderColor: colors.orangeRing,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinCore: {
    width: COIN_RADIUS * 1.1,
    height: COIN_RADIUS * 1.1,
    borderRadius: COIN_RADIUS,
    backgroundColor: colors.yellow,
  },
  bandTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: EDGE_BAND,
    backgroundColor: colors.red,
  },
  bandBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: EDGE_BAND,
    backgroundColor: colors.red,
  },
  bandLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: EDGE_BAND,
    backgroundColor: colors.red,
  },
  bandRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: EDGE_BAND,
    backgroundColor: colors.red,
  },
  loading: {
    color: colors.white,
    alignSelf: 'center',
    marginTop: 40,
  },
  pad: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    opacity: 0.55,
    gap: 6,
  },
  padRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  padBtn: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: 'rgba(15,23,42,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  padLabel: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '700',
  },
});
