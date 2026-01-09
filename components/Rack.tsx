import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  FadeIn,
  Layout,
} from 'react-native-reanimated';
import { Letter } from '../types';
import { Tile } from './Tile';

interface RackProps {
  letters: Letter[];
  onLetterPress?: (index: number) => void;
  onLetterLongPress?: (index: number) => void;
  selectedIndices?: number[];
  maxSize?: number;
}

export function Rack({
  letters,
  onLetterPress,
  onLetterLongPress,
  selectedIndices = [],
  maxSize = 8,
}: RackProps) {
  return (
    <View style={styles.container}>
      <View style={styles.rackBackground}>
        <View style={styles.rackSlots}>
          {Array.from({ length: maxSize }).map((_, index) => (
            <View key={index} style={styles.slot}>
              {letters[index] && (
                <Animated.View
                  entering={FadeIn.duration(200)}
                  layout={Layout.springify()}
                >
                  <Tile
                    letter={letters[index]}
                    size="large"
                    selected={selectedIndices.includes(index)}
                    onPress={() => onLetterPress?.(index)}
                    onLongPress={() => onLetterLongPress?.(index)}
                  />
                </Animated.View>
              )}
            </View>
          ))}
        </View>
      </View>
      <Text style={styles.wordPreview}>
        {letters.map(l => l.char).join('')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 16,
  },
  rackBackground: {
    backgroundColor: '#4A3728',
    borderRadius: 12,
    padding: 8,
    borderWidth: 3,
    borderColor: '#2D1F14',
  },
  rackSlots: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  slot: {
    width: 64,
    height: 64,
    backgroundColor: '#3A2718',
    borderRadius: 8,
    margin: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wordPreview: {
    marginTop: 12,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
});
