import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { NanoSkater } from '../components/NanoSkater';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { useLanguage } from '../i18n/LanguageContext';
import { LANG_LABELS } from '../i18n/translations';
import { RootStackParamList } from '../navigation/types';
import { getEquippedSkin, getHighestLevel, getHighScore, getWallet } from '../services/progressStorage';
import { colors, SKIN_COLORS } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'MainMenu'>;

export function MainMenuScreen({ navigation }: Props) {
  const { text, lang, cycleLang, rtl } = useLanguage();
  const [highest, setHighest] = useState(1);
  const [highScore, setHighScore] = useState(0);
  const [wallet, setWallet] = useState(0);
  const [skinId, setSkinId] = useState('classic');

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      (async () => {
        const [h, s, w, skin] = await Promise.all([
          getHighestLevel(),
          getHighScore(),
          getWallet(),
          getEquippedSkin(),
        ]);
        if (!alive) return;
        setHighest(h);
        setHighScore(s);
        setWallet(w);
        setSkinId(skin);
      })();
      return () => {
        alive = false;
      };
    }, []),
  );

  const canContinue = highest > 1;
  const skin = SKIN_COLORS[skinId] ?? SKIN_COLORS.classic;

  return (
    <View style={styles.root}>
      <ScreenBackdrop />

      <View style={[styles.langRow, rtl && { flexDirection: 'row-reverse' }]}>
        <Pressable onPress={cycleLang} style={styles.langBtn}>
          <Text style={styles.langText}>
            🌐 {text.language}: {LANG_LABELS[lang]}
          </Text>
        </Pressable>
        <View style={styles.walletChip}>
          <View style={styles.walletDot} />
          <Text style={styles.wallet}>
            {text.wallet}: {wallet}
          </Text>
        </View>
      </View>

      <View style={[styles.layout, rtl && { flexDirection: 'row-reverse' }]}>
        <View style={styles.heroCard}>
          <View style={styles.heroRing} />
          <View style={styles.skaterStage}>
            <NanoSkater fill={skin.fill} rim={skin.rim} size={88} />
          </View>
          <Text style={styles.heroCaption}>NANO</Text>
        </View>

        <View style={styles.content}>
          <Text style={[styles.brand, rtl && styles.rtlText]}>{text.appName}</Text>
          <Text style={[styles.tagline, rtl && styles.rtlText]}>{text.tagline}</Text>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>{text.highScore}</Text>
              <Text style={styles.statValue}>{highScore}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statLabel}>{text.level}</Text>
              <Text style={styles.statValue}>{highest}</Text>
            </View>
          </View>

          <PrimaryButton
            title={text.startGame}
            onPress={() => navigation.navigate('Calibration', { levelNumber: 1 })}
          />
          {canContinue && (
            <PrimaryButton
              title={`${text.continueGame} · ${text.level} ${highest}`}
              variant="accent"
              onPress={() => navigation.navigate('Calibration', { levelNumber: highest })}
            />
          )}
          <PrimaryButton title={text.shop} variant="ghost" onPress={() => navigation.navigate('Shop')} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: 'center',
  },
  langRow: {
    position: 'absolute',
    top: 12,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  langBtn: {
    backgroundColor: 'rgba(34,211,238,0.12)',
    borderWidth: 1.5,
    borderColor: colors.cyan,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  langText: {
    color: colors.cyan,
    fontWeight: '800',
    fontSize: 13,
  },
  walletChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(251,191,36,0.12)',
    borderWidth: 1.5,
    borderColor: colors.gold,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  walletDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.gold,
  },
  wallet: {
    color: colors.gold,
    fontWeight: '800',
  },
  layout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    paddingHorizontal: 28,
  },
  heroCard: {
    width: 160,
    height: 180,
    borderRadius: 20,
    backgroundColor: 'rgba(11,18,40,0.85)',
    borderWidth: 2,
    borderColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroRing: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 2,
    borderColor: 'rgba(232,121,249,0.45)',
  },
  skaterStage: {
    transform: [{ rotate: '-18deg' }],
  },
  heroCaption: {
    marginTop: 10,
    color: colors.magenta,
    fontWeight: '900',
    letterSpacing: 3,
    fontSize: 12,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    maxWidth: 360,
  },
  brand: {
    color: colors.cyanGlow,
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  tagline: {
    color: colors.muted,
    fontSize: 13,
    marginBottom: 4,
    textAlign: 'center',
  },
  rtlText: {
    writingDirection: 'rtl',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(11,18,40,0.75)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.panelBorder,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 4,
    gap: 14,
  },
  stat: { alignItems: 'center', minWidth: 70 },
  statLabel: { color: colors.muted, fontSize: 10, fontWeight: '700' },
  statValue: { color: colors.gold, fontSize: 18, fontWeight: '900' },
  statDivider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.15)' },
});
