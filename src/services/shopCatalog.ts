import { Lang, t } from '../i18n/translations';
import { SkinId } from './progressStorage';

export type ShopItem =
  | {
      kind: 'skin';
      id: SkinId;
      price: number;
      nameKey: 'skinClassic' | 'skinNeon' | 'skinEmber' | 'skinToxic';
    }
  | {
      kind: 'upgrade';
      id: 'shield';
      price: number;
      nameKey: 'shieldName';
      descKey: 'shieldDesc';
    };

export const SHOP_ITEMS: ShopItem[] = [
  { kind: 'skin', id: 'classic', price: 0, nameKey: 'skinClassic' },
  { kind: 'skin', id: 'neon', price: 800, nameKey: 'skinNeon' },
  { kind: 'skin', id: 'ember', price: 1200, nameKey: 'skinEmber' },
  { kind: 'skin', id: 'toxic', price: 1200, nameKey: 'skinToxic' },
  { kind: 'upgrade', id: 'shield', price: 400, nameKey: 'shieldName', descKey: 'shieldDesc' },
];

export const REWARD_AD_COINS = 500;

export function itemLabel(lang: Lang, item: ShopItem): string {
  const dict = t(lang);
  return dict[item.nameKey];
}

export function itemDesc(lang: Lang, item: ShopItem): string | null {
  if (item.kind !== 'upgrade') return null;
  return t(lang)[item.descKey];
}
