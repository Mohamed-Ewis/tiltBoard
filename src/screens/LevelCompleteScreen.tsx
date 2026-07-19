import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PrimaryButton } from '../components/PrimaryButton';
import { LevelCatalog } from '../models/levelData';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'LevelComplete'>;

export function LevelCompleteScreen({ navigation, route }: Props) {
  const { levelNumber } = route.params;
  const hasNext = LevelCatalog.hasNext(levelNumber);

  return (
    <View style={styles.root}>
      <Text style={styles.title}>أحسنت!</Text>
      <Text style={styles.sub}>أكملت المستوى {levelNumber}</Text>
      {hasNext && (
        <PrimaryButton
          title="المستوى التالي"
          onPress={() => navigation.replace('Calibration', { levelNumber: levelNumber + 1 })}
        />
      )}
      <PrimaryButton
        title="إعادة"
        onPress={() => navigation.replace('Calibration', { levelNumber })}
        variant={hasNext ? 'ghost' : 'primary'}
      />
      <PrimaryButton title="القائمة" onPress={() => navigation.popToTop()} variant="ghost" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.winBg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    padding: 24,
  },
  title: {
    color: colors.white,
    fontSize: 36,
    fontWeight: '900',
  },
  sub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    marginBottom: 12,
  },
});
