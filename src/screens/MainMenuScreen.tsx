import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PrimaryButton } from '../components/PrimaryButton';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'MainMenu'>;

export function MainMenuScreen({ navigation }: Props) {
  return (
    <View style={styles.root}>
      <View style={styles.topStrip} />
      <View style={styles.content}>
        <Text style={styles.brand}>Tilt Board</Text>
        <Text style={styles.tagline}>أمل الجهاز واجمع الكوينز</Text>
        <PrimaryButton title="العب" onPress={() => navigation.navigate('Calibration', { levelNumber: 1 })} />
      </View>
      <View style={styles.bottomStrip} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.brand,
  },
  topStrip: {
    height: 28,
    backgroundColor: colors.yellow,
  },
  bottomStrip: {
    height: 28,
    backgroundColor: colors.red,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 24,
  },
  brand: {
    color: colors.white,
    fontSize: 42,
    fontWeight: '900',
  },
  tagline: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    marginBottom: 12,
    textAlign: 'center',
  },
});
