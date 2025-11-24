import StorageService, { StorageKey } from '@services/StorageService';
import type { AtomEffect } from 'recoil';
import { DefaultValue, atom } from 'recoil';

const localStorageEffect =
  (key: StorageKey): AtomEffect<AppFlow> =>
  ({ setSelf, onSet }) => {
    setSelf(() => {
      let appFlow = StorageService.getInstance().getString(key) as AppFlow;
      if (appFlow) {
        return appFlow;
      } else {
        return new DefaultValue();
      }
    });

    onSet((newValue, _, isReset) => {
      if (isReset) {
        StorageService.getInstance().delete(key);
      } else {
        StorageService.getInstance().set(key, newValue);
      }
    });
  };

export const appFlowState = atom<AppFlow>({
  key: 'AccountInfo',
  default: 'authentication',
  effects: [localStorageEffect(StorageKey.AccountInfo)],
});
