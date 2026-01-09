// Ads Manager - Integration point for expo-ads-admob
// When ads are not configured, all methods gracefully return without showing ads

import { Platform } from 'react-native';
import { storage } from './storage';
import { IAP_PRODUCTS } from '../types';

const ADMOB_REWARDED_ID = process.env.EXPO_PUBLIC_ADMOB_REWARDED_AD_ID;
const ADMOB_INTERSTITIAL_ID = process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_AD_ID;
const ADMOB_BANNER_ID = process.env.EXPO_PUBLIC_ADMOB_BANNER_AD_ID;

// Interstitial cooldown and rules
const INTERSTITIAL_COOLDOWN_MS = 120000; // 2 minutes
const CONTRACTS_BETWEEN_INTERSTITIALS = 3;
const FIRST_PLAY_GRACE_PERIOD_MS = 600000; // 10 minutes

interface AdState {
  lastInterstitialTime: number;
  contractsSinceLastInterstitial: number;
  firstPlayTime: number;
  lastRewardedAdTime: number;
  isInDailyFlow: boolean;
}

class AdsManager {
  private isConfigured = false;
  private state: AdState = {
    lastInterstitialTime: 0,
    contractsSinceLastInterstitial: 0,
    firstPlayTime: Date.now(),
    lastRewardedAdTime: 0,
    isInDailyFlow: false,
  };
  private rewardedAdLoaded = false;
  private interstitialAdLoaded = false;

  initialize(): boolean {
    // Check if ads are configured
    const hasRewardedId = !!ADMOB_REWARDED_ID;
    const hasInterstitialId = !!ADMOB_INTERSTITIAL_ID;

    this.isConfigured = hasRewardedId || hasInterstitialId;

    if (this.isConfigured) {
      console.log('Ads configured - would initialize AdMob here');
      // In a real implementation:
      // await AdMob.setRequestConfiguration({...});
      // await this.loadRewardedAd();
      // await this.loadInterstitialAd();
    }

    this.state.firstPlayTime = Date.now();
    return this.isConfigured;
  }

  isAvailable(): boolean {
    // Ads are not available if user purchased remove_ads
    if (storage.hasPurchased(IAP_PRODUCTS.REMOVE_ADS)) {
      return false;
    }
    return this.isConfigured;
  }

  hasRemovedAds(): boolean {
    return storage.hasPurchased(IAP_PRODUCTS.REMOVE_ADS);
  }

  // Rewarded Ads
  isRewardedAdReady(): boolean {
    if (!this.isAvailable()) return false;
    // In real implementation, check if ad is loaded
    return this.rewardedAdLoaded;
  }

  async loadRewardedAd(): Promise<void> {
    if (!this.isConfigured) return;
    // In real implementation:
    // await AdMobRewarded.requestAdAsync();
    // this.rewardedAdLoaded = true;
    console.log('Would load rewarded ad');
  }

  async showRewardedAd(
    purpose: 'retry_boost' | 'daily_bonus' | 'streak_saver' | 'hint_upgrade'
  ): Promise<{ rewarded: boolean; error?: string }> {
    if (!this.isAvailable()) {
      return { rewarded: false, error: 'Ads not available' };
    }

    // In real implementation:
    // try {
    //   await AdMobRewarded.showAdAsync();
    //   this.state.lastRewardedAdTime = Date.now();
    //   await this.loadRewardedAd(); // Pre-load next ad
    //   return { rewarded: true };
    // } catch (error) {
    //   return { rewarded: false, error: error.message };
    // }

    console.log(`Would show rewarded ad for: ${purpose}`);
    this.state.lastRewardedAdTime = Date.now();
    return { rewarded: true };
  }

  // Interstitial Ads
  isInterstitialAdReady(): boolean {
    if (!this.isAvailable()) return false;
    return this.interstitialAdLoaded;
  }

  async loadInterstitialAd(): Promise<void> {
    if (!this.isConfigured) return;
    // In real implementation:
    // await AdMobInterstitial.requestAdAsync();
    // this.interstitialAdLoaded = true;
    console.log('Would load interstitial ad');
  }

  canShowInterstitial(): boolean {
    if (!this.isAvailable()) return false;

    const now = Date.now();

    // No interstitials in first 10 minutes
    if (now - this.state.firstPlayTime < FIRST_PLAY_GRACE_PERIOD_MS) {
      return false;
    }

    // No interstitials in daily flow
    if (this.state.isInDailyFlow) {
      return false;
    }

    // No interstitials right after rewarded ad
    if (now - this.state.lastRewardedAdTime < INTERSTITIAL_COOLDOWN_MS) {
      return false;
    }

    // Cooldown between interstitials
    if (now - this.state.lastInterstitialTime < INTERSTITIAL_COOLDOWN_MS) {
      return false;
    }

    // Only show after completing N contracts
    if (this.state.contractsSinceLastInterstitial < CONTRACTS_BETWEEN_INTERSTITIALS) {
      return false;
    }

    return true;
  }

  async showInterstitial(): Promise<boolean> {
    if (!this.canShowInterstitial()) return false;

    // In real implementation:
    // try {
    //   await AdMobInterstitial.showAdAsync();
    //   this.state.lastInterstitialTime = Date.now();
    //   this.state.contractsSinceLastInterstitial = 0;
    //   await this.loadInterstitialAd();
    //   return true;
    // } catch {
    //   return false;
    // }

    console.log('Would show interstitial ad');
    this.state.lastInterstitialTime = Date.now();
    this.state.contractsSinceLastInterstitial = 0;
    return true;
  }

  // Banner Ads
  getBannerAdId(): string | null {
    if (!this.isAvailable()) return null;
    return ADMOB_BANNER_ID || null;
  }

  canShowBanner(screen: 'home' | 'results' | 'gameplay'): boolean {
    if (!this.isAvailable()) return false;

    // Banners only on Home and Results, never during gameplay
    return screen === 'home' || screen === 'results';
  }

  // State management
  onContractCompleted(): void {
    this.state.contractsSinceLastInterstitial++;
  }

  setDailyFlow(isDaily: boolean): void {
    this.state.isInDailyFlow = isDaily;
  }

  // Cleanup
  cleanup(): void {
    // In real implementation, unload ads
    this.rewardedAdLoaded = false;
    this.interstitialAdLoaded = false;
  }
}

export const ads = new AdsManager();

// Banner component placeholder
export interface BannerAdProps {
  size?: 'banner' | 'largeBanner' | 'mediumRectangle';
}

// Export a function to check if we should render banner
export function shouldRenderBanner(screen: 'home' | 'results' | 'gameplay'): boolean {
  return ads.canShowBanner(screen);
}
