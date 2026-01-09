import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Objective } from '../types';

interface ObjectiveListProps {
  objectives: Objective[];
}

function ObjectiveItem({ objective }: { objective: Objective }) {
  const animatedStyle = useAnimatedStyle(() => {
    if (objective.completed) {
      return {
        backgroundColor: withTiming('#D4EDDA', { duration: 300 }),
        transform: [
          {
            scale: withSequence(
              withSpring(1.05, { damping: 10 }),
              withSpring(1, { damping: 15 })
            ),
          },
        ],
      };
    }
    return {
      backgroundColor: objective.isBonus ? '#FFF3CD' : '#FFF',
      transform: [{ scale: 1 }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.objectiveItem,
        animatedStyle,
        objective.isBonus && !objective.completed && styles.bonusItem,
      ]}
    >
      <View style={styles.statusIcon}>
        {objective.completed ? (
          <Text style={styles.checkmark}>✓</Text>
        ) : objective.isBonus ? (
          <Text style={styles.star}>★</Text>
        ) : (
          <View style={styles.emptyCircle} />
        )}
      </View>
      <View style={styles.objectiveContent}>
        <Text
          style={[
            styles.objectiveText,
            objective.completed && styles.completedText,
          ]}
        >
          {objective.description}
        </Text>
        {objective.isBonus && !objective.completed && (
          <Text style={styles.bonusLabel}>BONUS</Text>
        )}
      </View>
    </Animated.View>
  );
}

export function ObjectiveList({ objectives }: ObjectiveListProps) {
  const requiredObjectives = objectives.filter((o) => !o.isBonus);
  const bonusObjectives = objectives.filter((o) => o.isBonus);

  return (
    <View style={styles.container}>
      {requiredObjectives.map((objective) => (
        <ObjectiveItem key={objective.id} objective={objective} />
      ))}
      {bonusObjectives.map((objective) => (
        <ObjectiveItem key={objective.id} objective={objective} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  objectiveItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0D0C0',
  },
  bonusItem: {
    borderColor: '#FFC107',
    borderStyle: 'dashed',
  },
  statusIcon: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkmark: {
    fontSize: 18,
    color: '#28A745',
    fontWeight: 'bold',
  },
  star: {
    fontSize: 18,
    color: '#FFC107',
  },
  emptyCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#CCC',
  },
  objectiveContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  objectiveText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#28A745',
  },
  bonusLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FF8C00',
    backgroundColor: '#FFF3CD',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
});
