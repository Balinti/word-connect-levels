import React from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import Animated, { FadeInUp, FadeIn } from 'react-native-reanimated';
import { GameResults } from '../types';
import { MedalRow } from './MedalRow';
import { LearnCard } from './LearnCard';

interface ResultsSummaryProps {
  results: GameResults;
  contractComplete: boolean;
}

export function ResultsSummary({ results, contractComplete }: ResultsSummaryProps) {
  const earnedMedals = results.medals.filter((m) => m.earned);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View
        entering={FadeInUp.delay(100).springify()}
        style={styles.header}
      >
        <Text style={styles.title}>
          {contractComplete ? 'Contract Complete!' : 'Run Ended'}
        </Text>
        <Text style={styles.subtitle}>
          {contractComplete
            ? 'Well done, Wordsmith!'
            : 'Keep practicing!'}
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(200).springify()}
        style={styles.scoreCard}
      >
        <Text style={styles.scoreLabel}>Total Score</Text>
        <Text style={styles.scoreValue}>{results.score}</Text>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(300).springify()}
        style={styles.statsRow}
      >
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{results.wordsSubmitted.length}</Text>
          <Text style={styles.statLabel}>Words</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>+{results.coinsEarned}</Text>
          <Text style={styles.statLabel}>Coins</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>+{results.xpEarned}</Text>
          <Text style={styles.statLabel}>XP</Text>
        </View>
      </Animated.View>

      {earnedMedals.length > 0 && (
        <Animated.View
          entering={FadeInUp.delay(400).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Medals Earned</Text>
          <MedalRow medals={results.medals} />
        </Animated.View>
      )}

      {results.wordsSubmitted.length > 0 && (
        <Animated.View
          entering={FadeInUp.delay(500).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Words Submitted</Text>
          <View style={styles.wordsContainer}>
            {results.wordsSubmitted.map((word, index) => (
              <Animated.View
                key={index}
                entering={FadeIn.delay(500 + index * 50)}
                style={styles.wordChip}
              >
                <Text style={styles.wordText}>{word}</Text>
              </Animated.View>
            ))}
          </View>
        </Animated.View>
      )}

      {results.learnCards.length > 0 && (
        <Animated.View
          entering={FadeInUp.delay(600).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Learn Something New</Text>
          {results.learnCards.map((card, index) => (
            <LearnCard
              key={index}
              word={card.word}
              definition={card.definition}
              example={card.example}
            />
          ))}
        </Animated.View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  scoreCard: {
    backgroundColor: '#4A3728',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  scoreLabel: {
    fontSize: 14,
    color: '#AAA',
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#EEE',
    marginHorizontal: 8,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  wordsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  wordChip: {
    backgroundColor: '#E8E8E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  wordText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
});
