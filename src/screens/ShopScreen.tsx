import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';

import { NanoSkater } from '../components/NanoSkater';
import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { useLanguage } from '../i18n/LanguageContext';
import { RootStackParamList } from '../navigation/types';
import { AdsService } from '../services/adsService';
import {
  addShieldCharges,
  addWallet,
  getEquippedSkin,
  getOwnedSkins,
  getShieldCharges,
  getWallet,
  ownSkin,
  setEquippedSkin,
  SkinId,
  spendWallet,
} from '../services/progressStorage';
import { itemDesc, itemLabel, REWARD_AD_COINS, SHOP_ITEMS } from '../services/shopCatalog';
import { colors, SKIN_COLORS } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Shop'>;

export function ShopScreen({ navigation }: Props) {
  const { text, lang, rtl } = useLanguage();
  const [wallet, setWallet] = useState(0);
  const [owned, setOwned] = useState<SkinId[]>(['classic']);
  const [equipped, setEquipped] = useState<SkinId>('classic');
  const [shields, setShields] = useState(0);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const [w, o, e, s] = await Promise.all([
      getWallet(),
      getOwnedSkins(),
      getEquippedSkin(),
      getShieldCharges(),
    ]);
    setWallet(w);
    setOwned(o);
    setEquipped(e);
    setShields(s);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const buySkin = async (id: SkinId, price: number) => {
    if (owned.includes(id)) {
      await setEquippedSkin(id);
      setEquipped(id);
      return;
    }
    const next = await spendWallet(price);
    if (next == null) {
      Alert.alert(text.shopTitle, `${text.wallet}: ${wallet}`);
      return;
    }
    setWallet(next);
    const o = await ownSkin(id);
    setOwned(o);
    await setEquippedSkin(id);
    setEquipped(id);
  };

  const buyShield = async (price: number) => {
    const next = await spendWallet(price);
    if (next == null) {
      Alert.alert(text.shopTitle, `${text.wallet}: ${wallet}`);
      return;
    }
    setWallet(next);
    const s = await addShieldCharges(1);
    setShields(s);
  };

  const watchAd = async () => {
    setBusy(true);
    try {
      const result = await AdsService.showRewarded();
      if (result.rewarded) {
        const w = await addWallet(REWARD_AD_COINS);
        setWallet(w);
        Alert.alert(text.shopTitle, text.coinsGranted);
      } else {
        Alert.alert(text.shopTitle, text.adUnavailable);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScreenBackdrop accent={colors.magenta} />
      <View style={[styles.header, rtl && { flexDirection: 'row-reverse' }]}>
        <Text style={[styles.title, rtl && styles.rtl]}>{text.shopTitle}</Text>
        <Pressable onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Text style={styles.close}>{text.close}</Text>
        </Pressable>
      </View>

      <View style={styles.walletChip}>
        <Text style={[styles.wallet, rtl && styles.rtl]}>
          {text.wallet}: {wallet} · {text.shieldName}: {shields}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.list} horizontal showsHorizontalScrollIndicator={false}>
        {SHOP_ITEMS.map((item) => {
          if (item.kind === 'skin') {
            const isOwned = owned.includes(item.id);
            const isEq = equipped === item.id;
            const skin = SKIN_COLORS[item.id];
            return (
              <View key={item.id} style={[styles.card, isEq && styles.cardEquipped]}>
                <View style={styles.previewStage}>
                  <NanoSkater fill={skin.fill} rim={skin.rim} size={64} />
                </View>
                <Text style={styles.cardTitle}>{itemLabel(lang, item)}</Text>
                <Text style={styles.price}>
                  {isOwned ? (isEq ? text.equipped : text.owned) : `${item.price} ${text.coins}`}
                </Text>
                <PrimaryButton
                  title={isOwned ? (isEq ? text.equipped : text.buy) : text.buy}
                  disabled={isEq}
                  onPress={() => void buySkin(item.id, item.price)}
                />
              </View>
            );
          }
          return (
            <View key={item.id} style={styles.card}>
              <View style={[styles.previewStage, styles.shieldPreview]}>
                <NanoSkater fill={colors.shield} rim={colors.cyan} shield size={56} />
              </View>
              <Text style={styles.cardTitle}>{itemLabel(lang, item)}</Text>
              <Text style={styles.desc}>{itemDesc(lang, item)}</Text>
              <Text style={styles.price}>
                {item.price} {text.coins}
              </Text>
              <PrimaryButton title={text.buy} onPress={() => void buyShield(item.price)} />
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        {busy ? (
          <ActivityIndicator color={colors.cyan} />
        ) : (
          <PrimaryButton title={text.watchAdCoins} variant="accent" onPress={() => void watchAd()} />
        )}
        <PrimaryButton title={text.back} variant="ghost" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 1,
  },
  title: {
    color: colors.cyanGlow,
    fontSize: 26,
    fontWeight: '900',
  },
  closeBtn: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  close: {
    color: colors.muted,
    fontWeight: '700',
  },
  walletChip: {
    alignSelf: 'flex-start',
    marginVertical: 12,
    backgroundColor: 'rgba(251,191,36,0.12)',
    borderWidth: 1.5,
    borderColor: colors.gold,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    zIndex: 1,
  },
  wallet: {
    color: colors.gold,
    fontWeight: '800',
  },
  rtl: { writingDirection: 'rtl', textAlign: 'right' },
  list: {
    gap: 12,
    paddingVertical: 8,
    paddingRight: 20,
  },
  card: {
    width: 210,
    backgroundColor: 'rgba(11,18,40,0.92)',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.panelBorder,
    padding: 14,
    gap: 8,
    alignItems: 'center',
  },
  cardEquipped: {
    borderColor: colors.cyan,
  },
  previewStage: {
    width: 96,
    height: 84,
    borderRadius: 14,
    backgroundColor: 'rgba(2,4,12,0.65)',
    borderWidth: 1,
    borderColor: 'rgba(34,211,238,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shieldPreview: {
    borderColor: colors.shield,
  },
  cardTitle: {
    color: colors.white,
    fontWeight: '800',
    textAlign: 'center',
  },
  desc: {
    color: colors.muted,
    fontSize: 11,
    textAlign: 'center',
  },
  price: {
    color: colors.gold,
    fontWeight: '700',
    fontSize: 12,
  },
  footer: {
    gap: 10,
    alignItems: 'center',
    marginTop: 8,
    zIndex: 1,
  },
});
