import { tr } from '@utils/intl';
import { Platform } from 'react-native';

/**
 * TODO: 나중에 링크 교체 검토
 */
export const AppStore = {
  urls: {
    ios: 'itms-apps://itunes.apple.com/app/id1076491465',
    android: 'market://details?id=com.noahclient',
    macos: '',
    windows: '',
    web: '',
  },
  get url(): string {
    return this.urls[Platform.OS];
  },
};

export const FLAG_BUILD_IMAGE = 1 << 0;
export const FLAG_BUILD_VIDEO = 1 << 1;

export enum UserDeviceType {
  Garmin = 'garmin',
  Unknown = 'unknown',
}

export enum PushEventName {
  System = 'SYSTEM',
  Race = 'RACE',
  CompleteVideo = 'COMPLETE_VIDEO',
  CompleteGarminSync = 'COMPLETE_GARMIN_SYNC',
  CompleteAppleSync = 'COMPLETE_APPLE_SYNC',
  CompleteGarmin = 'COMPLETE_GARMIN',
  CompleteHealthConnectSync = 'COMPLETE_HEALTH_CONNECT_SYNC',
}

export enum DatabaseTableName {
  WORKOUTS = 'workouts',
  LOCATIONS = 'locations',
  PACES = 'paces',
  STEP_COUNTS = 'step_counts',
}

export enum WorkoutSourceType {
  Peak = 'inApp',
  Garmin = 'garmin',
  Apple = 'appleHealth',
  HealthConnect = 'healthConnect',
  Unknown = 'unknown',
}

export enum WorkoutType {
  Walking = 'walking',
  Hiking = 'hiking',
  Biking = 'biking',
  MountainBiking = 'mountain biking',
  Running = 'running',
  TrailRunning = 'trail running',
}

export const WorkoutTypeName = {
  [WorkoutType.Walking]: tr('workout.type.walking'),
  [WorkoutType.Hiking]: tr('workout.type.hiking'),
  [WorkoutType.Biking]: tr('workout.type.biking'),
  [WorkoutType.MountainBiking]: tr('workout.type.mountain.biking'),
  [WorkoutType.Running]: tr('workout.type.running'),
  [WorkoutType.TrailRunning]: tr('workout.type.trail.running'),
} as const;

export const WorkoutActivityName = {
  [WorkoutType.Walking]: tr('workout.activity.walking'),
  [WorkoutType.Hiking]: tr('workout.activity.hiking'),
  [WorkoutType.Biking]: tr('workout.activity.biking'),
  [WorkoutType.MountainBiking]: tr('workout.activity.mountain.biking'),
  [WorkoutType.Running]: tr('workout.activity.running'),
  [WorkoutType.TrailRunning]: tr('workout.activity.trail.running'),
} as const;

export const InvalidImageURL = Platform.select({
  android: 'https://invalid.image',
  default: '',
});
