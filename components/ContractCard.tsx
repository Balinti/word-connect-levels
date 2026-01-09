import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Contract } from '../types';
import { ObjectiveList } from './ObjectiveList';

interface ContractCardProps {
  contract: Contract;
}

export function ContractCard({ contract }: ContractCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{contract.name}</Text>
          {contract.isDaily && (
            <View style={styles.dailyBadge}>
              <Text style={styles.dailyText}>DAILY</Text>
            </View>
          )}
        </View>
        <View style={[
          styles.difficultyBadge,
          contract.difficulty === 'journeyman' && styles.journeymanBadge,
        ]}>
          <Text style={styles.difficultyText}>
            {contract.difficulty === 'apprentice' ? 'Apprentice' : 'Journeyman'}
          </Text>
        </View>
      </View>

      <ObjectiveList objectives={contract.objectives} />

      <View style={styles.footer}>
        <Text style={styles.wordsSubmitted}>
          Words: {contract.completedWords.length}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF9F0',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderWidth: 2,
    borderColor: '#D4B896',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4A3728',
  },
  dailyBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  dailyText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#8B4513',
  },
  difficultyBadge: {
    backgroundColor: '#90EE90',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  journeymanBadge: {
    backgroundColor: '#FFB347',
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  footer: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0D0C0',
  },
  wordsSubmitted: {
    fontSize: 14,
    color: '#666',
  },
});
