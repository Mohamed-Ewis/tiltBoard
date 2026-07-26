import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PrimaryButton } from '../components/PrimaryButton';
import { GameBoard } from '../game/GameBoard';
import { GameEnd, TiltBoardEngine } from '../game/tiltBoardEngine';
import { useLanguage } from '../i18n/LanguageContext';
import { formatShareMessage } from '../i18n/translations';
import { LevelCatalog } from '../models/levelData';
import { RootStackParamList } from '../navigation/types';
import { AdsService } from '../services/adsService';
import {
  addWallet,
  consumeShieldCharge,
  getEquippedSkin,
  getShieldCharges,
  saveHighScore,
  SkinId,
  unlockLevel,
} from '../services/progressStorage';
import { takeTiltService } from '../services/tiltSession';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

type Overlay =
  | null
  | { kind: 'lose'; reason: 'energy' | 'time'; coins: number }
  | { kind: 'busy' };

export function GameScreen({ navigation, route }: Props) {
  const { text, lang, rtl } = useLanguage();
  const { levelNumber, baseline } = route.params;
  const level = LevelCatalog.byNumber(levelNumber);
  const tiltService = useMemo(() => takeTiltService(), []);
  const navigating = useRef(false);
  const engineRef = useRef<TiltBoardEngine | null>(null);
  const revivedRef = useRef(false);
  const rewardedPending = useRef(false);

  const [skinId, setSkinId] = useState<SkinId>('classic');
  const [shieldReady, setShieldReady] = useState(false);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    tiltService.baseline = baseline;
    tiltService.start();
    return () => {
      tiltService.dispose();
    };
  }, [tiltService, baseline]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [skin, shields] = await Promise.all([getEquippedSkin(), getShieldCharges()]);
      if (!alive) return;
      setSkinId(skin);
      setShieldReady(shields > 0);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const onClose = useCallback(() => {
    navigation.popToTop();
  }, [navigation]);

  const onUseShield = useCallback(() => {
    void (async () => {
      const ok = await consumeShieldCharge();
      setShieldReady(false);
      if (!ok) return;
      const left = await getShieldCharges();
      setShieldReady(left > 0);
    })();
  }, []);

  const persistRun = useCallback(
    async (coins: number, won: boolean) => {
      await addWallet(coins);
      await saveHighScore(coins);
      if (won) await unlockLevel(levelNumber + 1);
    },
    [levelNumber],
  );

  const onEnd = useCallback(
    async (end: GameEnd) => {
      if (navigating.current || rewardedPending.current) return;

      if (end.type === 'lose' && end.reason === 'energy' && !revivedRef.current) {
        setPaused(true);
        setOverlay({ kind: 'lose', reason: 'energy', coins: end.coinsCollected });
        return;
      }

      navigating.current = true;
      await persistRun(end.coinsCollected, end.type === 'win');

      if (end.type === 'win') {
        navigation.replace('LevelComplete', {
          levelNumber,
          coinsCollected: end.coinsCollected,
        });
        return;
      }

      navigation.replace('GameOver', {
        levelNumber,
        reason: end.reason,
        coinsCollected: end.coinsCollected,
        canRevive: false,
      });
    },
    [navigation, levelNumber, persistRun],
  );

  const onRevive = async () => {
    setOverlay({ kind: 'busy' });
    rewardedPending.current = true;
    try {
      const ad = await AdsService.showRewarded();
      if (!ad.rewarded || !engineRef.current) {
        rewardedPending.current = false;
        setOverlay({
          kind: 'lose',
          reason: 'energy',
          coins: engineRef.current?.coinsCollected ?? 0,
        });
        return;
      }
      revivedRef.current = true;
      engineRef.current.revive();
      rewardedPending.current = false;
      setOverlay(null);
      setPaused(false);
    } catch {
      rewardedPending.current = false;
      setOverlay({ kind: 'lose', reason: 'energy', coins: 0 });
    }
  };

  const onGiveUp = async () => {
    if (overlay?.kind !== 'lose') return;
    navigating.current = true;
    const coins = overlay.coins;
    await persistRun(coins, false);
    navigation.replace('GameOver', {
      levelNumber,
      reason: overlay.reason,
      coinsCollected: coins,
      canRevive: false,
    });
  };

  const onShare = async () => {
    const coins = overlay?.kind === 'lose' ? overlay.coins : 0;
    await Share.share({ message: formatShareMessage(lang, coins) });
  };

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      <GameBoard
        level={level}
        tiltService={tiltService}
        skinId={skinId}
        shieldReady={shieldReady}
        paused={paused}
        onUseShield={onUseShield}
        onClose={onClose}
        onEnd={onEnd}
        engineRefOut={engineRef}
      />

      <Modal visible={overlay != null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {overlay?.kind === 'busy' ? (
              <>
                <ActivityIndicator color={colors.cyan} size="large" />
                <Text style={styles.modalTitle}>{text.adLoading}</Text>
              </>
            ) : (
              <>
                <Text style={[styles.modalTitle, rtl && styles.rtl]}>{text.gameOver}</Text>
                <Text style={[styles.modalSub, rtl && styles.rtl]}>
                  {overlay?.reason === 'energy' ? text.outOfEnergy : text.outOfTime}
                </Text>
                <Text style={styles.modalMeta}>
                  {text.score}: {overlay?.kind === 'lose' ? overlay.coins : 0}
                </Text>
                <Text style={styles.reviveHint}>{text.reviveOnce}</Text>
                <PrimaryButton
                  title={text.watchAdRevive}
                  variant="accent"
                  onPress={() => void onRevive()}
                />
                <PrimaryButton
                  title={text.shareScore}
                  variant="ghost"
                  onPress={() => void onShare()}
                />
                <PrimaryButton title={text.menu} variant="ghost" onPress={() => void onGiveUp()} />
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgDeep },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.panel,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.danger,
    padding: 22,
    gap: 12,
    alignItems: 'center',
  },
  modalTitle: {
    color: colors.white,
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },
  modalSub: {
    color: colors.muted,
    textAlign: 'center',
  },
  rtl: { writingDirection: 'rtl' },
  modalMeta: { color: colors.gold, fontWeight: '800' },
  reviveHint: { color: colors.cyan, fontSize: 12, fontWeight: '700' },
});
