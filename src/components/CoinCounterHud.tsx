import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  levelNumber: number;
  collected: number;
  required: number;
};

export function CoinCounterHud({ levelNumber, collected, required }: Props) {
  const done = collected >= required;
  return (
    <View style={[styles.chip, { borderColor: done ? colors.green : colors.orange }]}>
      <Text style={styles.level}>م{levelNumber}</Text>
      <View style={styles.dot} />
      <Text style={[styles.count, done && { color: colors.green }]}>
        {collected} / {required}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(15,23,42,0.55)',
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  level: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 15,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.orange,
  },
  count: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
});
