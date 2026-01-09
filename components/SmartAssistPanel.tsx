import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';

interface SmartAssistPanelProps {
  failingObjective?: string;
  hints?: string[];
  onClose?: () => void;
}

export function SmartAssistPanel({
  failingObjective,
  hints = [],
  onClose,
}: SmartAssistPanelProps) {
  const [showHints, setShowHints] = useState(false);

  if (!failingObjective) {
    return null;
  }

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
      style={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>💡</Text>
        </View>
        <Text style={styles.title}>Smart Assist</Text>
        {onClose && (
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>×</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.label}>Struggling with:</Text>
        <Text style={styles.objective}>{failingObjective}</Text>

        {!showHints ? (
          <TouchableOpacity
            style={styles.hintButton}
            onPress={() => setShowHints(true)}
          >
            <Text style={styles.hintButtonText}>Show Hints</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.hintsContainer}>
            {hints.map((hint, index) => (
              <Animated.View
                key={index}
                entering={FadeIn.delay(index * 150)}
                style={styles.hintItem}
              >
                <Text style={styles.hintBullet}>•</Text>
                <Text style={styles.hintText}>{hint}</Text>
              </Animated.View>
            ))}
          </View>
        )}
      </View>

      <Text style={styles.disclaimer}>
        Hints help you discover patterns, not solutions
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF9E6',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#FFD93D',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFE066',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  icon: {
    fontSize: 18,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8B7355',
    flex: 1,
  },
  closeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 20,
    color: '#666',
    lineHeight: 22,
  },
  content: {
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  objective: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  hintButton: {
    backgroundColor: '#FFD93D',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  hintButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8B7355',
  },
  hintsContainer: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
  },
  hintItem: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  hintBullet: {
    fontSize: 14,
    color: '#FFB800',
    marginRight: 8,
    fontWeight: 'bold',
  },
  hintText: {
    fontSize: 14,
    color: '#555',
    flex: 1,
  },
  disclaimer: {
    fontSize: 10,
    color: '#AAA',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
