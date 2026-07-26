/**
 * AdMob placeholder service for Phase 1.
 * Wire to `react-native-google-mobile-ads` InterstitialAd / RewardedAd
 * once running a custom Expo Dev Client / production build.
 *
 * Example (when enabling the native module):
 *   import { InterstitialAd, RewardedAd, AdEventType, RewardedAdEventType } from 'react-native-google-mobile-ads';
 */

type AdResult = { shown: boolean; rewarded: boolean };

const SIMULATED_DELAY_MS = 650;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const AdsService = {
  /** Call once at app start when AdMob SDK is available. */
  async initialize(): Promise<void> {
    // Placeholder: MobileAds().initialize()
  },

  /**
   * Interstitial — trigger between levels (Next Level).
   */
  async showInterstitial(): Promise<AdResult> {
    await delay(SIMULATED_DELAY_MS);
    // Placeholder: InterstitialAd.createForAdRequest(UNIT_ID).show()
    console.log('[AdsService] Interstitial placeholder shown');
    return { shown: true, rewarded: false };
  },

  /**
   * Rewarded — free coins / revive.
   */
  async showRewarded(): Promise<AdResult> {
    await delay(SIMULATED_DELAY_MS);
    // Placeholder: RewardedAd.createForAdRequest(UNIT_ID).show()
    console.log('[AdsService] Rewarded placeholder shown — grant reward');
    return { shown: true, rewarded: true };
  },
};
