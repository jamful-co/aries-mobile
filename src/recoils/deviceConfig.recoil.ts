import { StorageKey } from '@services/StorageService';
import StorageService from '@services/StorageService';
import { Platform } from 'react-native';
import Config from 'react-native-config';
import type { AtomEffect } from 'recoil';
import { DefaultValue, atom } from 'recoil';

type LaboratoryOptions = {
  enabled: boolean;
};

export type DeviceConfig = {
  showDeviceConnectPopup: boolean;
  showDeviceConnectBanner: boolean;
  showSamsungHealthPopup: boolean; // 삼성 헬스 가입 여부 확인 팝업
  laboratory: LaboratoryOptions;
  isAndroidNotificationPermissionDetermined: boolean;
};

const defaultValue: DeviceConfig = {
  showDeviceConnectPopup: true,
  showDeviceConnectBanner: false,
  showSamsungHealthPopup: true,
  laboratory: {
    enabled: Config.APP_ENV === 'development',
  },
  isAndroidNotificationPermissionDetermined: Platform.select({
    android: parseInt(Platform.Version as string, 10) < 33,
    default: false,
  }),
};

const localStorageEffect =
  (key: StorageKey): AtomEffect<DeviceConfig> =>
  ({ setSelf, onSet }) => {
    setSelf(() => {
      let data = StorageService.getInstance().getString(key);
      if (data) {
        return {
          ...defaultValue,
          ...JSON.parse(data),
        };
      } else {
        StorageService.setValue<DeviceConfig>(key, defaultValue);
        return new DefaultValue();
      }
    });

    onSet((newValue, _, isReset) => {
      if (isReset) {
        StorageService.getInstance().delete(key);
      } else {
        StorageService.getInstance().set(key, JSON.stringify(newValue));
      }
    });
  };

export const deviceConfigState = atom<DeviceConfig>({
  key: 'DeviceConfig',
  default: defaultValue,
  effects: [localStorageEffect(StorageKey.DeviceConfig)],
});
