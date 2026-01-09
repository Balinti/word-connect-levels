import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
  withDelay,
} from 'react-native-reanimated';
import { Medal, MedalType } from '../types';
import { getMedalDescription } from '../game/scoring';

interface MedalRowProps {
  medals: Medal[];
  showAll?: boolean;
}

function MedalItem({
  medal,
  index,
  showAll,
}: {
  medal: Medal;
  index: number;
  showAll: boolean;
}) {
  const description = getMedalDescription(medal.type);
  const rotation = useSharedValue(0);

  React.useEffect(() => {
    if (medal.earned) {
      rotation.value = withDelay(
        index * 200,
        withRepeat(
          withSequence(
            withTiming(-5, { duration: 100 }),
            withTiming(5, { duration: 100 }),
            withTiming(0, { duration: 100 })
          ),
          2,
          false
        )
      );
    }
  }, [medal.earned]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  if (!showAll && !medal.earned) {
    return null;
  }

  return (
    <Animated.View
      entering={FadeIn.delay(index * 150)}
      style={[
        styles.medalItem,
        !medal.earned && styles.medalLocked,
        animatedStyle,
      ]}
    >
      <View
        style={[
          styles.medalIcon,
          medal.earned && styles.medalEarned,
          medal.earned && getMedalColor(medal.type),
        ]}
      >
        <Text style={styles.medalEmoji}>{description.icon}</Text>
      </View>
      <Text
        style={[
          styles.medalName,
          !medal.earned && styles.medalNameLocked,
        ]}
      >
        {description.name}
      </Text>
      {medal.earned && (
        <Text style={styles.medalDesc}>{description.description}</Text>
      )}
    </Animated.View>
  );
}

function getMedalColor(type: MedalType): { backgroundColor: string } {
  switch (type) {
    case 'efficiency':
      return { backgroundColor: '#FFD700' };
    case 'variety':
      return { backgroundColor: '#87CEEB' };
    case 'precision':
      return { backgroundColor: '#FF6B6B' };
    default:
      return { backgroundColor: '#CCC' };
  }
}

export function MedalRow({ medals, showAll = false }: MedalRowProps) {
  return (
    <View style={styles.container}>
      {medals.map((medal, index) => (
        <MedalItem
          key={medal.type}
          medal={medal}
          index={index}
          showAll={showAll}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    flexWrap: 'wrap',
  },
  medalItem: {
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFF',
    borderRadius: 12,
    minWidth: 90,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  medalLocked: {
    opacity: 0.5,
  },
  medalIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EEE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  medalEarned: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  medalEmoji: {
    fontSize: 24,
  },
  medalName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  medalNameLocked: {
    color: '#999',
  },
  medalDesc: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    marginTop: 2,
  },
});
