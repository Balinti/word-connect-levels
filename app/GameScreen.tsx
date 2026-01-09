import React, { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList, GameRun, ToolType } from '../types';
import { gameEngine } from '../game/engine';
import {
  ContractCard,
  LetterBin,
  Rack,
  Toolbelt,
  SmartAssistPanel,
  Button,
} from '../components';
import { haptics } from '../lib/haptics';
import { isContractComplete } from '../game/contracts';

type GameScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Game'>;
  route: RouteProp<RootStackParamList, 'Game'>;
};

export function GameScreen({ navigation, route }: GameScreenProps) {
  const [gameRun, setGameRun] = useState<GameRun | null>(null);
  const [selectedTool, setSelectedTool] = useState<ToolType | null>(null);
  const [selectedRackIndices, setSelectedRackIndices] = useState<number[]>([]);
  const [showAssist, setShowAssist] = useState(false);
  const [showVowelPicker, setShowVowelPicker] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const isDaily = route.params?.isDaily ?? false;

  useEffect(() => {
    initGame();
  }, []);

  const initGame = async () => {
    await gameEngine.initialize();

    if (gameEngine.hasActiveRun()) {
      setGameRun(gameEngine.getCurrentRun());
    } else {
      const run = await gameEngine.startNewGame(isDaily);
      setGameRun(run);
    }
  };

  const refreshState = () => {
    setGameRun(gameEngine.getCurrentRun());
  };

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(null), 2000);
  };

  const handleDraftLetter = async (binIndex: number) => {
    const result = await gameEngine.draftFromBin(binIndex);
    if (!result.success) {
      showMessage(result.error || 'Cannot draft');
    }
    refreshState();
  };

  const handleRackLetterPress = async (index: number) => {
    if (selectedTool === 'swap') {
      if (selectedRackIndices.length === 0) {
        setSelectedRackIndices([index]);
      } else if (selectedRackIndices.length === 1) {
        const result = await gameEngine.useSwap(selectedRackIndices[0], index);
        if (!result.success) {
          showMessage(result.error || 'Swap failed');
        }
        setSelectedRackIndices([]);
        setSelectedTool(null);
        refreshState();
      }
    } else if (selectedTool === 'duplicate_consonant') {
      const result = await gameEngine.useDuplicateConsonant(index);
      if (!result.success) {
        showMessage(result.error || 'Cannot duplicate');
      }
      setSelectedTool(null);
      refreshState();
    }
  };

  const handleRackLetterLongPress = async (index: number) => {
    // Return letter to bin
    await gameEngine.returnToBin(index);
    refreshState();
  };

  const handleToolSelect = (toolId: ToolType) => {
    if (selectedTool === toolId) {
      setSelectedTool(null);
      setSelectedRackIndices([]);
      return;
    }

    setSelectedTool(toolId);
    setSelectedRackIndices([]);

    if (toolId === 'wildcard_vowel') {
      setShowVowelPicker(true);
    }
  };

  const handleVowelSelect = async (vowel: string) => {
    const result = await gameEngine.useWildcardVowel(vowel);
    if (!result.success) {
      showMessage(result.error || 'Cannot add vowel');
    }
    setShowVowelPicker(false);
    setSelectedTool(null);
    refreshState();
  };

  const handleSubmit = async () => {
    if (!gameRun || gameRun.rack.length < 3) {
      showMessage('Word must be at least 3 letters');
      return;
    }

    const result = await gameEngine.submitWord();

    if (result.success) {
      showMessage(`+${result.score} points!`);

      if (gameEngine.shouldEndGame()) {
        await endGame();
      }
    } else {
      showMessage(result.invalidReason || 'Invalid word');
      await haptics.onFail();
    }

    refreshState();
  };

  const handleAssist = () => {
    setShowAssist(true);
  };

  const endGame = async () => {
    const results = await gameEngine.endGame();
    navigation.replace('GameOver', { results });
  };

  const handleQuit = () => {
    Alert.alert(
      'Quit Game',
      'Are you sure you want to quit? Your progress will be saved.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Quit',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  if (!gameRun) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const assistHints = gameEngine.getSmartAssistHints();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleQuit} style={styles.quitButton}>
            <Text style={styles.quitText}>✕</Text>
          </TouchableOpacity>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreLabel}>Score</Text>
            <Text style={styles.scoreValue}>{gameRun.score}</Text>
          </View>
          <TouchableOpacity onPress={handleAssist} style={styles.assistButton}>
            <Text style={styles.assistText}>💡</Text>
          </TouchableOpacity>
        </View>

        {/* Message */}
        {message && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>{message}</Text>
          </View>
        )}

        {/* Contract */}
        <ContractCard contract={gameRun.contract} />

        {/* Letter Bin */}
        <LetterBin
          letters={gameRun.letterBin}
          onLetterPress={handleDraftLetter}
          remainingDrafts={gameRun.contract.remainingDrafts}
          maxDrafts={gameRun.contract.maxDrafts}
        />

        {/* Rack */}
        <Rack
          letters={gameRun.rack}
          onLetterPress={handleRackLetterPress}
          onLetterLongPress={handleRackLetterLongPress}
          selectedIndices={selectedRackIndices}
        />

        {/* Tools */}
        <Toolbelt
          tools={gameRun.tools}
          onToolSelect={handleToolSelect}
          selectedTool={selectedTool ?? undefined}
        />

        {/* Submit Button */}
        <View style={styles.submitContainer}>
          <Button
            title="Submit Word"
            onPress={handleSubmit}
            variant="secondary"
            size="large"
            disabled={gameRun.rack.length < 3}
          />
        </View>

        {/* Smart Assist Panel */}
        {showAssist && assistHints && (
          <Modal
            transparent
            animationType="fade"
            visible={showAssist}
            onRequestClose={() => setShowAssist(false)}
          >
            <View style={styles.modalOverlay}>
              <SmartAssistPanel
                failingObjective={assistHints.failingObjective}
                hints={assistHints.hints}
                onClose={() => setShowAssist(false)}
              />
            </View>
          </Modal>
        )}

        {/* Vowel Picker Modal */}
        <Modal
          transparent
          animationType="fade"
          visible={showVowelPicker}
          onRequestClose={() => setShowVowelPicker(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.vowelPicker}>
              <Text style={styles.vowelPickerTitle}>Select a Vowel</Text>
              <View style={styles.vowelButtons}>
                {['A', 'E', 'I', 'O', 'U'].map((vowel) => (
                  <TouchableOpacity
                    key={vowel}
                    style={styles.vowelButton}
                    onPress={() => handleVowelSelect(vowel)}
                  >
                    <Text style={styles.vowelButtonText}>{vowel}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowVowelPicker(false);
                  setSelectedTool(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F0E8',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#333',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
  },
  quitButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quitText: {
    fontSize: 20,
    color: '#666',
  },
  scoreContainer: {
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#888',
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4A3728',
  },
  assistButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFE066',
    justifyContent: 'center',
    alignItems: 'center',
  },
  assistText: {
    fontSize: 20,
  },
  messageContainer: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 100,
  },
  messageText: {
    backgroundColor: '#333',
    color: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    fontSize: 14,
    fontWeight: '600',
  },
  submitContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  vowelPicker: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  vowelPickerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  vowelButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  vowelButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vowelButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  cancelButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
});
