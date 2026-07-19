import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PrimaryButton } from '../components/PrimaryButton';
import { gameOverHint, gameOverTitle } from '../models/gameOverReason';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'GameOver'>;

export function GameOverScreen({ navigation, route }: Props) {
  const { levelNumber, reason } = route.params;

  return (
    <View style={styles.root}>
      <Text style={styles.title}>{gameOverTitle(reason)}</Text>
      <Text style={styles.sub}>{gameOverHint(reason)}</Text>
      <Text style={styles.level}>المستوى {levelNumber}</Text>
      <PrimaryButton
        title="إعادة المحاولة"
        onPress={() => navigation.replace('Calibration', { levelNumber })}
      />
      <PrimaryButton title="القائمة" onPress={() => navigation.popToTop()} variant="ghost" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.loseBg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    padding: 24,
  },
  title: {
    color: colors.white,
    fontSize: 34,
    fontWeight: '900',
  },
  sub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    textAlign: 'center',
  },
  level: {
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 8,
  },
});
