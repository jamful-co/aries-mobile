import { DatabaseTableName } from '@constants/index';
import type { Relation } from '@nozbe/watermelondb';
import { Model } from '@nozbe/watermelondb';
import { field, relation, text } from '@nozbe/watermelondb/decorators';
import type { Associations } from '@nozbe/watermelondb/Model';
import type WorkoutModel from 'src/model/Workout';

export default class PaceModel extends Model {
  static table = DatabaseTableName.PACES;
  static associations: Associations = {
    [DatabaseTableName.WORKOUTS]: { type: 'belongs_to', key: 'workout_id' },
  };

  @text('start_date') startDate!: string;

  @text('end_date') endDate!: string;

  @field('distance') distance!: number;

  @field('elevation_gain') elevationGain!: number;

  @field('elevation_loss') elevationLoss!: number;

  @relation(DatabaseTableName.WORKOUTS, 'workout_id') workout!: Relation<WorkoutModel>;
}
