import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';
import { Tool, ToolType } from '../types';

interface ToolbeltProps {
  tools: Tool[];
  onToolSelect: (toolId: ToolType) => void;
  selectedTool?: ToolType;
  disabled?: boolean;
}

const TOOL_ICONS: Record<ToolType, string> = {
  wildcard_vowel: 'A',
  swap: '↔',
  duplicate_consonant: '×2',
};

const TOOL_COLORS: Record<ToolType, string> = {
  wildcard_vowel: '#4CAF50',
  swap: '#2196F3',
  duplicate_consonant: '#FF9800',
};

function ToolButton({
  tool,
  onPress,
  selected,
  disabled,
}: {
  tool: Tool;
  onPress: () => void;
  selected: boolean;
  disabled: boolean;
}) {
  const scale = useSharedValue(1);
  const isDisabled = disabled || tool.charges <= 0;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!isDisabled) {
      scale.value = withSpring(0.95, { damping: 15 });
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        activeOpacity={0.8}
        style={[
          styles.toolButton,
          {
            backgroundColor: isDisabled
              ? '#CCC'
              : selected
              ? TOOL_COLORS[tool.id]
              : '#FFF',
            borderColor: TOOL_COLORS[tool.id],
          },
        ]}
      >
        <Text
          style={[
            styles.toolIcon,
            {
              color: isDisabled
                ? '#999'
                : selected
                ? '#FFF'
                : TOOL_COLORS[tool.id],
            },
          ]}
        >
          {TOOL_ICONS[tool.id]}
        </Text>
        <View style={styles.chargesContainer}>
          {Array.from({ length: tool.maxCharges }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.chargeDot,
                {
                  backgroundColor:
                    i < tool.charges
                      ? TOOL_COLORS[tool.id]
                      : '#DDD',
                },
              ]}
            />
          ))}
        </View>
      </TouchableOpacity>
      <Text style={styles.toolName} numberOfLines={1}>
        {tool.name}
      </Text>
    </Animated.View>
  );
}

export function Toolbelt({
  tools,
  onToolSelect,
  selectedTool,
  disabled = false,
}: ToolbeltProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tools</Text>
      <View style={styles.toolsRow}>
        {tools.map((tool) => (
          <ToolButton
            key={tool.id}
            tool={tool}
            onPress={() => onToolSelect(tool.id)}
            selected={selectedTool === tool.id}
            disabled={disabled}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  toolsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  toolButton: {
    width: 60,
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  toolIcon: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  chargesContainer: {
    flexDirection: 'row',
    marginTop: 4,
    gap: 3,
  },
  chargeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  toolName: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 70,
  },
});
