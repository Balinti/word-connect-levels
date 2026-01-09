import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

interface LearnCardProps {
  word: string;
  definition: string;
  example: string;
}

export function LearnCard({ word, definition, example }: LearnCardProps) {
  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.word}>{word}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>LEARN</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.label}>Definition</Text>
          <Text style={styles.text}>{definition}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Example</Text>
          <Text style={styles.exampleText}>"{example}"</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    backgroundColor: '#4A3728',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  word: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F5E6D3',
    letterSpacing: 2,
  },
  badge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4A3728',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 12,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  text: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  exampleText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    lineHeight: 20,
  },
});
