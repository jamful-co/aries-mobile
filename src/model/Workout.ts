import type { WorkoutType } from '@constants/index';
import { DatabaseTableName } from '@constants/index';
import type { Associations } from '@nozbe/watermelondb/Model';
import type { Query } from '@nozbe/watermelondb';
import { Model } from '@nozbe/watermelondb';
import { children, date, field, json, reader, readonly, text, writer } from '@nozbe/watermelondb/decorators';
import type { WorkoutContent, WorkoutGoal, WorkoutStatus } from '@services/WorkoutService';
import { getMETs, type WorkoutPace, type WorkoutRoute } from '@services/WorkoutService';
import { last, max } from 'lodash';
import dayjs from 'dayjs';
import type { PedometerData } from '@services/PedometerService';
import type LocationModel from 'src/model/Location';
import type StepCountModel from 'src/model/StepCount';
import type PaceModel from 'src/model/Pace';

export default class WorkoutModel extends Model {
  static table = DatabaseTableName.WORKOUTS;
  static associations: Associations = {
    [DatabaseTableName.LOCATIONS]: { type: 'has_many', foreignKey: 'workout_id' },
    [DatabaseTableName.PACES]: { type: 'has_many', foreignKey: 'workout_id' },
    [DatabaseTableName.STEP_COUNTS]: { type: 'has_many', foreignKey: 'workout_id' },
  };

  @field('course_id') courseId!: number | undefined;

  @field('voice_guide_enabled') voiceGuideEnabled!: boolean;

  @text('status') status!: WorkoutStatus;

  @text('type') type!: WorkoutType;

  @json('goal', jsonData => jsonData) goal!: WorkoutGoal | undefined;

  @field('weight') weight!: number;

  @text('start_date') startDate!: string;

  @text('end_date') endDate!: string;

  @field('elapsed_time') elapsedTime!: number;

  @field('distance') distance!: number;

  @field('step_count') stepCount!: number;

  @field('calorie') calorie!: number;

  get mets() {
    return getMETs(this.type, this.currentSpeed);
  }

  @field('current_speed') currentSpeed!: number;

  get avgSpeed() {
    if (this.elapsedTime <= 0) {
      return 0;
    }
    const distanceInKm = this.distance / 1000;
    const totalDuration = dayjs.duration(this.elapsedTime, 'second');
    return distanceInKm / totalDuration.asHours();
  }

  @field('max_speed') maxSpeed!: number;

  @field('current_pace') currentPace!: number;

  get avgPace() {
    if (this.distance <= 0) {
      return 0;
    }
    const distanceInKm = this.distance / 1000;
    const totalDuration = dayjs.duration(this.elapsedTime, 'second');
    return totalDuration.asMinutes() / distanceInKm;
  }

  @field('max_pace') maxPace!: number;

  @field('current_cadence') currentCadence!: number;

  get avgCadence() {
    if (this.elapsedTime <= 0) {
      return 0;
    }
    const totalDuration = dayjs.duration(this.elapsedTime, 'second');
    return this.stepCount / totalDuration.asMinutes();
  }

  @field('max_cadence') maxCadence!: number;

  @field('current_elevation') currentElevation!: number;

  @field('elevation_gain') elevationGain!: number;

  @field('elevation_loss') elevationLoss!: number;

  @field('max_elevation') maxElevation!: number;

  @field('min_elevation') minElevation!: number;

  @children('locations') locations!: Query<LocationModel>;

  @children('paces') paces!: Query<PaceModel>;

  @children('step_counts') stepCounts!: Query<StepCountModel>;

  @writer async updateVoiceGuide() {
    await this.update(workout => {
      workout.voiceGuideEnabled = !workout.voiceGuideEnabled;
    });
  }

  @writer async addLocation(currentLocation: WorkoutRoute) {
    const newLocation = await this.collections.get<LocationModel>(DatabaseTableName.LOCATIONS).create(location => {
      location.alt = currentLocation.alt;
      location.altAcc = currentLocation.altAcc;
      location.lat = currentLocation.lat;
      location.lng = currentLocation.lng;
      location.heading = currentLocation.heading;
      location.speed = currentLocation.speed;
      location.timestamp = currentLocation.timestamp;

      location.workout.set(this);
    });

    return newLocation;
  }

  @writer async addOrUpdatePace(workoutPace: WorkoutPace) {
    const paces = await this.paces.fetch();
    const lastPace = last(paces);
    if (!lastPace || lastPace.distance + workoutPace.distance > 1000) {
      const newPace = await this.collections.get<PaceModel>(DatabaseTableName.PACES).create(pace => {
        pace.startDate = workoutPace.startDate;
        pace.endDate = workoutPace.endDate;
        pace.distance = workoutPace.distance;
        pace.elevationGain = workoutPace.elevationGain;
        pace.elevationLoss = workoutPace.elevationLoss;

        pace.workout.set(this);
      });
      return newPace;
    } else {
      const updatedPace = await lastPace.update(pace => {
        pace.endDate = workoutPace.endDate;
        pace.distance += workoutPace.distance;
        pace.elevationGain += workoutPace.elevationGain;
        pace.elevationLoss += workoutPace.elevationLoss;
      });
      return updatedPace;
    }
  }

  @writer async updateStepCount(totalStepCountData: PedometerData) {
    const stepCountDataList = await this.stepCounts.fetch();
    const prevStepCountData = last(stepCountDataList);

    // 구간 별 걸음 수 차이
    const numberOfStepsPerInterval = totalStepCountData.numberOfSteps - this.stepCount;

    await this.batch(
      this.prepareUpdate(workout => {
        workout.stepCount += numberOfStepsPerInterval;

        if (!prevStepCountData) {
          return;
        }

        const elapsedTimePerInterval = dayjs
          .unix(totalStepCountData.endDate)
          .diff(dayjs.unix(prevStepCountData.endDate), 'second');

        if (elapsedTimePerInterval <= 0) {
          return;
        }

        workout.currentCadence = numberOfStepsPerInterval / (elapsedTimePerInterval / 60);
        workout.maxCadence = max([workout.maxCadence, workout.currentCadence]) as number;
      }),
      this.collections.get<StepCountModel>(DatabaseTableName.STEP_COUNTS).prepareCreate(stepCountData => {
        stepCountData.startDate = prevStepCountData?.endDate ?? totalStepCountData.startDate;
        stepCountData.endDate = totalStepCountData.endDate;
        stepCountData.numberOfSteps = numberOfStepsPerInterval;

        stepCountData.workout.set(this);
      }),
    );
  }

  @reader async toWorkoutContent(): Promise<Omit<WorkoutContent, 'mapImageUrl'>> {
    const locations = await this.locations.fetch();
    const paces = await this.paces.fetch();

    return {
      type: this.type,
      status: this.status,
      startDate: this.startDate,
      endDate: this.endDate,
      goal: this.goal,
      elapsedTime: this.elapsedTime,
      distance: this.distance,
      calorie: this.calorie,
      weight: this.weight,
      mets: this.mets,
      stepCount: this.stepCount,
      avgSpeed: this.avgSpeed,
      maxSpeed: this.maxSpeed,
      avgPace: this.avgPace,
      maxPace: this.maxPace,
      avgCadence: this.avgCadence,
      maxCadence: this.maxCadence,
      elevationGain: this.elevationGain,
      elevationLoss: this.elevationLoss,
      maxElevation: this.maxElevation,
      minElevation: this.minElevation,
      paces: paces.map(p => ({
        startDate: p.startDate,
        endDate: p.endDate,
        distance: p.distance,
        elevationGain: p.elevationGain,
        elevationLoss: p.elevationLoss,
      })),
      routes: locations.map(l => ({
        acc: l.acc,
        alt: l.alt,
        altAcc: l.altAcc,
        lat: l.lat,
        lng: l.lng,
        speed: l.speed,
        heading: l.heading,
        timestamp: l.timestamp,
      })),
      courseId: this.courseId || undefined,
    };
  }

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;
}
