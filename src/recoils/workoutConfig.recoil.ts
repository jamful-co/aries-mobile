import { WorkoutType } from '@constants/index';
import { StorageKey } from '@services/StorageService';
import StorageService from '@services/StorageService';
import type { AtomEffect } from 'recoil';
import { DefaultValue, atom } from 'recoil';

export type WorkoutConfig = {
  workoutType: WorkoutType;
} & {
  [key in WorkoutType]: WorkoutTypeConfig;
};

export type WorkoutTypeConfig = {
  goal: 'distance' | 'time' | 'none';
  distance: number;
  time: number;
  none: number;
};

const defaultValue: WorkoutConfig = {
  workoutType: WorkoutType.Walking,
  [WorkoutType.Walking]: {
    goal: 'none',
    distance: 1,
    time: 20,
    none: 0,
  },
  [WorkoutType.Running]: {
    goal: 'none',
    distance: 1,
    time: 20,
    none: 0,
  },
  [WorkoutType.Hiking]: {
    goal: 'none',
    distance: 1,
    time: 20,
    none: 0,
  },
  [WorkoutType.Biking]: {
    goal: 'none',
    distance: 1,
    time: 20,
    none: 0,
  },
  [WorkoutType.MountainBiking]: {
    goal: 'none',
    distance: 1,
    time: 20,
    none: 0,
  },
  [WorkoutType.TrailRunning]: {
    goal: 'none',
    distance: 1,
    time: 20,
    none: 0,
  },
};

const localStorageEffect =
  (key: StorageKey): AtomEffect<WorkoutConfig> =>
  ({ setSelf, onSet }) => {
    setSelf(() => {
      let data = StorageService.getInstance().getString(key);
      if (data) {
        return {
          ...defaultValue,
          ...JSON.parse(data),
        };
      } else {
        StorageService.setValue<WorkoutConfig>(key, defaultValue);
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

export const workoutConfigState = atom<WorkoutConfig>({
  key: 'WorkoutConfig',
  default: defaultValue,
  effects: [localStorageEffect(StorageKey.WorkoutConfig)],
});
