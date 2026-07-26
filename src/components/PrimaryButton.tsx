import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost' | 'danger' | 'accent';
  disabled?: boolean;
};

export function PrimaryButton({ title, onPress, variant = 'primary', disabled }: Props) {
  const ghost = variant === 'ghost';
  const danger = variant === 'danger';
  const accent = variant === 'accent';
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        ghost && styles.ghost,
        danger && styles.danger,
        accent && styles.accent,
        !ghost && !danger && !accent && styles.primary,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {!ghost && <View style={styles.shine} />}
      <Text
        style={[
          styles.text,
          (ghost || danger || accent) && styles.lightText,
          !ghost && !danger && !accent && styles.darkText,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    minWidth: 200,
    overflow: 'hidden',
    borderWidth: 1.5,
  },
  primary: {
    backgroundColor: colors.cyan,
    borderColor: colors.cyanGlow,
  },
  accent: {
    backgroundColor: colors.magenta,
    borderColor: '#F5D0FE',
  },
  danger: {
    backgroundColor: colors.danger,
    borderColor: '#FDA4AF',
  },
  ghost: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.35)',
  },
  shine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.92 },
  disabled: { opacity: 0.4 },
  text: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  darkText: { color: colors.ink },
  lightText: { color: colors.white },
});
