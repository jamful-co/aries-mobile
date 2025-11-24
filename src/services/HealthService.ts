import dayjs from 'dayjs';
import { last } from 'lodash';
import { Platform } from 'react-native';
import type {
  HKWorkoutQueriedSampleType,
  HealthPermission,
  HealthValue,
  WorkoutRouteQueryResults,
} from 'react-native-health';
import AppleHealth from 'react-native-health';
import {
  aggregateRecord,
  getGrantedPermissions,
  getSdkStatus,
  initialize,
  readRecords,
  requestPermission as RNHCRequestPermission,
  SdkAvailabilityStatus,
} from 'react-native-health-connect';
import type { RecordType } from 'react-native-health-connect/lib/typescript/types';

const { Units, Permissions, Observers } = AppleHealth.Constants;

const commonWritePermissions: {
  aos: RecordType[];
  ios: HealthPermission[];
} = {
  aos: ['TotalCaloriesBurned', 'Steps', 'Speed', 'Distance', 'ExerciseSession'],
  ios: [
    Permissions.Workout,
    Permissions.WorkoutRoute,
    Permissions.RunningSpeed,
    Permissions.DistanceWalkingRunning,
    Permissions.DistanceCycling,
    Permissions.ActiveEnergyBurned,
    Permissions.HeartRate,
  ],
};

type HealthPermissionsIOS = {
  read: HealthPermission[];
  write: HealthPermission[];
};

type HealthPermissionsAOS = {
  read: RecordType[];
  write: RecordType[];
};

type HealthPermissions = HealthPermissionsIOS | HealthPermissionsAOS;

export const DefaultHealthPermissions: HealthPermissions = Platform.select({
  ios: {
    read: [
      ...commonWritePermissions.ios,
      Permissions.Steps,
      Permissions.Weight,
      Permissions.DateOfBirth,
      Permissions.BiologicalSex,
    ],
    write: commonWritePermissions.ios,
  },
  default: {
    read: commonWritePermissions.aos,
    write: commonWritePermissions.aos,
  },
});

export interface HealthPermissionStatusResult {
  permissions: {
    read: HealthStatusCode[];
    write: HealthStatusCode[];
  };
}

export enum HealthStatusCode {
  NotDetermined = 0,
  SharingDenied = 1,
  SharingAuthorized = 2,
}

class HealthService {
  private initialized = false;

  initialize = async (): Promise<boolean> => {
    if (this.initialized) {
      return this.initialized;
    }

    if (Platform.OS === 'ios') {
      this.initialized = true;
    } else {
      try {
        const initialized = await initialize();
        this.initialized = initialized;
      } catch {
        this.initialized = false;
      }
    }

    return this.initialized;
  };

  isHealthConnectAvailable = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      return false;
    }

    if (Platform.Version < 34) {
      return false;
    }

    try {
      const status = await getSdkStatus();
      return status === SdkAvailabilityStatus.SDK_AVAILABLE;
    } catch {
      return false;
    }
  };

  isAppleHealthAvailable = async (): Promise<boolean> => {
    if (Platform.OS !== 'ios') {
      return false;
    }

    return new Promise(resolve => {
      AppleHealth.isAvailable((error, result) => {
        if (error) {
          resolve(false);
          return;
        }

        resolve(result);
      });
    });
  };

  isAvailable = Platform.select({
    ios: this.isAppleHealthAvailable,
    default: this.isHealthConnectAvailable,
  });

  requestPermission = async (
    permissions: HealthPermissions = DefaultHealthPermissions,
  ): Promise<HealthPermissionStatusResult> => {
    if (Platform.OS === 'ios') {
      const iosPermissions = permissions as HealthPermissionsIOS;
      return new Promise(resolve => {
        AppleHealth.initHealthKit(
          {
            permissions: iosPermissions,
          },
          error => {
            if (error) {
              resolve({ permissions: { read: [], write: [] } });
              return;
            }

            AppleHealth.getAuthStatus(
              {
                permissions: iosPermissions,
              },
              (e, result) => {
                resolve(e ? { permissions: { read: [], write: [] } } : result);
              },
            );
          },
        );
      });
    }

    const aosPermissions = permissions as HealthPermissionsAOS;
    const grantedPermissions = await RNHCRequestPermission(
      (['read', 'write'] as const)
        .map(accessType => aosPermissions[accessType].map(p => ({ accessType, recordType: p })))
        .flat(2),
    );

    // FIXME:
    // ExerciseSession 의 경우 체크한 권한에서는 type 이 Excercise 로 와서 매칭이 되지 않는 문제가 발생
    // 문제 해결을 위해 강제로 일단 Session 을 제거하도록 한다. 나중에 다른 방법이 있는지 찾아볼 것

    return {
      permissions: {
        read: aosPermissions.read.map(type =>
          grantedPermissions.find(p => (p.accessType === 'read' && p.recordType) === type.replace('Session', ''))
            ? HealthStatusCode.SharingAuthorized
            : HealthStatusCode.SharingDenied,
        ),
        write: aosPermissions.write.map(type =>
          grantedPermissions.find(p => (p.accessType === 'write' && p.recordType) === type.replace('Session', ''))
            ? HealthStatusCode.SharingAuthorized
            : HealthStatusCode.SharingDenied,
        ),
      },
    };
  };

  getPermissionStatus = async (
    permissions: HealthPermissions = DefaultHealthPermissions,
  ): Promise<HealthPermissionStatusResult> => {
    if (Platform.OS === 'ios') {
      return new Promise(resolve => {
        const iosPermissions = permissions as HealthPermissionsIOS;

        AppleHealth.getAuthStatus(
          {
            permissions: iosPermissions,
          },
          (e, result) => {
            resolve(e ? { permissions: { read: [], write: [] } } : result);
          },
        );
      });
    }

    const aosPermissions = permissions as HealthPermissionsAOS;
    const grantedPermissions = await getGrantedPermissions();

    // FIXME:
    // ExerciseSession 의 경우 체크한 권한에서는 type 이 Excercise 로 와서 매칭이 되지 않는 문제가 발생
    // 문제 해결을 위해 강제로 일단 Session 을 제거하도록 한다. 나중에 다른 방법이 있는지 찾아볼 것

    return {
      permissions: {
        read: aosPermissions.read.map(type =>
          grantedPermissions.find(p => (p.accessType === 'read' && p.recordType) === type.replace('Session', ''))
            ? HealthStatusCode.SharingAuthorized
            : HealthStatusCode.SharingDenied,
        ),
        write: aosPermissions.write.map(type =>
          grantedPermissions.find(p => (p.accessType === 'write' && p.recordType) === type.replace('Session', ''))
            ? HealthStatusCode.SharingAuthorized
            : HealthStatusCode.SharingDenied,
        ),
      },
    };
  };

  hasAllPermissions = async () => {
    try {
      const { write, read } = (await this.getPermissionStatus()).permissions;
      return Platform.select({
        ios: write.every(p => p === HealthStatusCode.SharingAuthorized),
        default: [...read, ...write].every(p => p === HealthStatusCode.SharingAuthorized),
      });
    } catch {
      return false;
    }
  };

  getBiologicalSex = () => {
    return new Promise<UserGenerType | null>(resolve => {
      if (Platform.OS === 'android') {
        resolve(null);
        return;
      }

      AppleHealth.getBiologicalSex({}, (err, results) => {
        if (err) {
          resolve(null);
          return;
        }

        switch (results.value as unknown as 'unknown' | 'male' | 'female' | 'other') {
          case 'male':
            resolve('m');
            break;

          case 'female':
            resolve('f');
            break;

          case 'other':
            resolve('u');
            break;

          default:
            resolve(null);
            break;
        }
      });
    });
  };

  getLatestWeight = async () => {
    if (Platform.OS === 'android') {
      try {
        const now = dayjs();
        const result = await readRecords('Weight', {
          timeRangeFilter: {
            operator: 'between',
            startTime: now.subtract(1, 'month').toISOString(),
            endTime: now.toISOString(),
          },
        });

        return last(result)?.weight.inKilograms ?? null;
      } catch {
        return null;
      }
    }

    return new Promise<number | null>(resolve => {
      const options = { unit: Units.gram };
      AppleHealth.getLatestWeight(options, (error, result) => {
        resolve(error || typeof result.value !== 'number' ? null : result.value / 1000);
      });
    });
  };

  getDateOfBirth = () => {
    return new Promise<number | null>(resolve => {
      if (Platform.OS === 'android') {
        resolve(null);
        return;
      }

      AppleHealth.getDateOfBirth({}, (error, result) => {
        resolve(error || typeof result.age !== 'number' ? null : result.age);
      });
    });
  };

  getStepCount = async (date: dayjs.Dayjs) => {
    if (Platform.OS === 'ios') {
      return new Promise<number>(resolve => {
        AppleHealth.getStepCount({ date: date.toISOString() }, (error, result) =>
          resolve(error ? 0 : Math.floor(result.value)),
        );
      });
    }

    const result = await aggregateRecord({
      recordType: 'Steps',
      timeRangeFilter: {
        operator: 'between',
        startTime: date.startOf('day').toISOString(),
        endTime: date.endOf('day').toISOString(),
      },
    });

    return result.COUNT_TOTAL;
  };

  getAggregatedStepCount = async ({ startDate, endDate }: { startDate: dayjs.Dayjs; endDate: dayjs.Dayjs }) => {
    if (Platform.OS === 'ios') {
      return new Promise<number>(resolve => {
        AppleHealth.getDailyStepCountSamples(
          {
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
          },
          (error, samples) => {
            resolve(error ? 0 : Math.ceil(samples.reduce((prev, current) => prev + current.value, 0)));
          },
        );
      });
    }

    const result = await aggregateRecord({
      recordType: 'Steps',
      timeRangeFilter: {
        operator: 'between',
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
      },
    });

    return result.COUNT_TOTAL;
  };

  getAggreagatedDistance = async ({ startDate, endDate }: { startDate: dayjs.Dayjs; endDate: dayjs.Dayjs }) => {
    if (Platform.OS === 'ios') {
      return new Promise<number>(resolve => {
        AppleHealth.getDailyDistanceWalkingRunningSamples(
          {
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
          },
          (error, samples) => {
            resolve(error ? 0 : samples.reduce((prev, current) => prev + current.value, 0));
          },
        );
      });
    }

    const result = await aggregateRecord({
      recordType: 'Distance',
      timeRangeFilter: {
        operator: 'between',
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
      },
    });

    return result.DISTANCE.inMeters;
  };

  getAndroidHeartRateSamples = ({ startDate, endDate }: { startDate: dayjs.Dayjs; endDate: dayjs.Dayjs }) => {
    if (Platform.OS === 'ios') {
      return [];
    }

    return readRecords('HeartRate', {
      timeRangeFilter: {
        operator: 'between',
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
      },
    });
  };

  getAppleHeartRateSamples = async ({ startDate, endDate }: { startDate: dayjs.Dayjs; endDate: dayjs.Dayjs }) => {
    if (Platform.OS === 'android') {
      return [];
    }

    return new Promise<HealthValue[]>(resolve => {
      AppleHealth.getHeartRateSamples(
        {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
        (error, results) => {
          resolve(error ? [] : results);
        },
      );
    });
  };

  getAndroidExerciseRecords = async ({
    startDate,
    endDate,
    ascending = true,
  }: {
    startDate: dayjs.Dayjs;
    endDate: dayjs.Dayjs;
    ascending?: boolean;
  }) => {
    return readRecords('ExerciseSession', {
      timeRangeFilter: {
        operator: 'between',
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
      },
    }).then(result =>
      result
        .filter(
          r =>
            r.metadata?.dataOrigin === 'com.sec.android.app.shealth' ||
            r.metadata?.dataOrigin === 'com.google.android.apps.healthdata',
        )
        .filter(
          r =>
            r.exerciseType === 8 || // Biking
            r.exerciseType === 37 || // Hiking
            r.exerciseType === 56, // Running
          // r.exerciseType === 79, // Walking
        )
        .sort((a, b) =>
          dayjs(ascending ? a.startTime : b.startTime).diff(dayjs(ascending ? b.startTime : a.startTime)),
        ),
    );
  };

  /**
   * 운동 정보를 조회
   *
   * @param options - 운동 정보 조회 옵션
   * @param options.startDate - 운동 시작 날짜 (ISO-8601)
   * @param options.endDate - 운동 시작 날짜 (ISO-8601)
   * @param options.ascending - 운동 결과 정렬(true: 오래된순, false: 최신순)
   */
  getAppleWorkoutSamples = async ({
    startDate,
    endDate,
    ascending = true,
  }: {
    startDate: dayjs.Dayjs;
    endDate: dayjs.Dayjs;
    ascending?: boolean;
  }) => {
    return new Promise<HKWorkoutQueriedSampleType[]>(resolve => {
      AppleHealth.getAnchoredWorkouts(
        {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          type: Observers.Workout,
          ascending,
        },
        (error, results) => {
          if (error) {
            resolve([]);
            return;
          }

          resolve(
            results.data
              .filter(s => s.sourceId.includes('com.apple.health') || s.sourceId.includes('com.nike.nikeplus-gps'))
              .filter(
                s =>
                  s.activityName === 'Walking' ||
                  s.activityName === 'Running' ||
                  s.activityName === 'Cycling' ||
                  s.activityName === 'Hiking',
              )
              .sort((a, b) => dayjs(ascending ? a.start : b.start).diff(dayjs(ascending ? b.start : a.start))),
          );
        },
      );
    });
  };

  getWorkoutRouteSample = async (workoutSampleId: string) => {
    return new Promise<WorkoutRouteQueryResults | undefined>(resolve => {
      AppleHealth.getWorkoutRouteSamples({ id: workoutSampleId }, (error, results) => {
        if (error) {
          resolve(undefined);
          return;
        }

        resolve(results);
      });
    });
  };
}

export default new HealthService();
