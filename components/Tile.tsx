import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withTiming,
  useSharedValue,
} from 'react-native-reanimated';
import { Letter } from '../types';

interface TileProps {
  letter: Letter;
  onPress?: () => void;
  onLongPress?: () => void;
  size?: 'small' | 'medium' | 'large';
  selected?: boolean;
  disabled?: boolean;
  showPoints?: boolean;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function Tile({
  letter,
  onPress,
  onLongPress,
  size = 'medium',
  selected = false,
  disabled = false,
  showPoints = true,
}: TileProps) {
  const scale = useSharedValue(1);
  const backgroundColor = useSharedValue(letter.isRare ? '#FFD700' : '#F5E6D3');

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor: selected ? '#B8860B' : backgroundColor.value,
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  const sizeStyles = {
    small: { width: 36, height: 36, fontSize: 16, pointSize: 8 },
    medium: { width: 48, height: 48, fontSize: 22, pointSize: 10 },
    large: { width: 60, height: 60, fontSize: 28, pointSize: 12 },
  };

  const currentSize = sizeStyles[size];

  return (
    <AnimatedTouchable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      activeOpacity={0.8}
      style={[
        styles.tile,
        animatedStyle,
        {
          width: currentSize.width,
          height: currentSize.height,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      <Text
        style={[
          styles.letter,
          {
            fontSize: currentSize.fontSize,
            color: letter.isRare ? '#8B4513' : '#333',
          },
        ]}
      >
        {letter.char}
      </Text>
      {showPoints && (
        <Text
          style={[
            styles.points,
            { fontSize: currentSize.pointSize },
          ]}
        >
          {letter.points}
        </Text>
      )}
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#D4C4B0',
  },
  letter: {
    fontWeight: 'bold',
  },
  points: {
    position: 'absolute',
    bottom: 2,
    right: 4,
    color: '#666',
    fontWeight: '600',
  },
});
