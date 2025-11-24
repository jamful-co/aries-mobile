import { DatabaseTableName } from '@constants/index';
import type { Relation } from '@nozbe/watermelondb';
import { Model } from '@nozbe/watermelondb';
import { field, relation } from '@nozbe/watermelondb/decorators';
import type { Associations } from '@nozbe/watermelondb/Model';
import type WorkoutModel from 'src/model/Workout';

export default class LocationModel extends Model {
  static table = DatabaseTableName.LOCATIONS;
  static associations: Associations = {
    [DatabaseTableName.WORKOUTS]: { type: 'belongs_to', key: 'workout_id' },
  };

  @field('alt') alt!: number;

  @field('alt_acc') altAcc!: number;

  @field('lat') lat!: number;

  @field('lng') lng!: number;

  @field('acc') acc!: number;

  @field('heading') heading!: number;

  @field('speed') speed!: number;

  @field('timestamp') timestamp!: number;

  @relation(DatabaseTableName.WORKOUTS, 'workout_id') workout!: Relation<WorkoutModel>;
}
