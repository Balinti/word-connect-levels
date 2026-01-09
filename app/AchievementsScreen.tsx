import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Achievement } from '../types';
import { storage } from '../lib/storage';
import { supabase } from '../lib/supabase';

type AchievementsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Achievements'>;
};

export function AchievementsScreen({ navigation }: AchievementsScreenProps) {
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = () => {
    const allAchievements = storage.getAchievements();
    setAchievements(allAchievements);
  };

  const unlockedCount = achievements.filter((a) => a.unlockedAt).length;

  const renderAchievement = ({
    item,
    index,
  }: {
    item: Achievement;
    index: number;
  }) => {
    const isUnlocked = !!item.unlockedAt;
    const progress = Math.min(item.progress / item.target, 1);

    return (
      <Animated.View
        entering={FadeIn.delay(index * 50)}
        style={[
          styles.achievementCard,
          isUnlocked && styles.achievementUnlocked,
        ]}
      >
        <View
          style={[
            styles.iconContainer,
            isUnlocked && styles.iconUnlocked,
          ]}
        >
          <Text style={styles.icon}>{item.icon}</Text>
        </View>

        <View style={styles.achievementInfo}>
          <Text
            style={[
              styles.achievementName,
              !isUnlocked && styles.achievementLocked,
            ]}
          >
            {item.name}
          </Text>
          <Text style={styles.achievementDescription}>{item.description}</Text>

          {!isUnlocked && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, { width: `${progress * 100}%` }]}
                />
              </View>
              <Text style={styles.progressText}>
                {item.progress}/{item.target}
              </Text>
            </View>
          )}

          {isUnlocked && item.unlockedAt && (
            <Text style={styles.unlockedDate}>
              Unlocked{' '}
              {new Date(item.unlockedAt).toLocaleDateString()}
            </Text>
          )}
        </View>

        {isUnlocked && (
          <View style={styles.checkmark}>
            <Text style={styles.checkmarkText}>✓</Text>
          </View>
        )}
      </Animated.View>
    );
  };

  if (!supabase.isAvailable()) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Achievements</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.notAvailable}>
          <Text style={styles.notAvailableIcon}>🔒</Text>
          <Text style={styles.notAvailableTitle}>
            Achievements Not Available
          </Text>
          <Text style={styles.notAvailableText}>
            Connect to Supabase to track and sync your achievements across
            devices!
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Achievements</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          {unlockedCount} / {achievements.length} Unlocked
        </Text>
        <View style={styles.summaryBar}>
          <View
            style={[
              styles.summaryFill,
              {
                width: `${(unlockedCount / achievements.length) * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      <FlatList
        data={achievements}
        renderItem={renderAchievement}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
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
  summary: {
    padding: 16,
    backgroundColor: '#2D2D4A',
    margin: 16,
    borderRadius: 12,
  },
  summaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  summaryBar: {
    height: 8,
    backgroundColor: '#444',
    borderRadius: 4,
    overflow: 'hidden',
  },
  summaryFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
  list: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 40,
  },
  achievementCard: {
    backgroundColor: '#2D2D4A',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    opacity: 0.7,
  },
  achievementUnlocked: {
    opacity: 1,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#444',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconUnlocked: {
    backgroundColor: '#4A4428',
  },
  icon: {
    fontSize: 24,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  achievementLocked: {
    color: '#AAA',
  },
  achievementDescription: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#444',
    borderRadius: 3,
    overflow: 'hidden',
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFD700',
  },
  progressText: {
    fontSize: 10,
    color: '#888',
    minWidth: 40,
  },
  unlockedDate: {
    fontSize: 10,
    color: '#4CAF50',
    marginTop: 4,
  },
  checkmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  checkmarkText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
  notAvailable: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  notAvailableIcon: {
    fontSize: 60,
    marginBottom: 16,
  },
  notAvailableTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
  },
  notAvailableText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
  },
});
