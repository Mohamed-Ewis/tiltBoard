import React, { useState } from 'react';
import { ActivityIndicator, Share, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { NanoSkater } from '../components/NanoSkater';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { useLanguage } from '../i18n/LanguageContext';
import { formatShareMessage } from '../i18n/translations';
import { RootStackParamList } from '../navigation/types';
import { AdsService } from '../services/adsService';
import { colors, SKIN_COLORS } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'LevelComplete'>;

export function LevelCompleteScreen({ navigation, route }: Props) {
  const { text, lang, rtl } = useLanguage();
  const { levelNumber, coinsCollected } = route.params;
  const [busy, setBusy] = useState(false);
  const skin = SKIN_COLORS.classic;

  const onNext = async () => {
    setBusy(true);
    try {
      await AdsService.showInterstitial();
    } finally {
      setBusy(false);
      navigation.replace('Calibration', { levelNumber: levelNumber + 1 });
    }
  };

  const onShare = async () => {
    await Share.share({ message: formatShareMessage(lang, coinsCollected) });
  };

  return (
    <View style={styles.root}>
      <ScreenBackdrop accent={colors.green} />
      <View style={styles.card}>
        <NanoSkater fill={skin.fill} rim={skin.rim} size={64} />
        <Text style={[styles.title, rtl && styles.rtl]}>{text.wellDone}</Text>
        <Text style={[styles.sub, rtl && styles.rtl]}>
          {text.levelComplete} {levelNumber}
        </Text>
        <View style={styles.scoreChip}>
          <Text style={styles.score}>
            {text.score}: {coinsCollected} {text.coins}
          </Text>
        </View>

        {busy ? (
          <ActivityIndicator color={colors.cyan} style={{ marginVertical: 12 }} />
        ) : (
          <PrimaryButton title={text.nextLevel} onPress={() => void onNext()} />
        )}
        <PrimaryButton title={text.shareScore} variant="accent" onPress={() => void onShare()} />
        <PrimaryButton
          title={text.retry}
          variant="ghost"
          onPress={() => navigation.replace('Calibration', { levelNumber })}
        />
        <PrimaryButton title={text.menu} variant="ghost" onPress={() => navigation.popToTop()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.winBg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: 'rgba(5,46,26,0.88)',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.green,
    padding: 22,
    gap: 10,
    alignItems: 'center',
  },
  title: {
    color: colors.green,
    fontSize: 34,
    fontWeight: '900',
    textAlign: 'center',
  },
  sub: {
    color: colors.muted,
    fontSize: 15,
    textAlign: 'center',
  },
  rtl: { writingDirection: 'rtl' },
  scoreChip: {
    backgroundColor: 'rgba(251,191,36,0.15)',
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 4,
  },
  score: {
    color: colors.gold,
    fontWeight: '800',
  },
});
