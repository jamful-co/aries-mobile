import type { SearchItem } from '@apis/SearchAPI';
import StorageService, { StorageKey } from '@services/StorageService';
import type { AtomEffect } from 'recoil';
import { DefaultValue, atom } from 'recoil';

export type SearchHistory = SearchItem[];

const localStorageEffect =
  (key: StorageKey): AtomEffect<SearchHistory> =>
  ({ setSelf, onSet }) => {
    setSelf(() => {
      let data = StorageService.getInstance().getString(key);
      if (data) {
        return JSON.parse(data);
      } else {
        StorageService.setValue<SearchHistory>(key, []);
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

export const searchHistoryState = atom<SearchHistory>({
  key: 'SearchHistory',
  default: [],
  effects: [localStorageEffect(StorageKey.SearchHistory)],
});
