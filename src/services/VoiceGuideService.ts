import type { NativeModule } from 'react-native';
import { NativeModules, Platform } from 'react-native';

const VoiceGuideModule = NativeModules.VoiceGuideModule;

type Options = {
  rate: number;
};

interface VoiceGuideModule extends NativeModule {
  isAvailable: () => Promise<boolean>;
  speak: (text: string, options?: Options) => Promise<void>;
  stop: () => Promise<boolean>;
  setDucking: (ducking: boolean) => Promise<void>;
  isSpeaking: () => Promise<Boolean>;
}

declare module 'react-native' {
  interface NativeModulesStatic {
    VoiceGuideModule: VoiceGuideModule;
  }
}

class VoiceGuideService {
  isAvailable = Platform.OS === 'ios';

  constructor() {
    this.setDucking(true);

    if (Platform.OS === 'android') {
      VoiceGuideModule.isAvailable().then(value => {
        this.isAvailable = value;
      });
    }
  }

  speak(text: string, options: Options = { rate: 1.0 }) {
    if (!this.isAvailable) {
      return;
    }

    return VoiceGuideModule.speak(text, options);
  }

  stop() {
    if (!this.isAvailable) {
      return;
    }

    return VoiceGuideModule.stop();
  }

  setDucking(ducking: boolean) {
    return VoiceGuideModule.setDucking(ducking);
  }

  isSpeaking() {
    if (!this.isAvailable) {
      return;
    }

    return VoiceGuideModule.isSpeaking();
  }
}

export default new VoiceGuideService();
