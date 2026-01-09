// In-App Purchases Manager - Integration point for expo-in-app-purchases
// When IAP is not configured, all methods gracefully handle the absence

import { Platform } from 'react-native';
import { storage } from './storage';
import { supabase } from './supabase';
import { IAPProduct, IAP_PRODUCTS } from '../types';

// Product definitions
const PRODUCTS: IAPProduct[] = [
  {
    id: IAP_PRODUCTS.REMOVE_ADS,
    title: 'Remove Ads',
    description: 'Remove all advertisements permanently',
    price: '$2.99',
    type: 'non-consumable',
  },
  {
    id: IAP_PRODUCTS.COIN_PACK_SMALL,
    title: '500 Coins',
    description: 'A small pack of coins',
    price: '$0.99',
    type: 'consumable',
  },
  {
    id: IAP_PRODUCTS.COIN_PACK_MEDIUM,
    title: '1500 Coins',
    description: 'A medium pack of coins with 25% bonus',
    price: '$2.99',
    type: 'consumable',
  },
  {
    id: IAP_PRODUCTS.COIN_PACK_LARGE,
    title: '5000 Coins',
    description: 'A large pack of coins with 50% bonus',
    price: '$7.99',
    type: 'consumable',
  },
  {
    id: IAP_PRODUCTS.COSMETIC_BUNDLE_1,
    title: 'Scholar Bundle',
    description: 'Unlock scholar-themed tiles and backgrounds',
    price: '$3.99',
    type: 'non-consumable',
  },
  {
    id: IAP_PRODUCTS.PREMIUM_UNLOCK,
    title: 'Premium Pass',
    description: 'Unlock all premium features and exclusive daily contracts',
    price: '$9.99',
    type: 'non-consumable',
  },
];

class IAPManager {
  private isConfigured = false;
  private isConnected = false;
  private products: IAPProduct[] = [];

  async initialize(): Promise<boolean> {
    // IAP requires native configuration, check if available
    // In a real implementation, this would connect to the store
    try {
      // In real implementation:
      // await InAppPurchases.connectAsync();
      // const { results } = await InAppPurchases.getProductsAsync(
      //   PRODUCTS.map(p => p.id)
      // );
      // this.products = results.map(...);
      // this.isConnected = true;

      // For now, use placeholder products
      this.products = PRODUCTS;
      this.isConfigured = false; // Set to false since we don't have real IAP setup
      this.isConnected = false;

      console.log('IAP would initialize here');
      return false;
    } catch (error) {
      console.log('IAP not available:', error);
      this.isConfigured = false;
      return false;
    }
  }

  isAvailable(): boolean {
    return this.isConfigured && this.isConnected;
  }

  getProducts(): IAPProduct[] {
    if (!this.isAvailable()) {
      // Return placeholder products for UI display
      return PRODUCTS;
    }
    return this.products;
  }

  getProduct(productId: string): IAPProduct | undefined {
    return this.getProducts().find((p) => p.id === productId);
  }

  async purchase(productId: string): Promise<{ success: boolean; error?: string }> {
    if (!this.isAvailable()) {
      return { success: false, error: 'In-app purchases not available' };
    }

    try {
      // In real implementation:
      // await InAppPurchases.purchaseItemAsync(productId);

      // After successful purchase:
      const product = this.getProduct(productId);
      if (product) {
        if (product.type === 'non-consumable') {
          await storage.addPurchasedItem(productId);
        } else if (product.type === 'consumable') {
          // Add coins based on product
          await this.handleConsumablePurchase(productId);
        }

        // Record purchase in cloud if available
        await supabase.recordPurchase(productId, Platform.OS);
      }

      return { success: true };
    } catch (error: any) {
      console.error('Purchase failed:', error);
      return { success: false, error: error.message || 'Purchase failed' };
    }
  }

  private async handleConsumablePurchase(productId: string): Promise<void> {
    let coinsToAdd = 0;

    switch (productId) {
      case IAP_PRODUCTS.COIN_PACK_SMALL:
        coinsToAdd = 500;
        break;
      case IAP_PRODUCTS.COIN_PACK_MEDIUM:
        coinsToAdd = 1500;
        break;
      case IAP_PRODUCTS.COIN_PACK_LARGE:
        coinsToAdd = 5000;
        break;
    }

    if (coinsToAdd > 0) {
      const profile = storage.getProfile();
      await storage.updateProfile({ coins: profile.coins + coinsToAdd });
    }
  }

  async restorePurchases(): Promise<{ restored: string[]; error?: string }> {
    if (!this.isConfigured) {
      return { restored: [], error: 'In-app purchases not configured' };
    }

    try {
      // In real implementation:
      // const { results } = await InAppPurchases.getPurchaseHistoryAsync();
      // for (const purchase of results) {
      //   if (purchase.acknowledged) {
      //     await storage.addPurchasedItem(purchase.productId);
      //   }
      // }

      console.log('Would restore purchases here');
      return { restored: [] };
    } catch (error: any) {
      console.error('Restore failed:', error);
      return { restored: [], error: error.message || 'Restore failed' };
    }
  }

  hasPurchased(productId: string): boolean {
    return storage.hasPurchased(productId);
  }

  isPremium(): boolean {
    return storage.hasPurchased(IAP_PRODUCTS.PREMIUM_UNLOCK);
  }

  hasRemovedAds(): boolean {
    return storage.hasPurchased(IAP_PRODUCTS.REMOVE_ADS);
  }

  async disconnect(): Promise<void> {
    if (!this.isConnected) return;

    try {
      // In real implementation:
      // await InAppPurchases.disconnectAsync();
      this.isConnected = false;
    } catch (error) {
      console.error('Failed to disconnect IAP:', error);
    }
  }
}

export const iap = new IAPManager();
