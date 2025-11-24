import { NativeModules, type NativeModule, Platform } from 'react-native';

const NativeUtilModule = NativeModules.NativeUtilModule;

interface NativeUtilModule extends NativeModule {
  isBatteryOptEnabled: () => Promise<boolean>;
  requestDisableBatteryOptimization: () => Promise<boolean>;
  openBatteryOptimizationSettings: () => void;
  openSamsungHealthSettings: () => void;
}

declare module 'react-native' {
  interface NativeModulesStatic {
    NativeUtilModule: NativeUtilModule;
  }
}

class NativeUtil implements Omit<NativeUtilModule, 'addListener' | 'removeListeners'> {
  isBatteryOptEnabled = () => {
    return NativeUtilModule.isBatteryOptEnabled();
  };

  requestDisableBatteryOptimization = () => {
    return NativeUtilModule.requestDisableBatteryOptimization();
  };

  openBatteryOptimizationSettings = () => {
    NativeUtilModule.openBatteryOptimizationSettings();
  };

  openSamsungHealthSettings = () => {
    if (Platform.OS === 'ios') {
      return;
    }

    NativeUtilModule.openSamsungHealthSettings();
  };
}

export default new NativeUtil();
