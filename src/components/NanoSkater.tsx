import React from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  fill: string;
  rim: string;
  shield?: boolean;
  size?: number;
};

/**
 * Flat 2D skating avatar. Default pose faces +X (right);
 * parent should rotate so the extended front leg points along velocity.
 */
export function NanoSkater({ fill, rim, shield, size = 48 }: Props) {
  const s = size / 48;
  return (
    <View style={[styles.root, { width: 48 * s, height: 40 * s }]}>
      {shield && <View style={[styles.shield, { borderColor: colors.shield }]} />}

      {/* Skateboard */}
      <View
        style={[
          styles.board,
          {
            backgroundColor: rim,
            borderColor: fill,
            transform: [{ scale: s }],
          },
        ]}
      >
        <View style={[styles.wheel, { left: 4 }]} />
        <View style={[styles.wheel, { right: 4 }]} />
        <View style={styles.boardStripe} />
      </View>

      {/* Rear stance leg (on board) */}
      <View
        style={[
          styles.legRear,
          { backgroundColor: rim, transform: [{ scale: s }] },
        ]}
      />

      {/* Extended front leg — points along +X (movement after rotation) */}
      <View
        style={[
          styles.legFront,
          { backgroundColor: fill, borderColor: rim, transform: [{ scale: s }] },
        ]}
      >
        <View style={[styles.boot, { backgroundColor: rim }]} />
      </View>

      {/* Torso */}
      <View
        style={[
          styles.torso,
          { backgroundColor: fill, borderColor: rim, transform: [{ scale: s }] },
        ]}
      >
        <View style={[styles.scarf, { backgroundColor: colors.magenta }]} />
      </View>

      {/* Arm */}
      <View
        style={[
          styles.arm,
          {
            backgroundColor: fill,
            borderColor: rim,
            transform: [{ scale: s }, { rotate: '-18deg' }],
          },
        ]}
      />

      {/* Head */}
      <View
        style={[
          styles.head,
          { backgroundColor: fill, borderColor: rim, transform: [{ scale: s }] },
        ]}
      >
        <View style={[styles.visor, { backgroundColor: rim }]} />
        <View style={[styles.eye, { backgroundColor: colors.cyanGlow }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  shield: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    borderWidth: 2.5,
    margin: -6,
    opacity: 0.85,
  },
  board: {
    position: 'absolute',
    bottom: 2,
    width: 36,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  boardStripe: {
    position: 'absolute',
    top: 2,
    left: 6,
    right: 6,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  wheel: {
    position: 'absolute',
    bottom: -3,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#94A3B8',
    borderWidth: 1,
    borderColor: '#0F172A',
  },
  legRear: {
    position: 'absolute',
    bottom: 8,
    left: 14,
    width: 7,
    height: 12,
    borderRadius: 3,
  },
  legFront: {
    position: 'absolute',
    bottom: 10,
    left: 26,
    width: 18,
    height: 6,
    borderRadius: 3,
    borderWidth: 1.5,
  },
  boot: {
    position: 'absolute',
    right: -1,
    top: -2,
    width: 8,
    height: 9,
    borderRadius: 3,
  },
  torso: {
    position: 'absolute',
    bottom: 16,
    width: 16,
    height: 14,
    borderRadius: 5,
    borderWidth: 2,
  },
  scarf: {
    position: 'absolute',
    top: 2,
    right: -4,
    width: 8,
    height: 4,
    borderRadius: 2,
  },
  arm: {
    position: 'absolute',
    bottom: 22,
    right: 8,
    width: 12,
    height: 5,
    borderRadius: 3,
    borderWidth: 1.5,
  },
  head: {
    position: 'absolute',
    bottom: 28,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visor: {
    position: 'absolute',
    top: 1,
    width: 12,
    height: 4,
    borderRadius: 2,
    opacity: 0.85,
  },
  eye: {
    width: 3,
    height: 3,
    borderRadius: 2,
    marginTop: 2,
  },
});
