import dayjs from 'dayjs';
import { first, isEmpty, last, max, min, throttle } from 'lodash';
import { length, lineString, nearestPointOnLine, point } from '@turf/turf';
import type { TimerUpdateListener } from '@services/TimerService';
import TimerService from '@services/TimerService';
import { NativeModules, type NativeModule, Platform, NativeEventEmitter } from 'react-native';
import { getDeviceNameSync, getManufacturerSync, getModel, getSystemVersion } from 'react-native-device-info';
import type { PedometerData } from '@services/PedometerService';
import PedometerService from '@services/PedometerService';
import HealthService from '@services/HealthService';
import WorkoutAPI from '@apis/WorkoutAPI';
import Bugsnag from '@bugsnag/react-native';
import StorageService, { StorageKey } from '@services/StorageService';
import VoiceGuideService from '@services/VoiceGuideService';
import Config from 'react-native-config';
import { track } from '@amplitude/analytics-react-native';
import LoggingEvents from '@constants/LoggingEvents';
import type { Location } from 'react-native-background-geolocation';
import BackgroundGeolocation from 'react-native-background-geolocation';
import database from '@services/DatabaseService';
import { DatabaseTableName, WorkoutType, WorkoutTypeName } from '@constants/index';
import type WorkoutModel from 'src/model/Workout';
import intl, { tr } from '@utils/intl';
import type { VoiceGuideConfig } from '@recoils/voiceGuideConfig';
import { ExerciseType, insertRecords } from 'react-native-health-connect';
import type { ExerciseSessionRecord } from 'react-native-health-connect/lib/typescript/types';
import queryClient from '@utils/queryClient';
import { queries } from '@queries/index';
import type { CourseChart } from '@apis/CourseAPI';
import { decode } from '@mapbox/polyline';
import HapticFeedback from 'react-native-haptic-feedback';

interface WorkoutModule extends NativeModule {
  start: (config: WorkoutConfig) => Promise<void>;
  stop: (config: WorkoutConfig) => Promise<void>;
  pause: () => Promise<void>;
  addSamples: (samples: HealthSample[]) => Promise<void>;
  insertRouteData: (routes: WorkoutRoute[], isLast?: boolean) => Promise<void>;
  addMetadata: (data: { [key: string]: any }) => Promise<void>;
}

declare module 'react-native' {
  interface NativeModulesStatic {
    WorkoutModule: WorkoutModule;
  }
}

const { WorkoutModule } = NativeModules;
const eventEmitter = new NativeEventEmitter(WorkoutModule);

export type WorkoutServiceStartOptions = Pick<
  WorkoutModel,
  'goal' | 'weight' | 'type' | 'courseId' | 'voiceGuideEnabled'
>;

export type HealthSampleType =
  | 'stepCount'
  | 'distanceWalkingRunning'
  | 'runningSpeed'
  | 'activeEnergyBurned'
  | 'distanceCycling';

export type HealthSampleUnitType =
  | 'meter'
  | 'kCalorie'
  | 'kmPerh' // kilometer per hour
  | 'mPers' // meter per second
  | 'mPerh'; // meger per hour

export interface HealthSample {
  startDate: string;
  endDate: string;
  sampleType: HealthSampleType;
  value: number;
  unit: HealthSampleUnitType;
}

type WorkoutConfig = {
  type: WorkoutType;
  startDate: string;
  endDate: string;
  deviceInfo: WorkoutDeviceInfo;
};

export type WorkoutPace = {
  startDate: string; // 구간 시작 시간
  endDate: string; // 구간 종료 시간
  distance: number; // meter
  elevationGain: number; // meter
  elevationLoss: number; // meter
};

export type WorkoutStepCount = {
  startDate: number; // 구간 시작 시간 (timestamp)
  endDate: number; // 구간 종료 시간 (timestamp)
  numberOfSteps: number; // 걸음 수
};

export type WorkoutStatus = 'idle' | 'ongoing' | 'paused' | 'completed';

export type WorkoutGoal = {
  quantityType: 'distance' | 'time';
  value: number; // distance - km, time - minutes
};

export type WorkoutContent = {
  type: WorkoutType; // 운동 종류
  status: WorkoutStatus; // 운동 상태
  startDate: string; // 운동 시작 시간
  endDate: string; // 운동 종료 시간
  mapImageUrl?: string; // 서버에서 주는 이미지 full url
  goal: WorkoutGoal | undefined; // 운동 목표
  elapsedTime: number; // 운동 시간 (seconds)
  distance: number; // 이동거리 (m)
  calorie: number; // 칼로리
  weight: number; // 몸무게 kg
  mets: number; // 평균 METs
  stepCount: number; // 걸음 수
  avgSpeed: number; // 평균 속도 (km/h)
  maxSpeed: number; // 최고 속도 (km/h)
  elevationGain: number; // 누적 상승 고도 (meter)
  elevationLoss: number; // 누적 하강 고도 (meter)
  maxElevation: number; // 최대 상승 고도 (meter)
  minElevation: number; // 최소 상승 고도 (meter)
  avgPace: number; // 평균 페이스 (seconds per meter)
  maxPace: number; // 최고 페이스 (seconds per meter)
  avgCadence: number; // 평균 케이던스 (steps per minute)
  maxCadence: number; // 최고 케이던스 (steps per minute)
  paces: WorkoutPace[]; // 페이스 정보
  routes: WorkoutRoute[]; // 이동에 따른 좌표 정보
  courseId?: number; // 따라가기를 하는 경우에 대한 코스 아이디
  courseMatchPct?: number; // 코스 매칭률 (0~100)
};

/**
 * @interface {Object} 운동 경로 정보
 * @prop {number} alt - 고도
 * @prop {number} altAcc - 고도 정확도 (meter)
 * @prop {number} lat - 위도
 * @prop {number} lng - 경도
 * @prop {number} acc - 위/경도를 중심으로 한 반경을 통한 정확도 (meter)
 * @prop {number} heading - 방향 정보
 * @prop {number} speed - 순간 속도 (meters per second)
 * @prop {timestamp} number - 위치 기록 시간 (miliseconds)
 */
export type WorkoutRoute = {
  alt: number;
  altAcc: number;
  lat: number;
  lng: number;
  acc: number;
  heading: number;
  speed: number;
  timestamp: number;
};

/**
 * @interface {Object} 사용자 기기 정보
 * @prop {string=} name - 기기명
 * @prop {string=} manufacturer - 제조사
 * @prop {string=} model - 모델명
 * @prop {string=} firmwareVersion - 펌웨어 버전
 * @prop {string=} hardwareVersion - 하드웨어 버전
 * @prop {string=} softwareVersion - 소프트웨어 버전
 */
export type WorkoutDeviceInfo = {
  name?: string;
  manufacturer?: string;
  model?: string;
  firmwareVersion?: string;
  hardwareVersion?: string;
  softwareVersion?: string;
  localIdentifier?: string;
  udiDeviceIdentifier?: string;
};

const convertLocationToRoute = ({ coords, timestamp }: Location): WorkoutRoute => {
  return {
    alt: coords.altitude ?? 0,
    altAcc: coords.altitude_accuracy ?? 0,
    lat: coords.latitude,
    lng: coords.longitude,
    acc: coords.accuracy,
    heading: coords.heading ?? 0,
    speed: coords.speed ?? 0,
    timestamp: dayjs(timestamp).valueOf(),
  };
};

/**
 * METs 값 반환
 *
 * @see https://www.healthline.com/health/what-are-mets
 * @see https://en.wikipedia.org/wiki/Metabolic_equivalent_of_task
 */
export const getMETs = (workoutType: WorkoutType, speed: number) => {
  let mets = 1;

  switch (workoutType) {
    case WorkoutType.Walking:
      mets = 0.649 * speed;
      break;

    case WorkoutType.Running:
    case WorkoutType.TrailRunning:
      mets = 0.978 * speed;
      break;

    case WorkoutType.Biking:
    case WorkoutType.MountainBiking:
      mets = 0.333 * speed;
      break;

    default:
      break;
  }

  return mets < 1 ? 1 : mets;
};

class WorkoutService {
  private timer = new TimerService();
  private nextDistanceVoiceOffset: number = 0; // meter
  private nextDeviationVoiceOffset: number = 0; // meter
  private removeTimerListener?: () => void;

  /**
   * 일시 정지나 임시 저장을 했을 때 다시 운동이 재개되는 경우 걸음수 보정을 하기 위한 것으로 이전까지 걸었던 값을 의미
   */
  private stepCountOffset: number = 0;

  constructor() {
    PedometerService.onPedometerUpdated(
      throttle(this.handlePedometerUpdated, 5000, {
        leading: false,
        trailing: true,
      }),
    );
    this.removeTimerListener = this.timer.addListener(this.handleTimerUpdated);

    BackgroundGeolocation.onLocation(
      location => {
        this.insertRouteData(convertLocationToRoute(location));
      },
      error => {
        Bugsnag.notify({ name: 'Workout Service', message: 'Failed to update location' }, event => {
          event.addMetadata('Error Info', {
            code: error,
          });
        });
      },
    );
  }

  get currentWorkoutId() {
    return StorageService.getValue<{ id: string }>(StorageKey.Workout)?.id;
  }

  set currentWorkoutId(workoutId: string | undefined) {
    if (!workoutId) {
      StorageService.remove(StorageKey.Workout);
      return;
    }

    StorageService.setValue<{ id: string }>(StorageKey.Workout, { id: workoutId });
  }

  get isActive() {
    return !!this.currentWorkoutId;
  }

  getCurrentWorkout = async () => {
    try {
      if (!this.currentWorkoutId) {
        return;
      }

      return database.get<WorkoutModel>(DatabaseTableName.WORKOUTS).find(this.currentWorkoutId);
    } catch {}
  };

  handlePedometerUpdated = (currentStepCountData: PedometerData) => {
    this.getCurrentWorkout().then(workout => {
      workout?.updateStepCount({
        ...currentStepCountData,
        numberOfSteps: this.stepCountOffset + currentStepCountData.numberOfSteps,
      });
    });
  };

  getGuideDistanceOffset = (workoutType: WorkoutType) => {
    let offset = 500;

    switch (workoutType) {
      case WorkoutType.Running:
      case WorkoutType.TrailRunning:
        offset = 1000;
        break;

      case WorkoutType.Biking:
      case WorkoutType.MountainBiking:
        offset = 5000;
        break;

      default:
        break;
    }

    return Config.APP_ENV === 'development' ? offset / 2 : offset;
  };

  restore = async () => {
    try {
      const currentWorkout = await this.getCurrentWorkout();
      if (!currentWorkout) {
        throw new Error('There is no valid workout');
      }

      const now = dayjs();

      // 이전에 정상 처리되지 않은 운동을 정지 상태로 변경한다.
      const updatedWorkout = await database.write(async () => {
        const updated = await currentWorkout.update(workout => {
          workout.status = 'paused';
        });

        return updated;
      });

      const baseOffset = this.getGuideDistanceOffset(updatedWorkout.type);
      this.nextDistanceVoiceOffset = (1 + Math.floor(updatedWorkout.distance / baseOffset)) * baseOffset;
      this.nextDeviationVoiceOffset = (1 + Math.floor(updatedWorkout.distance / 50)) * 50;

      // 타이머 인스턴스 정리 후에 재생성
      this.removeTimerListener?.();
      this.timer = new TimerService({
        status: 'paused',
        startTime: dayjs(updatedWorkout.startDate).toDate(),
        elapsedTime: updatedWorkout.elapsedTime,
      });
      this.removeTimerListener = this.timer.addListener(this.handleTimerUpdated);

      // 백그라운드 위치 추적 시작
      await BackgroundGeolocation.setConfig({
        distanceFilter:
          updatedWorkout.type === WorkoutType.Walking || updatedWorkout.type === WorkoutType.Hiking ? 5 : 10,
        isMoving: true,
      });

      if (!(await BackgroundGeolocation.getState()).enabled) {
        const state = await BackgroundGeolocation.start();
        if (!state.enabled) {
          throw new Error('Cannot start track user location');
        }
      }
      await BackgroundGeolocation.changePace(true);

      // 만보기 시작
      PedometerService.startUpdates(now.toISOString());
    } catch (error) {
      this.timer.reset();
      BackgroundGeolocation.stop();
      PedometerService.stopUpdates();

      const invalidWorkoutId = this.currentWorkoutId;
      this.currentWorkoutId = undefined;
      if (invalidWorkoutId) {
        await database.write(async () => {
          const workout = await database.get<WorkoutModel>(DatabaseTableName.WORKOUTS).find(invalidWorkoutId);
          await workout?.destroyPermanently();
        });
      }
    }
  };

  /**
   * 운동을 시작합니다.
   *
   * 1. 타이머가 동작하고 있다면 리셋
   * 2. 워크아웃 생성 (idle 상태)
   * 3. 위치 추적 시작
   * 4. 타이머 시작
   * 5. 만보기 시작
   */
  start = async (options: WorkoutServiceStartOptions) => {
    try {
      await this.timer.reset();

      const now = dayjs();
      this.nextDistanceVoiceOffset = this.getGuideDistanceOffset(options.type);
      this.nextDeviationVoiceOffset = 50; // meter

      // Workout id 저장
      this.currentWorkoutId = await database.write(async () => {
        const newWorkout = await database.get<WorkoutModel>(DatabaseTableName.WORKOUTS).create(data => {
          data.status = 'ongoing';
          data.type = options.type;
          data.goal = options.goal;
          data.weight = options.weight;
          data.startDate = now.toISOString();
          data.endDate = now.toISOString();
          data.courseId = options.courseId;
          data.voiceGuideEnabled = options.voiceGuideEnabled;
        });

        return newWorkout.id;
      });

      // 타이머 시작
      this.timer.start({ startDate: now.toDate() });

      // 백그라운드 위치 추적 시작
      await BackgroundGeolocation.setConfig({
        distanceFilter: options.type === WorkoutType.Walking || options.type === WorkoutType.Hiking ? 5 : 10,
        isMoving: true,
      });
      const state = await BackgroundGeolocation.start();
      if (!state.enabled) {
        throw new Error('Cannot start track user location');
      }
      await BackgroundGeolocation.changePace(true);

      // 만보기 시작
      this.stepCountOffset = 0;
      PedometerService.startUpdates(now.toISOString());

      track(LoggingEvents.StartedWorkout, {
        'workout start date': now.format('YYYY-MM-DD HH:mm'),
        'workout type': options.type,
        'workout goal type': options.goal?.quantityType ?? 'none',
      });
    } catch (error) {
      this.timer.reset();
      BackgroundGeolocation.stop();
      PedometerService.stopUpdates();

      const currentWorkoutId = this.currentWorkoutId;
      if (currentWorkoutId) {
        await database.write(async () => {
          const workout = await database.get<WorkoutModel>(DatabaseTableName.WORKOUTS).find(currentWorkoutId);
          await workout.destroyPermanently();
        });
        this.currentWorkoutId = undefined;
      }

      throw error;
    }
  };

  /* 타이머 업데이트 */
  private handleTimerUpdated: TimerUpdateListener = async ({ status, endTime, elapsedTime }) => {
    const currentWorkout = await this.getCurrentWorkout();
    if (!currentWorkout) {
      return;
    }

    const updatedWorkout = await database.write(async () => {
      return currentWorkout.update(workout => {
        workout.status = status;
        workout.endDate = endTime.toISOString();
        workout.elapsedTime = elapsedTime;
      });
    });

    // 총 운동 시간
    const totalDuration = dayjs.duration(updatedWorkout.elapsedTime, 'second');

    // 총 이동 거리 (meter)
    const totalDistanceAsKilometer = updatedWorkout.distance / 1000;

    const durationText = totalDuration.customFormat({ includeSecond: true });
    const distanceText = `${totalDistanceAsKilometer.toFixed(1)}km`;

    BackgroundGeolocation.setConfig({
      notification: {
        sticky: true,
        title: WorkoutTypeName[updatedWorkout.type],
        text: tr('notification.workout.message', { durationText, distanceText }),
        priority: BackgroundGeolocation.NOTIFICATION_PRIORITY_HIGH,
      },
    });
  };

  /**
   * 운동 경로에 대한 정보를 저장합니다.
   */
  insertRouteData = async (currentLocation: WorkoutRoute) => {
    if (currentLocation.acc > 30) {
      return;
    }

    const currentWorkout = await this.getCurrentWorkout();
    if (!currentWorkout) {
      return;
    }

    if (currentWorkout.status !== 'ongoing') {
      return;
    }

    const numOfLocations = await currentWorkout.locations.fetchCount();
    if (numOfLocations <= 0) {
      await currentWorkout.addLocation(currentLocation);
      return;
    }

    const locations = await currentWorkout.locations.fetch();
    const lastLocation = last(locations) as WorkoutRoute;

    const lastTime = dayjs(lastLocation.timestamp); // 마지막 위치 정보를 받은 시간
    const currentTime = dayjs(currentLocation.timestamp); // 현재 위치 정보를 받은 시간

    // 현재 구간 운동 시간
    const durationPerInterval = dayjs.duration(currentTime.diff(lastTime));

    // 현재 구간 운동 거리 (meter)
    const distancePerInterval = length(
      lineString([
        [lastLocation.lng, lastLocation.lat],
        [currentLocation.lng, currentLocation.lat],
      ]),
      { units: 'meters' },
    );
    const distancePerIntervalAsKilometer = distancePerInterval / 1000;

    // 아래 조건에 만족한다면 무시한다.
    if (currentWorkout.elapsedTime <= 0 || distancePerInterval <= 0 || durationPerInterval.seconds() <= 0) {
      return;
    }

    // 총 이동 거리 (meter)
    const totalDistance = currentWorkout.distance + distancePerInterval;

    //////////////////////////////////////////////////////////
    // 속도 계산 (평균, 현재, 최고) - km per hour
    //////////////////////////////////////////////////////////
    const currentSpeed = distancePerIntervalAsKilometer / durationPerInterval.asHours();
    const maxSpeed = max([currentWorkout.maxSpeed, currentSpeed]) as number;

    //////////////////////////////////////////////////////////
    // 페이스 계산 (평균, 현재, 최고) - minutes per km
    //////////////////////////////////////////////////////////
    const currentPace = durationPerInterval.asMinutes() / distancePerIntervalAsKilometer;
    const maxPace = min([currentWorkout.maxPace || currentPace, currentPace]) as number; // 페이스는 숫자가 작을 수록 빠른거임

    //////////////////////////////////////////////////////////
    // 고도 계산 (최대 상승고도, 누적 고도, 현재 고도)
    //////////////////////////////////////////////////////////
    const currentElevation = Math.round(currentLocation.alt * 100) / 100;
    const previousElevation = Math.round(lastLocation.alt * 100) / 100;

    const maxElevation = max([currentWorkout.maxElevation, currentElevation]) as number;
    const minElevation = min([currentWorkout.minElevation || currentElevation, currentElevation]) as number;
    const elevationDiff = currentElevation - previousElevation;
    const elevationGainDiff = elevationDiff >= 0.2 ? elevationDiff : 0;
    const elevationLossDiff = elevationDiff <= -0.2 ? Math.abs(elevationDiff) : 0;
    const elevationGain = currentWorkout.elevationGain + elevationGainDiff;
    const elevationLoss = currentWorkout.elevationLoss + elevationLossDiff;

    //////////////////////////////////////////////////////////
    // 현재 소모한 칼로리 샘플 추가
    //////////////////////////////////////////////////////////
    const metsPerInterval = getMETs(currentWorkout.type, currentSpeed); // kcal/(kg*hr)
    const caloriePerInterval =
      ((metsPerInterval * 3.5 * currentWorkout.weight) / 200) * durationPerInterval.asMinutes();
    const calorie = currentWorkout.calorie + caloriePerInterval;

    /**
     * DB 업데이트
     */
    await database.write(async writer => {
      const updatedWorkout = await currentWorkout.update(workout => {
        workout.distance = totalDistance;
        workout.calorie = calorie;

        workout.currentSpeed = currentSpeed;
        workout.maxSpeed = maxSpeed;

        workout.currentPace = currentPace;
        workout.maxPace = maxPace;

        workout.currentElevation = currentElevation;
        workout.maxElevation = maxElevation;
        workout.minElevation = minElevation;
        workout.elevationGain = elevationGain;
        workout.elevationLoss = elevationLoss;
      });

      await writer.callWriter(() => updatedWorkout.addLocation(currentLocation));
      await writer.callWriter(() =>
        updatedWorkout.addOrUpdatePace({
          startDate: lastTime.toISOString(),
          endDate: currentTime.toISOString(),
          distance: distancePerInterval,
          elevationGain: elevationGainDiff,
          elevationLoss: elevationLossDiff,
        }),
      );
    });

    this.triggerVoiceGuide();
  };

  /**
   * 운동을 멈춥니다.
   */
  pause = async () => {
    try {
      PedometerService.stopUpdates();
      await this.timer.pause();

      const workout = await this.getCurrentWorkout();
      if (workout) {
        track(LoggingEvents.PausedWorkout, {
          'workout type': workout.type,
          'workout active time': dayjs.duration(workout.elapsedTime, 'second').format('HH:mm:ss'),
          'workout goal type': workout.goal?.quantityType ?? 'none',
        });
      }
    } catch (error) {
      Bugsnag.notify({ name: 'Workout Service', message: 'Cannot pause workout' }, event => {
        event.addMetadata('Error Info', error ?? {});
      });
    }
  };

  /**
   * 운동을 재개합니다..
   */
  resume = async () => {
    try {
      const workout = await this.getCurrentWorkout();
      if (!workout) {
        throw new Error('No current workout');
      }

      PedometerService.startUpdates(dayjs().toISOString());
      this.timer.resume();
    } catch (error) {
      Bugsnag.notify({ name: 'Workout Service', message: 'Cannot resume workout' }, event => {
        event.addMetadata('Error Info', error ?? {});
      });
    }
  };

  /**
   * 운동을 종료합니다.
   */
  stop = async () => {
    try {
      const currentWorkout = await this.getCurrentWorkout();
      if (!currentWorkout) {
        throw new Error('No current workout');
      }

      // 타이머 종료
      await this.timer.reset();

      // 만보기 서비스 종료
      PedometerService.stopUpdates();

      // 위치 추적 종료
      await BackgroundGeolocation.stop();

      // 운동 종료 처리
      await database.write(async () => {
        await currentWorkout.update(workout => {
          workout.status = 'completed';
        });
      });
    } catch (error) {
      Bugsnag.notify({ name: 'Workout Service', message: 'Cannot stop workout' }, event => {
        event.addMetadata('Error Info', error ?? {});
      });
    }
  };

  saveWorkoutToDevice = async (workoutId: string) => {
    try {
      const workout = await database.get<WorkoutModel>(DatabaseTableName.WORKOUTS).find(workoutId);

      if (Platform.OS === 'android') {
        await this.saveWorkoutToHealthConnect(workout);
      } else {
        await this.saveWorkoutToAppleHealth(workout);
      }
    } catch (error) {
      Bugsnag.notify({ name: 'Workout Service', message: 'Failed to save workout to device' }, event => {
        event.addMetadata('Error Info', error ?? {});
      });
    }
  };

  saveWorkoutToHealthConnect = async (workout: WorkoutModel) => {
    // https://developer.android.com/reference/androidx/health/connect/client/records/ExerciseSessionRecord
    const exerciseType = (function () {
      switch (workout.type) {
        case WorkoutType.Walking:
          return ExerciseType.WALKING;
        case WorkoutType.Hiking:
          return ExerciseType.HIKING;
        case WorkoutType.Biking:
        case WorkoutType.MountainBiking:
          return ExerciseType.BIKING;
        case WorkoutType.Running:
        case WorkoutType.TrailRunning:
          return ExerciseType.RUNNING;
        default:
          return 0;
      }
    })();

    const locations = await workout.locations.fetch();

    const exerciseRoutes = locations.filter(l =>
      dayjs(l.timestamp).isBetween(dayjs(workout.startDate), dayjs(workout.endDate)),
    );
    const startTime = dayjs(first(locations)?.timestamp ?? workout.startDate).toISOString();
    const endTime = dayjs(last(locations)?.timestamp ?? workout.endDate).toISOString();

    const workoutRecord: ExerciseSessionRecord = {
      recordType: 'ExerciseSession',
      startTime,
      endTime,
      exerciseType,
      title: dayjs.duration(workout.elapsedTime, 'second').format('HH:mm:ss'),
      // exerciseRoute: {
      //   route: exerciseRoutes.map(l => {
      //     const route = {
      //       time: dayjs(l.timestamp).toISOString(),
      //       latitude: l.lat,
      //       longitude: l.lng,
      //       horizontalAccuracy: {
      //         value: l.acc < 0 ? 0 : l.acc,
      //         unit: 'meters',
      //       },
      //       verticalAccuracy: {
      //         value: l.altAcc < 0 ? 0 : l.altAcc,
      //         unit: 'meters',
      //       },
      //       altitude: {
      //         value: l.alt < 0 ? 0 : l.alt,
      //         unit: 'meters',
      //       },
      //     };

      //     return route;
      //   }),
      // } as ExerciseRoute,
    };

    await insertRecords([workoutRecord]);
    await insertRecords([
      {
        recordType: 'Distance',
        startTime,
        endTime,
        distance: {
          value: workout.distance,
          unit: 'meters',
        },
      },
    ]);
    await insertRecords([
      {
        recordType: 'TotalCaloriesBurned',
        startTime,
        endTime,
        energy: {
          value: workout.calorie,
          unit: 'kilocalories',
        },
      },
    ]);
    await insertRecords([
      {
        recordType: 'Speed',
        startTime,
        endTime,
        samples: exerciseRoutes.map(l => ({
          time: dayjs(l.timestamp).toISOString(),
          speed: {
            value: l.speed,
            unit: 'metersPerSecond',
          },
        })),
      },
    ]);
  };

  /**
   * 운동 정보를 건강앱에 저장 (iOS Only)
   * @param workout WorkoutContent
   */
  saveWorkoutToAppleHealth = async (workout: WorkoutModel) => {
    // const weatherInfo: { [key: string]: any } = {};

    // if (WeatherService.isAvailable()) {
    //   const { coords } = await GeolocationService.getCurrentPosition();
    //   const { temperature, humidity } = await WeatherService.getCurrentWeather({
    //     latitude: coords.latitude,
    //     longitude: coords.longitude,
    //   });

    //   weatherInfo.HKWeatherTemperature = temperature;
    //   weatherInfo.HKWeatherHumidity = humidity;
    // }

    const workoutConfig: WorkoutConfig = {
      type: workout.type,
      startDate: workout.startDate,
      endDate: workout.endDate,
      deviceInfo: {
        name: getDeviceNameSync(),
        manufacturer: getManufacturerSync(),
        model: getModel(),
        softwareVersion: getSystemVersion(),
      },
    };

    await WorkoutModule.start(workoutConfig);

    await WorkoutModule.addMetadata({
      HKTimeZone: dayjs.tz.guess(),
      HKAverageMETs: workout.mets,
      // ...weatherInfo,
    });

    const samples = await this.buildWorkoutSamples(workout);
    if (!isEmpty(samples)) {
      await WorkoutModule.addSamples(samples);
    }

    const locations = await workout.locations.fetch();
    if (!isEmpty(locations)) {
      await WorkoutModule.insertRouteData(
        locations
          .filter(l => dayjs(l.timestamp).isBetween(dayjs(workout.startDate), dayjs(workout.endDate)))
          .map(l => ({
            acc: l.acc,
            alt: l.alt,
            altAcc: l.altAcc,
            lat: l.lat,
            lng: l.lng,
            speed: l.speed,
            heading: l.heading,
            timestamp: l.timestamp,
          })),
      );
    }

    await WorkoutModule.stop(workoutConfig);
  };

  buildWorkoutSamples = async (workout: WorkoutModel): Promise<HealthSample[]> => {
    const locations = await workout.locations.fetch();

    // 샘플을 생성하려면 최소한 두 개의 위치 정보가 있어야 한다.
    if (locations.length <= 1) {
      return [];
    }

    const workoutSamples: HealthSample[] = [];

    locations.forEach((currentLocation, index) => {
      if (index <= 0) {
        return;
      }

      const previousLocation = locations[index - 1];

      const previousLocationTime = dayjs(previousLocation.timestamp); // 마지막 위치 정보를 받은 시간
      const currentLocationTime = dayjs(currentLocation.timestamp); // 현재 위치 정보를 받은 시간

      // 현재 구간 운동 시간 계산
      const durationPerInterval = dayjs.duration(currentLocationTime.diff(previousLocationTime));

      // 현재 구간에서의 거리를 계산 (meter)
      const distancePerInterval = length(
        lineString([
          [previousLocation.lng, previousLocation.lat],
          [currentLocation.lng, currentLocation.lat],
        ]),
        { units: 'meters' },
      );
      const distancePerIntervalAsKilometer = distancePerInterval / 1000;

      // 이동 거리가 없거나 시간이 없으면 무시한다.
      if (distancePerInterval <= 0 || durationPerInterval.asMilliseconds() <= 0) {
        return;
      }

      // 현재 속도 (km/h)
      const currentSpeed = distancePerIntervalAsKilometer / durationPerInterval.asHours();

      // 구간 별 이동 거리 샘플 추가
      const distanceSample = this.getDistanceSample(
        workout.type,
        previousLocationTime.toISOString(),
        currentLocationTime.toISOString(),
        distancePerInterval,
      );
      if (distanceSample) {
        workoutSamples.push(distanceSample);
      }

      // 현재 소모한 칼로리 샘플 추가
      const activeBurnedCalorieSample = this.getActiveBurnedCalorieSample(
        workout.type,
        previousLocationTime.toISOString(),
        currentLocationTime.toISOString(),
        currentSpeed,
        workout.weight,
      );
      if (activeBurnedCalorieSample) {
        workoutSamples.push(activeBurnedCalorieSample);
      }

      // 구간 별 런닝 속도 샘플 추가
      const runningSpeedSample = this.getRunningSpeedSample(
        workout.type,
        previousLocationTime.toISOString(),
        currentLocationTime.toISOString(),
        currentSpeed,
      );
      if (runningSpeedSample) {
        workoutSamples.push(runningSpeedSample);
      }
    });

    return workoutSamples;
  };

  /**
   * 칼로리 샘플을 반환
   *
   * @param workoutType 운동 종류
   * @param startDate 구간 시작 시간
   * @param endDate 구간 종료 시간
   * @param speed 구간 속도
   * @param weight 몸무게
   */
  getActiveBurnedCalorieSample = (
    workoutType: WorkoutType,
    startDate: string,
    endDate: string,
    speed: number,
    weight: number,
  ) => {
    if (weight <= 0) {
      return;
    }

    // 현재 METs
    const mets = getMETs(workoutType, speed); // kcal/(kg*hr)

    /**
     * 소모된 칼로리 계산
     * @see https://www.healthline.com/health/what-are-mets#calorie-connection
     */
    const caloriePerInterval =
      ((mets * 3.5 * weight) / 200) * dayjs.duration(dayjs(endDate).diff(startDate)).asMinutes();

    // 구간 별 활성 소모 칼로리 샘플 추가
    const activeEnergyBurnedPerInterval: HealthSample = {
      sampleType: 'activeEnergyBurned',
      startDate,
      endDate,
      value: caloriePerInterval,
      unit: 'kCalorie',
    };

    return activeEnergyBurnedPerInterval;
  };

  /**
   * 러닝 속도 샘플을 반환 (iOS 16 이상)
   *
   * @param workoutType 운동 종류
   * @param startDate 구간 시작 시간
   * @param endDate 구간 종료 시간
   * @param speed 구간 속도
   * @see - https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifierrunningspeed
   */
  getRunningSpeedSample = (workoutType: WorkoutType, startDate: string, endDate: string, speed: number) => {
    if (workoutType !== WorkoutType.Running && workoutType !== WorkoutType.TrailRunning) {
      return;
    }

    if (Platform.OS !== 'ios' || parseInt(Platform.Version, 10) < 16) {
      return;
    }

    const runningSpeedPerInterval: HealthSample = {
      sampleType: 'runningSpeed',
      startDate,
      endDate,
      value: speed,
      unit: 'kmPerh',
    };

    return runningSpeedPerInterval;
  };

  /**
   * 걷기나 러닝를 통해서 이동한 거리 샘플 저장
   *
   * @param workoutType 운동 종류
   * @param startDate 샘플 구간 시작 시간
   * @param endDate 샘플 구간 종료 시간
   * @param distance 거리 (meters)
   * @see - https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifierdistancewalkingrunning
   * @see - https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifierdistancecycling
   */
  getDistanceSample = (workoutType: WorkoutType, startDate: string, endDate: string, distance: number) => {
    let sampleType: HealthSampleType = 'distanceWalkingRunning';

    switch (workoutType) {
      case WorkoutType.Biking:
      case WorkoutType.MountainBiking:
        sampleType = 'distanceCycling';
        break;

      case WorkoutType.Walking:
      case WorkoutType.Running:
      case WorkoutType.TrailRunning:
        sampleType = 'distanceWalkingRunning';
        break;

      default:
        return;
    }

    const distancePerIntervalSample: HealthSample = {
      sampleType,
      startDate,
      endDate,
      value: distance,
      unit: 'meter',
    };

    return distancePerIntervalSample;
  };

  onHealthStoreUpdated = (callback: (latestUpdateDate: string) => void) => {
    return eventEmitter.addListener('HealthStoreUpdated', callback);
  };

  syncAndroidWorkouts = async (lastSyncDate?: string) => {
    try {
      const now = dayjs();
      const startDate = lastSyncDate ? dayjs(lastSyncDate).add(1, 'minute') : now.subtract(1, 'month');
      const endDate = now;

      const records = await HealthService.getAndroidExerciseRecords({ startDate, endDate });

      for (const [index, exerciseRecord] of records.entries()) {
        try {
          const options = {
            startDate: dayjs(exerciseRecord.startTime),
            endDate: dayjs(exerciseRecord.endTime),
          };

          // const stepCount = await HealthService.getAggregatedStepCount(options);
          // const heartRateSamples = await HealthService.getAndroidHeartRateSamples(options);
          const distance = await HealthService.getAggreagatedDistance(options);

          await WorkoutAPI.saveWorkout({
            ...exerciseRecord,
            title: exerciseRecord?.title || '',
            stepCount: 0,
            heartRateSamples: [],
            distance,
            shouldSendPush: index === records.length - 1,
          });
        } catch (error) {
          // TODO: 에러 핸들링이 필요할까?
        }
      }

      return true;
    } catch (error) {
      Bugsnag.notify({ name: 'Workout Service', message: 'Fail to sync with health connect' }, event => {
        event.addMetadata('Error Info', { message: (error as any)?.message ?? '' });
      });
      return false;
    }
  };

  syncAppleWorkouts = async (lastSyncDate?: string) => {
    try {
      const now = dayjs();
      const startDate = lastSyncDate ? dayjs(lastSyncDate).add(1, 'minute') : now.subtract(1, 'month');
      const endDate = now;

      const workoutSamples = await HealthService.getAppleWorkoutSamples({ startDate, endDate });

      for (const [index, workoutSample] of workoutSamples.entries()) {
        try {
          const options = {
            startDate: dayjs(workoutSample.start),
            endDate: dayjs(workoutSample.end),
          };
          const stepCount = await HealthService.getAggregatedStepCount(options);
          const routeSample = await HealthService.getWorkoutRouteSample(workoutSample.id);
          const heartRateSamples = await HealthService.getAppleHeartRateSamples(options);

          await WorkoutAPI.saveWorkout({
            ...workoutSample,
            stepCount,
            routeSample,
            heartRateSamples,
            shouldSendPush: index === workoutSamples.length - 1,
          });
        } catch {
          // TODO: 에러 핸들링이 필요할까?
        }
      }

      return true;
    } catch (error) {
      Bugsnag.notify({ name: 'Workout Service', message: 'Fail to sync with apple heatlh' }, event => {
        event.addMetadata('Error Info', { message: (error as any)?.message ?? '' });
      });

      return false;
    }
  };

  syncWorkouts = Platform.select({
    ios: this.syncAppleWorkouts,
    default: this.syncAndroidWorkouts,
  });

  triggerVoiceGuide = async () => {
    const workout = await this.getCurrentWorkout();
    if (!workout) {
      return;
    }

    await this.triggerVoiceGuideDistance(workout);
    await this.triggerVoiceGuideDeviation(workout);
  };

  triggerVoiceGuideDeviation = async (workout: WorkoutModel) => {
    const baseOffset = 50; // meter
    const voiceGuideConfig = StorageService.getValue<VoiceGuideConfig>(StorageKey.VoiceGuideConfig);

    if (!voiceGuideConfig?.courseDeviationGuide) {
      return;
    }
    if (!workout.courseId) {
      return;
    }

    const courseChart = queryClient.getQueryData<CourseChart | undefined>(
      queries.courses.detail(workout.courseId)._ctx.chart.queryKey,
    );

    if (!courseChart) {
      return;
    }

    if (workout.distance < this.nextDeviationVoiceOffset) {
      return;
    }

    const lastLocation = last(await workout.locations.fetch());
    if (!lastLocation) {
      return;
    }

    this.nextDeviationVoiceOffset = (1 + Math.floor(workout.distance / baseOffset)) * baseOffset;

    if (!workout.voiceGuideEnabled) {
      return;
    }

    const lastPoint = point([lastLocation.lng, lastLocation.lat]);
    const courseLine = lineString(decode(courseChart.encodedPaths)) as GeoJSON.Feature<GeoJSON.LineString>;

    const { properties } = nearestPointOnLine(courseLine, lastPoint, {
      units: 'meters',
    }) as GeoJSON.Feature<GeoJSON.Point> & {
      properties: {
        index?: number;
        dist?: number;
        location?: number;
        [key: string]: any;
      };
    };

    if ((properties.dist ?? 0) > 50) {
      HapticFeedback.trigger('notificationWarning', {
        ignoreAndroidSystemSettings: true,
      });

      VoiceGuideService.speak('코스 이탈되었습니다. 정상 코스를 따라가고 있는지 확인해 주세요.');
    }
  };

  triggerVoiceGuideDistance = async (workout: WorkoutModel) => {
    const voiceGuideConfig = StorageService.getValue<VoiceGuideConfig>(StorageKey.VoiceGuideConfig);
    if (!voiceGuideConfig?.distanceGuide) {
      return;
    }

    if (workout.distance < this.nextDistanceVoiceOffset) {
      return;
    }

    const prevGuideTrigger = this.nextDistanceVoiceOffset;

    const baseOffset = this.getGuideDistanceOffset(workout.type);
    this.nextDistanceVoiceOffset = (1 + Math.floor(workout.distance / baseOffset)) * baseOffset;

    if (!workout.voiceGuideEnabled) {
      return;
    }

    const shouldFormatInKm = prevGuideTrigger >= 1000;
    const distanceText = intl.formatNumber(shouldFormatInKm ? prevGuideTrigger / 1000 : prevGuideTrigger, {
      style: 'unit',
      unit: shouldFormatInKm ? 'kilometer' : 'meter',
      unitDisplay: 'long',
      maximumFractionDigits: shouldFormatInKm ? 1 : 0,
    });

    const paces = await workout.paces.fetch();

    const message = (function () {
      switch (workout.type) {
        case WorkoutType.Running:
        case WorkoutType.TrailRunning: {
          const duration = dayjs.duration(workout.elapsedTime, 'second');
          const durationText = duration.customFormat({ includeSecond: true });

          const { startDate, endDate, distance } = last(paces)!;
          const paceTime = dayjs.duration(dayjs(endDate).diff(dayjs(startDate)) / (distance / 1000));
          const paceText = paceTime.customFormat();

          return tr('voice.guide.running', { distance: distanceText, duration: durationText, pace: paceText });
        }

        case WorkoutType.Biking:
        case WorkoutType.MountainBiking: {
          const duration = dayjs.duration(workout.elapsedTime, 'second');
          const durationText = duration.customFormat();

          const { startDate, endDate, distance } = last(paces)!;
          const interval = dayjs(endDate).diff(dayjs(startDate), 'second');
          const speed = distance / 1000 / (interval / 3600); // unit: km/h
          const speedText = intl.formatNumber(speed, {
            style: 'unit',
            unit: 'kilometer-per-hour',
            unitDisplay: 'long',
            maximumFractionDigits: 1,
          });

          return tr('voice.guide.biking', { distance: distanceText, duration: durationText, speed: speedText });
        }

        case WorkoutType.Hiking: {
          const duration = dayjs.duration(workout.elapsedTime, 'second');
          const durationText = duration.customFormat();
          const elevationText = intl.formatNumber(workout.currentElevation, {
            style: 'unit',
            unit: 'meter',
            unitDisplay: 'long',
            maximumFractionDigits: 0,
          });

          return tr('voice.guide.hiking', { distance: distanceText, duration: durationText, elevation: elevationText });
        }

        case WorkoutType.Walking: {
          const duration = dayjs.duration(workout.elapsedTime, 'second');
          const durationText = duration.customFormat();
          const stepCountText = intl.formatNumber(workout.stepCount, {
            style: 'decimal',
            minimumFractionDigits: 0,
          });

          return tr('voice.guide.walking', {
            distance: distanceText,
            duration: durationText,
            stepCount: stepCountText,
          });
        }

        default:
          return '';
      }
    })();

    if (!message) {
      return;
    }

    VoiceGuideService.speak(message);
  };
}

export default new WorkoutService();
