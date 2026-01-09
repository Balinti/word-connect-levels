import { Audio, AVPlaybackSource } from 'expo-av';
import { storage } from './storage';

type SoundName =
  | 'tap'
  | 'draft'
  | 'submit'
  | 'success'
  | 'fail'
  | 'medal'
  | 'coin'
  | 'tool'
  | 'complete';

// Sound files mapping - using placeholder sources
// In production, these would point to actual audio files
const SOUNDS: Record<SoundName, AVPlaybackSource | null> = {
  tap: null, // Will be loaded from assets when available
  draft: null,
  submit: null,
  success: null,
  fail: null,
  medal: null,
  coin: null,
  tool: null,
  complete: null,
};

class AudioManager {
  private sounds: Map<SoundName, Audio.Sound> = new Map();
  private initialized = false;
  private musicEnabled = true;
  private sfxEnabled = true;
  private musicVolume = 0.7;
  private sfxVolume = 1.0;

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Set audio mode for game
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: false,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      // Load settings
      const settings = storage.getSettings();
      this.sfxEnabled = settings.soundEnabled;
      this.musicEnabled = settings.soundEnabled;
      this.musicVolume = settings.musicVolume;
      this.sfxVolume = settings.sfxVolume;

      // Pre-load sounds if assets exist
      // This is a graceful loading - if files don't exist, we continue without them
      for (const [name, source] of Object.entries(SOUNDS)) {
        if (source) {
          try {
            const { sound } = await Audio.Sound.createAsync(source, {
              shouldPlay: false,
              volume: this.sfxVolume,
            });
            this.sounds.set(name as SoundName, sound);
          } catch (e) {
            // Sound file doesn't exist, continue without it
            console.log(`Sound ${name} not available`);
          }
        }
      }

      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  }

  async play(name: SoundName): Promise<void> {
    if (!this.sfxEnabled) return;

    const sound = this.sounds.get(name);
    if (sound) {
      try {
        await sound.setPositionAsync(0);
        await sound.playAsync();
      } catch (error) {
        console.error(`Failed to play sound ${name}:`, error);
      }
    }
  }

  async setSfxEnabled(enabled: boolean): Promise<void> {
    this.sfxEnabled = enabled;
    await storage.updateSettings({ soundEnabled: enabled });
  }

  async setMusicEnabled(enabled: boolean): Promise<void> {
    this.musicEnabled = enabled;
    await storage.updateSettings({ soundEnabled: enabled });
  }

  async setSfxVolume(volume: number): Promise<void> {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    await storage.updateSettings({ sfxVolume: this.sfxVolume });

    // Update all loaded sounds
    for (const sound of this.sounds.values()) {
      await sound.setVolumeAsync(this.sfxVolume);
    }
  }

  async setMusicVolume(volume: number): Promise<void> {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    await storage.updateSettings({ musicVolume: this.musicVolume });
  }

  isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  getSfxVolume(): number {
    return this.sfxVolume;
  }

  getMusicVolume(): number {
    return this.musicVolume;
  }

  async cleanup(): Promise<void> {
    for (const sound of this.sounds.values()) {
      await sound.unloadAsync();
    }
    this.sounds.clear();
    this.initialized = false;
  }
}

export const audio = new AudioManager();
