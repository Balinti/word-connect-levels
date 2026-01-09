import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, IAPProduct } from '../types';
import { iap } from '../lib/iap';
import { storage } from '../lib/storage';
import { Button } from '../components';

type ShopScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Shop'>;
};

export function ShopScreen({ navigation }: ShopScreenProps) {
  const [products, setProducts] = useState<IAPProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [coins, setCoins] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const profile = storage.getProfile();
    setCoins(profile.coins);
    setProducts(iap.getProducts());
  };

  const handlePurchase = async (productId: string) => {
    if (!iap.isAvailable()) {
      Alert.alert('Coming Soon', 'In-app purchases will be available soon!');
      return;
    }

    setIsLoading(true);
    const result = await iap.purchase(productId);
    setIsLoading(false);

    if (result.success) {
      Alert.alert('Success', 'Purchase complete!');
      loadData();
    } else {
      Alert.alert('Error', result.error || 'Purchase failed');
    }
  };

  const handleRestore = async () => {
    setIsLoading(true);
    const result = await iap.restorePurchases();
    setIsLoading(false);

    if (result.restored.length > 0) {
      Alert.alert('Restored', `${result.restored.length} purchase(s) restored!`);
    } else if (result.error) {
      Alert.alert('Error', result.error);
    } else {
      Alert.alert('Info', 'No purchases to restore');
    }
  };

  const isPurchased = (productId: string) => iap.hasPurchased(productId);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Shop</Text>
        <View style={styles.coinsContainer}>
          <Text style={styles.coinsText}>{coins} 🪙</Text>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Non-consumables */}
        <Text style={styles.sectionTitle}>Premium</Text>
        {products
          .filter((p) => p.type === 'non-consumable')
          .map((product) => (
            <View key={product.id} style={styles.productCard}>
              <View style={styles.productInfo}>
                <Text style={styles.productTitle}>{product.title}</Text>
                <Text style={styles.productDescription}>
                  {product.description}
                </Text>
              </View>
              {isPurchased(product.id) ? (
                <View style={styles.purchasedBadge}>
                  <Text style={styles.purchasedText}>Owned</Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.buyButton}
                  onPress={() => handlePurchase(product.id)}
                  disabled={isLoading}
                >
                  <Text style={styles.buyButtonText}>{product.price}</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}

        {/* Consumables */}
        <Text style={styles.sectionTitle}>Coin Packs</Text>
        {products
          .filter((p) => p.type === 'consumable')
          .map((product) => (
            <View key={product.id} style={styles.productCard}>
              <View style={styles.productInfo}>
                <Text style={styles.productTitle}>{product.title}</Text>
                <Text style={styles.productDescription}>
                  {product.description}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.buyButton}
                onPress={() => handlePurchase(product.id)}
                disabled={isLoading}
              >
                <Text style={styles.buyButtonText}>{product.price}</Text>
              </TouchableOpacity>
            </View>
          ))}

        {/* Restore */}
        <View style={styles.restoreContainer}>
          <Button
            title="Restore Purchases"
            onPress={handleRestore}
            variant="outline"
            size="small"
            loading={isLoading}
          />
        </View>

        {!iap.isAvailable() && (
          <View style={styles.notAvailable}>
            <Text style={styles.notAvailableText}>
              In-app purchases are not configured. Shop functionality will be
              available after setup.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2D2D4A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backText: {
    fontSize: 24,
    color: '#FFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  coinsContainer: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  coinsText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4A3728',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginTop: 20,
    marginBottom: 12,
  },
  productCard: {
    backgroundColor: '#2D2D4A',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  productInfo: {
    flex: 1,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  productDescription: {
    fontSize: 12,
    color: '#AAA',
    marginTop: 4,
  },
  buyButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buyButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4A3728',
  },
  purchasedBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  purchasedText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
  },
  restoreContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  notAvailable: {
    backgroundColor: '#333',
    padding: 16,
    borderRadius: 8,
    marginTop: 20,
  },
  notAvailableText: {
    color: '#999',
    fontSize: 12,
    textAlign: 'center',
  },
});
