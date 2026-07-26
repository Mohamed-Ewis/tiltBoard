import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { NanoSkater } from '../components/NanoSkater';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { useLanguage } from '../i18n/LanguageContext';
import { RootStackParamList } from '../navigation/types';
import { TiltInputService } from '../services/tiltInputService';
import { handOffTiltService } from '../services/tiltSession';
import { colors, SKIN_COLORS } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Calibration'>;

type RawXYZ = { x: number; y: number; z: number };

export function CalibrationScreen({ navigation, route }: Props) {
  const { text, rtl } = useLanguage();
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

  const skin = SKIN_COLORS.classic;
  const tiltPreview = Math.max(-18, Math.min(18, (raw.y - 0) * 40));

  return (
    <View style={styles.root}>
      <ScreenBackdrop accent={colors.gold} />
      <View style={[styles.row, rtl && { flexDirection: 'row-reverse' }]}>
        <View style={styles.previewCard}>
          <View style={{ transform: [{ rotate: `${tiltPreview}deg` }] }}>
            <NanoSkater fill={skin.fill} rim={skin.rim} size={72} />
          </View>
          <Text style={styles.previewHint}>{text.holdSteady}</Text>
        </View>

        <View style={styles.card}>
          <Text style={[styles.title, rtl && styles.rtl]}>{text.calibrate}</Text>
          <Text style={[styles.body, rtl && styles.rtl]}>{text.calibrateBody}</Text>

          <View style={styles.meter}>
            <View style={styles.meterTrack}>
              <View
                style={[
                  styles.meterFill,
                  { width: `${Math.min(100, Math.abs(raw.x) * 40 + Math.abs(raw.y) * 40)}%` },
                ]}
              />
            </View>
            <Text style={styles.raw}>
              {raw.x.toFixed(2)} · {raw.y.toFixed(2)} · {raw.z.toFixed(2)}
            </Text>
          </View>

          <Text style={styles.note}>
            {text.level} {levelNumber}
          </Text>
          <PrimaryButton title={text.start} onPress={onStart} />
          <PrimaryButton title={text.back} onPress={onCancel} variant="ghost" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    maxWidth: 720,
    width: '100%',
    justifyContent: 'center',
  },
  previewCard: {
    width: 150,
    height: 180,
    borderRadius: 18,
    backgroundColor: 'rgba(11,18,40,0.9)',
    borderWidth: 2,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  previewHint: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  card: {
    flex: 1,
    maxWidth: 420,
    backgroundColor: 'rgba(11,18,40,0.92)',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.cyan,
    padding: 22,
    gap: 12,
    alignItems: 'center',
  },
  title: {
    color: colors.cyanGlow,
    fontSize: 24,
    fontWeight: '900',
    textAlign: 'center',
  },
  body: {
    color: colors.muted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
  },
  rtl: { writingDirection: 'rtl' },
  meter: { width: '100%', gap: 8, alignItems: 'center' },
  meterTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    backgroundColor: colors.cyan,
    borderRadius: 4,
  },
  raw: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  note: {
    color: 'rgba(255,255,255,0.65)',
    marginBottom: 2,
    fontWeight: '700',
  },
});
