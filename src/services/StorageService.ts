import { MMKV } from 'react-native-mmkv';

// Disable Prettier errors
// prettier-ignore
export enum StorageKey {
  // 계정별 관리 정보
  AuthToken = 'auth-token',                 // 토큰 정보
  AccountInfo = 'account-info',             // AppFlow 정보
  WorkoutConfig = 'workout-config',         // 운동 목표 설정
  Workout = 'workout',                      // 현재 설정된 운동
  SearchHistory = 'search-history',         // 최근 검색 결과
  // 기기별 관리 정보
  DeviceConfig = 'device-config',           // 기기 관련 설정
  VoiceGuideConfig = 'voice-guide-config',  // 음성 가이드 설정
}

const storage = new MMKV();

const getValue = <T extends object>(key: StorageKey): T | undefined => {
  if (!storage.contains(key)) {
    return;
  }

  const value = storage.getString(key);
  if (!value) {
    return;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    storage.delete(key);
  }
};

const setValue = <T extends object>(key: StorageKey, value: T) => {
  storage.set(key, JSON.stringify(value));
};

const getAllKeys = () => storage.getAllKeys();

const contains = (key: StorageKey) => storage.contains(key);

const remove = (key: StorageKey) => storage.delete(key);

const clearAll = () => storage.clearAll();

export default {
  getInstance: () => storage,
  getValue,
  setValue,
  getAllKeys,
  contains,
  remove,
  clearAll,
};
