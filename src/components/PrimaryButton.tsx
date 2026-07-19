import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost';
};

export function PrimaryButton({ title, onPress, variant = 'primary' }: Props) {
  const ghost = variant === 'ghost';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        ghost ? styles.ghost : styles.primary,
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text style={[styles.text, ghost && styles.ghostText]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    minWidth: 200,
  },
  primary: {
    backgroundColor: colors.yellow,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  text: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  ghostText: {
    color: colors.white,
  },
});
