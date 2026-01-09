import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Navigation } from './navigation';
import { storage } from './lib/storage';
import { audio } from './lib/audio';
import { haptics } from './lib/haptics';
import { supabase } from './lib/supabase';
import { ads } from './lib/ads';
import { iap } from './lib/iap';
import { gameEngine } from './game/engine';

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize storage first (required)
      await storage.initialize();

      // Initialize optional services (fail gracefully)
      supabase.initialize();
      haptics.initialize();
      ads.initialize();

      // Initialize async services
      await Promise.all([
        audio.initialize(),
        iap.initialize(),
        gameEngine.initialize(),
      ]);

      // Sign in anonymously if Supabase is available
      if (supabase.isAvailable()) {
        await supabase.signInAnonymously();
        // Start background sync
        supabase.processSyncQueue();
      }

      setIsReady(true);
    } catch (err) {
      console.error('Initialization error:', err);
      setError('Failed to initialize app');
      // Still allow app to run in degraded mode
      setIsReady(true);
    }
  };

  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingTitle}>Wordsmith's Workshop</Text>
        <ActivityIndicator size="large" color="#FFD700" style={styles.loader} />
        <Text style={styles.loadingText}>Loading...</Text>
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <Navigation />
      <StatusBar style="light" />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 24,
  },
  loader: {
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#AAA',
  },
});
