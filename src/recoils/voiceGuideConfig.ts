import { StorageKey } from '@services/StorageService';
import StorageService from '@services/StorageService';
import type { AtomEffect } from 'recoil';
import { DefaultValue, atom } from 'recoil';

export type VoiceGuideConfig = {
  distanceGuide: boolean;
  courseDeviationGuide: boolean;
};

const defaultValue: VoiceGuideConfig = {
  distanceGuide: true,
  courseDeviationGuide: true,
};

const localStorageEffect =
  (key: StorageKey): AtomEffect<VoiceGuideConfig> =>
  ({ setSelf, onSet }) => {
    setSelf(() => {
      let data = StorageService.getInstance().getString(key);
      if (data) {
        return {
          ...defaultValue,
          ...JSON.parse(data),
        };
      } else {
        StorageService.setValue<VoiceGuideConfig>(key, defaultValue);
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

export const voiceGuideConfigState = atom<VoiceGuideConfig>({
  key: 'VoiceGuideConfig',
  default: defaultValue,
  effects: [localStorageEffect(StorageKey.VoiceGuideConfig)],
});
