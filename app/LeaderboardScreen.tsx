import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, HighScore } from '../types';
import { supabase } from '../lib/supabase';

type LeaderboardScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Leaderboard'>;
};

export function LeaderboardScreen({ navigation }: LeaderboardScreenProps) {
  const [scores, setScores] = useState<HighScore[]>([]);
  const [userRank, setUserRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    setLoading(true);

    if (!supabase.isAvailable()) {
      setLoading(false);
      return;
    }

    const leaderboard = await supabase.getLeaderboard(100);
    const rank = await supabase.getUserRank();

    setScores(leaderboard);
    setUserRank(rank);
    setLoading(false);
  };

  const getRankStyle = (index: number) => {
    if (index === 0) return styles.gold;
    if (index === 1) return styles.silver;
    if (index === 2) return styles.bronze;
    return {};
  };

  const getRankIcon = (index: number) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return `${index + 1}`;
  };

  const renderItem = ({ item, index }: { item: HighScore; index: number }) => (
    <View style={[styles.scoreItem, getRankStyle(index)]}>
      <View style={styles.rankContainer}>
        <Text style={styles.rankText}>{getRankIcon(index)}</Text>
      </View>
      <View style={styles.playerInfo}>
        <Text style={styles.playerName}>{item.displayName}</Text>
        <Text style={styles.levelText}>Level {item.level}</Text>
      </View>
      <Text style={styles.scoreText}>{item.score}</Text>
    </View>
  );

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
          <Text style={styles.title}>Leaderboard</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.notAvailable}>
          <Text style={styles.notAvailableIcon}>🔒</Text>
          <Text style={styles.notAvailableTitle}>
            Leaderboards Not Available
          </Text>
          <Text style={styles.notAvailableText}>
            Connect to Supabase to enable global leaderboards and compete with
            other players!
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
        <Text style={styles.title}>Leaderboard</Text>
        <TouchableOpacity onPress={loadLeaderboard} style={styles.refreshButton}>
          <Text style={styles.refreshText}>↻</Text>
        </TouchableOpacity>
      </View>

      {userRank && (
        <View style={styles.userRankContainer}>
          <Text style={styles.userRankLabel}>Your Rank</Text>
          <Text style={styles.userRankValue}>#{userRank}</Text>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFD700" />
        </View>
      ) : (
        <FlatList
          data={scores}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No scores yet!</Text>
              <Text style={styles.emptySubtext}>
                Be the first to set a high score!
              </Text>
            </View>
          }
        />
      )}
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
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2D2D4A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshText: {
    fontSize: 24,
    color: '#FFF',
  },
  userRankContainer: {
    backgroundColor: '#FFD700',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userRankLabel: {
    fontSize: 16,
    color: '#4A3728',
  },
  userRankValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4A3728',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
    paddingBottom: 40,
  },
  scoreItem: {
    backgroundColor: '#2D2D4A',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  gold: {
    backgroundColor: '#4A4428',
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  silver: {
    backgroundColor: '#3A3A4A',
    borderWidth: 2,
    borderColor: '#C0C0C0',
  },
  bronze: {
    backgroundColor: '#3A3028',
    borderWidth: 2,
    borderColor: '#CD7F32',
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rankText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  playerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  playerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  levelText: {
    fontSize: 12,
    color: '#AAA',
    marginTop: 2,
  },
  scoreText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#FFF',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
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
