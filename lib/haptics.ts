import * as Haptics from 'expo-haptics';
import { storage } from './storage';

type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'selection';

class HapticsManager {
  private enabled = true;

  initialize(): void {
    const settings = storage.getSettings();
    this.enabled = settings.hapticEnabled;
  }

  async trigger(type: HapticType): Promise<void> {
    if (!this.enabled) return;

    try {
      switch (type) {
        case 'light':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'medium':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'heavy':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          break;
        case 'success':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'warning':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          break;
        case 'error':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
        case 'selection':
          await Haptics.selectionAsync();
          break;
      }
    } catch (error) {
      // Haptics not available on this device
      console.log('Haptics not available');
    }
  }

  async setEnabled(enabled: boolean): Promise<void> {
    this.enabled = enabled;
    await storage.updateSettings({ hapticEnabled: enabled });
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  // Convenience methods for common game actions
  async onTap(): Promise<void> {
    await this.trigger('light');
  }

  async onDraft(): Promise<void> {
    await this.trigger('medium');
  }

  async onSubmit(): Promise<void> {
    await this.trigger('medium');
  }

  async onSuccess(): Promise<void> {
    await this.trigger('success');
  }

  async onFail(): Promise<void> {
    await this.trigger('error');
  }

  async onMedal(): Promise<void> {
    await this.trigger('success');
  }

  async onTool(): Promise<void> {
    await this.trigger('heavy');
  }
}

export const haptics = new HapticsManager();
