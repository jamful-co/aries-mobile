import dayjs from 'dayjs';
import { useMemo } from 'react';
import { numberFormatFixed } from '@utils/index';
import type WorkoutModel from 'src/model/Workout';
import type { WorkoutContent } from '@services/WorkoutService';
import { WorkoutType, WorkoutTypeName } from '@constants/index';
import { tr } from '@utils/intl';

const formatQuantity = (quantityType: 'distance' | 'time', value: number) => {
  return quantityType === 'distance' ? `${value.toFixed(2)} km` : `${value.toFixed(0)} ${tr('time.minute')}`;
};

export const useWorkoutSummary = (workout: WorkoutContent) => {
  return useMemo(() => {
    const { type, distance, elapsedTime, goal, mapImageUrl } = workout;

    const startDate = dayjs(workout.startDate).format('LLL');
    const quantityType = goal?.quantityType ?? (type === 'walking' ? 'time' : 'distance');
    const hasGoal = !!goal;
    const progress = quantityType === 'time' ? elapsedTime / 60 : distance / 1000;
    const target = goal?.value ?? 0;
    const difference = Math.max(0, target - progress);
    const progressPct = Math.min(!goal ? 1.0 : progress / target, 1);

    const progressText = formatQuantity(quantityType, progress);
    const targetText = formatQuantity(quantityType, target);
    const differnceText = formatQuantity(quantityType, difference);

    return {
      startDate,
      workoutName: WorkoutTypeName[type],
      hasGoal,
      accomplished: difference >= 1,
      difference: differnceText,
      progress: progressText,
      target: targetText,
      progressPct,
      formatQuantity,
      mapImageUrl,
    };
  }, [workout]);
};

export type RecordItem = {
  key: string;
  label: string;
  originalValue: number;
  value: string;
  unit: string;
};

export const useWorkoutSummaryRecords = (workoutContent: WorkoutContent): RecordItem[] => {
  return useMemo(() => {
    const { type, distance, elapsedTime, stepCount, avgSpeed, avgPace, elevationGain } = workoutContent;
    const distanceItem = {
      key: 'distance',
      label: tr('label.workout.distance'),
      originalValue: distance,
      value: `${numberFormatFixed(distance / 1000, 2)}`,
      unit: 'km',
    };
    const stepCountItem = {
      key: 'stepCount',
      label: tr('label.step.count'),
      originalValue: stepCount,
      value: `${numberFormatFixed(stepCount, 0)}`,
      unit: '',
    };
    const avgPaceItem = {
      key: 'avgPace',
      label: tr('label.avg.pace'),
      originalValue: avgPace,
      value: `${dayjs.duration(avgPace, 'm').format('mm’ss”')}`,
      unit: '/km',
    };
    const avgSpeedItem = {
      key: 'avgSpeed',
      label: tr('label.avg.speed'),
      originalValue: avgSpeed,
      value: `${avgSpeed.toFixed(1)}`,
      unit: 'km/h',
    };
    const elapsedTimeItem = {
      key: 'elapsedTime',
      label: tr('label.elapsed.time'),
      originalValue: elapsedTime,
      value: dayjs.duration(elapsedTime, 's').format(elapsedTime >= 60 * 60 ? 'HH:mm:ss' : 'mm:ss'),
      unit: '',
    };
    const elevationGainItem = {
      key: 'elevationGain',
      label: tr('label.elevation.gain'),
      originalValue: elevationGain,
      value: `${numberFormatFixed(elevationGain, 0)}`,
      unit: 'm',
    };

    switch (type) {
      case WorkoutType.Running:
      case WorkoutType.TrailRunning:
        return [elapsedTimeItem, distanceItem, avgPaceItem];

      case WorkoutType.Biking:
        return [elapsedTimeItem, distanceItem, avgSpeedItem];

      case WorkoutType.MountainBiking:
      case WorkoutType.Hiking:
        return [elapsedTimeItem, distanceItem, elevationGainItem];

      default:
        return [elapsedTimeItem, distanceItem, stepCountItem];
    }
  }, [workoutContent]);
};

export const useWorkoutMainRecords = (workoutContent: WorkoutContent): RecordItem[] => {
  return useMemo(() => {
    const { type, elapsedTime, startDate, endDate, calorie, avgSpeed, avgPace, distance, stepCount, avgCadence } =
      workoutContent;
    const totalWorkoutTime = dayjs(endDate).diff(dayjs(startDate), 'second');
    const restTime = Math.max(totalWorkoutTime - elapsedTime, 0);

    const elapsedTimeItem = {
      key: 'elapsedTime',
      label: tr('label.elapsed.time'),
      originalValue: elapsedTime,
      value: `${dayjs.duration(elapsedTime, 'second').format(elapsedTime >= 60 * 60 ? 'HH:mm:ss' : 'mm:ss')}`,
      unit: '',
    };
    const distanceItem = {
      key: 'distance',
      label: tr('label.workout.distance'),
      originalValue: distance,
      value: `${numberFormatFixed(distance / 1000, 2)} km`,
      unit: '',
    };
    const restTimeItem = {
      key: 'restTime',
      label: tr('label.rest.time'),
      originalValue: restTime,
      value: `${dayjs.duration(restTime, 'second').format(restTime >= 60 * 60 ? 'HH:mm:ss' : 'mm:ss')}`,
      unit: '',
    };
    const avgSpeedItem = {
      key: 'avgSpeed',
      label: tr('label.avg.speed'),
      originalValue: avgSpeed,
      value: `${avgSpeed.toFixed(1)} km/h`,
      unit: '',
    };
    const avgPaceItem = {
      key: 'avgPace',
      label: tr('label.avg.pace'),
      originalValue: avgPace,
      value: `${dayjs.duration(avgPace, 'm').format('mm’ss”')} /km`,
      unit: '',
    };
    const calorieItem = {
      key: 'calorie',
      label: tr('label.calories'),
      originalValue: calorie,
      value: `${numberFormatFixed(calorie, 0)} kcal`,
      unit: '',
    };
    const stepCountItem = {
      key: 'stepCount',
      label: tr('label.step.count'),
      originalValue: stepCount,
      value: `${numberFormatFixed(stepCount, 0)}`,
      unit: '',
    };
    const avgCadenceItem = {
      key: 'avgCadence',
      label: tr('label.avg.cadence'),
      originalValue: avgCadence,
      value: `${avgCadence.toFixed(0)} spm`,
      unit: '',
    };

    const recordsToDisplay = [elapsedTimeItem, restTimeItem, distanceItem, avgPaceItem, avgSpeedItem, calorieItem];

    if (type === WorkoutType.Walking) {
      recordsToDisplay.push(stepCountItem);
    } else if (type === WorkoutType.Running || type === WorkoutType.TrailRunning) {
      recordsToDisplay.push(avgCadenceItem);
    }

    return recordsToDisplay;
  }, [workoutContent]);
};

export const useWorkoutLiveSummaryRecords = ({
  type,
  distance,
  elapsedTime,
  stepCount,
  currentSpeed,
  currentPace,
  elevationGain,
}: WorkoutModel): RecordItem[] => {
  return useMemo(() => {
    const distanceItem = {
      key: 'distance',
      label: tr('label.workout.distance'),
      originalValue: distance,
      value: `${numberFormatFixed(distance / 1000, 2)}`,
      unit: 'km',
    };
    const stepCountItem = {
      key: 'stepCount',
      label: tr('label.step.count'),
      originalValue: stepCount,
      value: `${numberFormatFixed(stepCount, 0)}`,
      unit: '',
    };
    const currentPaceItem = {
      key: 'currentPace',
      label: tr('label.pace'),
      originalValue: currentPace,
      value: `${dayjs.duration(currentPace, 'm').format('mm’ss”')}`,
      unit: '/km',
    };
    const currentSpeedItem = {
      key: 'currentSpeed',
      label: tr('label.speed'),
      originalValue: currentSpeed,
      value: `${currentSpeed.toFixed(1)}`,
      unit: 'km/h',
    };
    const elapsedTimeItem = {
      key: 'elapsedTime',
      label: tr('label.elapsed.time'),
      originalValue: elapsedTime,
      value: dayjs.duration(elapsedTime, 's').format(elapsedTime >= 60 * 60 ? 'HH:mm:ss' : 'mm:ss'),
      unit: '',
    };
    const elevationGainItem = {
      key: 'elevationGain',
      label: tr('label.elevation.gain'),
      originalValue: elevationGain,
      value: `${numberFormatFixed(elevationGain, 0)}`,
      unit: 'm',
    };

    switch (type) {
      case WorkoutType.Running:
      case WorkoutType.TrailRunning:
        return [elapsedTimeItem, distanceItem, currentPaceItem];

      case WorkoutType.Biking:
        return [elapsedTimeItem, distanceItem, currentSpeedItem];

      case WorkoutType.MountainBiking:
      case WorkoutType.Hiking:
        return [elapsedTimeItem, distanceItem, elevationGainItem];

      default:
        return [elapsedTimeItem, distanceItem, stepCountItem];
    }
  }, [type, distance, elapsedTime, stepCount, currentSpeed, currentPace, elevationGain]);
};
