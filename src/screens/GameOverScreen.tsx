import React from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { useLanguage } from '../i18n/LanguageContext';
import { formatShareMessage } from '../i18n/translations';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'GameOver'>;

export function GameOverScreen({ navigation, route }: Props) {
  const { text, lang, rtl } = useLanguage();
  const { levelNumber, reason, coinsCollected } = route.params;

  const title = reason === 'energy' ? text.outOfEnergy : text.outOfTime;
  const hint = reason === 'energy' ? text.energyHint : text.timeHint;

  const onShare = async () => {
    await Share.share({ message: formatShareMessage(lang, coinsCollected) });
  };

  return (
    <View style={styles.root}>
      <ScreenBackdrop accent={colors.danger} />
      <View style={styles.card}>
        <Text style={[styles.title, rtl && styles.rtl]}>{text.gameOver}</Text>
        <Text style={[styles.sub, rtl && styles.rtl]}>{title}</Text>
        <Text style={[styles.hint, rtl && styles.rtl]}>{hint}</Text>
        <View style={styles.metaChip}>
          <Text style={styles.meta}>
            {text.level} {levelNumber} · {text.score}: {coinsCollected}
          </Text>
        </View>
        <PrimaryButton
          title={text.retry}
          onPress={() => navigation.replace('Calibration', { levelNumber })}
        />
        <PrimaryButton title={text.shareScore} variant="accent" onPress={() => void onShare()} />
        <PrimaryButton title={text.menu} onPress={() => navigation.popToTop()} variant="ghost" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.loseBg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: 'rgba(59,10,20,0.9)',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.danger,
    padding: 22,
    gap: 10,
    alignItems: 'center',
  },
  title: {
    color: colors.white,
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
  },
  sub: {
    color: colors.dangerGlow,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  hint: {
    color: colors.muted,
    fontSize: 14,
    textAlign: 'center',
  },
  rtl: { writingDirection: 'rtl' },
  metaChip: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 4,
  },
  meta: {
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '700',
  },
});
