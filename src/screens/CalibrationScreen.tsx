import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '../components/PrimaryButton';
import { RootStackParamList } from '../navigation/types';
import { TiltInputService } from '../services/tiltInputService';
import { handOffTiltService } from '../services/tiltSession';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Calibration'>;

type RawXYZ = { x: number; y: number; z: number };

export function CalibrationScreen({ navigation, route }: Props) {
  const levelNumber = route.params.levelNumber;
  const tiltService = useMemo(() => new TiltInputService(), []);
  const handedOff = useRef(false);
  const [raw, setRaw] = useState<RawXYZ>({ x: 0, y: 0, z: 0 });

  useEffect(() => {
    tiltService.start();
    const unsub = tiltService.onRaw(setRaw);
    return () => {
      unsub();
      if (!handedOff.current) {
        tiltService.dispose();
      }
    };
  }, [tiltService]);

  const onCancel = () => {
    navigation.goBack();
  };

  const onStart = () => {
    const baseline = tiltService.captureBaseline();
    handedOff.current = true;
    handOffTiltService(tiltService);
    navigation.replace('Game', {
      levelNumber,
      baseline,
    });
  };

  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <Text style={styles.title}>معايرة الإمالة</Text>
        <Text style={styles.body}>
          امسك الموبايل في وضع اللعب الطبيعي، ثم اضغط ابدأ لقفل نقطة الصفر. الحركة الخفيفة داخل المنطقة
          الميتة تُتجاهل.
        </Text>
        <Text style={styles.raw}>
          {raw.x.toFixed(2)} · {raw.y.toFixed(2)} · {raw.z.toFixed(2)}
        </Text>
        <Text style={styles.note}>المستوى {levelNumber}</Text>
        <PrimaryButton title="ابدأ" onPress={onStart} />
        <PrimaryButton title="رجوع" onPress={onCancel} variant="ghost" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.brandDark,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.brandCard,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: colors.yellow,
    padding: 24,
    gap: 14,
    alignItems: 'center',
  },
  title: {
    color: colors.white,
    fontSize: 26,
    fontWeight: '900',
  },
  body: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  raw: {
    color: colors.yellow,
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  note: {
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 4,
  },
});
