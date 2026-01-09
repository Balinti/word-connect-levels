import React from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import Animated, { FadeOut, Layout } from 'react-native-reanimated';
import { Letter } from '../types';
import { Tile } from './Tile';

interface LetterBinProps {
  letters: Letter[];
  onLetterPress?: (index: number) => void;
  remainingDrafts: number;
  maxDrafts: number;
}

export function LetterBin({
  letters,
  onLetterPress,
  remainingDrafts,
  maxDrafts,
}: LetterBinProps) {
  const rows = [];
  const lettersPerRow = 6;

  for (let i = 0; i < letters.length; i += lettersPerRow) {
    rows.push(letters.slice(i, i + lettersPerRow));
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Letter Forge</Text>
        <View style={styles.draftsContainer}>
          <Text style={styles.draftsLabel}>Drafts:</Text>
          <Text style={[
            styles.draftsCount,
            remainingDrafts <= 3 && styles.draftsLow,
          ]}>
            {remainingDrafts}/{maxDrafts}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.binScroll}
        contentContainerStyle={styles.binContent}
        showsVerticalScrollIndicator={false}
      >
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((letter, colIndex) => {
              const globalIndex = rowIndex * lettersPerRow + colIndex;
              return (
                <Animated.View
                  key={letter.id}
                  exiting={FadeOut.duration(200)}
                  layout={Layout.springify()}
                >
                  <Tile
                    letter={letter}
                    size="medium"
                    onPress={() => onLetterPress?.(globalIndex)}
                    disabled={remainingDrafts <= 0}
                  />
                </Animated.View>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#2D2D2D',
    borderRadius: 16,
    padding: 12,
    marginHorizontal: 16,
    maxHeight: 280,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F5E6D3',
  },
  draftsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  draftsLabel: {
    fontSize: 14,
    color: '#AAA',
    marginRight: 4,
  },
  draftsCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  draftsLow: {
    color: '#FF6B6B',
  },
  binScroll: {
    maxHeight: 200,
  },
  binContent: {
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    marginVertical: 2,
  },
});
