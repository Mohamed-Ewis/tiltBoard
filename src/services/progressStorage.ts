import AsyncStorage from '@react-native-async-storage/async-storage';

import { Lang } from '../i18n/translations';

const KEYS = {
  highestLevel: '@nanos/highestLevel',
  highScore: '@nanos/highScore',
  language: '@nanos/language',
  wallet: '@nanos/wallet',
  ownedSkins: '@nanos/ownedSkins',
  equippedSkin: '@nanos/equippedSkin',
  shieldCharges: '@nanos/shieldCharges',
} as const;

export type SkinId = 'classic' | 'neon' | 'ember' | 'toxic';

export async function getHighestLevel(): Promise<number> {
  const v = await AsyncStorage.getItem(KEYS.highestLevel);
  const n = v ? parseInt(v, 10) : 1;
  return Number.isFinite(n) && n >= 1 ? n : 1;
}

export async function unlockLevel(level: number): Promise<number> {
  const current = await getHighestLevel();
  const next = Math.max(current, level);
  await AsyncStorage.setItem(KEYS.highestLevel, String(next));
  return next;
}

export async function getHighScore(): Promise<number> {
  const v = await AsyncStorage.getItem(KEYS.highScore);
  const n = v ? parseInt(v, 10) : 0;
  return Number.isFinite(n) ? n : 0;
}

export async function saveHighScore(score: number): Promise<number> {
  const current = await getHighScore();
  const next = Math.max(current, score);
  await AsyncStorage.setItem(KEYS.highScore, String(next));
  return next;
}

export async function getLanguage(): Promise<Lang | null> {
  const v = await AsyncStorage.getItem(KEYS.language);
  if (v === 'ar' || v === 'en' || v === 'fr') return v;
  return null;
}

export async function setLanguage(lang: Lang): Promise<void> {
  await AsyncStorage.setItem(KEYS.language, lang);
}

export async function getWallet(): Promise<number> {
  const v = await AsyncStorage.getItem(KEYS.wallet);
  const n = v ? parseInt(v, 10) : 0;
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

export async function addWallet(amount: number): Promise<number> {
  const next = Math.max(0, (await getWallet()) + amount);
  await AsyncStorage.setItem(KEYS.wallet, String(next));
  return next;
}

export async function spendWallet(amount: number): Promise<number | null> {
  const current = await getWallet();
  if (current < amount) return null;
  const next = current - amount;
  await AsyncStorage.setItem(KEYS.wallet, String(next));
  return next;
}

export async function getOwnedSkins(): Promise<SkinId[]> {
  const v = await AsyncStorage.getItem(KEYS.ownedSkins);
  if (!v) return ['classic'];
  try {
    const parsed = JSON.parse(v) as SkinId[];
    return Array.isArray(parsed) && parsed.includes('classic') ? parsed : ['classic'];
  } catch {
    return ['classic'];
  }
}

export async function ownSkin(id: SkinId): Promise<SkinId[]> {
  const owned = await getOwnedSkins();
  if (!owned.includes(id)) owned.push(id);
  await AsyncStorage.setItem(KEYS.ownedSkins, JSON.stringify(owned));
  return owned;
}

export async function getEquippedSkin(): Promise<SkinId> {
  const v = await AsyncStorage.getItem(KEYS.equippedSkin);
  if (v === 'classic' || v === 'neon' || v === 'ember' || v === 'toxic') return v;
  return 'classic';
}

export async function setEquippedSkin(id: SkinId): Promise<void> {
  await AsyncStorage.setItem(KEYS.equippedSkin, id);
}

export async function getShieldCharges(): Promise<number> {
  const v = await AsyncStorage.getItem(KEYS.shieldCharges);
  const n = v ? parseInt(v, 10) : 0;
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

export async function addShieldCharges(n: number): Promise<number> {
  const next = Math.max(0, (await getShieldCharges()) + n);
  await AsyncStorage.setItem(KEYS.shieldCharges, String(next));
  return next;
}

export async function consumeShieldCharge(): Promise<boolean> {
  const current = await getShieldCharges();
  if (current <= 0) return false;
  await AsyncStorage.setItem(KEYS.shieldCharges, String(current - 1));
  return true;
}
