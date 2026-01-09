import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  SafeAreaView,
  Text,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, GameResults } from '../types';
import { ResultsSummary, Button } from '../components';
import { ads, shouldRenderBanner } from '../lib/ads';
import { storage } from '../lib/storage';
import { gameEngine } from '../game/engine';
import { isContractComplete } from '../game/contracts';

type GameOverScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'GameOver'>;
  route: RouteProp<RootStackParamList, 'GameOver'>;
};

export function GameOverScreen({ navigation, route }: GameOverScreenProps) {
  const { results } = route.params;
  const [showingAd, setShowingAd] = useState(false);

  const contractComplete = results.medals.some(m => m.type === 'precision' && m.earned) ||
    results.wordsSubmitted.length > 0;

  const handlePlayAgain = () => {
    navigation.replace('Game', {});
  };

  const handleGoHome = async () => {
    // Try to show interstitial if conditions are met
    if (ads.canShowInterstitial()) {
      setShowingAd(true);
      await ads.showInterstitial();
      setShowingAd(false);
    }
    navigation.replace('Home');
  };

  const handleRetryWithBoost = async () => {
    const canUseFree = await storage.canUseFreeRetry();

    if (canUseFree) {
      await storage.useFreeRetry();
      await gameEngine.retryWithBonus('draft');
      navigation.replace('Game', {});
    } else if (ads.isRewardedAdReady()) {
      setShowingAd(true);
      const result = await ads.showRewardedAd('retry_boost');
      setShowingAd(false);

      if (result.rewarded) {
        await gameEngine.retryWithBonus('draft');
        navigation.replace('Game', {});
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ResultsSummary results={results} contractComplete={contractComplete} />

      <View style={styles.actions}>
        {!contractComplete && (
          <Button
            title="Retry (+1 Draft)"
            onPress={handleRetryWithBoost}
            variant="secondary"
            size="medium"
          />
        )}

        <Button
          title="Play Again"
          onPress={handlePlayAgain}
          variant="primary"
          size="large"
        />

        <Button
          title="Home"
          onPress={handleGoHome}
          variant="outline"
          size="medium"
        />
      </View>

      {/* Banner Ad Placeholder */}
      {shouldRenderBanner('results') && (
        <View style={styles.bannerPlaceholder}>
          <Text style={styles.bannerText}>Ad Space</Text>
        </View>
      )}

      {showingAd && (
        <View style={styles.adOverlay}>
          <Text style={styles.adText}>Loading ad...</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  actions: {
    padding: 20,
    gap: 12,
  },
  bannerPlaceholder: {
    height: 50,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerText: {
    color: '#666',
    fontSize: 12,
  },
  adOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  adText: {
    color: '#FFF',
    fontSize: 16,
  },
});
