import { WorkoutType } from '@constants/index';
import type { WorkoutConfig } from '@recoils/workoutConfig.recoil';
import StorageService, { StorageKey } from '@services/StorageService';
import type { NativeModule } from 'react-native';
import { NativeEventEmitter, NativeModules, Platform } from 'react-native';
import type { PermissionStatus } from 'react-native-permissions';
import { PERMISSIONS, RESULTS, check, request } from 'react-native-permissions';

const PedometerModule = Platform.select<PedometerModule>({
  ios: NativeModules.PedometerModule,
  default: NativeModules.StepCounter,
});

const eventEmitter = new NativeEventEmitter(PedometerModule);

interface PedometerModule extends NativeModule {
  isStepCountingAvailable: () => Promise<boolean>;
  startUpdates: (startDate: string) => void;
  stopUpdates: () => void;
  queryPedometerData: (from: string, to: string) => Promise<PedometerData>;
}

declare module 'react-native' {
  interface NativeModulesStatic {
    PedometerModule: PedometerModule;
  }
}

export enum AuthorizationStatus {
  notDetermined = 0,
  restricted,
  denied,
  authorized,
}

/**
 * @see https://developer.apple.com/documentation/coremotion/cmpedometerdata
 */
export type PedometerData = {
  startDate: number; // 걸음 수 측정을 시작한 시간 (utc timestamp - seconds)
  endDate: number; // 걸음 수 측정 이벤트가 발생한 시간 (utc timestamp - seconds)
  numberOfSteps: number; // 총 걸음 수

  sensorType?: string; // Android Only ("Step Counter" or "Accelerometer")

  distance?: number | null; // iOS Only
  averageActivePace?: number | null; // iOS Only
  currentPace?: number | null; // iOS Only
  currentCadence?: number | null; // iOS Only
  floorsAscended?: number | null; // iOS Only
  floorsDescended?: number | null; // iOS Only
};

const PedometerPermission = Platform.select({
  ios: PERMISSIONS.IOS.MOTION,
  default: PERMISSIONS.ANDROID.ACTIVITY_RECOGNITION,
});

class PedometerService {
  /**
   * 만보계 기능에 대한 권한을 요청한다.
   *
   * @returns {Promise<PermissionStatus>} 현재 권한 상태
   */
  requestPermission = (): Promise<PermissionStatus> => {
    // 안드로이드 10 부터 해당 권한을 선언해야하므로 이 이전에는 권한 획득으로 처리함
    if (Platform.OS === 'android' && Platform.Version < 29) {
      return Promise.resolve(RESULTS.GRANTED);
    }

    return request(PedometerPermission);
  };

  /**
   * 만보계 기능에 대한 현재 권한을 조회한다.
   *
   * @returns {Promise<PermissionStatus>} 현재 권한 상태
   */
  getPermissionStatus = (): Promise<PermissionStatus> => {
    // 안드로이드 10 부터 해당 권한을 선언해야하므로 이 이전에는 권한 획득으로 처리함
    if (Platform.OS === 'android' && Platform.Version < 29) {
      return Promise.resolve(RESULTS.GRANTED);
    }

    return check(PedometerPermission);
  };

  /**
   * 현재 디바이스에서 걸음수를 잴 수 있는지 여부를 확인한다.
   *
   * @returns {Promise<boolean>}
   */
  isStepCountingAvailable = () => {
    return PedometerModule.isStepCountingAvailable();
  };

  /**
   * 만보계 정보 업데이트 수신을 시작한다.
   *
   * @param {string} startDate - date string based on IOS 8601 format
   * @returns void
   */
  startUpdates = (startDate: string) => {
    const config = StorageService.getValue<WorkoutConfig>(StorageKey.WorkoutConfig);
    if (
      config &&
      [WorkoutType.Walking, WorkoutType.Running, WorkoutType.TrailRunning, WorkoutType.Hiking].includes(
        config.workoutType,
      )
    ) {
      PedometerModule.startUpdates(startDate);
    }
  };

  /**
   * 만보계 정보 업데이트 수신을 멈춘다.
   *
   * @returns void
   */
  stopUpdates = () => {
    const config = StorageService.getValue<WorkoutConfig>(StorageKey.WorkoutConfig);
    if (
      config &&
      [WorkoutType.Walking, WorkoutType.Running, WorkoutType.TrailRunning, WorkoutType.Hiking].includes(
        config.workoutType,
      )
    ) {
      PedometerModule.stopUpdates();
    }
  };

  /**
   * 만보계 정보 업데이트를 수신받는 콜백을 등록한다.
   *
   * @param {function} callback - 업데이트 된 내용을 수신받을 콜백 함수
   * @return {object} EmitterSubscriptoion 을 통해서 등록된 함수를 제거
   */
  onPedometerUpdated = (callback: (data: PedometerData) => void) => {
    return eventEmitter.addListener('onStepsUpdated', callback);
  };

  /**
   * 만보계 정보를 조회 (iOS Only)
   *
   * @param {string} from - date string based on IOS 8601 format
   * @param {string} to - date string based on IOS 8601 format
   * @returns {object} PedometerData
   */
  queryPedometerData = (from: string, to: string) => {
    if (Platform.OS === 'android') {
      throw new Error('Query is not supported on android.');
    }

    return PedometerModule.queryPedometerData(from, to);
  };
}

export default new PedometerService();
