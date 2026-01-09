import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, GameSettings } from '../types';
import { storage } from '../lib/storage';
import { audio } from '../lib/audio';
import { haptics } from '../lib/haptics';
import { supabase } from '../lib/supabase';

type SettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Settings'>;
};

export function SettingsScreen({ navigation }: SettingsScreenProps) {
  const [settings, setSettings] = useState<GameSettings>({
    soundEnabled: true,
    hapticEnabled: true,
    musicVolume: 0.7,
    sfxVolume: 1.0,
  });
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    const currentSettings = storage.getSettings();
    setSettings(currentSettings);
    setIsSupabaseConnected(supabase.isAvailable());
  };

  const handleSoundToggle = async (value: boolean) => {
    setSettings({ ...settings, soundEnabled: value });
    await audio.setSfxEnabled(value);
  };

  const handleHapticToggle = async (value: boolean) => {
    setSettings({ ...settings, hapticEnabled: value });
    await haptics.setEnabled(value);
    if (value) {
      await haptics.trigger('light');
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Progress',
      'This will erase all your game data including scores, achievements, and coins. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await storage.reset();
            Alert.alert('Reset Complete', 'Your progress has been reset.');
            navigation.replace('Home');
          },
        },
      ]
    );
  };

  const handleCloudSync = async () => {
    if (!supabase.isAvailable()) {
      Alert.alert(
        'Not Available',
        'Cloud sync requires Supabase configuration.'
      );
      return;
    }

    await supabase.syncGameSave();
    Alert.alert('Synced', 'Your progress has been synced to the cloud.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Audio Section */}
        <Text style={styles.sectionTitle}>Audio</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Sound Effects</Text>
            <Text style={styles.settingDescription}>
              Play sounds during gameplay
            </Text>
          </View>
          <Switch
            value={settings.soundEnabled}
            onValueChange={handleSoundToggle}
            trackColor={{ false: '#444', true: '#4CAF50' }}
            thumbColor="#FFF"
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Haptic Feedback</Text>
            <Text style={styles.settingDescription}>
              Vibrate on key actions
            </Text>
          </View>
          <Switch
            value={settings.hapticEnabled}
            onValueChange={handleHapticToggle}
            trackColor={{ false: '#444', true: '#4CAF50' }}
            thumbColor="#FFF"
          />
        </View>

        {/* Cloud Section */}
        <Text style={styles.sectionTitle}>Cloud</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Cloud Status</Text>
            <Text style={styles.settingDescription}>
              {isSupabaseConnected
                ? 'Connected - progress syncs automatically'
                : 'Not configured - progress is local only'}
            </Text>
          </View>
          <View
            style={[
              styles.statusIndicator,
              isSupabaseConnected ? styles.statusOnline : styles.statusOffline,
            ]}
          />
        </View>

        {isSupabaseConnected && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleCloudSync}
          >
            <Text style={styles.actionButtonText}>Sync Now</Text>
          </TouchableOpacity>
        )}

        {/* Data Section */}
        <Text style={styles.sectionTitle}>Data</Text>
        <TouchableOpacity
          style={[styles.actionButton, styles.dangerButton]}
          onPress={handleReset}
        >
          <Text style={styles.dangerButtonText}>Reset All Progress</Text>
        </TouchableOpacity>

        {/* About Section */}
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.aboutSection}>
          <Text style={styles.aboutTitle}>Wordsmith's Workshop</Text>
          <Text style={styles.aboutText}>Version 1.0.0</Text>
          <Text style={styles.aboutText}>
            A word crafting game where you fulfill contracts by creating words
            from letter tiles.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2D2D4A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backText: {
    fontSize: 24,
    color: '#FFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 24,
    marginBottom: 12,
  },
  settingItem: {
    backgroundColor: '#2D2D4A',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  settingDescription: {
    fontSize: 12,
    color: '#AAA',
    marginTop: 4,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusOnline: {
    backgroundColor: '#4CAF50',
  },
  statusOffline: {
    backgroundColor: '#888',
  },
  actionButton: {
    backgroundColor: '#2D2D4A',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFD700',
  },
  dangerButton: {
    backgroundColor: '#4A2D2D',
    borderWidth: 1,
    borderColor: '#DC3545',
  },
  dangerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DC3545',
  },
  aboutSection: {
    backgroundColor: '#2D2D4A',
    borderRadius: 12,
    padding: 16,
  },
  aboutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 14,
    color: '#AAA',
    marginBottom: 4,
    lineHeight: 20,
  },
});
