import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, PlayerProfile } from '../types';
import { storage } from '../lib/storage';
import { supabase } from '../lib/supabase';
import { gameEngine } from '../game/engine';
import { Button } from '../components';
import { shouldRenderBanner } from '../lib/ads';
import { calculateLevel } from '../game/scoring';

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

export function HomeScreen({ navigation }: HomeScreenProps) {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [hasActiveRun, setHasActiveRun] = useState(false);
  const [isSupabaseAvailable, setIsSupabaseAvailable] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await storage.initialize();
    const currentProfile = storage.getProfile();
    setProfile(currentProfile);
    setHasActiveRun(gameEngine.hasActiveRun());
    setIsSupabaseAvailable(supabase.isAvailable());

    // Check streak
    await storage.checkAndUpdateDailyStreak();
  };

  const handlePlay = async () => {
    if (hasActiveRun) {
      // Resume existing game
      navigation.navigate('Game', {});
    } else {
      navigation.navigate('Game', { isDaily: false });
    }
  };

  const handleDailyChallenge = () => {
    navigation.navigate('Game', { isDaily: true });
  };

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const levelInfo = calculateLevel(profile.xp);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <Animated.View entering={FadeIn.delay(100)} style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Wordsmith's</Text>
            <Text style={styles.titleAccent}>Workshop</Text>
          </View>
          <Text style={styles.tagline}>Craft words. Fulfill contracts.</Text>
        </Animated.View>

        {/* Player Stats */}
        <Animated.View entering={FadeInUp.delay(200)} style={styles.statsCard}>
          <View style={styles.statRow}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Level</Text>
              <Text style={styles.statValue}>{levelInfo.level}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Coins</Text>
              <Text style={styles.statValue}>{profile.coins}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Streak</Text>
              <Text style={styles.statValue}>{profile.currentStreak}🔥</Text>
            </View>
          </View>
          <View style={styles.xpBar}>
            <View
              style={[
                styles.xpProgress,
                { width: `${(levelInfo.currentXP / levelInfo.nextLevelXP) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.xpText}>
            {levelInfo.currentXP} / {levelInfo.nextLevelXP} XP
          </Text>
        </Animated.View>

        {/* Main Actions */}
        <Animated.View entering={FadeInUp.delay(300)} style={styles.actions}>
          <Button
            title={hasActiveRun ? 'Resume Game' : 'Play'}
            onPress={handlePlay}
            size="large"
            variant="primary"
          />

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.dailyButton}
              onPress={handleDailyChallenge}
            >
              <Text style={styles.dailyIcon}>📅</Text>
              <Text style={styles.dailyText}>Daily</Text>
              <Text style={styles.dailySubtext}>Challenge</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Menu Grid */}
        <Animated.View entering={FadeInUp.delay(400)} style={styles.menuGrid}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('Shop')}
          >
            <Text style={styles.menuIcon}>🛒</Text>
            <Text style={styles.menuLabel}>Shop</Text>
          </TouchableOpacity>

          {isSupabaseAvailable && (
            <>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => navigation.navigate('Leaderboard')}
              >
                <Text style={styles.menuIcon}>🏆</Text>
                <Text style={styles.menuLabel}>Leaderboard</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => navigation.navigate('Achievements')}
              >
                <Text style={styles.menuIcon}>🎖️</Text>
                <Text style={styles.menuLabel}>Achievements</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={styles.menuIcon}>⚙️</Text>
            <Text style={styles.menuLabel}>Settings</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Stats Summary */}
        <Animated.View entering={FadeInUp.delay(500)} style={styles.summary}>
          <Text style={styles.summaryText}>
            {profile.totalGamesPlayed} games played •{' '}
            {profile.totalWordsSubmitted} words crafted
          </Text>
          <Text style={styles.summaryText}>
            High Score: {profile.highScore}
          </Text>
        </Animated.View>

        {/* Banner Ad Placeholder */}
        {shouldRenderBanner('home') && (
          <View style={styles.bannerPlaceholder}>
            <Text style={styles.bannerText}>Ad Space</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFF',
    fontSize: 18,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 20,
  },
  titleContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '300',
    color: '#F5E6D3',
  },
  titleAccent: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFD700',
    marginTop: -8,
  },
  tagline: {
    fontSize: 14,
    color: '#AAA',
    marginTop: 8,
  },
  statsCard: {
    backgroundColor: '#2D2D4A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  stat: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#444',
  },
  xpBar: {
    height: 8,
    backgroundColor: '#444',
    borderRadius: 4,
    overflow: 'hidden',
  },
  xpProgress: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
  xpText: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
    marginTop: 4,
  },
  actions: {
    marginBottom: 24,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  dailyButton: {
    backgroundColor: '#FFD700',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 100,
  },
  dailyIcon: {
    fontSize: 24,
  },
  dailyText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4A3728',
  },
  dailySubtext: {
    fontSize: 10,
    color: '#8B7355',
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  menuItem: {
    backgroundColor: '#2D2D4A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 80,
    margin: 4,
  },
  menuIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  menuLabel: {
    fontSize: 12,
    color: '#FFF',
  },
  summary: {
    alignItems: 'center',
  },
  summaryText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  bannerPlaceholder: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerText: {
    color: '#666',
    fontSize: 12,
  },
});
