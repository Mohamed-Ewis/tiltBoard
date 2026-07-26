import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  secondsLeft: number;
  label?: string;
};

export function TimerHud({ secondsLeft, label }: Props) {
  const urgent = secondsLeft <= 15;
  const mins = Math.floor(secondsLeft / 60);
  const secs = Math.ceil(secondsLeft % 60);
  const display = `${mins}:${secs.toString().padStart(2, '0')}`;
  const tint = urgent ? colors.danger : colors.cyanGlow;
  return (
    <View style={[styles.chip, urgent && styles.urgent]}>
      <View style={[styles.pulse, urgent && { backgroundColor: colors.danger }]} />
      <View>
        {label ? <Text style={[styles.label, { color: tint }]}>{label}</Text> : null}
        <Text style={[styles.text, { color: tint }]}>{display}</Text>
      </View>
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
    borderColor: 'rgba(34,211,238,0.4)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  urgent: {
    borderColor: colors.danger,
    backgroundColor: 'rgba(127,29,29,0.55)',
  },
  pulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.cyan,
  },
  label: {
    fontWeight: '700',
    fontSize: 9,
    opacity: 0.85,
  },
  text: {
    fontWeight: '900',
    fontSize: 16,
    fontVariant: ['tabular-nums'],
  },
});
