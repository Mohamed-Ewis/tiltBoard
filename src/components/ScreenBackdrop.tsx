import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  accent?: string;
};

/** Soft cyber backdrop: radial glow + diagonal stripes (flat 2D). */
export function ScreenBackdrop({ accent = colors.cyan }: Props) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.glowA, { backgroundColor: accent }]} />
      <View style={styles.glowB} />
      {Array.from({ length: 8 }, (_, i) => (
        <View
          key={i}
          style={[
            styles.stripe,
            {
              left: -40 + i * 90,
              backgroundColor: i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)',
            },
          ]}
        />
      ))}
      <View style={styles.topEdge} />
      <View style={styles.bottomEdge} />
    </View>
  );
}

const styles = StyleSheet.create({
  glowA: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    opacity: 0.14,
    top: '15%',
    alignSelf: 'center',
    left: '30%',
  },
  glowB: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.magenta,
    opacity: 0.08,
    bottom: '10%',
    left: '8%',
  },
  stripe: {
    position: 'absolute',
    top: -80,
    bottom: -80,
    width: 44,
    transform: [{ rotate: '18deg' }],
  },
  topEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: colors.cyan,
    opacity: 0.55,
  },
  bottomEdge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: colors.danger,
    opacity: 0.9,
  },
});
