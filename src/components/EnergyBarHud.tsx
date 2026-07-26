import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  energy: number;
  label?: string;
  align?: 'left' | 'right';
};

export function EnergyBarHud({ energy, label, align = 'left' }: Props) {
  const low = energy <= 0.3;
  const pct = Math.round(Math.max(0, Math.min(1, energy)) * 100);
  return (
    <View style={styles.wrap}>
      {label ? (
        <Text style={[styles.label, { textAlign: align }]}>
          {label} · {pct}%
        </Text>
      ) : null}
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${pct}%`,
              backgroundColor: low ? colors.danger : colors.green,
            },
          ]}
        />
        <View style={styles.trackShine} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4 },
  label: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '800',
  },
  track: {
    width: 150,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(5,8,22,0.85)',
    borderWidth: 1.5,
    borderColor: 'rgba(34,211,238,0.45)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 8,
  },
  trackShine: {
    position: 'absolute',
    top: 2,
    left: 6,
    right: 6,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
});
