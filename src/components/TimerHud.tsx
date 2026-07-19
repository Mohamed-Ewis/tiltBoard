import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  secondsLeft: number;
};

export function TimerHud({ secondsLeft }: Props) {
  const urgent = secondsLeft <= 5;
  const tint = urgent ? colors.red : colors.white;
  return (
    <View style={[styles.chip, urgent && { borderColor: colors.red }]}>
      <Text style={[styles.text, { color: tint }]}>{Math.ceil(secondsLeft)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15,23,42,0.55)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  text: {
    fontWeight: '800',
    fontSize: 16,
    fontVariant: ['tabular-nums'],
  },
});
