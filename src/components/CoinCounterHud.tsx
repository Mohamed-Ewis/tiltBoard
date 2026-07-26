import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  levelNumber: number;
  collected: number;
  required: number;
  levelLabel?: string;
};

export function CoinCounterHud({ levelNumber, collected, required, levelLabel }: Props) {
  const done = collected >= required;
  return (
    <View style={[styles.chip, { borderColor: done ? colors.green : colors.gold }]}>
      <View style={styles.levelBadge}>
        <Text style={styles.level}>
          {levelLabel ?? 'Lv'} {levelNumber}
        </Text>
      </View>
      <View style={styles.coinIcon}>
        <Text style={styles.coinGlyph}>◆</Text>
      </View>
      <Text style={[styles.count, done && { color: colors.green }]}>
        {collected}/{required}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(5,8,22,0.82)',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  levelBadge: {
    backgroundColor: 'rgba(34,211,238,0.18)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  level: {
    color: colors.cyanGlow,
    fontWeight: '900',
    fontSize: 12,
  },
  coinIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  coinGlyph: { color: '#92400E', fontSize: 9, fontWeight: '900' },
  count: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 14,
    fontVariant: ['tabular-nums'],
    paddingRight: 4,
  },
});
