import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { GameBoard } from '../game/GameBoard';
import { GameEnd } from '../game/tiltBoardEngine';
import { LevelCatalog } from '../models/levelData';
import { RootStackParamList } from '../navigation/types';
import { takeTiltService } from '../services/tiltSession';

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

export function GameScreen({ navigation, route }: Props) {
  const { levelNumber, baseline } = route.params;
  const level = LevelCatalog.byNumber(levelNumber);
  const tiltService = useMemo(() => takeTiltService(), []);
  const navigating = useRef(false);

  useEffect(() => {
    tiltService.baseline = baseline;
    tiltService.start();
    return () => {
      tiltService.dispose();
    };
  }, [tiltService, baseline]);

  const onClose = useCallback(() => {
    navigation.popToTop();
  }, [navigation]);

  const onEnd = useCallback(
    (end: GameEnd) => {
      if (navigating.current) return;
      navigating.current = true;
      if (end.type === 'win') {
        navigation.replace('LevelComplete', { levelNumber });
      } else {
        navigation.replace('GameOver', { levelNumber, reason: end.reason });
      }
    },
    [navigation, levelNumber],
  );

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      <GameBoard level={level} tiltService={tiltService} onClose={onClose} onEnd={onEnd} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
